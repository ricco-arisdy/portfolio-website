import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import ContactSection from '@/features/contact/ContactSection.vue'

import type { Profile } from '@/types/profile'
import type { SocialLink } from '@/types/socialLink'

// ==================================================
// A. MOCK PROFILE & SOCIAL LINK DATA
// ==================================================

const { mockProfile, mockSocialLinks } = vi.hoisted(() => ({
  mockProfile: {
    fullName: 'Test Developer',
    headline: 'Junior Mobile Developer | Software QA Enthusiast',
    summary: 'Test profile summary.',
    location: 'Indonesia',
    email: 'developer@example.com',
    phone: null,
    avatar: null,
    cvUrl: null,
    availability: 'open-to-work',
  } satisfies Profile,

  mockSocialLinks: [] as SocialLink[],
}))

vi.mock('@/data/profile', () => ({
  profile: mockProfile,
}))

vi.mock('@/data/socialLink', () => ({
  socialLinks: mockSocialLinks,
}))

const validSocialLinks: SocialLink[] = [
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
    url: 'https://wa.me/123456789',
  },
]

function setSocialLinks(links: SocialLink[]) {
  mockSocialLinks.splice(0, mockSocialLinks.length, ...links.map((link) => ({ ...link })))
}

// ==================================================
// B. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountContact() {
  return mount(ContactSection)
}

