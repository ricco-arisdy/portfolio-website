export type EducationStatus = 'ongoing' | 'graduated' | 'incomplete'

export interface Education {
  id: string
  institution: string
  degree: string
  fieldOfStudy: string
  location: string
  startYear: number
  endYear: number | null
  gpa: number | null
  gpaScale: number | null
  status: EducationStatus
}
