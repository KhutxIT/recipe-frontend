import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'

interface ApiState<T> {
  data?: T
  error?: ApiError
  loading: boolean
}

// Fetches whenever deps change; aborts the in-flight request on dep change/unmount.
export function useApi<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  deps: unknown[],
): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ loading: true })

  // The caller supplies the dependency list; re-running on dep change is the point.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const controller = new AbortController()
    setState((prev) => ({ ...prev, loading: true, error: undefined }))
    fn(controller.signal)
      .then((data) => setState({ data, loading: false }))
      .catch((err) => {
        if (controller.signal.aborted) return
        const apiErr =
          err instanceof ApiError ? err : new ApiError(0, 'network_error', 'Could not reach the server.')
        setState({ error: apiErr, loading: false })
      })
    return () => controller.abort()
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
