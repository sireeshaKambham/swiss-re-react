const MAX_PAGES = 5

const cache = new Map<string, string>()
const order: string[] = []

function cacheKey(documentId: string, pageNum: number) {
  return `${documentId}:${pageNum}`
}

export function getCachedPageImage(documentId: string, pageNum: number) {
  return cache.get(cacheKey(documentId, pageNum))
}

export function setCachedPageImage(documentId: string, pageNum: number, dataUrl: string) {
  const key = cacheKey(documentId, pageNum)
  if (cache.has(key)) {
    const index = order.indexOf(key)
    if (index >= 0) order.splice(index, 1)
  }

  cache.set(key, dataUrl)
  order.push(key)

  while (order.length > MAX_PAGES) {
    const oldest = order.shift()
    if (oldest) cache.delete(oldest)
  }
}

export function clearDocumentPageCache(documentId: string) {
  for (const key of [...cache.keys()]) {
    if (key.startsWith(`${documentId}:`)) {
      cache.delete(key)
      const index = order.indexOf(key)
      if (index >= 0) order.splice(index, 1)
    }
  }
}
