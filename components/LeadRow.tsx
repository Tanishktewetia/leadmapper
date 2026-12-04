'use client'

import { memo } from 'react'
import { whatsappUrl, type PhoneResult } from '@/lib/phone'
import type { Contact, Lead, Via } from '@/lib/types'
import { CheckIcon, ChevronDownIcon, PhoneIcon, WhatsAppIcon } from './icons'

interface Props {
  lead: Lead
  number: number
  title: string
  subtitle: string
  headers: string[]
  phoneCol: number
  phone: PhoneResult
  message: string
  hasCustomMessage: boolean
  contact: Contact | undefined
  open: boolean
  onToggleOpen: (id: number) => void
  onContacted: (id: number, via: Via) => void
  onToggleContacted: (id: number) => void
  onMessage: (id: number, text: string | null) => void
}

const VIA = { whatsapp: 'WhatsApp', call: 'call', manual: 'marked' } as const

function when(at: number): string {
  const d = new Date(at)
  const today = new Date().toDateString() === d.toDateString()
  return today
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export const LeadRow = memo(function LeadRow(p: Props) {
  const { lead, phone, contact, open } = p
  const done = Boolean(contact)

  return (
    <li className={`border-b border-line last:border-0 ${done ? 'bg-accent-soft/35' : ''}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-3.5 md:flex-nowrap md:px-5">
        <button
          onClick={() => p.onToggleContacted(lead.id)}
          aria-pressed={done}
          aria-label={done ? `Mark ${p.title} as not contacted` : `Mark ${p.title} as contacted`}
          title={done ? 'Contacted. Click to undo' : 'Mark as contacted'}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors ${
            done
              ? 'border-accent bg-accent text-white'
              : 'border-ink/20 text-transparent hover:border-accent hover:text-accent/50'
          }`}
        >
          <CheckIcon size={13} strokeWidth={3} />
        </button>

        <span
          className="hidden w-9 shrink-0 font-mono text-xs text-ink-faint md:block"
          title={`Row ${lead.sheetRow} in your sheet`}
        >
          {p.number}
        </span>

        <button onClick={() => p.onToggleOpen(lead.id)} className="min-w-0 flex-1 text-left" aria-expanded={open}>
          <span className={`block truncate font-semibold ${done ? 'text-ink-soft' : ''}`}>{p.title}</span>
          <span className="block truncate text-[13px] text-ink-muted">
            {contact ? (
              <span className="font-medium text-accent">
                Contacted{contact.via === 'manual' ? '' : ` by ${VIA[contact.via]}`} · {when(contact.at)}
              </span>
            ) : (
              p.subtitle || ' '
            )}
          </span>
        </button>

        {/* On phones the number and buttons share a second line; from md up they are table columns. */}
        <div className="flex w-full items-center gap-3 pl-10 md:contents">
          <div className="min-w-0 flex-1 md:w-40 md:flex-none md:shrink-0">
            {phone.ok ? (
              <span className="font-mono text-[13px] text-ink-soft">{phone.display}</span>
            ) : phone.reason === 'no-column' ? (
              <span className="text-[13px] text-ink-faint">–</span>
            ) : (
              <span
                className="inline-flex max-w-full items-center truncate rounded-md bg-warn-soft px-2 py-0.5 text-xs font-medium text-warn"
                title={phone.raw ? `"${phone.raw}" is not a usable phone number` : 'This lead has no phone number'}
              >
                {phone.reason === 'empty' ? 'No number' : `Invalid: ${phone.raw}`}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 md:ml-auto">
            {phone.ok && (
              <>
                <a
                  href={whatsappUrl(phone.e164, p.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => p.onContacted(lead.id, 'whatsapp')}
                  className="btn btn-primary btn-sm"
                  aria-label={`WhatsApp ${p.title}`}
                >
                  <WhatsAppIcon size={15} />
                  <span className="hidden xl:inline">WhatsApp</span>
                </a>
                <a
                  href={`tel:+${phone.e164}`}
                  onClick={() => p.onContacted(lead.id, 'call')}
                  className="btn btn-outline btn-sm"
                  aria-label={`Call ${p.title}`}
                >
                  <PhoneIcon size={14} />
                  <span className="hidden xl:inline">Call</span>
                </a>
              </>
            )}
            <button
              onClick={() => p.onToggleOpen(lead.id)}
              className="btn btn-ghost btn-sm w-9 px-0"
              aria-label={open ? 'Hide details' : 'Show details'}
              aria-expanded={open}
            >
              <ChevronDownIcon size={17} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="grid gap-6 border-t border-dashed border-line px-4 pb-5 pt-4 md:px-5 md:pl-[5.75rem] xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <dl className="grid grid-cols-[minmax(6rem,auto)_minmax(0,1fr)] content-start gap-x-5 gap-y-1.5 text-sm">
            {p.headers.map((h, j) => (
              <div key={j} className="contents">
                <dt className="max-w-[10rem] truncate text-ink-muted">{h}</dt>
                <dd className={`min-w-0 break-words ${j === p.phoneCol ? 'font-mono text-[13px]' : ''}`}>
                  {lead.values[j] || <span className="text-ink-faint">–</span>}
                </dd>
              </div>
            ))}
            <dt className="text-ink-muted">Sheet row</dt>
            <dd className="font-mono text-[13px]">{lead.sheetRow}</dd>
          </dl>

          {phone.ok && (
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor={`msg-${lead.id}`} className="label">
                  Message to {p.title}
                </label>
                {p.hasCustomMessage && (
                  <button
                    onClick={() => p.onMessage(lead.id, null)}
                    className="text-xs font-semibold text-accent underline-offset-4 hover:underline"
                  >
                    Use template
                  </button>
                )}
              </div>
              <textarea
                id={`msg-${lead.id}`}
                rows={4}
                className="input h-auto resize-y py-2.5 leading-relaxed"
                value={p.message}
                onChange={(e) => p.onMessage(lead.id, e.target.value)}
              />
              <p className="hint">
                {p.hasCustomMessage
                  ? 'Custom message for this lead only.'
                  : 'From your template. Edit to customise for this lead.'}
              </p>
            </div>
          )}
        </div>
      )}
    </li>
  )
})
