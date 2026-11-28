import type { DriverRef, Trip, VehicleRef } from '../api/types'

export const COOPERATIVE_RATE = 0.15

/** The API has no driver/vehicle listing endpoint, so both are derived from the trips. */
export function deriveDrivers(trips: Trip[]): DriverRef[] {
  const byId = new Map<string, DriverRef>()
  for (const trip of trips) byId.set(trip.driver.id, trip.driver)
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
}

export function deriveVehicles(trips: Trip[]): VehicleRef[] {
  const byId = new Map<string, VehicleRef>()
  for (const trip of trips) byId.set(trip.vehicle.id, trip.vehicle)
  return [...byId.values()].sort((a, b) => a.plateNumber.localeCompare(b.plateNumber))
}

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
