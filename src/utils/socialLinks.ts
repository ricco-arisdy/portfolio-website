import { BriefcaseBusiness, CodeXml, Mail, MessageCircle } from '@lucide/vue'

import type { SocialLink, SocialPlatform } from '@/types/socialLink'

export const socialIcons = {
  github: CodeXml,
  linkedin: BriefcaseBusiness,
  email: Mail,
  whatsapp: MessageCircle,
} satisfies Record<SocialPlatform, typeof CodeXml>

export type ValidSocialLink = SocialLink & {
  url: string
}

const HTTPS_URL_PATTERN = /^https:\/\/[^/\\?#]+(?:[/?#]|$)/

const EMAIL_ADDRESS_PATTERN =
  /^[a-zA-Z0-9.!#$&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/

/**
 * Checks whether a URL contains ASCII control characters.
 *
 * Rejects:
 * - U+0000 to U+001F
 * - U+007F (DEL)
 */
function containsControlCharacters(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)

    if (code <= 31 || code === 127) {
      return true
    }
  }

  return false
}

/**
 * Checks whether a social URL uses an allowed protocol
 * and contains a valid destination structure.
 */
export function isValidSocialUrl(url: string | null): url is string {
  if (!url || /\s/.test(url) || url.includes('\\') || containsControlCharacters(url)) {
    return false
  }

  try {
    const parsedUrl = new URL(url)

    if (parsedUrl.protocol === 'https:') {
      return (
        HTTPS_URL_PATTERN.test(url) &&
        parsedUrl.hostname.length > 0 &&
        !parsedUrl.username &&
        !parsedUrl.password
      )
    }

    if (parsedUrl.protocol === 'mailto:') {
      const email = parsedUrl.pathname
      const localPart = email.split('@')[0] ?? ''

      return (
        EMAIL_ADDRESS_PATTERN.test(email) &&
        !localPart.startsWith('.') &&
        !localPart.endsWith('.') &&
        !localPart.includes('..')
      )
    }

    return false
  } catch {
    return false
  }
}

/**
 * Returns social links with valid, non-null URLs.
 */
export function getValidSocialLinks(links: readonly SocialLink[]): ValidSocialLink[] {
  return links.filter((link): link is ValidSocialLink => isValidSocialUrl(link.url))
}

/**
 * Determines whether a valid social URL should be
 * treated as an external web link.
 */
export function isExternalSocialUrl(url: string | null): boolean {
  return isValidSocialUrl(url) && url.startsWith('https://')
}
