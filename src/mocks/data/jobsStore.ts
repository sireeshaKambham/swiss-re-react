export type JobType = 'split' | 'merge'
export type JobStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'

export type DocumentJob = {
  id: string
  type: JobType
  status: JobStatus
  progress: number
  createdAt: number
  durationMs: number
  cancelled: boolean
  result?: {
    newDocumentId?: string
    message?: string
  }
  error?: string
}

const jobs = new Map<string, DocumentJob>()

export function createJob(type: JobType, durationMs = 4000): DocumentJob {
  const job: DocumentJob = {
    id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    status: 'pending',
    progress: 0,
    createdAt: Date.now(),
    durationMs,
    cancelled: false,
  }
  jobs.set(job.id, job)
  return job
}

export function getJob(jobId: string): DocumentJob | undefined {
  return jobs.get(jobId)
}

export function cancelJob(jobId: string): DocumentJob | undefined {
  const job = jobs.get(jobId)
  if (!job || job.status === 'completed' || job.status === 'failed') return job

  job.cancelled = true
  job.status = 'cancelled'
  job.progress = Math.min(job.progress, 99)
  return job
}

export function advanceJob(jobId: string): DocumentJob | undefined {
  const job = jobs.get(jobId)
  if (!job) return undefined

  if (job.cancelled) {
    job.status = 'cancelled'
    return job
  }

  const elapsed = Date.now() - job.createdAt
  const progress = Math.min(100, Math.round((elapsed / job.durationMs) * 100))
  job.progress = progress
  job.status = progress >= 100 ? 'completed' : 'running'

  if (job.status === 'completed' && !job.result) {
    job.result = { message: `${job.type} completed successfully` }
  }

  return job
}

export function completeJob(jobId: string, result: DocumentJob['result']) {
  const job = jobs.get(jobId)
  if (!job) return undefined
  job.status = 'completed'
  job.progress = 100
  job.result = result
  return job
}

export function failJob(jobId: string, error: string) {
  const job = jobs.get(jobId)
  if (!job) return undefined
  job.status = 'failed'
  job.error = error
  return job
}
