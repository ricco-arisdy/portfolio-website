import { describe, expect, it } from 'vitest'
import { BriefcaseBusiness, CodeXml, Mail, MessageCircle } from '@lucide/vue'

import {
  socialIcons,
  isValidSocialUrl,
  getValidSocialLinks,
  isExternalSocialUrl,
} from '@/utils/socialLinks'

import type { SocialLink } from '@/types/socialLink'

const validLinks: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/example',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/example/',
  },
  {
    id: 'email',
    label: 'Email',
    url: 'mailto:developer@example.com',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: 'https://wa.me/6281234567890',
  },
]

const invalidLinks: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    url: null,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'not-a-url',
  },
  {
    id: 'email',
    label: 'Email',
    url: '',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: 'http://example.com',
  },
]

describe('Social Icon Mapping', () => {
  // TC-SOCIAL-001 to TC-SOCIAL-004
  it.each([
    ['github', CodeXml],
    ['linkedin', BriefcaseBusiness],
    ['email', Mail],
    ['whatsapp', MessageCircle],
  ] as const)('maps %s to the correct icon', (platform, icon) => {
    expect(socialIcons[platform]).toBe(icon)
  })
})

describe('Social URL Validation', () => {
  // TC-SOCIAL-005 to TC-SOCIAL-009
  it.each([
    ['TC-SOCIAL-005', 'https://github.com/example'],
    ['TC-SOCIAL-006', 'https://www.linkedin.com/in/example/'],
    ['TC-SOCIAL-007', 'https://wa.me/6281234567890'],
    ['TC-SOCIAL-008', 'mailto:developer@example.com'],
    ['TC-SOCIAL-009', 'https://example.com'],
  ])('%s accepts valid URL: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(true)
  })

  // TC-SOCIAL-010 to TC-SOCIAL-028
  it.each([
    ['TC-SOCIAL-010', null],
    ['TC-SOCIAL-011', ''],
    ['TC-SOCIAL-012', '   '],
    ['TC-SOCIAL-013', ' https://example.com'],
    ['TC-SOCIAL-014', 'https://example.com '],
    ['TC-SOCIAL-015', 'not-a-url'],
    ['TC-SOCIAL-016', 'http://example.com'],
    ['TC-SOCIAL-017', 'ftp://example.com'],
    ['TC-SOCIAL-018', 'javascript:alert(1)'],
    ['TC-SOCIAL-019', 'data:text/html,test'],
    ['TC-SOCIAL-020', '/relative-path'],
    ['TC-SOCIAL-021', '//example.com'],
    ['TC-SOCIAL-022', 'https://'],
    ['TC-SOCIAL-023', 'https://user@example.com'],
    ['TC-SOCIAL-024', 'https://:password@example.com'],
    ['TC-SOCIAL-025', 'mailto:'],
    ['TC-SOCIAL-026', 'mailto:invalid-email'],
    ['TC-SOCIAL-027', 'mailto:user@'],
    ['TC-SOCIAL-028', 'mailto:user@example'],
  ] as const)('%s rejects invalid URL: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(false)
  })
})

describe('Social Link Filtering', () => {
  // TC-SOCIAL-029
  it('returns an empty array for empty input', () => {
    expect(getValidSocialLinks([])).toEqual([])
  })

  // TC-SOCIAL-030
  it('retains all valid social links', () => {
    expect(getValidSocialLinks(validLinks)).toEqual(validLinks)
  })

  // TC-SOCIAL-031
  it('returns an empty array when all links are invalid', () => {
    expect(getValidSocialLinks(invalidLinks)).toEqual([])
  })

  // TC-SOCIAL-032
  it('retains only valid links from mixed input', () => {
    const links = [...invalidLinks, ...validLinks]

    expect(getValidSocialLinks(links)).toEqual(validLinks)
  })

  // TC-SOCIAL-033
  it('excludes links containing null URLs', () => {
    const links: SocialLink[] = [
      {
        id: 'github',
        label: 'GitHub',
        url: null,
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:developer@example.com',
      },
    ]

    expect(getValidSocialLinks(links)).toEqual([
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:developer@example.com',
      },
    ])
  })

  // TC-SOCIAL-034
  it('preserves the original order of valid links', () => {
    const links = [...validLinks].reverse()

    expect(getValidSocialLinks(links).map((link) => link.id)).toEqual([
      'whatsapp',
      'email',
      'linkedin',
      'github',
    ])
  })

  // TC-SOCIAL-035
  it('preserves the original link properties', () => {
    const link: SocialLink = {
      id: 'github',
      label: 'GitHub Profile',
      url: 'https://github.com/example',
    }

    expect(getValidSocialLinks([link])).toEqual([link])
  })

  // TC-SOCIAL-036
  it('does not mutate the original input array', () => {
    const links = [...validLinks, ...invalidLinks].map((link) => ({ ...link }))

    const originalLinks = links.map((link) => ({ ...link }))

    getValidSocialLinks(links)

    expect(links).toEqual(originalLinks)
  })
})

