import type { SheetData } from './types'

// All numbers are in the 555-01xx range, which is reserved for fiction,
// so trying the WhatsApp or Call buttons on sample data never reaches a real person.
const ROWS: string[][] = [
  ['Asha Verma', '+1 (555) 010-0101', 'Brightline Interiors', 'Austin', 'Website form', 'Wants a quote for 2 rooms'],
  ['DANIEL OKAFOR', '+1 555 010 0102', 'Okafor Builders', 'Dallas', 'Referral', ''],
  ['Meera Pillai', '001 555 010 0103', 'Pillai Dental Care', 'Houston', 'Instagram', 'Call after 5 pm'],
  ['Lucas Moreau', '+1-555-010-0104', 'Moreau Bakery', 'San Antonio', 'Walk-in', ''],
  ['Fatima Khan', '+1 555.010.0105', '', 'Austin', 'Website form', 'Asked about pricing'],
  ['Tom Becker', 'call later', 'Becker Auto Repair', 'El Paso', 'Trade show', 'No number yet'],
  [
    'Priya Nair',
    '+1 (555) 010-0107 / +1 (555) 010-0117',
    'Nair & Co. Accounting',
    'Plano',
    'Referral',
    'Two numbers in one cell',
  ],
  ['Carlos Ruiz', '+15550100108', 'Ruiz Landscaping', 'Laredo', 'Google Ads', ''],
  ['Hannah Lee', '+1 555 010 0109', 'Lee Yoga Studio', 'Austin', 'Instagram', 'Prefers WhatsApp'],
  ['Omar Haddad', '', 'Haddad Imports', 'Irving', 'Trade show', ''],
  ['Grace Kim', '+1 (555) 010-0111', 'Kim Florist', 'Dallas', 'Website form', ''],
  ['Ravi Shah', '+1 555 010 0112', 'Shah Pharmacy', 'Houston', 'Referral', 'Follow up next week'],
]

export function sampleSheet(): SheetData {
  return {
    name: 'Leads',
    headers: ['Name', 'Phone', 'Company', 'City', 'Source', 'Notes'],
    rows: ROWS.map((values, id) => ({ id, sheetRow: id + 2, values })),
  }
}
