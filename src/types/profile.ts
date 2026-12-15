export interface Profile {
  fullName: string
  headline: string
  summary: string
  location: string
  email: string
  phone: string | null
  avatar: string | null
  cvUrl: string | null
  availability: AvailabilityStatus | null
}

export type AvailabilityStatus = 'open-to-work' | 'employed' | 'not-available'
