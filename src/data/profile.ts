import type { Profile } from '@/types/profile'
import profilePhoto from '@/assets/images/profile/profile.webp'

export const profile = {
  fullName: 'Muhamad Ricco Arisdy',

  headline: 'Junior Mobile Developer | Software QA Enthusiast',

  summary:
    'Information Technology graduate and BNSP-certified Junior Mobile Programmer with experience in Flutter development, mobile application security, and software testing. Passionate about building reliable, secure, and user-focused mobile applications.',

  location: 'Yogyakarta, Indonesia',

  email: 'riccoarisdy567@gmail.com',

  phone: '+6282247663493',

  avatar: profilePhoto,

  cvUrl: `${import.meta.env.BASE_URL}documents/CV_Mobile_Developer.pdf`,

  // TODO: Set your current availability.
  availability: null,
} satisfies Profile
