'use client'

import { useRef, useState } from 'react'
import { ACCEPTED } from '@/lib/sheet'
import type { Workspace } from '@/lib/types'
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  MessageIcon,
  PhoneIcon,
  SheetIcon,
  SlidersIcon,
  UploadIcon,
  WhatsAppIcon,
  XIcon,
} from './icons'
import { Logo } from './Logo'

interface Props {
  busy: boolean
  error: string | null
  resume: Workspace | null
  onFile: (file: File) => void
  onSample: () => void
  onResume: () => void
  onDiscardResume: () => void
  onDismissError: () => void
}

export function Landing({ busy, error, resume, onFile, onSample, onResume, onDiscardResume, onDismissError }: Props) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <span className="hidden items-center gap-1.5 rounded-full border border-line bg-white/60 px-3 py-1 text-xs font-medium text-ink-soft sm:inline-flex">
          <LockIcon size={13} /> Your file never leaves this browser
        </span>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="grid items-center gap-12 pb-16 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-14">
          <div>
            <p className="eyebrow">Spreadsheet → call list</p>
            <h1 className="mt-4 font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
              Turn a lead sheet into a list you can call.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
              Open an Excel or CSV file. LeadMapper finds the phone numbers, fixes their format, and gives every lead a
              WhatsApp and a call button. Tick leads off as you go.
            </p>

            <div className="mt-8 max-w-xl space-y-3">
              {resume && <ResumeCard resume={resume} onResume={onResume} onDiscard={onDiscardResume} />}
              <DropZone busy={busy} onFile={onFile} />
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-warn/25 bg-warn-soft px-4 py-3 text-sm text-warn"
                >
                  <AlertIcon size={17} className="mt-0.5 shrink-0" />
                  <p className="flex-1">{error}</p>
                  <button
                    onClick={onDismissError}
                    className="shrink-0 rounded p-0.5 hover:bg-warn/10"
                    aria-label="Dismiss"
                  >
                    <XIcon size={15} />
                  </button>
                </div>
              )}
              <p className="text-sm text-ink-muted">
                No file handy?{' '}
                <button onClick={onSample} className="font-semibold text-accent underline-offset-4 hover:underline">
                  Try it with sample leads
                </button>
              </p>
            </div>
          </div>

          <Preview />
        </section>

        <section className="border-t border-line py-14 sm:py-20">
          <p className="eyebrow">How it works</p>
          <div className="mt-8 grid gap-10 md:grid-cols-3 md:gap-8">
            <Step
              n={1}
              icon={<SheetIcon size={20} />}
              title="Open your sheet"
              body="Excel (.xlsx, .xls) or CSV. If the workbook has several tabs, pick the one with your leads."
            />
            <Step
              n={2}
              icon={<SlidersIcon size={20} />}
              title="Check the setup"
              body="The phone column is found for you and numbers get your country code. Write one message and use {{First name}} to personalise it."
            />
            <Step
              n={3}
              icon={<MessageIcon size={20} />}
              title="Work the list"
              body="Message or call each lead in one tap. They're marked as contacted, and your progress is kept if you close the tab."
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>LeadMapper · free and open source</span>
          <span className="flex items-center gap-1.5">
            <LockIcon size={14} /> Files are read on your device. Nothing is uploaded.
          </span>
        </div>
      </footer>
    </div>
  )
}

function DropZone({ busy, onFile }: { busy: boolean; onFile: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) onFile(file)
      }}
      className={`relative rounded-2xl border-2 border-dashed bg-white p-6 transition-colors sm:p-7 ${
        over ? 'border-accent bg-accent-soft' : 'border-ink/15 hover:border-ink/30'
      }`}
    >
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          {busy ? <Spinner /> : <UploadIcon size={22} />}
        </div>
        <div className="flex-1">
          <p className="font-semibold">{busy ? 'Reading your file…' : 'Drop your lead file here'}</p>
          <p className="mt-0.5 text-sm text-ink-muted">.xlsx, .xls or .csv, with a header row</p>
        </div>
        <button onClick={() => input.current?.click()} disabled={busy} className="btn btn-dark w-full sm:w-auto">
          Choose file
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = '' // so choosing the same file again still triggers a change
          if (file) onFile(file)
        }}
      />
    </div>
  )
}

