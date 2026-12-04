import { detectNameColumn, detectPhoneColumn } from './detect'
import { defaultTemplate } from './template'
import type { SheetData, Workspace } from './types'

const KEY = 'leadmapper:workspace:v2'

export function createWorkspace(
  fileName: string,
  sheetNames: string[],
  sheet: SheetData,
  countryCode = '91',
): Workspace {
  const phoneCol = detectPhoneColumn(sheet.headers, sheet.rows)
  const nameCol = detectNameColumn(sheet.headers, phoneCol)
  return {
    v: 2,
    fileName,
    sheetNames,
    sheet,
    settings: {
      phoneCol,
      nameCol,
      countryCode,
      template: defaultTemplate(nameCol),
      numbering: 'sheet',
      seqStart: 1,
    },
    contacted: {},
    messages: {},
  }
}

/** Saves progress in this browser. Returns false if the list is too big for localStorage. */
export function saveWorkspace(ws: Workspace): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(ws))
    return true
  } catch {
    return false
  }
}

export function loadWorkspace(): Workspace | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (data?.v !== 2 || !Array.isArray(data.sheet?.rows) || !Array.isArray(data.sheet?.headers)) return null
    return data as Workspace
  } catch {
    return null
  }
}

export function clearSavedWorkspace(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage unavailable (private mode): nothing to clear.
  }
}
