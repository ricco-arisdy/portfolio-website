import type { Education } from '@/types/education'

export const education = [
  {
    id: 'education-001',
    institution: 'Universitas Muhammadiyah Yogyakarta',
    degree: "Bachelor's Degree",
    fieldOfStudy: 'Information Technology',
    location: 'Yogyakarta, Indonesia',
    startYear: 2021,
    endYear: 2026,
    gpa: 3.57,
    gpaScale: 4.0,
    status: 'graduated',
  },
] satisfies Education[]
