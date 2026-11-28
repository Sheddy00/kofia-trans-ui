import { useState, type FormEvent } from 'react'
import { useUpsertVehicle } from '../api/hooks'
import type { Vehicle, VehicleType } from '../api/types'
import { errorMessage } from '../lib/errors'
import { VEHICLE_TYPE_LABELS } from '../lib/fleet'
import { useToast } from './Toast'
import { Button, Field, inputClass } from './ui'

type Errors = Partial<Record<'id' | 'plateNumber' | 'capacityTons', string>>

export function VehicleForm({
  vehicle,
  suggestedId,
  existingIds,
  onDone,
}: {
  vehicle?: Vehicle
  suggestedId: string
  existingIds: Set<string>
  onDone: () => void
}) {
  const editing = Boolean(vehicle)
  const [id, setId] = useState(vehicle?.id ?? suggestedId)
  const [plateNumber, setPlateNumber] = useState(vehicle?.plateNumber ?? '')
  const [type, setType] = useState<VehicleType>(vehicle?.type ?? 'CAMION')
  const [capacityTons, setCapacityTons] = useState(vehicle ? String(vehicle.capacityTons) : '')
  const [errors, setErrors] = useState<Errors>({})
  const upsert = useUpsertVehicle()
  const notify = useToast()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found: Errors = {}
    if (!id.trim() || id.trim().length > 20) found.id = '1 à 20 caractères'
    else if (!editing && existingIds.has(id.trim())) found.id = 'Cet identifiant existe déjà'
    if (!plateNumber.trim()) found.plateNumber = 'Plaque requise'
    if (!(Number(capacityTons) > 0)) found.capacityTons = 'Doit être strictement positive'
    setErrors(found)
    if (Object.keys(found).length) return

    const plate = plateNumber.trim().toUpperCase()
    upsert.mutate(
      { vehicleId: id.trim(), body: { plateNumber: plate, type, capacityTons: Number(capacityTons) } },
      {
        onSuccess: () => {
          notify('success', editing ? `Véhicule ${plate} mis à jour` : `Véhicule ${plate} ajouté`)
          onDone()
        },
      },
    )
  }

  const clear = (key: keyof Errors) => setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current))

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {upsert.isError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {errorMessage(upsert.error)}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Identifiant" error={errors.id}>
          <input className={inputClass} value={id} disabled={editing} onChange={(e) => { setId(e.target.value); clear('id') }} />
        </Field>
        <Field label="Plaque d'immatriculation" error={errors.plateNumber}>
          <input
            className={`${inputClass} uppercase`}
            value={plateNumber}
            placeholder="TAA-1001"
            onChange={(e) => { setPlateNumber(e.target.value); clear('plateNumber') }}
          />
        </Field>
        <Field label="Type">
          <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as VehicleType)}>
            {(Object.keys(VEHICLE_TYPE_LABELS) as VehicleType[]).map((value) => (
              <option key={value} value={value}>
                {VEHICLE_TYPE_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Capacité (tonnes)" error={errors.capacityTons}>
          <input
            type="number"
            min={0.1}
            step={0.5}
            inputMode="decimal"
            className={inputClass}
            value={capacityTons}
            onChange={(e) => { setCapacityTons(e.target.value); clear('capacityTons') }}
          />
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit" disabled={upsert.isPending}>
          {upsert.isPending ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Ajouter le véhicule'}
        </Button>
      </div>
    </form>
  )
}
