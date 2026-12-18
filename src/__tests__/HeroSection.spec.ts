import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, RouterLinkStub } from '@vue/test-utils'
import { ArrowRight, Download, UserRound } from '@lucide/vue'

import HeroSection from '@/features/home/HeroSection.vue'

import type { Profile } from '@/types/profile'

const mockProfile = vi.hoisted((): Profile => ({
  fullName: 'Test Developer',
  headline: 'Junior Mobile Developer | Software QA Enthusiast',
  summary: 'Test professional profile summary.',
  location: 'Indonesia',
  email: 'developer@example.com',
  phone: null,
  avatar: '/images/test-profile.webp',
  cvUrl: '/documents/test-cv.pdf',
  availability: 'open-to-work',
}))

vi.mock('@/data/profile', () => ({
  profile: mockProfile,
}))

const defaultProfile: Profile = { ...mockProfile }

enableAutoUnmount(afterEach)

beforeEach(() => {
  Object.assign(mockProfile, defaultProfile)
})

function mountHero(overrides: Partial<Profile> = {}) {
  Object.assign(mockProfile, overrides)

  return mount(HeroSection, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  })
}

describe('Hero Section — Professional Identity Rendering', () => {
  // TC-HERO-001
  it('renders the greeting', () => {
    const wrapper = mountHero()

    expect(wrapper.text()).toContain("Hello, I'm")
  })

  // TC-HERO-002
  it('renders the profile full name', () => {
    const wrapper = mountHero()

    expect(wrapper.get('h1').text()).toBe(mockProfile.fullName)
  })

  // TC-HERO-003
  it('renders the professional headline', () => {
    const wrapper = mountHero()

    expect(wrapper.text()).toContain(mockProfile.headline)
  })

  // TC-HERO-004
  it('renders the professional summary', () => {
    const wrapper = mountHero()

    expect(wrapper.text()).toContain(mockProfile.summary)
  })
})

describe('Hero Section — Profile Photo & Fallback', () => {
  // TC-HERO-005
  it('renders the profile image when an avatar is provided', () => {
    const wrapper = mountHero()

    expect(wrapper.find('img').exists()).toBe(true)
  })

  // TC-HERO-006
  it('uses the avatar value as the image source', () => {
    const wrapper = mountHero()

    expect(wrapper.get('img').attributes('src')).toBe(mockProfile.avatar)
  })

  // TC-HERO-007
  it('provides alternative text containing the full name', () => {
    const wrapper = mountHero()

    expect(wrapper.get('img').attributes('alt')).toBe(`Profile photo of ${mockProfile.fullName}`)
  })

  // TC-HERO-008
  it('renders the fallback when the avatar is null', () => {
    const wrapper = mountHero({ avatar: null })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.findComponent(UserRound).exists()).toBe(true)
  })

  // TC-HERO-009
  it('renders the fallback when the avatar is empty', () => {
    const wrapper = mountHero({ avatar: '' })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.findComponent(UserRound).exists()).toBe(true)
  })

  // TC-HERO-010
  it('replaces the image with a fallback after an image error', async () => {
    const wrapper = mountHero()

    await wrapper.get('img').trigger('error')

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.findComponent(UserRound).exists()).toBe(true)
  })

  // TC-HERO-011
  it('does not render the fallback when the avatar is available', () => {
    const wrapper = mountHero()

    expect(wrapper.find('img').exists()).toBe(true)
    expect(wrapper.findComponent(UserRound).exists()).toBe(false)
  })

  // TC-HERO-012
  it('hides the decorative fallback from assistive technology', () => {
    const wrapper = mountHero({ avatar: null })

    const fallbackIcon = wrapper.getComponent(UserRound)

    expect(fallbackIcon.element.closest('[aria-hidden="true"]')).not.toBeNull()
  })
})

describe('Hero Section — Availability Indicator', () => {
  // TC-HERO-013 to TC-HERO-015
  it.each([
    ['open-to-work', 'Open to Work'],
    ['employed', 'Currently Employed'],
    ['not-available', 'Not Available'],
  ] as const)('renders the correct label for %s', (availability, expectedLabel) => {
    const wrapper = mountHero({ availability })

    expect(wrapper.text()).toContain(expectedLabel)
  })

  // TC-HERO-016
  it('does not render an availability indicator when status is null', () => {
    const wrapper = mountHero({ availability: null })

    expect(wrapper.text()).not.toContain('Open to Work')
    expect(wrapper.text()).not.toContain('Currently Employed')
    expect(wrapper.text()).not.toContain('Not Available')
  })
})

