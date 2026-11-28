import { CalendarDays, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useDeleteDriver, useDriverStatistics, useDrivers } from '../api/hooks'
import type { Driver } from '../api/types'
import { useCanEdit } from '../auth/useAuth'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DriverForm } from '../components/DriverForm'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { Button, Card, EmptyState, ErrorState, PageHeader, Skeleton, SlowServerNotice } from '../components/ui'
import { errorMessage } from '../lib/errors'
import { LICENSE_LABELS, nextId } from '../lib/fleet'
import { formatAriary, formatDate, formatKm, initials } from '../lib/format'

function DriverCard({ driver, canEdit, onEdit, onDelete }: {
  driver: Driver
  canEdit: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const stats = useDriverStatistics(driver.id)

  return (
    <Card className="group relative p-5 transition hover:border-brand-500/50 hover:shadow-md">
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
          {initials(driver.name)}
        </span>
        <div className="min-w-0 flex-1">
          <Link to={`/drivers/${driver.id}`} className="block truncate font-semibold after:absolute after:inset-0">
            {driver.name}
          </Link>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-slate-500 dark:text-slate-400">
            <span>{driver.id}</span>
            <span className="rounded bg-slate-100 px-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {LICENSE_LABELS[driver.licenseCategory]}
            </span>
          </p>
        </div>
        {canEdit ? (
          <div className="relative z-10 flex gap-1">
            <Button variant="ghost" size="sm" onClick={onEdit} aria-label={`Modifier ${driver.name}`}>
              <Pencil className="size-4" aria-hidden />
            </Button>
            <Button variant="danger" size="sm" onClick={onDelete} aria-label={`Supprimer ${driver.name}`}>
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        ) : (
          <ChevronRight className="size-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" aria-hidden />
        )}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <CalendarDays className="size-3.5" aria-hidden /> Affilié le {formatDate(driver.affiliationDate)}
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
        {stats.isPending ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-10" />)
        ) : stats.isError ? (
          <p className="col-span-3 text-sm text-red-600 dark:text-red-400">Statistiques indisponibles</p>
        ) : (
          <>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Courses</dt>
              <dd className="mt-1 font-semibold tabular-nums">{stats.data.completedTrips}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Distance</dt>
              <dd className="mt-1 font-semibold tabular-nums">{formatKm(stats.data.totalDistanceKm)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Prix / km</dt>
              <dd className="mt-1 font-semibold tabular-nums">{formatAriary(Math.round(stats.data.averagePricePerKm))}</dd>
            </div>
          </>
        )}
      </dl>
    </Card>
  )
}

export function DriversPage() {
  const drivers = useDrivers()
  const canEdit = useCanEdit()
  const deleteDriver = useDeleteDriver()
  const notify = useToast()
  const [editing, setEditing] = useState<Driver | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Driver | null>(null)
  const list = useMemo(() => drivers.data ?? [], [drivers.data])

  const confirmDelete = () => {
    if (!deleting) return
    deleteDriver.mutate(deleting.id, {
      onSuccess: () => notify('success', `Chauffeur ${deleting.name} supprimé`),
      onError: (error) => notify('error', errorMessage(error)),
      onSettled: () => setDeleting(null),
    })
  }

  return (
    <>
      <PageHeader
        title="Chauffeurs"
        description="Chauffeurs affiliés à la coopérative et leurs performances (courses terminées)."
        actions={
          canEdit && (
            <Button onClick={() => setEditing('new')} disabled={!drivers.data}>
              <Plus className="size-4" aria-hidden /> Nouveau chauffeur
            </Button>
          )
        }
      />
      <SlowServerNotice loading={drivers.isPending} />
      {drivers.isError ? (
        <Card>
          <ErrorState error={drivers.error} onRetry={() => drivers.refetch()} />
        </Card>
      ) : drivers.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <Card>
          <EmptyState title="Aucun chauffeur" description="Ajoutez le premier chauffeur de la coopérative." />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((driver) => (
            <DriverCard
              key={driver.id}
              driver={driver}
              canEdit={canEdit}
              onEdit={() => setEditing(driver)}
              onDelete={() => setDeleting(driver)}
            />
          ))}
        </div>
      )}

      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'Nouveau chauffeur' : `Modifier ${editing?.name ?? ''}`}
        onClose={() => setEditing(null)}
      >
        <DriverForm
          key={editing === 'new' ? 'new' : editing?.id}
          driver={editing && editing !== 'new' ? editing : undefined}
          suggestedId={nextId('d', list.map((driver) => driver.id))}
          existingIds={new Set(list.map((driver) => driver.id))}
          onDone={() => setEditing(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Supprimer le chauffeur"
        pending={deleteDriver.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        Supprimer <strong>{deleting?.name}</strong> ? Cette action est définitive. Un chauffeur qui a encore des courses ne peut
        pas être supprimé.
      </ConfirmDialog>
    </>
  )
}
