import type { Trip } from '../api/types'

export const COOPERATIVE_RATE = 0.15

/** Next free identifier of the form `<prefix>-NNN` (t-017, d-006, v-005). */
export function nextId(prefix: string, ids: string[]): string {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`)
  const max = ids.reduce((acc, id) => {
    const match = pattern.exec(id)
    return match ? Math.max(acc, Number(match[1])) : acc
  }, 0)
  return `${prefix}-${String(max + 1).padStart(3, '0')}`
}

export const nextTripId = (trips: Trip[]) => nextId('t', trips.map((trip) => trip.id))

export const LICENSE_LABELS = { B: 'Permis B', C: 'Permis C', D: 'Permis D' } as const
export const VEHICLE_TYPE_LABELS = { FOURGON: 'Fourgon', CAMION: 'Camion', BENNE: 'Benne' } as const

export const isCompleted = (trip: Trip) => trip.status === 'COMPLETED'

export const byDateDesc = (a: Trip, b: Trip) => b.tripDate.localeCompare(a.tripDate) || b.id.localeCompare(a.id)
