import { useEffect, useState } from 'react'
import { API_URL } from '../api'

// The API runs on a free Render instance that sleeps after 15 minutes without traffic.
// The first request wakes it up, which can take up to a minute, so tell the user instead of looking broken.
export function ServerStatus() {
  const [state, setState] = useState<'checking' | 'slow' | 'up' | 'down'>('checking')

  useEffect(() => {
    let finished = false
    const slowTimer = setTimeout(() => {
      if (!finished) setState('slow')
    }, 2500)

    fetch(`${API_URL}/api/health`)
      .then((response) => setState(response.ok ? 'up' : 'down'))
      .catch(() => setState('down'))
      .finally(() => {
        finished = true
        clearTimeout(slowTimer)
      })

    return () => clearTimeout(slowTimer)
  }, [])

  if (state === 'slow') {
    return (
      <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
        Waking up the server. The demo runs on a free instance that sleeps when idle, so the first load can take up to a minute.
      </div>
    )
  }
  if (state === 'down') {
    return (
      <div className="bg-red-100 px-4 py-2 text-center text-sm text-red-900">
        The API is not reachable right now. Please try again in a minute.
      </div>
    )
  }
  return null
}
