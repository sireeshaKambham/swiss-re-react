import { http, HttpResponse, delay } from 'msw'
import { assertPermission } from '../data/claimsStore'
import {
  addAnnotation,
  getAnnotations,
} from '../data/annotationsStore'
import {
  advanceJob,
  cancelJob,
  completeJob,
  createJob,
  getJob,
} from '../data/jobsStore'
import {
  createMergedDocument,
  createSplitDocument,
  getDocumentByIdMutable,
  updateDocument,
} from '../data/documentsStore'

function latencyMs(sizeBytes: number, pageNum: number) {
  const base = Math.min(900, Math.max(180, sizeBytes / (1024 * 1024 * 2)))
  return base + (pageNum % 3) * 40
}

export const documentsHandlers = [
  http.get('/api/documents/:id/metadata', async ({ request, params }) => {
    assertPermission(request, 'documents:read')

    const document = getDocumentByIdMutable(String(params.id))
    if (!document) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    await delay(120)

    return HttpResponse.json({
      ...document,
      createdAt: new Date(Date.UTC(2024, 5, 1)).toISOString(),
    })
  }),

  http.get('/api/documents/:id/pages/:pageNum', async ({ request, params }) => {
    assertPermission(request, 'documents:read')

    const document = getDocumentByIdMutable(String(params.id))
    if (!document) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const pageNum = Number(params.pageNum)
    if (!Number.isFinite(pageNum) || pageNum < 1 || pageNum > document.pageCount) {
      return HttpResponse.json({ message: 'Invalid page number' }, { status: 400 })
    }

    await delay(latencyMs(document.sizeBytes, pageNum))

    return HttpResponse.json({
      pageNum,
      totalPages: document.pageCount,
      pdfSourceUrl: '/sample-docs/sample.pdf',
    })
  }),

  http.get('/api/documents/:id/annotations', ({ request, params }) => {
    assertPermission(request, 'documents:read')

    const document = getDocumentByIdMutable(String(params.id))
    if (!document) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const url = new URL(request.url)
    const pageNum = url.searchParams.get('pageNum')
    const annotations = getAnnotations(
      String(params.id),
      pageNum ? Number(pageNum) : undefined,
    )

    return HttpResponse.json({ annotations })
  }),

  http.post('/api/documents/:id/annotations', async ({ request, params }) => {
    assertPermission(request, 'documents:annotate')

    const document = getDocumentByIdMutable(String(params.id))
    if (!document) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const body = (await request.json()) as {
      pageNum: number
      x: number
      y: number
      text: string
      author: string
    }

    const annotation = addAnnotation({
      documentId: String(params.id),
      pageNum: body.pageNum,
      x: body.x,
      y: body.y,
      text: body.text,
      author: body.author,
    })

    return HttpResponse.json(annotation)
  }),

  http.delete('/api/documents/:id/pages/:pageNum', ({ request, params }) => {
    assertPermission(request, 'documents:split')

    const document = getDocumentByIdMutable(String(params.id))
    if (!document) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const pageNum = Number(params.pageNum)
    if (pageNum < 1 || pageNum > document.pageCount) {
      return HttpResponse.json({ message: 'Invalid page number' }, { status: 400 })
    }

    if (document.pageCount <= 1) {
      return HttpResponse.json({ message: 'Cannot delete the only page' }, { status: 400 })
    }

    updateDocument(document.id, {
      pageCount: document.pageCount - 1,
      sizeBytes: Math.round(document.sizeBytes * ((document.pageCount - 1) / document.pageCount)),
    })

    return HttpResponse.json(getDocumentByIdMutable(document.id))
  }),

  http.post('/api/documents/:id/split', async ({ request, params }) => {
    assertPermission(request, 'documents:split')

    const document = getDocumentByIdMutable(String(params.id))
    if (!document) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    const body = (await request.json()) as { startPage: number; endPage: number }
    const { startPage, endPage } = body

    if (
      !Number.isFinite(startPage) ||
      !Number.isFinite(endPage) ||
      startPage < 1 ||
      endPage > document.pageCount ||
      startPage > endPage
    ) {
      return HttpResponse.json({ message: 'Invalid page range' }, { status: 400 })
    }

    const job = createJob('split')

    setTimeout(() => {
      const current = getJob(job.id)
      if (!current || current.cancelled) return

      const source = getDocumentByIdMutable(String(params.id))
      if (!source) return

      const newDoc = createSplitDocument(source, startPage, endPage)
      const rangeCount = endPage - startPage + 1
      updateDocument(source.id, {
        pageCount: source.pageCount - rangeCount,
        sizeBytes: Math.round(source.sizeBytes * ((source.pageCount - rangeCount) / source.pageCount)),
      })
      completeJob(job.id, {
        newDocumentId: newDoc.id,
        message: `Split pages ${startPage}-${endPage} into new document`,
      })
    }, job.durationMs)

    return HttpResponse.json({ jobId: job.id })
  }),

  http.post('/api/documents/merge', async ({ request }) => {
    assertPermission(request, 'documents:merge')

    const body = (await request.json()) as { documentIds: string[] }
    const sources = body.documentIds
      .map((id) => getDocumentByIdMutable(id))
      .filter(Boolean)

    if (sources.length < 2) {
      return HttpResponse.json({ message: 'Select at least two documents' }, { status: 400 })
    }

    const claimIds = new Set(sources.map((doc) => doc!.claimId))
    if (claimIds.size > 1) {
      return HttpResponse.json({ message: 'Documents must belong to the same claim' }, { status: 400 })
    }

    const job = createJob('merge', 5000)

    setTimeout(() => {
      const current = getJob(job.id)
      if (!current || current.cancelled) return

      const merged = createMergedDocument(sources as NonNullable<(typeof sources)[number]>[])
      completeJob(job.id, {
        newDocumentId: merged.id,
        message: `Merged ${sources.length} documents`,
      })
    }, job.durationMs)

    return HttpResponse.json({ jobId: job.id })
  }),
]

export const jobsHandlers = [
  http.get('/api/jobs/:id', ({ params }) => {
    const job = advanceJob(String(params.id))
    if (!job) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    return HttpResponse.json({
      id: job.id,
      type: job.type,
      status: job.status,
      progress: job.progress,
      result: job.result,
      error: job.error,
    })
  }),

  http.post('/api/jobs/:id/cancel', ({ params }) => {
    const job = cancelJob(String(params.id))
    if (!job) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    }

    return HttpResponse.json({
      id: job.id,
      status: job.status,
      progress: job.progress,
    })
  }),
]