describe('External URL Detection', () => {
  // TC-SOCIAL-037 to TC-SOCIAL-044
  it.each([
    ['TC-SOCIAL-037', 'https://example.com', true],
    ['TC-SOCIAL-038', 'mailto:developer@example.com', false],
    ['TC-SOCIAL-039', 'http://example.com', false],
    ['TC-SOCIAL-040', 'not-a-url', false],
    ['TC-SOCIAL-041', null, false],
    ['TC-SOCIAL-042', '', false],
    ['TC-SOCIAL-043', 'javascript:alert(1)', false],
    ['TC-SOCIAL-044', 'https://user:password@example.com', false],
  ] as const)('%s identifies external URL: %s', (_, url, expected) => {
    expect(isExternalSocialUrl(url)).toBe(expected)
  })
})

// ==================================================
// ADDITIONAL SOCIAL LINK VALIDATION TESTS
// ==================================================

describe('Social Icon Mapping - Additional Coverage', () => {
  // TC-SOCIAL-045
  it('contains exactly the supported social platforms', () => {
    expect(Object.keys(socialIcons).sort()).toEqual(['email', 'github', 'linkedin', 'whatsapp'])
  })
})

describe('Social URL Validation - Additional Coverage', () => {
  // TC-SOCIAL-046 to TC-SOCIAL-053
  it.each([
    ['TC-SOCIAL-046', 'https://example.com/'],
    ['TC-SOCIAL-047', 'https://example.com/profile'],
    ['TC-SOCIAL-048', 'https://example.com/profile?ref=portfolio'],
    ['TC-SOCIAL-049', 'https://example.com/profile#contact'],
    ['TC-SOCIAL-050', 'https://example.com:443/profile'],
    ['TC-SOCIAL-051', 'https://sub.example.com/profile'],
    ['TC-SOCIAL-052', 'https://EXAMPLE.COM/profile'],
    ['TC-SOCIAL-053', 'https://example.com/first%20last'],
  ])('%s accepts valid HTTPS URL: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(true)
  })

  // TC-SOCIAL-054 to TC-SOCIAL-059
  it.each([
    ['TC-SOCIAL-054', 'mailto:first.last@example.com'],
    ['TC-SOCIAL-055', 'mailto:developer+portfolio@example.com'],
    ['TC-SOCIAL-056', 'mailto:developer_name@example.com'],
    ['TC-SOCIAL-057', 'mailto:developer@sub.example.com'],
    ['TC-SOCIAL-058', 'mailto:developer@example.co.id'],
    ['TC-SOCIAL-059', 'mailto:developer@example.com?subject=Portfolio'],
  ])('%s accepts valid email URL: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(true)
  })

  // TC-SOCIAL-060 to TC-SOCIAL-069
  it.each([
    ['TC-SOCIAL-060', '\thttps://example.com'],
    ['TC-SOCIAL-061', 'https://example.com\n'],
    ['TC-SOCIAL-062', 'https://exam\tple.com'],
    ['TC-SOCIAL-063', 'https://exam\nple.com'],
    ['TC-SOCIAL-064', 'https://exam\rple.com'],
    ['TC-SOCIAL-065', 'https://example.com/first last'],
    ['TC-SOCIAL-066', 'https://example.com/\u0000'],
    ['TC-SOCIAL-067', 'https://example.com/\u007f'],
    ['TC-SOCIAL-068', 'mailto:first last@example.com'],
    ['TC-SOCIAL-069', 'mailto:developer@\texample.com'],
  ])('%s rejects whitespace or control characters: %j', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(false)
  })

  // TC-SOCIAL-070 to TC-SOCIAL-079
  it.each([
    ['TC-SOCIAL-070', 'https:example.com'],
    ['TC-SOCIAL-071', 'https:/example.com'],
    ['TC-SOCIAL-072', 'https:///example.com'],
    ['TC-SOCIAL-073', 'https:////example.com'],
    ['TC-SOCIAL-074', 'https://\\example.com'],
    ['TC-SOCIAL-075', 'https://example.com\\profile'],
    ['TC-SOCIAL-076', 'https://?query=value'],
    ['TC-SOCIAL-077', 'https://#contact'],
    ['TC-SOCIAL-078', 'https://example.com:99999'],
    ['TC-SOCIAL-079', 'https://example.com:invalid'],
  ])('%s rejects malformed HTTPS URL: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(false)
  })

  // TC-SOCIAL-080 to TC-SOCIAL-083
  it.each([
    ['TC-SOCIAL-080', 'https://user:password@example.com'],
    ['TC-SOCIAL-081', 'https://user:@example.com'],
    ['TC-SOCIAL-082', 'https://%75ser@example.com'],
    ['TC-SOCIAL-083', 'https://:%70assword@example.com'],
  ])('%s rejects URL credentials: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(false)
  })

  // TC-SOCIAL-084 to TC-SOCIAL-090
  it.each([
    ['TC-SOCIAL-084', 'file:///example.txt'],
    ['TC-SOCIAL-085', 'tel:+1234567890'],
    ['TC-SOCIAL-086', 'sms:+1234567890'],
    ['TC-SOCIAL-087', 'ws://example.com'],
    ['TC-SOCIAL-088', 'wss://example.com'],
    ['TC-SOCIAL-089', 'blob:https://example.com/example'],
    ['TC-SOCIAL-090', 'vbscript:msgbox(1)'],
  ])('%s rejects unsupported protocol: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(false)
  })

  // TC-SOCIAL-091 to TC-SOCIAL-104
  it.each([
    ['TC-SOCIAL-091', 'mailto:@example.com'],
    ['TC-SOCIAL-092', 'mailto:user@@example.com'],
    ['TC-SOCIAL-093', 'mailto:user@example..com'],
    ['TC-SOCIAL-094', 'mailto:user@.example.com'],
    ['TC-SOCIAL-095', 'mailto:user@example.com.'],
    ['TC-SOCIAL-096', 'mailto:user@-example.com'],
    ['TC-SOCIAL-097', 'mailto:user@example-.com'],
    ['TC-SOCIAL-098', 'mailto:user@exam_ple.com'],
    ['TC-SOCIAL-099', 'mailto:.user@example.com'],
    ['TC-SOCIAL-100', 'mailto:user.@example.com'],
    ['TC-SOCIAL-101', 'mailto:first..last@example.com'],
    ['TC-SOCIAL-102', 'mailto:user@example.com,other@example.com'],
    ['TC-SOCIAL-103', 'mailto://user@example.com'],
    ['TC-SOCIAL-104', 'mailto:?subject=Portfolio'],
  ])('%s rejects invalid email structure: %s', (_, url) => {
    expect(isValidSocialUrl(url)).toBe(false)
  })

  // TC-SOCIAL-105
  it('rejects uppercase HTTPS according to the current URL contract', () => {
    expect(isValidSocialUrl('HTTPS://example.com')).toBe(false)
  })

  // TC-SOCIAL-106
  it('accepts uppercase mailto according to parsed protocol behavior', () => {
    expect(isValidSocialUrl('MAILTO:developer@example.com')).toBe(true)
  })
})

