export type Annotation = {
  id: string
  documentId: string
  pageNum: number
  x: number
  y: number
  text: string
  author: string
  createdAt: string
}

const annotations: Annotation[] = []

export function getAnnotations(documentId: string, pageNum?: number) {
  return annotations.filter(
    (item) =>
      item.documentId === documentId &&
      (pageNum === undefined || item.pageNum === pageNum),
  )
}

export function addAnnotation(payload: Omit<Annotation, 'id' | 'createdAt'>) {
  const annotation: Annotation = {
    ...payload,
    id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  }
  annotations.push(annotation)
  return annotation
}

export function deleteAnnotation(annotationId: string) {
  const index = annotations.findIndex((item) => item.id === annotationId)
  if (index === -1) return false
  annotations.splice(index, 1)
  return true
}
