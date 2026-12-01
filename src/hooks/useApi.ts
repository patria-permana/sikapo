import { useCallback, useEffect, useRef, useState } from 'react'

interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList,
  options: { enabled?: boolean } = {},
): ApiState<T> & { refetch: () => void } {
  const { enabled = true } = options
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: enabled,
    error: null,
  })
  const [nonce, setNonce] = useState(0)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  useEffect(() => {
    if (!enabled) {
      setState((current) => ({ ...current, loading: false }))
      return
    }

    let active = true
    setState((current) => ({ ...current, loading: true, error: null }))

    fetcherRef.current()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null })
      })
      .catch((error: unknown) => {
        if (!active) return
        const message = error instanceof Error ? error.message : 'Terjadi kesalahan tak terduga.'
        setState((current) => ({ ...current, loading: false, error: message }))
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, nonce, ...deps])

  const refetch = useCallback(() => setNonce((value) => value + 1), [])

  return { ...state, refetch }
}
