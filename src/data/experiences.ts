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
      'Collaborated in a team of two mobile developers to develop and maintain a face recognition-based employee attendance application for a government ministry.',
      'Improved dynamic error handling, enhanced the face attendance interface, and reduced the number of liveness challenges from 3 to 2 (33.3%).',
      'Strengthened mobile application security by integrating freeRASP as a second layer of root and jailbreak detection and implementing bootloader and Knox status checks.',
      'Performed manual testing on bug fixes and feature enhancements before validation by the QA team.',
    ],

    technologies: ['Flutter', 'Dart', 'freeRASP', 'Android', 'iOS'],
  },
  {
    id: 'experience-002',

    company: 'CV Creative Gama Studio',

    position: 'Mobile Developer Intern',

    employmentType: 'internship',

    startDate: '2024-11',

    endDate: '2025-01',

    responsibilities: [
      'Collaborated in a team of four interns to analyze, design, and develop an internal financial recording system.',
      'Developed the user-facing mobile application using Flutter within a two-role system consisting of an Admin application built with Kotlin and a User application built with Flutter.',
      'Collaborated in a team of two developers to develop REST APIs connecting both the Admin and User applications to the backend.',
    ],

    technologies: ['Flutter', 'Dart', 'Android', 'REST API', 'System Design'],
  },
] satisfies Experience[]
