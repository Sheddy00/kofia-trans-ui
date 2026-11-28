import { Pencil, Plus, Trash2, Truck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useDeleteVehicle, useTrips, useVehicles } from '../api/hooks'
import type { Vehicle } from '../api/types'
import { useCanEdit } from '../auth/useAuth'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { VehicleForm } from '../components/VehicleForm'
import { Button, Card, EmptyState, ErrorState, PageHeader, Skeleton, SlowServerNotice } from '../components/ui'
import { errorMessage } from '../lib/errors'
import { nextId, VEHICLE_TYPE_LABELS } from '../lib/fleet'
import { formatNumber } from '../lib/format'

const tons = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

export function VehiclesPage() {
  const vehicles = useVehicles()
  const trips = useTrips()
  const canEdit = useCanEdit()
  const deleteVehicle = useDeleteVehicle()
  const notify = useToast()
  const [editing, setEditing] = useState<Vehicle | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Vehicle | null>(null)
  const list = useMemo(() => vehicles.data ?? [], [vehicles.data])

  const tripCount = useMemo(() => {
    const counts = new Map<string, number>()
    for (const trip of trips.data ?? []) counts.set(trip.vehicle.id, (counts.get(trip.vehicle.id) ?? 0) + 1)
    return counts
  }, [trips.data])

  const confirmDelete = () => {
    if (!deleting) return
    deleteVehicle.mutate(deleting.id, {
      onSuccess: () => notify('success', `Véhicule ${deleting.plateNumber} supprimé`),
      onError: (error) => notify('error', errorMessage(error)),
      onSettled: () => setDeleting(null),
    })
  }

  const actions = (vehicle: Vehicle) =>
    canEdit && (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="sm" onClick={() => setEditing(vehicle)} aria-label={`Modifier ${vehicle.plateNumber}`}>
          <Pencil className="size-4" aria-hidden />
        </Button>
        <Button variant="danger" size="sm" onClick={() => setDeleting(vehicle)} aria-label={`Supprimer ${vehicle.plateNumber}`}>
          <Trash2 className="size-4" aria-hidden />
        </Button>
      </div>
    )

  return (
    <>
      <PageHeader
        title="Véhicules"
        description="Flotte de la coopérative : immatriculation, type et capacité."
        actions={
          canEdit && (
            <Button onClick={() => setEditing('new')} disabled={!vehicles.data}>
              <Plus className="size-4" aria-hidden /> Nouveau véhicule
            </Button>
          )
        }
      />
      <SlowServerNotice loading={vehicles.isPending} />

      <Card className="overflow-hidden">
        {vehicles.isError ? (
          <ErrorState error={vehicles.error} onRetry={() => vehicles.refetch()} />
        ) : vehicles.isPending ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-11" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState title="Aucun véhicule" description="Ajoutez le premier véhicule de la flotte." />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                    <th className="px-5 py-3">Véhicule</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3 text-right">Capacité</th>
                    <th className="px-3 py-3 text-right">Courses</th>
                    {canEdit && <th className="px-5 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {list.map((vehicle) => (
                    <tr key={vehicle.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="rounded-lg bg-brand-50 p-2 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                            <Truck className="size-4" aria-hidden />
                          </span>
                          <div>
                            <p className="font-semibold tracking-wide">{vehicle.plateNumber}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{vehicle.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">{VEHICLE_TYPE_LABELS[vehicle.type]}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{tons.format(vehicle.capacityTons)} t</td>
                      <td className="px-3 py-3 text-right tabular-nums">{formatNumber(tripCount.get(vehicle.id) ?? 0)}</td>
                      {canEdit && <td className="px-5 py-3">{actions(vehicle)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
              {list.map((vehicle) => (
                <li key={vehicle.id} className="flex items-center gap-3 px-5 py-4">
                  <span className="rounded-lg bg-brand-50 p-2 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                    <Truck className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold tracking-wide">{vehicle.plateNumber}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {VEHICLE_TYPE_LABELS[vehicle.type]} · {tons.format(vehicle.capacityTons)} t · {tripCount.get(vehicle.id) ?? 0} courses
                    </p>
                  </div>
                  {actions(vehicle)}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'Nouveau véhicule' : `Modifier ${editing?.plateNumber ?? ''}`}
        onClose={() => setEditing(null)}
      >
        <VehicleForm
          key={editing === 'new' ? 'new' : editing?.id}
          vehicle={editing && editing !== 'new' ? editing : undefined}
          suggestedId={nextId('v', list.map((vehicle) => vehicle.id))}
          existingIds={new Set(list.map((vehicle) => vehicle.id))}
          onDone={() => setEditing(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Supprimer le véhicule"
        pending={deleteVehicle.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        Supprimer le véhicule <strong>{deleting?.plateNumber}</strong> ? Cette action est définitive. Un véhicule utilisé par des
        courses ne peut pas être supprimé.
      </ConfirmDialog>
    </>
  )
}
