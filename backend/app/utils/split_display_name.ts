/** Split a single display name into CRM first/last (both required in DB). */
export function splitDisplayName(displayName: string): { firstName: string; lastName: string } {
  const t = displayName.trim()
  if (!t.length) return { firstName: 'Cliente', lastName: 'Cliente' }
  const i = t.indexOf(' ')
  if (i === -1) return { firstName: t, lastName: t }
  const first = t.slice(0, i).trim()
  const last = t.slice(i + 1).trim()
  return { firstName: first || t, lastName: last || first || t }
}
