import type { Experience } from '@/types/experience'

export const experiences = [
  {
    id: 'experience-001',

    company: 'Evisi Informatika Jakarta',

    position: 'Mobile Developer Intern',

    employmentType: 'internship',

    startDate: '2026-06',

    endDate: '2026-11',

    responsibilities: [
      'Identified and fixed bugs in Flutter-based mobile applications.',
      'Developed and enhanced face attendance features and attendance page interfaces.',
      'Fixed freeRASP integration for root and jailbreak detection as part of mobile application security.',
      'Implemented bootloader and Knox status checks to strengthen device security.',
    ],

    technologies: ['Flutter', 'Dart', 'freeRASP', 'Android'],
  },
  {
    id: 'experience-002',

    company: 'CV Creative Gama Studio',

    position: 'Developer Intern',

    employmentType: 'internship',

    startDate: '2024-11',

    endDate: '2025-01',

    responsibilities: [
      'Analyzed and designed an internal financial management system, from concept to implementation.',
      'Developed REST APIs and a mobile application to support internal financial management.',
    ],

    technologies: ['REST API', 'Mobile Development', 'System Design'],
  },
] satisfies Experience[]