function ResumeCard({
  resume,
  onResume,
  onDiscard,
}: {
  resume: Workspace
  onResume: () => void
  onDiscard: () => void
}) {
  const total = resume.sheet.rows.length
  const done = Object.keys(resume.contacted).length
  return (
    <div className="card flex flex-col gap-4 p-4 shadow-lift sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper text-ink-soft">
          <SheetIcon size={19} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{resume.fileName}</p>
          <p className="text-xs text-ink-muted">
            {done} of {total} contacted · opening a new file replaces it
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={onDiscard} className="btn btn-ghost btn-sm">
          Discard
        </button>
        <button onClick={onResume} className="btn btn-primary btn-sm flex-1 sm:flex-none">
          Continue <ArrowRightIcon size={15} />
        </button>
      </div>
    </div>
  )
}

function Step({ n, icon, title, body }: { n: number; icon: React.ReactNode; title: string; body: string }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink">
          {icon}
        </span>
        <span className="font-mono text-xs text-ink-faint">0{n}</span>
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 leading-relaxed text-ink-soft">{body}</p>
    </div>
  )
}

const PREVIEW = [
  { name: 'Asha Verma', meta: 'Brightline Interiors · Austin', phone: '+1 555 010 0101', done: true },
  { name: 'Daniel Okafor', meta: 'Okafor Builders · Dallas', phone: '+1 555 010 0102', done: true },
  { name: 'Meera Pillai', meta: 'Pillai Dental Care · Houston', phone: '+1 555 010 0103', done: false },
  { name: 'Tom Becker', meta: 'Becker Auto Repair · El Paso', phone: null, done: false },
]

/** A static picture of the workspace, so the page shows what you get before you open a file. */
function Preview() {
  return (
    <div aria-hidden="true" className="relative select-none">
      <div className="absolute -inset-4 -z-10 rounded-[28px] bg-[radial-gradient(ellipse_at_top_right,#DCEFE6,transparent_65%)]" />
      <div className="card overflow-hidden shadow-lift">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <SheetIcon size={16} className="text-ink-muted" /> march-leads.xlsx
          </div>
          <span className="text-xs text-ink-muted">2 of 3 contacted</span>
        </div>
        <div className="h-1 bg-paper">
          <div className="h-full w-2/3 bg-accent" />
        </div>
        <ul>
          {PREVIEW.map((row, i) => (
            <li
              key={row.name}
              className={`flex items-center gap-3 border-b border-line px-5 py-3.5 last:border-0 ${row.done ? 'bg-accent-soft/40' : ''}`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  row.done ? 'border-accent bg-accent text-white' : 'border-ink/20'
                }`}
              >
                {row.done && <CheckIcon size={12} strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-semibold ${row.done ? 'text-ink-muted' : ''}`}>{row.name}</p>
                <p className="truncate text-xs text-ink-muted">{row.meta}</p>
              </div>
              {row.phone ? (
                <>
                  <span className="hidden font-mono text-xs text-ink-soft sm:block">{row.phone}</span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-md ${i === 2 ? 'bg-accent text-white' : 'bg-paper text-ink-muted'}`}
                  >
                    <WhatsAppIcon size={15} />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-muted">
                    <PhoneIcon size={14} />
                  </span>
                </>
              ) : (
                <span className="rounded-md bg-warn-soft px-2 py-1 text-xs font-medium text-warn">No valid number</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative -mt-3 ml-6 mr-10 hidden rounded-xl border border-line bg-white px-4 py-3 shadow-lift sm:block">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Message to Meera</p>
        <p className="mt-1 text-sm">
          Hi <span className="rounded bg-accent-soft px-0.5 font-medium text-accent">Meera</span>, thanks for reaching
          out on Instagram…
        </p>
      </div>
    </div>
  )
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="animate-spin" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
