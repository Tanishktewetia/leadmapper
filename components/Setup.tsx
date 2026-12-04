'use client'

import { useId, useRef } from 'react'
import { FIRST_NAME, fillTemplate } from '@/lib/template'
import type { Lead, Settings, SheetData } from '@/lib/types'
import { AlertIcon, LockIcon } from './icons'

interface Props {
  sheet: SheetData
  settings: Settings
  previewLead: Lead | null
  saveOk: boolean
  onChange: (patch: Partial<Settings>) => void
  onResetProgress: () => void
  hasProgress: boolean
}

export function Setup({ sheet, settings, previewLead, saveOk, onChange, onResetProgress, hasProgress }: Props) {
  const id = useId()
  const textarea = useRef<HTMLTextAreaElement>(null)
  const { headers } = sheet

  const variables = [
    ...(settings.nameCol >= 0 && !headers.some((h) => h.toLowerCase() === FIRST_NAME.toLowerCase())
      ? [FIRST_NAME]
      : []),
    ...headers.filter((_, j) => j !== settings.phoneCol),
  ]

  const insertVariable = (name: string) => {
    const el = textarea.current
    const token = `{{${name}}}`
    if (!el) return onChange({ template: settings.template + token })
    const start = el.selectionStart ?? settings.template.length
    const end = el.selectionEnd ?? start
    const next = settings.template.slice(0, start) + token + settings.template.slice(end)
    onChange({ template: next })
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + token.length, start + token.length)
    })
  }

  const preview = previewLead
    ? fillTemplate(settings.template, headers, previewLead.values, settings.nameCol).trim()
    : ''
  const previewName = previewLead
    ? (settings.nameCol >= 0 ? previewLead.values[settings.nameCol] : '') || `row ${previewLead.sheetRow}`
    : ''

  return (
    <div className="card divide-y divide-line">
      <section className="space-y-4 p-5">
        <h2 className="eyebrow">Columns</h2>
        <div>
          <label htmlFor={`${id}-phone`} className="label">
            Phone number column
          </label>
          <select
            id={`${id}-phone`}
            className="select"
            value={settings.phoneCol}
            onChange={(e) => onChange({ phoneCol: Number(e.target.value) })}
          >
            <option value={-1}>Choose a column…</option>
            {headers.map((h, j) => (
              <option key={j} value={j}>
                {h}
              </option>
            ))}
          </select>
          {settings.phoneCol < 0 && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-warn">
              <AlertIcon size={13} /> No phone column found. Pick one to enable WhatsApp and calls.
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-name`} className="label">
            Lead name column
          </label>
          <select
            id={`${id}-name`}
            className="select"
            value={settings.nameCol}
            onChange={(e) => onChange({ nameCol: Number(e.target.value) })}
          >
            <option value={-1}>None</option>
            {headers.map((h, j) => (
              <option key={j} value={j}>
                {h}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="p-5">
        <label htmlFor={`${id}-cc`} className="label">
          Default country code
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-muted">+</span>
          <input
            id={`${id}-cc`}
            className="input pl-6 font-mono"
            inputMode="numeric"
            maxLength={4}
            value={settings.countryCode}
            onChange={(e) => onChange({ countryCode: e.target.value.replace(/\D/g, '') })}
          />
        </div>
        <p className="hint">
          Added to numbers written without one, so 98100 23456 is dialled as +{settings.countryCode || '…'} 98100 23456.
        </p>
      </section>

      <section className="p-5">
        <label htmlFor={`${id}-msg`} className="label">
          WhatsApp message
        </label>
        <textarea
          id={`${id}-msg`}
          ref={textarea}
          rows={4}
          className="input h-auto resize-y py-2.5 leading-relaxed"
          placeholder="Hi {{First name}}, …"
          value={settings.template}
          onChange={(e) => onChange({ template: e.target.value })}
        />
        {variables.length > 0 && (
          <div className="mt-2.5">
            <p className="text-xs text-ink-muted">Insert a field:</p>
            <div className="mt-1.5 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
              {variables.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => insertVariable(v)}
                  className="rounded-md border border-line bg-paper px-2 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent"
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}
        {preview && (
          <div className="mt-4 rounded-lg bg-paper px-3 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Preview · {previewName}</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-ink-soft">{preview}</p>
          </div>
        )}
      </section>

      <section className="p-5">
        <span className="label">Row numbers</span>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-paper p-1" role="radiogroup" aria-label="Row numbers">
          {(
            [
              ['sheet', 'Match the sheet'],
              ['seq', 'Count from…'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              role="radio"
              aria-checked={settings.numbering === value}
              onClick={() => onChange({ numbering: value })}
              className={`h-8 rounded-md text-[13px] font-semibold transition ${
                settings.numbering === value ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {settings.numbering === 'seq' ? (
          <div className="mt-2.5 flex items-center gap-2">
            <label htmlFor={`${id}-start`} className="text-sm text-ink-soft">
              Start at
            </label>
            <input
              id={`${id}-start`}
              type="number"
              min={0}
              className="input h-9 w-24 font-mono"
              value={settings.seqStart}
              onChange={(e) => onChange({ seqStart: Math.max(0, parseInt(e.target.value, 10) || 0) })}
            />
          </div>
        ) : (
          <p className="hint">Numbers match the rows in your spreadsheet, so you can find each lead there.</p>
        )}
      </section>

      <section className="flex items-start gap-2 p-5 text-xs leading-relaxed text-ink-muted">
        <LockIcon size={14} className="mt-0.5 shrink-0" />
        <div>
          {saveOk ? (
            <p>Progress is saved in this browser only.</p>
          ) : (
            <p className="text-warn">This list is too big to save in the browser. Export it before closing the tab.</p>
          )}
          {hasProgress && (
            <button
              onClick={onResetProgress}
              className="mt-1 font-semibold text-ink-soft underline-offset-4 hover:underline"
            >
              Clear contacted marks
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
