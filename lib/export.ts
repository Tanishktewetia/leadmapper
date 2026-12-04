import { normalizePhone } from './phone'
import { fillTemplate } from './template'
import type { Workspace } from './types'

const VIA_LABEL = { whatsapp: 'WhatsApp', call: 'Call', manual: 'Marked by hand' } as const

/** Downloads the list as CSV with the cleaned number, status and message added. */
export async function exportCsv(ws: Workspace): Promise<void> {
  const XLSX = await import('xlsx')
  const { sheet, settings, contacted, messages } = ws

  const header = [...sheet.headers, 'WhatsApp number', 'Status', 'Contacted via', 'Contacted at', 'Message']
  const body = sheet.rows.map((lead) => {
    const phone = settings.phoneCol >= 0 ? normalizePhone(lead.values[settings.phoneCol], settings.countryCode) : null
    const c = contacted[lead.id]
    const message = messages[lead.id] ?? fillTemplate(settings.template, sheet.headers, lead.values, settings.nameCol)
    return [
      ...lead.values,
      phone?.ok ? `+${phone.e164}` : '',
      c ? 'Contacted' : phone?.ok ? 'To contact' : 'No valid number',
      c ? VIA_LABEL[c.via] : '',
      c ? new Date(c.at).toLocaleString() : '',
      message.trim(),
    ]
  })

  const csv = XLSX.utils.sheet_to_csv(XLSX.utils.aoa_to_sheet([header, ...body]))
  // The BOM makes Excel open the file as UTF-8.
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${ws.fileName.replace(/\.[^.]+$/, '')}-leads.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
