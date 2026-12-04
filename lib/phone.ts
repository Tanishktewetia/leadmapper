export type PhoneResult =
  { ok: true; e164: string; display: string } | { ok: false; reason: 'empty' | 'invalid' | 'no-column'; raw: string }

// A cell can hold several numbers ("98100 23456 / 98100 23457"): we use the first one.
const SEPARATORS = /\s*(?:[/,;|\n]|\bor\b|&)\s*/i

function firstNumber(raw: string): string {
  return (
    raw
      .split(SEPARATORS)
      .find((part) => /\d/.test(part))
      ?.trim() ?? ''
  )
}

/**
 * Turns whatever is in the phone cell into international digits (no "+"),
 * which is what wa.me and tel: links need.
 *
 * - "+44 7911 123456"  → kept as is (has a +)
 * - "0044 7911 123456" → 00 prefix dropped
 * - "098100 23456"     → leading 0 dropped, country code added
 * - "98100 23456"      → country code added (10 digits or fewer)
 * - "919810023456"     → longer than 10 digits, assumed to include a country code
 */
export function normalizePhone(value: string | undefined, countryCode: string): PhoneResult {
  const raw = (value ?? '').trim()
  if (!raw) return { ok: false, reason: 'empty', raw }

  const main = firstNumber(raw).replace(/\s*(?:ext\.?|x|#)\s*\d+$/i, '')
  if (!main) return { ok: false, reason: 'invalid', raw }

  const cc = countryCode.replace(/\D/g, '')
  let digits = main.replace(/\D/g, '')

  if (!main.startsWith('+')) {
    if (digits.startsWith('00')) digits = digits.slice(2)
    else if (digits.startsWith('0')) digits = cc + digits.replace(/^0+/, '')
    else if (digits.length <= 10) digits = cc + digits
  }

  if (digits.length < 8 || digits.length > 15) return { ok: false, reason: 'invalid', raw }
  return { ok: true, e164: digits, display: formatDisplay(digits, cc) }
}

function formatDisplay(digits: string, cc: string): string {
  if (!cc || !digits.startsWith(cc) || digits.length - cc.length < 6) return `+${digits}`
  const rest = digits.slice(cc.length)
  let grouped: string
  if (rest.length === 10) {
    grouped =
      cc === '1' ? `${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6)}` : `${rest.slice(0, 5)} ${rest.slice(5)}`
  } else {
    grouped = rest.match(/.{1,4}/g)?.join(' ') ?? rest
  }
  return `+${cc} ${grouped}`
}

/** Used to guess which column holds phone numbers. */
export function looksLikePhone(value: string): boolean {
  const part = firstNumber(value)
  const digits = part.replace(/\D/g, '')
  const compact = part.replace(/[\s\-().+]/g, '')
  return digits.length >= 7 && digits.length <= 15 && digits.length / Math.max(compact.length, 1) >= 0.8
}

export function whatsappUrl(e164: string, message: string): string {
  const text = message.trim()
  return `https://wa.me/${e164}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
