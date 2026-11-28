import { useState, type FormEvent } from 'react'
import { useUpsertDriver } from '../api/hooks'
import type { Driver, LicenseCategory } from '../api/types'
import { errorMessage } from '../lib/errors'
import { LICENSE_LABELS } from '../lib/fleet'
import { toIsoDate } from '../lib/period'
import { useToast } from './Toast'
import { Button, Field, inputClass } from './ui'

type Errors = Partial<Record<'id' | 'name' | 'affiliationDate', string>>

export function DriverForm({
  driver,
  suggestedId,
  existingIds,
  onDone,
}: {
  driver?: Driver
  suggestedId: string
  existingIds: Set<string>
  onDone: () => void
}) {
  const editing = Boolean(driver)
  const [id, setId] = useState(driver?.id ?? suggestedId)
  const [name, setName] = useState(driver?.name ?? '')
  const [licenseCategory, setLicenseCategory] = useState<LicenseCategory>(driver?.licenseCategory ?? 'C')
  const [affiliationDate, setAffiliationDate] = useState(() => driver?.affiliationDate ?? toIsoDate(new Date()))
  const [errors, setErrors] = useState<Errors>({})
  const upsert = useUpsertDriver()
  const notify = useToast()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found: Errors = {}
    if (!id.trim() || id.trim().length > 20) found.id = '1 à 20 caractères'
    else if (!editing && existingIds.has(id.trim())) found.id = 'Cet identifiant existe déjà'
    if (!name.trim()) found.name = 'Nom requis'
    if (!affiliationDate) found.affiliationDate = "Date d'affiliation requise"
    setErrors(found)
    if (Object.keys(found).length) return

    upsert.mutate(
      { driverId: id.trim(), body: { name: name.trim(), licenseCategory, affiliationDate } },
      {
        onSuccess: () => {
          notify('success', editing ? `Chauffeur ${name.trim()} mis à jour` : `Chauffeur ${name.trim()} ajouté`)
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
        <Field label="Nom complet" error={errors.name}>
          <input className={inputClass} value={name} placeholder="Rakoto Jean" onChange={(e) => { setName(e.target.value); clear('name') }} />
        </Field>
        <Field label="Catégorie de permis">
          <select className={inputClass} value={licenseCategory} onChange={(e) => setLicenseCategory(e.target.value as LicenseCategory)}>
            {(Object.keys(LICENSE_LABELS) as LicenseCategory[]).map((category) => (
              <option key={category} value={category}>
                {LICENSE_LABELS[category]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date d'affiliation" error={errors.affiliationDate}>
          <input
            type="date"
            className={inputClass}
            value={affiliationDate}
            onChange={(e) => { setAffiliationDate(e.target.value); clear('affiliationDate') }}
          />
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onDone}>
          Annuler
        </Button>
        <Button type="submit" disabled={upsert.isPending}>
          {upsert.isPending ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Ajouter le chauffeur'}
        </Button>
      </div>
    </form>
  )
}
