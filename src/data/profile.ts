import type { Profile } from '@/types/profile'
import profilePhoto from '@/assets/images/profile/profile.webp'

export const profile = {
  fullName: 'Muhamad Ricco Arisdy',

  headline: 'Junior Mobile Developer | Software QA Enthusiast',

  summary:
    'Information Technology graduate and BNSP-certified Junior Mobile Programmer focused on mobile application development using Flutter and Dart. Experienced in bug fixing, face attendance feature enhancement, mobile application security, and developing a palm oil plantation management application as a final year project. Familiar with SDLC, MVVM, Clean Architecture, REST API integration, and software testing.',

  location: 'Yogyakarta, Indonesia',

  email: 'riccoarisdy567@gmail.com',

  phone: '+6282247663493',

  avatar: profilePhoto,

  cvUrl: `${import.meta.env.BASE_URL}documents/cv.pdf`,

  // TODO: Set your current availability.
  availability: null,
} satisfies Profile
