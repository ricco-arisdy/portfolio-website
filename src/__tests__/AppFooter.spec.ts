import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import AppFooter from '@/components/layout/AppFooter.vue'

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
// B. BROWSER API MOCKS
// ==================================================

let prefersReducedMotion = false

const scrollTo = vi.fn<typeof window.scrollTo>()

const matchMedia = vi.fn<typeof window.matchMedia>((query) => ({
  matches: prefersReducedMotion,
  media: query,
  onchange: null,
  addListener: vi.fn<MediaQueryList['addListener']>(),
  removeListener: vi.fn<MediaQueryList['removeListener']>(),
  addEventListener: vi.fn<MediaQueryList['addEventListener']>(),
  removeEventListener: vi.fn<MediaQueryList['removeEventListener']>(),
  dispatchEvent: vi.fn<MediaQueryList['dispatchEvent']>(() => true),
}))

// ==================================================
// C. COMPONENT SETUP & CLEANUP
// ==================================================

enableAutoUnmount(afterEach)

function mountFooter() {
  return mount(AppFooter)
}

describe('AppFooter', () => {
  beforeEach(() => {
    setSocialLinks(validSocialLinks)

    prefersReducedMotion = false

    scrollTo.mockClear()
    matchMedia.mockClear()

    vi.stubGlobal('scrollTo', scrollTo)
    vi.stubGlobal('matchMedia', matchMedia)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  // ==================================================
  // D. PROFILE INFORMATION
  // ==================================================

  // TC-FOOTER-001
  it('renders the profile full name', () => {
    const wrapper = mountFooter()

    const paragraphs = wrapper.get('footer').findAll('p')

    expect(paragraphs.map((paragraph) => paragraph.text())).toContain(mockProfile.fullName)
  })

  // TC-FOOTER-002
  it('renders the profile headline', () => {
    const wrapper = mountFooter()

    const paragraphs = wrapper.get('footer').findAll('p')

    expect(paragraphs.map((paragraph) => paragraph.text())).toContain(mockProfile.headline)
  })

  // ==================================================
  // E. SOCIAL LINK VALIDATION
  // ==================================================

  // TC-FOOTER-003
  it('renders all valid social links', () => {
    const wrapper = mountFooter()

    const navigation = wrapper.get('nav[aria-label="Social links"]')
    const links = navigation.findAll('a')

    expect(links).toHaveLength(validSocialLinks.length)

    expect(links.map((link) => link.attributes('aria-label'))).toEqual(
      validSocialLinks.map((link) => link.label),
    )

    expect(links.map((link) => link.attributes('href'))).toEqual(
      validSocialLinks.map((link) => link.url),
    )
  })

  // TC-FOOTER-004
  it('does not render social links with null URLs', () => {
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

    const wrapper = mountFooter()

    expect(wrapper.find('a[aria-label="GitHub"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label="LinkedIn"]').exists()).toBe(true)
  })

  // TC-FOOTER-005
  it('does not render social links with empty or whitespace-only URLs', () => {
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

    const wrapper = mountFooter()

    expect(wrapper.find('a[aria-label="GitHub"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label="LinkedIn"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label="Email"]').exists()).toBe(true)
  })

  // TC-FOOTER-006
  it('does not render social links with malformed URLs', () => {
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

    const wrapper = mountFooter()

    expect(wrapper.find('a[aria-label="GitHub"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label="LinkedIn"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label="Email"]').exists()).toBe(false)
    expect(wrapper.find('a[aria-label="WhatsApp"]').exists()).toBe(true)
  })

  // TC-FOOTER-007
  it('does not render social links with unsupported URL protocols', () => {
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

    const wrapper = mountFooter()

    expect(wrapper.findAll('a')).toHaveLength(0)
  })

  // ==================================================
  // F. EXTERNAL LINK SECURITY
  // ==================================================

  // TC-FOOTER-008
  it('opens external social links in a new tab', () => {
    const wrapper = mountFooter()

    const navigation = wrapper.get('nav[aria-label="Social links"]')

    const externalLinks = navigation.findAll('a:not([aria-label="Email"])')

    expect(externalLinks).toHaveLength(3)

    expect(externalLinks.every((link) => link.attributes('target') === '_blank')).toBe(true)
  })

  // TC-FOOTER-009
  it('applies security attributes to external social links', () => {
    const wrapper = mountFooter()

    const navigation = wrapper.get('nav[aria-label="Social links"]')

    const externalLinks = navigation.findAll('a:not([aria-label="Email"])')

    expect(externalLinks).toHaveLength(3)

    expect(
      externalLinks.every((link) => {
        const rel = link.attributes('rel')?.split(/\s+/) ?? []

        return rel.includes('noopener') && rel.includes('noreferrer')
      }),
    ).toBe(true)
  })

  // TC-FOOTER-010
  it('renders the email link without opening a new tab', () => {
    const wrapper = mountFooter()

    const emailLink = wrapper.get('a[aria-label="Email"]')

    expect(emailLink.attributes('href')).toBe('mailto:developer@example.com')

    expect(emailLink.attributes('target')).toBeUndefined()
    expect(emailLink.attributes('rel')).toBeUndefined()
  })

  // TC-FOOTER-011
  it('hides social navigation when no valid social links are available', () => {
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

    const wrapper = mountFooter()

    expect(wrapper.find('nav[aria-label="Social links"]').exists()).toBe(false)

    expect(wrapper.get('footer').text()).toContain(mockProfile.fullName)
    expect(wrapper.get('button').text()).toContain('Back to Top')
  })

  // ==================================================
  // G. COPYRIGHT
  // ==================================================

  // TC-FOOTER-012
  it('renders the copyright using the current system year', () => {
    vi.setSystemTime(new Date(2031, 5, 15))

    const wrapper = mountFooter()

    expect(wrapper.get('footer').text()).toContain(
      `© 2031 ${mockProfile.fullName}. All rights reserved.`,
    )
  })

  // ==================================================
  // H. SCROLL BEHAVIOR
  // ==================================================

  // TC-FOOTER-013
  it('scrolls smoothly to the top when the Back to Top button is clicked', async () => {
    const wrapper = mountFooter()

    const button = wrapper.get('button')

    expect(button.text()).toContain('Back to Top')
    expect(button.attributes('type')).toBe('button')

    await button.trigger('click')

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

    expect(scrollTo).toHaveBeenCalledTimes(1)

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    })
  })

  // TC-FOOTER-014
  it('scrolls instantly when reduced motion is preferred', async () => {
    prefersReducedMotion = true

    const wrapper = mountFooter()

    await wrapper.get('button').trigger('click')

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

    expect(scrollTo).toHaveBeenCalledTimes(1)

    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'instant',
    })
  })
})
