export type TripStatus = 'COMPLETED' | 'CANCELLED'

export interface DriverRef {
  id: string
  name: string
}

export interface VehicleRef {
  id: string
  plateNumber: string
}

export interface Trip {
  id: string
  driver: DriverRef
  vehicle: VehicleRef
  tripDate: string
  departureCity: string
  arrivalCity: string
  distanceKm: number
  billedAmount: number
  status: TripStatus
}

export interface TripUpsertRequest {
  driverId: string
  vehicleId: string
  tripDate: string
  departureCity: string
  arrivalCity: string
  distanceKm: number
  billedAmount: number
}

export interface Revenue {
  driverId: string
  driverName: string
  from: string
  to: string
  revenue: number
  cooperativeFee: number
}

export interface DriverStatistics {
  driverId: string
  driverName: string
  completedTrips: number
  totalDistanceKm: number
  averagePricePerKm: number
}

export interface TopEarningDriver {
  driverId: string
  driverName: string
  revenue: number
}

export interface Period {
  from: string
  to: string
}

export interface TripFilters {
  driverId?: string
  from?: string
  to?: string
}

export type Role = 'ADMIN' | 'VIEWER'

export interface User {
  username: string
  role: Role
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  expiresAt: string
  user: User
}

export type LicenseCategory = 'B' | 'C' | 'D'
export type VehicleType = 'FOURGON' | 'CAMION' | 'BENNE'

export interface Driver {
  id: string
  name: string
  licenseCategory: LicenseCategory
  affiliationDate: string
}

export interface DriverUpsertRequest {
  name: string
  licenseCategory: LicenseCategory
  affiliationDate: string
}

export interface Vehicle {
  id: string
  plateNumber: string
  type: VehicleType
  capacityTons: number
}

export interface VehicleUpsertRequest {
  plateNumber: string
  type: VehicleType
  capacityTons: number
}