describe('Hero Section — Primary CTA', () => {
  // TC-HERO-017
  it('renders the View Projects link', () => {
    const wrapper = mountHero()

    expect(wrapper.getComponent(RouterLinkStub).text()).toContain('View Projects')
  })

  // TC-HERO-018
  it('points the View Projects link to the projects route', () => {
    const wrapper = mountHero()

    expect(wrapper.getComponent(RouterLinkStub).props('to')).toBe('/projects')
  })

  // TC-HERO-019
  it('provides keyboard focus support for the primary CTA', () => {
    const wrapper = mountHero()

    expect(wrapper.getComponent(RouterLinkStub).attributes('tabindex')).toBe('0')
  })

  // TC-HERO-020
  it('hides the decorative arrow icon from assistive technology', () => {
    const wrapper = mountHero()

    expect(wrapper.getComponent(ArrowRight).attributes('aria-hidden')).toBe('true')
  })
})

describe('Hero Section — Secondary CTA', () => {
  // TC-HERO-021
  it('renders the Download CV link when a CV URL is provided', () => {
    const wrapper = mountHero()

    expect(wrapper.get('a[download]').text()).toContain('Download CV')
  })

  // TC-HERO-022
  it('uses the CV URL as the download link destination', () => {
    const wrapper = mountHero()

    expect(wrapper.get('a[download]').attributes('href')).toBe(mockProfile.cvUrl)
  })

  // TC-HERO-023
  it('provides the download attribute on the CV link', () => {
    const wrapper = mountHero()

    expect(wrapper.get('a[download]').element.hasAttribute('download')).toBe(true)
  })

  // TC-HERO-024 to TC-HERO-026
  it.each([
    ['null', null],
    ['empty', ''],
    ['whitespace-only', '   '],
  ] as const)('does not render Download CV when the URL is %s', (_, cvUrl) => {
    const wrapper = mountHero({ cvUrl })

    expect(wrapper.find('a[download]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Download CV')
  })

  // TC-HERO-027
  it('provides keyboard focus support for the secondary CTA', () => {
    const wrapper = mountHero()

    expect(wrapper.get('a[download]').attributes('tabindex')).toBe('0')
  })

  // TC-HERO-028
  it('hides the decorative download icon from assistive technology', () => {
    const wrapper = mountHero()

    expect(wrapper.getComponent(Download).attributes('aria-hidden')).toBe('true')
  })
})

describe('Hero Section — Semantic HTML & Accessibility', () => {
  // TC-HERO-029
  it('uses a semantic section as the root element', () => {
    const wrapper = mountHero()

    expect(wrapper.element.tagName).toBe('SECTION')
  })

  // TC-HERO-030
  it('provides the home section identifier', () => {
    const wrapper = mountHero()

    expect(wrapper.attributes('id')).toBe('home')
  })

  // TC-HERO-031
  it('associates the section with its accessible heading', () => {
    const wrapper = mountHero()

    expect(wrapper.attributes('aria-labelledby')).toBe('home-heading')
  })

  // TC-HERO-032
  it('renders exactly one main heading', () => {
    const wrapper = mountHero()

    expect(wrapper.findAll('h1')).toHaveLength(1)
  })

  // TC-HERO-033
  it('provides the expected main heading identifier', () => {
    const wrapper = mountHero()

    expect(wrapper.get('h1').attributes('id')).toBe('home-heading')
  })

  // TC-HERO-034
  it('references an existing heading through aria-labelledby', () => {
    const wrapper = mountHero()

    const headingId = wrapper.attributes('aria-labelledby')

    expect(wrapper.get('h1').attributes('id')).toBe(headingId)
  })

  // TC-HERO-035
  it('applies the touch target utility to both CTAs', () => {
    const wrapper = mountHero()

    expect(wrapper.getComponent(RouterLinkStub).classes()).toContain('touch-target')

    expect(wrapper.get('a[download]').classes()).toContain('touch-target')
  })

  // TC-HERO-036
  it('does not use positive tabindex values', () => {
    const wrapper = mountHero()

    const positiveTabIndexes = wrapper
      .findAll('[tabindex]')
      .filter((element) => Number(element.attributes('tabindex')) > 0)

    expect(positiveTabIndexes).toHaveLength(0)
  })

  // TC-HERO-037
  it('renders View Projects before Download CV in DOM order', () => {
    const wrapper = mountHero()

    const linkTexts = wrapper.findAll('a').map((link) => link.text())

    expect(linkTexts).toEqual(['View Projects', 'Download CV'])
  })
})

describe('Hero Section — Approved Design Regression', () => {
  // TC-HERO-038
  it('does not render social navigation', () => {
    const wrapper = mountHero()

    expect(wrapper.find('nav').exists()).toBe(false)
  })

  // TC-HERO-039
  it('does not render the removed social links heading', () => {
    const wrapper = mountHero()

    expect(wrapper.text()).not.toContain('Connect with me')
  })

  // TC-HERO-040
  it('renders exactly two links when the CV URL is available', () => {
    const wrapper = mountHero()

    expect(wrapper.findAll('a')).toHaveLength(2)
  })

  // TC-HERO-041
  it('renders exactly one link when the CV URL is unavailable', () => {
    const wrapper = mountHero({ cvUrl: null })

    expect(wrapper.findAll('a')).toHaveLength(1)
  })
})