describe('ContactSection', () => {
  beforeEach(() => {
    mockProfile.location = 'Indonesia'
    setSocialLinks(validSocialLinks)
  })

  // ==================================================
  // C. SECTION STRUCTURE
  // ==================================================

  // TC-CONTACT-001
  it('renders the contact section with an accessible label', () => {
    const wrapper = mountContact()

    const section = wrapper.get('section#contact')

    expect(section.attributes('aria-label')).toBe('Contact')
  })

  // TC-CONTACT-002
  it('renders the section heading and description', () => {
    const wrapper = mountContact()

    expect(wrapper.get('h2').text()).toBe("Let's Work Together")

    expect(wrapper.text()).toContain(
      "I'm open to career opportunities, professional connections, and collaborations in mobile development and software quality assurance.",
    )
  })

  // ==================================================
  // D. CONTACT METHOD VALIDATION
  // ==================================================

  // TC-CONTACT-003
  it('renders all valid contact methods', () => {
    const wrapper = mountContact()

    const list = wrapper.get('ul[aria-label="Contact methods"]')
    const links = list.findAll('a')

    expect(links).toHaveLength(4)

    expect(links.map((link) => link.attributes('href'))).toEqual([
      'mailto:developer@example.com',
      'https://wa.me/123456789',
      'https://www.linkedin.com/in/example/',
      'https://github.com/example',
    ])
  })

  // TC-CONTACT-004
  it('renders contact methods in the required order', () => {
    const wrapper = mountContact()

    const headings = wrapper.get('ul[aria-label="Contact methods"]').findAll('h3')

    expect(headings.map((heading) => heading.text())).toEqual([
      'Email',
      'WhatsApp',
      'LinkedIn',
      'GitHub',
    ])
  })

  // TC-CONTACT-005
  it('does not render contact methods with null URLs', () => {
    setSocialLinks([
      {
        id: 'github',
        label: 'GitHub',
        url: null,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/example/',
      },
    ])

    const wrapper = mountContact()

    expect(wrapper.find('a[aria-label^="GitHub:"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label^="LinkedIn:"]').exists()).toBe(true)

    expect(wrapper.findAll('a')).toHaveLength(1)
  })

  // TC-CONTACT-006
  it('does not render empty or whitespace-only URLs', () => {
    setSocialLinks([
      {
        id: 'github',
        label: 'GitHub',
        url: '',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: '   ',
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:developer@example.com',
      },
    ])

    const wrapper = mountContact()

    expect(wrapper.find('a[aria-label^="GitHub:"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label^="LinkedIn:"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label^="Email:"]').exists()).toBe(true)

    expect(wrapper.findAll('a')).toHaveLength(1)
  })

  // TC-CONTACT-007
  it('does not render contact methods with malformed URLs', () => {
    setSocialLinks([
      {
        id: 'github',
        label: 'GitHub',
        url: 'not-a-valid-url',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https://',
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp',
        url: 'https://wa.me/123456789',
      },
    ])

    const wrapper = mountContact()

    expect(wrapper.find('a[aria-label^="GitHub:"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label^="LinkedIn:"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label^="Email:"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label^="WhatsApp:"]').exists()).toBe(true)

    expect(wrapper.findAll('a')).toHaveLength(1)
  })

  // TC-CONTACT-008
  it('does not render unsupported URL protocols', () => {
    setSocialLinks([
      {
        id: 'github',
        label: 'GitHub',
        url: 'http://github.com/example',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'javascript:void(0)',
      },
      {
        id: 'email',
        label: 'Email',
        url: 'data:text/plain,example',
      },
      {
        id: 'whatsapp',
        label: 'WhatsApp',
        url: 'ftp://example.com',
      },
    ])

    const wrapper = mountContact()

    expect(wrapper.findAll('a')).toHaveLength(0)

    expect(wrapper.find('ul[aria-label="Contact methods"]').exists()).toBe(false)

    expect(wrapper.text()).toContain('No contact methods available')
  })

  // ==================================================
  // E. EXTERNAL LINK SECURITY
  // ==================================================

  // TC-CONTACT-009
  it('opens external contact links in a new tab', () => {
    const wrapper = mountContact()

    const externalLinks = wrapper
      .get('ul[aria-label="Contact methods"]')
      .findAll('a[href^="https://"]')

    expect(externalLinks).toHaveLength(3)

    expect(externalLinks.every((link) => link.attributes('target') === '_blank')).toBe(true)
  })

  // TC-CONTACT-010
  it('applies security attributes to external contact links', () => {
    const wrapper = mountContact()

    const externalLinks = wrapper.findAll('a[href^="https://"]')

    expect(externalLinks).toHaveLength(3)

    for (const link of externalLinks) {
      const rel = link.attributes('rel')?.split(/\s+/) ?? []

      expect(rel).toContain('noopener')
      expect(rel).toContain('noreferrer')
    }
  })

  // TC-CONTACT-011
  it('renders the email link without opening a new tab', () => {
    const wrapper = mountContact()

    const emailLink = wrapper.get('a[aria-label^="Email:"]')

    expect(emailLink.attributes('href')).toBe('mailto:developer@example.com')

    expect(emailLink.attributes('target')).toBeUndefined()
    expect(emailLink.attributes('rel')).toBeUndefined()
  })

  // ==================================================
  // F. ACCESSIBILITY
  // ==================================================

  // TC-CONTACT-012
  it('provides descriptive accessible names for contact links', () => {
    const wrapper = mountContact()

    const links = wrapper.get('ul[aria-label="Contact methods"]').findAll('a')

    expect(links.map((link) => link.attributes('aria-label'))).toEqual([
      'Email: Send me an email',
      'WhatsApp: Start a conversation (opens in a new tab)',
      'LinkedIn: Connect professionally (opens in a new tab)',
      'GitHub: Explore my repositories (opens in a new tab)',
    ])
  })

  // ==================================================
  // G. EMPTY STATE
  // ==================================================

  // TC-CONTACT-013
  it('renders an empty state when contact methods are unavailable', () => {
    setSocialLinks([])

    const wrapper = mountContact()

    expect(wrapper.find('ul[aria-label="Contact methods"]').exists()).toBe(false)

    expect(wrapper.findAll('a')).toHaveLength(0)

    expect(wrapper.text()).toContain('No contact methods available')

    expect(wrapper.text()).toContain('Contact information will be added when available.')
  })

  // TC-CONTACT-014
  it('renders an empty state when all contact URLs are invalid', () => {
    setSocialLinks([
      {
        id: 'github',
        label: 'GitHub',
        url: null,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: '',
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:',
      },
    ])

    const wrapper = mountContact()

    expect(wrapper.findAll('a')).toHaveLength(0)

    expect(wrapper.find('ul[aria-label="Contact methods"]').exists()).toBe(false)

    expect(wrapper.text()).toContain('No contact methods available')
  })

  // ==================================================
  // H. LOCATION
  // ==================================================

  // TC-CONTACT-015
  it('renders the profile location', () => {
    const wrapper = mountContact()

    expect(wrapper.findAll('span').some((span) => span.text() === 'Indonesia')).toBe(true)
  })

  // TC-CONTACT-016
  it('trims surrounding whitespace from the profile location', () => {
    mockProfile.location = '  Indonesia  '

    const wrapper = mountContact()

    const location = wrapper.findAll('span').find((span) => span.text() === 'Indonesia')

    expect(location).toBeDefined()
    expect(location?.element.textContent?.trim()).toBe('Indonesia')
  })

  // TC-CONTACT-017
  it('does not render a whitespace-only location', () => {
    mockProfile.location = '   '

    const wrapper = mountContact()

    expect(wrapper.find('svg.lucide-map-pin').exists()).toBe(false)
    expect(wrapper.findAll('a')).toHaveLength(4)
  })

  // TC-CONTACT-018
  it('preserves the location when contact methods are unavailable', () => {
    setSocialLinks([])

    const wrapper = mountContact()

    expect(wrapper.text()).toContain('No contact methods available')
    expect(wrapper.text()).toContain('Indonesia')
  })
})
