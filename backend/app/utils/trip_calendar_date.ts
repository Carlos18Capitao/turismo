import { DateTime } from 'luxon'

/**
 * Roteiros usam datas de calendário (sem hora). Angola evita deslocamentos UTC
 * quando o cliente reenvia instantes ISO completos no PATCH.
 */
const APP_ZONE = 'Africa/Luanda'

function luxonFromUnknown(input: unknown): DateTime | null {
  if (input == null) return null

  if (DateTime.isDateTime(input)) {
    const dt = input
    return dt.isValid ? dt : null
  }

  const s = String(input).trim()
  if (!s) return null

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const dt = DateTime.fromISO(s, { zone: APP_ZONE }).startOf('day')
    return dt.isValid ? dt : null
  }

  const dt = DateTime.fromISO(s, { setZone: true })
  return dt.isValid ? dt.setZone(APP_ZONE) : null
}

/** Data civil `yyyy-MM-DD` para persistência e comparação. */
export function toTripCalendarDateString(input: unknown): string | null {
  const dt = luxonFromUnknown(input)
  if (!dt) return null
  return dt.toFormat('yyyy-MM-dd')
}

export function tripDatesRangeError(start: unknown, end: unknown): string | null {
  const a = toTripCalendarDateString(start)
  const b = toTripCalendarDateString(end)
  if (!a || !b) {
    return 'Datas inválidas. Use o formato YYYY-MM-DD.'
  }
  if (b < a) {
    return 'A data de fim não pode ser anterior à data de início.'
  }
  return null
}

/** Remove datas vazias/ inválidas e normaliza o resto para `yyyy-MM-dd`. */
export function normalizeTripDateFields(payload: Record<string, unknown>): void {
  for (const key of ['startDate', 'endDate'] as const) {
    if (!(key in payload)) continue
    const v = payload[key]
    if (v === undefined || v === null || v === '') {
      delete payload[key]
      continue
    }
    const n = toTripCalendarDateString(v)
    if (n) payload[key] = n
    else delete payload[key]
  }
}
