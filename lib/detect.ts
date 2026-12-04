import { looksLikePhone } from './phone'
import type { Lead } from './types'

const STRONG_PHONE =
  /(phone|mobile|mob\b|whats\s*app|wa\s*no|cell|\btel\b|telephone|contact\s*(no|num|number|#)|ph\.?\s*no)/i
const WEAK_PHONE = /(number|contact|\bno\.?\b)/i
const NOT_PHONE = /(name|e-?mail|date|\bid\b|order|invoice|pin|zip|postal|amount|price|qty|gst|pan|aadhaar)/i

/** Picks the phone column from header names and from what the values look like. */
export function detectPhoneColumn(headers: string[], rows: Lead[]): number {
  const sample = rows.slice(0, 200)
  let best = -1
  let bestScore = 0

  headers.forEach((header, j) => {
    const strong = STRONG_PHONE.test(header)
    let score = strong ? 2 : WEAK_PHONE.test(header) ? 0.5 : 0
    if (!strong && NOT_PHONE.test(header)) score -= 1.5

    const values = sample.map((r) => r.values[j]).filter(Boolean)
    if (!values.length) return
    const share = values.filter(looksLikePhone).length / values.length
    if (share < 0.5 && !strong) return

    score += share * 3
    if (score > bestScore) {
      best = j
      bestScore = score
    }
  })
  return best
}

/** Picks a column to use as the lead's name. Returns -1 if nothing fits. */
export function detectNameColumn(headers: string[], phoneCol: number): number {
  const lower = headers.map((h) => h.trim().toLowerCase())
  const exact = ['name', 'full name', 'lead name', 'customer name', 'client name', 'contact name', 'contact person']
  for (const want of exact) {
    const j = lower.indexOf(want)
    if (j >= 0 && j !== phoneCol) return j
  }
  const personal = lower.findIndex(
    (h, j) => j !== phoneCol && /name/.test(h) && !/(company|business|firm|file|user|shop|store|last)/.test(h),
  )
  if (personal >= 0) return personal
  return lower.findIndex((h, j) => j !== phoneCol && /name/.test(h))
}
