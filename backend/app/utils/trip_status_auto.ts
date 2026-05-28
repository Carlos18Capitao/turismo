import { DateTime } from 'luxon'
import type Trip from '#models/trip'

const LUANDA = 'Africa/Luanda'

/**
 * Ajusta o estado pelo calendário (Luanda), com base nas datas guardadas no roteiro:
 * - Se hoje está **depois de** `endDate` → `completed` («Concluído»).
 * - Se hoje está **entre** `startDate` e `endDate` (inclusive) → `in_progress` («Em Curso»).
 * - Roteiros `cancelled` nunca são alterados automaticamente.
 *
 * Devolve `true` se o modelo foi alterado (gravar com `trip.save()` em seguida).
 */
export function applyAutoTripStatusByCalendarDates(trip: Trip): boolean {
  if (trip.status === 'cancelled') return false

  const today = DateTime.now().setZone(LUANDA).toISODate()
  if (!today) return false

  const start = trip.startDate
  const end = trip.endDate
  if (!start?.isValid || !end?.isValid) return false
  const startKey = start.toISODate()
  const endKey = end.toISODate()
  if (!startKey || !endKey) return false

  if (today > endKey) {
    if (trip.status === 'completed') return false
    trip.status = 'completed'
    return true
  }

  if (today >= startKey && today <= endKey) {
    if (trip.status === 'in_progress') return false
    trip.status = 'in_progress'
    return true
  }

  return false
}
