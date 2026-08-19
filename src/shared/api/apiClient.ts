type ApiClientOptions = {
  role?: string
  signal?: AbortSignal
}

let currentRole = 'adjuster'

export function setApiRole(role: string) {
  currentRole = role
}

async function parseJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }))
    throw new Error(
      typeof error === 'object' && error && 'message' in error
        ? String((error as { message: string }).message)
        : response.statusText,
    )
  }

  return response.json() as Promise<T>
}

export async function apiGet<T>(path: string, options: ApiClientOptions = {}): Promise<T> {
  const response = await fetch(path, {
    signal: options.signal,
    headers: {
      'X-Role': options.role ?? currentRole,
    },
  })

  return parseJson<T>(response)
}

export async function apiPatch<T>(
  path: string,
  body: unknown,
  options: ApiClientOptions = {},
): Promise<T> {
  const response = await fetch(path, {
    method: 'PATCH',
    signal: options.signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Role': options.role ?? currentRole,
    },
    body: JSON.stringify(body),
  })

  return parseJson<T>(response)
}

export async function apiDelete<T>(path: string, options: ApiClientOptions = {}): Promise<T> {
  const response = await fetch(path, {
    method: 'DELETE',
    signal: options.signal,
    headers: {
      'X-Role': options.role ?? currentRole,
    },
  })

  return parseJson<T>(response)
}

export async function apiPost<T>(
  path: string,
  body?: unknown,
  options: ApiClientOptions = {},
): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    signal: options.signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Role': options.role ?? currentRole,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  return parseJson<T>(response)
}