describe('Social Link Filtering - Additional Coverage', () => {
  // TC-SOCIAL-107
  it('returns a new array without replacing the original link objects', () => {
    const result = getValidSocialLinks(validLinks)

    expect(result).not.toBe(validLinks)
    expect(result).toHaveLength(validLinks.length)

    result.forEach((link, index) => {
      expect(link).toBe(validLinks[index])
    })
  })

  // TC-SOCIAL-108
  it('supports readonly and frozen input arrays', () => {
    const links = Object.freeze(validLinks.map((link) => Object.freeze({ ...link })))

    expect(getValidSocialLinks(links)).toEqual(validLinks)
  })

  // TC-SOCIAL-109
  it('preserves duplicate valid links without deduplication', () => {
    const link: SocialLink = {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/example',
    }

    expect(getValidSocialLinks([link, link])).toEqual([link, link])
  })

  // TC-SOCIAL-110
  it('filters malformed URLs while preserving valid link order', () => {
    const links: SocialLink[] = [
      {
        id: 'github',
        label: 'GitHub',
        url: 'https://github.com/example',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https:///linkedin.com/in/example',
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:developer@example.com',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp',
        url: 'https://wa.me/123 456',
      },
    ]

    expect(getValidSocialLinks(links).map((link) => link.id)).toEqual(['github', 'email'])
  })
})

describe('External URL Detection - Additional Coverage', () => {
  // TC-SOCIAL-111 to TC-SOCIAL-120
  it.each([
    ['TC-SOCIAL-111', 'https://example.com/profile?ref=portfolio', true],
    ['TC-SOCIAL-112', 'https://example.com/profile#contact', true],
    ['TC-SOCIAL-113', 'https://example.com:443', true],
    ['TC-SOCIAL-114', 'https:///example.com', false],
    ['TC-SOCIAL-115', 'https://exam\tple.com', false],
    ['TC-SOCIAL-116', 'https://example.com/first last', false],
    ['TC-SOCIAL-117', 'https://example.com\\profile', false],
    ['TC-SOCIAL-118', 'mailto:user@example.com?subject=Portfolio', false],
    ['TC-SOCIAL-119', 'HTTPS://example.com', false],
    ['TC-SOCIAL-120', 'MAILTO:user@example.com', false],
  ] as const)('%s identifies additional external URL: %s', (_, url, expected) => {
    expect(isExternalSocialUrl(url)).toBe(expected)
  })
})
