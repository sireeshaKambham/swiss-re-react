import { GlobalWorkerOptions } from 'pdfjs-dist'

GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

export const SAMPLE_PDF_URL = '/sample-docs/sample.pdf'

export { getDocument, type PDFDocumentProxy, type PDFPageProxy } from 'pdfjs-dist'
