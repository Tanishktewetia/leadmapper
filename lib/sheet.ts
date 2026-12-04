import type { WorkBook } from 'xlsx'
import type { Lead, SheetData } from './types'

// SheetJS is ~400 kB, so it is only loaded once someone opens a file.
const loadXLSX = () => import('xlsx')

export const ACCEPTED = '.xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt'
const ACCEPTED_RE = /\.(xlsx|xlsm|xls|ods|csv|tsv|txt)$/i

export function isSupportedFile(name: string): boolean {
  return ACCEPTED_RE.test(name)
}

export async function readWorkbook(file: File): Promise<WorkBook> {
  const XLSX = await loadXLSX()
  const isText = /\.(csv|tsv|txt)$/i.test(file.name)
  if (isText) {
    // Decode as UTF-8 ourselves so names in Hindi, Arabic, accents, etc. survive,
    // and keep values exactly as typed (raw) so leading zeros and "+" are kept.
    const text = await file.text()
    return XLSX.read(text, { type: 'string', raw: true })
  }
  return XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true })
}

function cellText(shown: unknown, raw: unknown): string {
  const text = shown == null ? '' : String(shown).trim()
  // Long numbers (phone numbers typed as numbers) can be displayed as 9.18E+11.
  if (typeof raw === 'number' && Number.isInteger(raw) && /e\+?\d+$/i.test(text)) return raw.toFixed(0)
  return text
}

/**
 * Exports often have a title or a blank line above the real headers ("March leads", then the column names).
 * The header row is the first of the top rows that is about as wide as the table and mostly text.
 */
function findHeaderRow(rowCount: number, width: number, text: (i: number, j: number) => string): number {
  const top = Math.min(rowCount, 20)
  const filled = Array.from({ length: top }, (_, i) =>
    Array.from({ length: width }, (_, j) => text(i, j)).filter(Boolean),
  )
  const widest = filled.reduce((max, cells) => Math.max(max, cells.length), 0)
  if (!widest) return -1
  const needed = Math.max(1, Math.ceil(widest * 0.6))
  const isTextRow = (cells: string[]) => cells.filter((c) => !/^[\d\s.,+\-()]+$/.test(c)).length >= cells.length / 2
  const idx = filled.findIndex((cells) => cells.length >= needed && isTextRow(cells))
  return idx >= 0 ? idx : filled.findIndex((cells) => cells.length > 0)
}

export async function parseSheet(wb: WorkBook, name: string): Promise<SheetData> {
  const XLSX = await loadXLSX()
  const ws = wb.Sheets[name]
  const empty: SheetData = { name, headers: [], rows: [] }
  if (!ws || !ws['!ref']) return empty

  const range = XLSX.utils.decode_range(ws['!ref'])
  const base = { header: 1 as const, defval: '', blankrows: true }
  const shown = XLSX.utils.sheet_to_json<unknown[]>(ws, { ...base, raw: false, dateNF: 'yyyy-mm-dd' })
  const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, { ...base, raw: true })
  const text = (i: number, j: number) => cellText(shown[i]?.[j], raw[i]?.[j])

  const width = shown.reduce((max, row) => Math.max(max, row.length), 0)
  const headerIdx = findHeaderRow(shown.length, width, text)
  if (headerIdx < 0) return empty

  // Collect data rows first so we can drop columns that are completely empty.
  const dataRows: { i: number; values: string[] }[] = []
  for (let i = headerIdx + 1; i < shown.length; i++) {
    const values = Array.from({ length: width }, (_, j) => text(i, j))
    if (values.some((v) => v !== '')) dataRows.push({ i, values })
  }
  const keep = Array.from({ length: width }, (_, j) => j).filter(
    (j) => text(headerIdx, j) !== '' || dataRows.some((r) => r.values[j] !== ''),
  )

  const seen = new Map<string, number>()
  const headers = keep.map((j) => {
    const label = text(headerIdx, j) || `Column ${XLSX.utils.encode_col(range.s.c + j)}`
    const n = seen.get(label.toLowerCase()) ?? 0
    seen.set(label.toLowerCase(), n + 1)
    return n ? `${label} (${n + 1})` : label
  })

  const rows: Lead[] = dataRows.map((r, id) => ({
    id,
    sheetRow: range.s.r + r.i + 1,
    values: keep.map((j) => r.values[j]),
  }))

  return { name, headers, rows }
}
