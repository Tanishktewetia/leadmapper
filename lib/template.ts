export const FIRST_NAME = 'First name'

function tidyName(value: string): string {
  // "RAHUL SHARMA" or "rahul" → "Rahul"
  if (value === value.toUpperCase() || value === value.toLowerCase()) {
    return value.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (m) => m.toUpperCase())
  }
  return value
}

/**
 * Fills {{Column name}} placeholders with the lead's values.
 * {{First name}} is the first word of the name column, unless the sheet has its own "First name" column.
 */
export function fillTemplate(template: string, headers: string[], values: string[], nameCol: number): string {
  const filled = template.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (match, key: string) => {
    const k = key.toLowerCase()
    const j = headers.findIndex((h) => h.toLowerCase() === k)
    if (j >= 0) return values[j] ?? ''
    if (k === FIRST_NAME.toLowerCase()) {
      return nameCol >= 0 ? tidyName((values[nameCol] ?? '').split(/\s+/)[0] ?? '') : ''
    }
    return match
  })
  // "Hi , thanks" → "Hi, thanks" when a value was empty.
  return filled.replace(/[ \t]+([,.!?])/g, '$1')
}

export function defaultTemplate(nameCol: number): string {
  return nameCol >= 0 ? `Hi {{${FIRST_NAME}}}, ` : 'Hi, '
}
