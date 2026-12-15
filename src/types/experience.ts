export type EmploymentType = 'internship' | 'full-time' | 'part-time' | 'contract' | 'freelance'

export interface Experience {
  id: string
  company: string
  position: string
  employmentType: EmploymentType
  startDate: string
  endDate: string | null
  responsibilities: string[]
  technologies: string[]
}
