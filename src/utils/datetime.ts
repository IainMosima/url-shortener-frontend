/** ISO UTC → value for <input type="datetime-local"> (local time, minute precision). */
export function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

/** datetime-local value (parsed as local time) → ISO UTC, '' → null. */
export function fromLocalInput(value: string): string | null {
  return value ? new Date(value).toISOString() : null
}

export const isExpired = (iso: string | null) => !!iso && new Date(iso).getTime() < Date.now()

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
