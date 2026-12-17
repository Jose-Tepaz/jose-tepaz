import type { EventKind } from '@/lib/resources/types'

/** Envía el evento sin esperar respuesta: si falla, la persona ni se entera. */
export function track(resourceId: string, kind: EventKind) {
  try {
    const src = new URLSearchParams(window.location.search).get('src')
    const body = JSON.stringify({ resourceId, kind, src })
    if (!navigator.sendBeacon?.('/api/events', body)) void fetch('/api/events', { method: 'POST', body, keepalive: true }).catch(() => {})
  } catch {}
}
