export const SPECIES = [
  { value: 'DOG', label: 'Dog' },
  { value: 'CAT', label: 'Cat' },
  { value: 'OTHER', label: 'Other' },
]

export const SEX = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
]

export const SIZE = [
  { value: 'SMALL', label: 'Small' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LARGE', label: 'Large' },
]

export const VACCINATION = [
  { value: 'VACCINATED', label: 'Vaccinated' },
  { value: 'PARTIALLY_VACCINATED', label: 'Partially vaccinated' },
  { value: 'NOT_VACCINATED', label: 'Not vaccinated' },
  { value: 'UNKNOWN', label: 'Unknown' },
]

export const PET_STATUS = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'ADOPTED', label: 'Adopted' },
  { value: 'ARCHIVED', label: 'Archived' },
]

export function labelOf(options, value) {
  return options.find((o) => o.value === value)?.label ?? value
}

export function formatAge(months) {
  if (months === null || months === undefined || months === '') return ''
  const years = Math.floor(months / 12)
  const rest = months % 12
  const parts = []
  if (years > 0) parts.push(`${years} yr${years > 1 ? 's' : ''}`)
  if (rest > 0 || years === 0) parts.push(`${rest} mo${rest !== 1 ? 's' : ''}`)
  return parts.join(' ')
}

export const HOUSING = [
  { value: 'HOUSE', label: 'House' },
  { value: 'APARTMENT_OR_CONDO', label: 'Apartment or condo' },
  { value: 'OTHER', label: 'Other' },
]

export const APP_STATUS = [
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
]


export const RECORD_TYPE = [
  { value: 'VACCINATION', label: 'Vaccination' },
  { value: 'TREATMENT', label: 'Treatment' },
  { value: 'OTHER', label: 'Other' },
]

export function formatDate(isoDate) {
  if (!isoDate) return '—'
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short', day: '2-digit', year: 'numeric',
  })
}


export const MODERATION_STATUS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
]