import type { SocialLink } from '@/types/socialLink'
import { profile } from '@/data/profile'

export const socialLinks = [
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/ricco-arisdy',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',

    // TODO: Add your LinkedIn profile URL.
    url: 'https://www.linkedin.com/in/ricco-arisdy/',
  },
  {
    id: 'email',
    label: 'Email',
    url: profile.email ? `mailto:${profile.email}` : null,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: profile.phone ? `https://wa.me/${profile.phone.replace(/\D/g, '')}` : null,
  },
] satisfies SocialLink[]
