export interface Lead {
  /** Position in the parsed list (stable for one file + sheet). */
  id: number
  /** The row number as shown in Excel, so people can find the lead in their sheet. */
  sheetRow: number
  values: string[]
}

export interface SheetData {
  name: string
  headers: string[]
  rows: Lead[]
}

export type Via = 'whatsapp' | 'call' | 'manual'

export interface Contact {
  via: Via
  at: number
}

export interface Settings {
  /** -1 when no phone column is chosen. */
  phoneCol: number
  /** -1 when no name column is chosen. */
  nameCol: number
  countryCode: string
  template: string
  numbering: 'sheet' | 'seq'
  seqStart: number
}

export interface Workspace {
  v: 2
  fileName: string
  sheetNames: string[]
  sheet: SheetData
  settings: Settings
  contacted: Record<number, Contact>
  /** Per-lead message that overrides the template. */
  messages: Record<number, string>
}
