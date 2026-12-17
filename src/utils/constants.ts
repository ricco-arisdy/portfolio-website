export const SITE_BRAND = 'Ricco.'

export const NAVIGATION_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
  },
  {
    id: 'about',
    label: 'About',
    to: '/#about',
  },
  {
    id: 'experience',
    label: 'Experience',
    to: '/#experience',
  },
  {
    id: 'skills',
    label: 'Skills',
    to: '/#skills',
  },
  {
    id: 'projects',
    label: 'Projects',
    to: '/#projects',
  },
  {
    id: 'certifications',
    label: 'Certifications',
    to: '/#certifications',
  },
  {
    id: 'contact',
    label: 'Contact',
    to: '/#contact',
  },
] as const

export type NavigationItem = (typeof NAVIGATION_ITEMS)[number]

export type SectionId = NavigationItem['id']
