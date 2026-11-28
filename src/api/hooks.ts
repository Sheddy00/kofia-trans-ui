import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from './client'
import type { DriverUpsertRequest, Period, TripFilters, TripStatus, TripUpsertRequest, VehicleUpsertRequest } from './types'

export function useTrips(filters: TripFilters = {}, enabled = true) {
  return useQuery({
    queryKey: ['trips', filters],
    queryFn: () => api.trips(filters),
    enabled,
  })
}

export function useDriverStatistics(driverId: string | undefined) {
  return useQuery({
    queryKey: ['driver-statistics', driverId],
    queryFn: () => api.driverStatistics(driverId!),
    enabled: Boolean(driverId),
  })
}

export function useDriverRevenue(driverId: string | undefined, period: Period | null) {
  return useQuery({
    queryKey: ['driver-revenue', driverId, period],
    queryFn: () => api.driverRevenue(driverId!, period!.from, period!.to),
    enabled: Boolean(driverId && period),
  })
}

export function useDriversRevenue(driverIds: string[], period: Period | null) {
  return useQueries({
    queries: driverIds.map((driverId) => ({
      queryKey: ['driver-revenue', driverId, period],
      queryFn: () => api.driverRevenue(driverId, period!.from, period!.to),
      enabled: Boolean(period),
    })),
  })
}

export function useTopEarningDriver(period: Period | null) {
  return useQuery({
    queryKey: ['top-earning-driver', period],
    queryFn: async () => {
      try {
        return await api.topEarningDriver(period!.from, period!.to)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      }
    },
    enabled: Boolean(period),
  })
}

export function useUpsertTrip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ tripId, body }: { tripId: string; body: TripUpsertRequest }) => api.upsertTrip(tripId, body),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useUpdateTripStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ tripId, status }: { tripId: string; status: TripStatus }) => api.updateTripStatus(tripId, status),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDrivers() {
  return useQuery({ queryKey: ['drivers'], queryFn: api.drivers })
}

export function useVehicles() {
  return useQuery({ queryKey: ['vehicles'], queryFn: api.vehicles })
}

/** Every write invalidates all queries: trips, drivers, vehicles and statistics depend on each other. */
function useWrite<TArgs>(mutationFn: (args: TArgs) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries() })
}

export const useDeleteTrip = () => useWrite((tripId: string) => api.deleteTrip(tripId))

export const useUpsertDriver = () =>
  useWrite(({ driverId, body }: { driverId: string; body: DriverUpsertRequest }) => api.upsertDriver(driverId, body))

export const useDeleteDriver = () => useWrite((driverId: string) => api.deleteDriver(driverId))

export const useUpsertVehicle = () =>
  useWrite(({ vehicleId, body }: { vehicleId: string; body: VehicleUpsertRequest }) => api.upsertVehicle(vehicleId, body))

export const useDeleteVehicle = () => useWrite((vehicleId: string) => api.deleteVehicle(vehicleId))
