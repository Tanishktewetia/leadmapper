'use client'

import { useCallback, useEffect, useState } from 'react'
import type { WorkBook } from 'xlsx'
import { Landing } from '@/components/Landing'
import { WorkspaceView } from '@/components/WorkspaceView'
import { exportCsv } from '@/lib/export'
import { sampleSheet } from '@/lib/sample'
import { isSupportedFile, parseSheet, readWorkbook } from '@/lib/sheet'
import type { SheetData, Workspace } from '@/lib/types'
import { clearSavedWorkspace, createWorkspace, loadWorkspace, saveWorkspace } from '@/lib/workspace'

const SAMPLE_FILE = 'sample-leads.csv'
const MAX_BYTES = 50 * 1024 * 1024

export default function Home() {
  const [workspace, setWorkspaceState] = useState<Workspace | null>(null)
  const [workbook, setWorkbook] = useState<WorkBook | null>(null)
  const [resume, setResume] = useState<Workspace | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveOk, setSaveOk] = useState(true)

  useEffect(() => setResume(loadWorkspace()), [])

  // Save progress shortly after each change.
  useEffect(() => {
    if (!workspace) return
    const t = setTimeout(() => setSaveOk(saveWorkspace(workspace)), 400)
    return () => clearTimeout(t)
  }, [workspace])

  const setWorkspace = useCallback((update: (w: Workspace) => Workspace) => {
    setWorkspaceState((w) => (w ? update(w) : w))
  }, [])

  // Keep the country code people set last time (but not the one from the sample list).
  const lastCountryCode = () => {
    const prev = workspace ?? resume
    return prev && prev.fileName !== SAMPLE_FILE ? prev.settings.countryCode : '91'
  }

  const start = (fileName: string, sheetNames: string[], sheet: SheetData, countryCode: string) => {
    setWorkspaceState(createWorkspace(fileName, sheetNames, sheet, countryCode))
    setResume(null)
    setError(null)
    window.scrollTo({ top: 0 })
  }

  const openFile = async (file: File) => {
    setError(null)
    if (!isSupportedFile(file.name)) {
      setError(`“${file.name}” isn't a spreadsheet LeadMapper can open. Use an .xlsx, .xls or .csv file.`)
      return
    }
    if (file.size > MAX_BYTES) {
      setError(`“${file.name}” is larger than 50 MB. Split it into smaller files and try again.`)
      return
    }
    setBusy(true)
    try {
      const wb = await readWorkbook(file)
      let sheet: SheetData | null = null
      for (const name of wb.SheetNames) {
        const parsed = await parseSheet(wb, name)
        if (parsed.rows.length) {
          sheet = parsed
          break
        }
      }
      if (!sheet) {
        setError(`No leads found in “${file.name}”. The sheet needs a header row and at least one row below it.`)
        return
      }
      setWorkbook(wb)
      start(file.name, wb.SheetNames, sheet, lastCountryCode())
    } catch (e) {
      console.error(e)
      setError(`Couldn't read “${file.name}”. It may be password-protected or damaged.`)
    } finally {
      setBusy(false)
    }
  }

  const switchSheet = async (name: string) => {
    if (!workbook || !workspace) return
    const sheet = await parseSheet(workbook, name)
    setWorkspaceState(createWorkspace(workspace.fileName, workspace.sheetNames, sheet, workspace.settings.countryCode))
  }

  const openSample = () => {
    setWorkbook(null)
    start(SAMPLE_FILE, ['Leads'], sampleSheet(), '1')
  }

  const goHome = () => {
    if (workspace) setSaveOk(saveWorkspace(workspace))
    setWorkspaceState(null)
    setWorkbook(null)
    setResume(loadWorkspace())
    window.scrollTo({ top: 0 })
  }

  if (workspace) {
    return (
      <WorkspaceView
        workspace={workspace}
        setWorkspace={setWorkspace}
        canSwitchSheet={Boolean(workbook)}
        onSwitchSheet={switchSheet}
        onNewFile={goHome}
        onExport={() => exportCsv(workspace)}
        saveOk={saveOk}
      />
    )
  }

  return (
    <Landing
      busy={busy}
      error={error}
      resume={resume}
      onFile={openFile}
      onSample={openSample}
      onResume={() => {
        if (resume) setWorkspaceState(resume)
      }}
      onDiscardResume={() => {
        clearSavedWorkspace()
        setResume(null)
      }}
      onDismissError={() => setError(null)}
    />
  )
}
