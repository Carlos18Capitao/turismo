import type { HttpContext } from '@adonisjs/core/http'

/**
 * Nominatim policy: ~1 request/second. Concurrent browser requests were all passing
 * the old "slot" check before any fetch completed — we must serialize across the process.
 */
const MIN_MS_BETWEEN_NOMINATIM = 1250

let queueChain: Promise<void> = Promise.resolve()
let lastNominatimFinishedAtMs = 0

/**
 * Runs `fn` strictly after any previous geocode work, with a minimum gap since the
 * last Nominatim interaction finished.
 */
async function runGeocodeSerialized<T>(fn: () => Promise<T>): Promise<T> {
  const previous = queueChain
  let release!: () => void
  queueChain = new Promise<void>((resolve) => {
    release = resolve
  })

  await previous

  try {
    const gap = Math.max(0, lastNominatimFinishedAtMs + MIN_MS_BETWEEN_NOMINATIM - Date.now())
    if (gap > 0) await new Promise((r) => setTimeout(r, gap))
    return await fn()
  } finally {
    lastNominatimFinishedAtMs = Date.now()
    release()
  }
}

async function pauseBetweenNominatimCallsInSameRequest() {
  await new Promise((r) => setTimeout(r, MIN_MS_BETWEEN_NOMINATIM))
}

/** Identify this installation for Nominatim usage policy (no generic library UA). */
const NOMINATIM_USER_AGENT = 'SisturTravel/1.0 (backend geocode proxy; +https://github.com)'

async function nominatimFetch(searchUrl: string) {
  return fetch(searchUrl, {
    headers: {
      Accept: 'application/json',
      'User-Agent': NOMINATIM_USER_AGENT,
    },
  })
}

async function fetchNominatimWith429Retry(searchUrl: string) {
  let res = await nominatimFetch(searchUrl)
  if (res.status === 429) {
    await new Promise((r) => setTimeout(r, 2500))
    res = await nominatimFetch(searchUrl)
  }
  return res
}

type GeocodeOutcome =
  | { kind: 'ok'; data: unknown[] }
  | { kind: 'err'; status: number; body: { code: string; message: string } }

export default class GeocodeController {
  /** Proxy GET to Nominatim search — avoids browser CORS and improves policy compliance */
  async search({ request, response }: HttpContext) {
    const q = String(request.input('q', '') ?? '').trim()
    if (q.length < 2 || q.length > 256) {
      return response.badRequest({
        code: 'BAD_REQUEST',
        message: 'Indique pelo menos 2 caracteres.',
      })
    }

    let countrycodes = request.input('countrycodes', '')
    countrycodes =
      countrycodes != null && String(countrycodes).length > 0
        ? String(countrycodes)
            .toLowerCase()
            .replace(/[^a-z]/g, '')
            .slice(0, 2)
        : ''

    const limitRaw = Number(request.input('limit', 5))
    const limit = Number.isFinite(limitRaw) ? Math.min(10, Math.max(1, Math.floor(limitRaw))) : 5

    const basePath = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`

    const primaryUrl =
      countrycodes.length === 2
        ? `${basePath}&countrycodes=${countrycodes}&limit=${limit}`
        : `${basePath}&limit=${limit}`

    let outcome: GeocodeOutcome
    try {
      outcome = await runGeocodeSerialized(async (): Promise<GeocodeOutcome> => {
        let upstream = await fetchNominatimWith429Retry(primaryUrl)

        if (upstream.status === 429) {
          return {
            kind: 'err',
            status: 429,
            body: {
              code: 'RATE_LIMIT',
              message:
                'O serviço de localização está limitado neste momento. Aguarde alguns segundos e volte a tentar.',
            },
          }
        }

        if (!upstream.ok) {
          return {
            kind: 'err',
            status: 502,
            body: {
              code: 'GEOCODING_UPSTREAM',
              message: `Falha ao obter coordenadas (${upstream.status}).`,
            },
          }
        }

        let payload: unknown = await upstream.json()
        if (!Array.isArray(payload)) payload = []

        if (
          Array.isArray(payload) &&
          (payload as unknown[]).length === 0 &&
          countrycodes.length === 2
        ) {
          await pauseBetweenNominatimCallsInSameRequest()
          upstream = await fetchNominatimWith429Retry(`${basePath}&limit=${limit}`)

          if (upstream.status === 429) {
            return {
              kind: 'err',
              status: 429,
              body: {
                code: 'RATE_LIMIT',
                message:
                  'O serviço de localização está limitado neste momento. Aguarde alguns segundos e volte a tentar.',
              },
            }
          }

          if (!upstream.ok) {
            return { kind: 'ok', data: [] }
          }

          payload = await upstream.json()
          if (!Array.isArray(payload)) payload = []
        }

        return { kind: 'ok', data: payload as unknown[] }
      })
    } catch (err) {
      console.error('[geocode] unexpected', err)
      return response.status(502).send({
        code: 'GEOCODING_ERROR',
        message: 'Erro inesperado ao obter localizações.',
      })
    }

    if (outcome.kind === 'err') {
      return response.status(outcome.status).send(outcome.body)
    }

    return response.ok(outcome.data)
  }
}
