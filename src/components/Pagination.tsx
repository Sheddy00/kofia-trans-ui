import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './ui'

export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  const first = page * pageSize + 1
  const last = Math.min(total, (page + 1) * pageSize)

  return (
    <nav className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-sm dark:border-slate-800" aria-label="Pagination">
      <span className="text-slate-500 dark:text-slate-400">
        {first}–{last} sur {total}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => onChange(page - 1)} disabled={page === 0} aria-label="Page précédente">
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <span className="min-w-16 text-center tabular-nums">
          {page + 1} / {pages}
        </span>
        <Button variant="secondary" size="sm" onClick={() => onChange(page + 1)} disabled={page >= pages - 1} aria-label="Page suivante">
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
