'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { normalizePhone, type PhoneResult } from '@/lib/phone'
import { fillTemplate } from '@/lib/template'
import type { Settings, Via, Workspace } from '@/lib/types'
import { AlertIcon, DownloadIcon, SearchIcon, SheetIcon, SlidersIcon, UploadIcon, XIcon } from './icons'
import { LeadRow } from './LeadRow'
import { Logo } from './Logo'
import { Setup } from './Setup'

type Filter = 'all' | 'todo' | 'done' | 'invalid'
const PAGE = 100
const NO_COLUMN: PhoneResult = { ok: false, reason: 'no-column', raw: '' }
// "S.No", "Sr. No", "#"… just repeat the row number, so they are left out of the summary line.
const SERIAL_HEADER = /^(s\.?\s*no\.?|sr\.?\s*no\.?|sl\.?\s*no\.?|serial(\s*no\.?)?|#|no\.?)$/i

interface Props {
  workspace: Workspace
  setWorkspace: (update: (w: Workspace) => Workspace) => void
  canSwitchSheet: boolean
  onSwitchSheet: (name: string) => void
  onNewFile: () => void
  onExport: () => void
  saveOk: boolean
}

export function WorkspaceView({
  workspace,
  setWorkspace,
  canSwitchSheet,
  onSwitchSheet,
  onNewFile,
  onExport,
  saveOk,
}: Props) {
  const { sheet, settings, contacted, messages } = workspace
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [limit, setLimit] = useState(PAGE)
  const [openId, setOpenId] = useState<number | null>(null)
  const [setupOpen, setSetupOpen] = useState(false)

  const leads = useMemo(
    () =>
      sheet.rows.map((lead) => ({
        lead,
        phone:
          settings.phoneCol >= 0 ? normalizePhone(lead.values[settings.phoneCol], settings.countryCode) : NO_COLUMN,
      })),
    [sheet.rows, settings.phoneCol, settings.countryCode],
  )

  const counts = useMemo(() => {
    let reachable = 0
    let done = 0
    let todo = 0
    for (const { lead, phone } of leads) {
      if (phone.ok) reachable++
      if (contacted[lead.id]) done++
      else if (phone.ok) todo++
    }
    return { all: leads.length, reachable, done, todo, invalid: leads.length - reachable }
  }, [leads, contacted])

  const q = query.trim().toLowerCase()
  const visible = useMemo(() => {
    const qDigits = q.replace(/\D/g, '')
    return leads.filter(({ lead, phone }) => {
      const done = Boolean(contacted[lead.id])
      if (filter === 'todo' && (done || !phone.ok)) return false
      if (filter === 'done' && !done) return false
      if (filter === 'invalid' && phone.ok) return false
      if (!q) return true
      return (
        lead.values.some((v) => v.toLowerCase().includes(q)) ||
        (qDigits.length >= 3 && phone.ok && phone.e164.includes(qDigits))
      )
    })
  }, [leads, contacted, filter, q])

  useEffect(() => setLimit(PAGE), [q, filter])

  // Stable callbacks so rows that didn't change don't re-render.
  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setWorkspace((w) => ({ ...w, settings: { ...w.settings, ...patch } })),
    [setWorkspace],
  )
  const markContacted = useCallback(
    (id: number, via: Via) =>
      setWorkspace((w) => ({ ...w, contacted: { ...w.contacted, [id]: { via, at: Date.now() } } })),
    [setWorkspace],
  )
  const toggleContacted = useCallback(
    (id: number) =>
      setWorkspace((w) => {
        const next = { ...w.contacted }
        if (next[id]) delete next[id]
        else next[id] = { via: 'manual', at: Date.now() }
        return { ...w, contacted: next }
      }),
    [setWorkspace],
  )
  const setMessage = useCallback(
    (id: number, text: string | null) =>
      setWorkspace((w) => {
        const next = { ...w.messages }
        if (text === null) delete next[id]
        else next[id] = text
        return { ...w, messages: next }
      }),
    [setWorkspace],
  )
  const toggleOpen = useCallback((id: number) => setOpenId((cur) => (cur === id ? null : id)), [])
  const resetProgress = useCallback(() => {
    if (window.confirm('Clear all contacted marks for this list?')) setWorkspace((w) => ({ ...w, contacted: {} }))
  }, [setWorkspace])

  const previewLead = leads.find((l) => l.phone.ok)?.lead ?? sheet.rows[0] ?? null
  const progress = counts.reachable ? Math.round((counts.done / Math.max(counts.reachable, counts.done)) * 100) : 0
  const otherCols = sheet.headers
    .map((_, j) => j)
    .filter((j) => j !== settings.phoneCol && j !== settings.nameCol && !SERIAL_HEADER.test(sheet.headers[j].trim()))

  const titleFor = (values: string[]) => {
    if (settings.nameCol >= 0 && values[settings.nameCol]) return values[settings.nameCol]
    const first = otherCols.find((j) => values[j])
    return first !== undefined ? values[first] : 'Unnamed lead'
  }
  const subtitleFor = (values: string[], title: string) =>
    otherCols
      .map((j) => values[j])
      .filter((v) => v && v !== title)
      .slice(0, 3)
      .join(' · ')

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'todo', label: 'To contact', count: counts.todo },
    { key: 'done', label: 'Contacted', count: counts.done },
    { key: 'invalid', label: 'No valid number', count: counts.invalid },
  ]

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <button onClick={onNewFile} className="shrink-0" aria-label="LeadMapper home">
            <Logo />
          </button>
          <span className="hidden h-6 w-px bg-line sm:block" />
          <div className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
            <SheetIcon size={16} className="shrink-0 text-ink-muted" />
            <span className="truncate font-semibold" title={workspace.fileName}>
              {workspace.fileName}
            </span>
            {canSwitchSheet && workspace.sheetNames.length > 1 ? (
              <select
                aria-label="Sheet"
                className="select h-8 w-auto max-w-[12rem] text-[13px]"
                value={sheet.name}
                onChange={(e) => onSwitchSheet(e.target.value)}
              >
                {workspace.sheetNames.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            ) : (
              workspace.sheetNames.length > 1 && <span className="truncate text-ink-muted">· {sheet.name}</span>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={onNewFile} className="btn btn-ghost btn-sm">
              <UploadIcon size={15} />
              <span className="hidden sm:inline">Open another file</span>
            </button>
            <button onClick={onExport} className="btn btn-dark btn-sm">
              <DownloadIcon size={15} />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">Export</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:py-8">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          <button
            onClick={() => setSetupOpen((o) => !o)}
            aria-expanded={setupOpen}
            className="card flex w-full items-center gap-3 px-4 py-3 text-left lg:hidden"
          >
            <SlidersIcon size={17} className="text-ink-muted" />
            <span className="flex-1 text-sm">
              <span className="font-semibold">Setup</span>
              <span className="text-ink-muted">
                {' '}
                · {settings.phoneCol >= 0 ? sheet.headers[settings.phoneCol] : 'no phone column'} · +
                {settings.countryCode || '–'}
              </span>
            </span>
            <span className="text-xs font-semibold text-accent">{setupOpen ? 'Done' : 'Edit'}</span>
          </button>
          <div className={`${setupOpen ? 'mt-3 block' : 'hidden'} lg:mt-0 lg:block`}>
            <Setup
              sheet={sheet}
              settings={settings}
              previewLead={previewLead}
              saveOk={saveOk}
              onChange={updateSettings}
              onResetProgress={resetProgress}
              hasProgress={counts.done > 0}
            />
          </div>
        </aside>

        <main className="min-w-0 space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Progress</p>
                <p className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {counts.done}
                  <span className="text-ink-faint"> / {counts.reachable}</span>
                  <span className="ml-2 align-middle text-base font-semibold text-ink-muted">contacted</span>
                </p>
              </div>
              <dl className="flex gap-6 text-sm sm:gap-8">
                <Stat label="Leads" value={counts.all} />
                <Stat label="Left to contact" value={counts.todo} />
                <Stat label="No valid number" value={counts.invalid} warn={counts.invalid > 0} />
              </dl>
            </div>
            <div
              className="mt-5 h-2 overflow-hidden rounded-full bg-paper"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Leads contacted"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>

          {settings.phoneCol < 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-warn/25 bg-warn-soft px-4 py-3 text-sm text-warn">
              <AlertIcon size={17} className="mt-0.5 shrink-0" />
              <p>
                We couldn&apos;t tell which column has phone numbers. Choose it under{' '}
                <strong>Setup → Phone number column</strong>.
              </p>
            </div>
          )}

          <section className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line p-3 sm:p-4 xl:flex-row xl:items-center">
              <div className="relative xl:w-72">
                <SearchIcon
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, number, city…"
                  aria-label="Search leads"
                  className="input pl-9 pr-9"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-faint hover:text-ink"
                    aria-label="Clear search"
                  >
                    <XIcon size={14} />
                  </button>
                )}
              </div>
              <div
                className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 xl:ml-auto"
                role="tablist"
                aria-label="Filter leads"
              >
                {filters.map((f) => (
                  <button
                    key={f.key}
                    role="tab"
                    aria-selected={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className={`flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-[13px] font-semibold transition-colors ${
                      filter === f.key ? 'bg-ink text-white' : 'text-ink-soft hover:bg-paper'
                    }`}
                  >
                    {f.label}
                    <span
                      className={`rounded-md px-1.5 py-px font-mono text-[11px] ${
                        filter === f.key ? 'bg-white/15 text-white' : 'bg-paper text-ink-muted'
                      }`}
                    >
                      {f.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden items-center gap-4 border-b border-line bg-paper/60 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint md:flex">
              <span className="w-6" />
              <span className="w-9">#</span>
              <span className="flex-1">Lead</span>
              <span className="w-40">Phone</span>
              <span className="w-[7.5rem] text-right xl:w-[13.5rem]">Reach out</span>
            </div>

            {visible.length === 0 ? (
              <EmptyState
                query={query}
                filter={filter}
                onReset={() => {
                  setQuery('')
                  setFilter('all')
                }}
              />
            ) : (
              <ul>
                {visible.slice(0, limit).map(({ lead, phone }) => {
                  const title = titleFor(lead.values)
                  const custom = messages[lead.id]
                  return (
                    <LeadRow
                      key={lead.id}
                      lead={lead}
                      number={settings.numbering === 'sheet' ? lead.sheetRow : settings.seqStart + lead.id}
                      title={title}
                      subtitle={subtitleFor(lead.values, title)}
                      headers={sheet.headers}
                      phoneCol={settings.phoneCol}
                      phone={phone}
                      message={custom ?? fillTemplate(settings.template, sheet.headers, lead.values, settings.nameCol)}
                      hasCustomMessage={custom !== undefined}
                      contact={contacted[lead.id]}
                      open={openId === lead.id}
                      onToggleOpen={toggleOpen}
                      onContacted={markContacted}
                      onToggleContacted={toggleContacted}
                      onMessage={setMessage}
                    />
                  )
                })}
              </ul>
            )}

            {visible.length > limit && (
              <div className="border-t border-line p-4 text-center">
                <button onClick={() => setLimit((l) => l + PAGE)} className="btn btn-outline btn-sm">
                  Show more ({visible.length - limit} left)
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}

function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className={`mt-0.5 font-mono text-lg font-semibold ${warn ? 'text-warn' : ''}`}>{value}</dd>
    </div>
  )
}

function EmptyState({ query, filter, onReset }: { query: string; filter: Filter; onReset: () => void }) {
  const message = query
    ? `No leads match “${query}”.`
    : filter === 'todo'
      ? 'Everyone with a valid number has been contacted. Nice work.'
      : filter === 'done'
        ? 'No one contacted yet. Use the WhatsApp or Call buttons, or tick a lead by hand.'
        : filter === 'invalid'
          ? 'Every lead has a usable phone number.'
          : 'This sheet has no leads.'
  return (
    <div className="px-6 py-14 text-center">
      <p className="text-ink-soft">{message}</p>
      {(query || filter !== 'all') && (
        <button onClick={onReset} className="btn btn-ghost btn-sm mt-3">
          Show all leads
        </button>
      )}
    </div>
  )
}
