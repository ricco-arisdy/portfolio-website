import { describe, expect, it } from 'vitest'

import { profile } from '@/data/profile'
import { education } from '@/data/education'
import { experiences } from '@/data/experiences'
import { skillCategories } from '@/data/skills'
import { projects } from '@/data/projects'
import { certifications } from '@/data/certifications'
import { socialLinks } from '@/data/socialLink'

import type { Profile } from '@/types/profile'
import type { Education } from '@/types/education'
import type { Experience } from '@/types/experience'
import type { Project } from '@/types/project'
import type { Certification } from '@/types/certification'
import type { SocialLink } from '@/types/socialLink'

// ==================================================
// A. IMPORT & TEST HELPERS
// ==================================================

const profileData: Profile = profile
const educationData: Education[] = education
const experienceData: Experience[] = experiences
const projectData: Project[] = projects
const certificationData: Certification[] = certifications
const socialLinkData: SocialLink[] = socialLinks

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0
}

function hasUniqueValues(values: string[]): boolean {
  return new Set(values).size === values.length
}

function isValidMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && Number(value.slice(0, 4)) > 0
}

function isValidDate(value: string): boolean {
  if (/^\d{4}$/.test(value)) {
    return Number(value) > 0
  }

  if (isValidMonth(value)) {
    return true
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) === 0) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value)

    return url.protocol === 'https:' && url.hostname.length > 0
  } catch {
    return false
  }
}

const markdownFiles = import.meta.glob<string>('../content/projects/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

// ==================================================
// B. PROFILE TESTING
// ==================================================

describe('Profile Data', () => {
  it('should contain required profile information', () => {
    expect(isNonEmpty(profileData.fullName)).toBe(true)
    expect(isNonEmpty(profileData.headline)).toBe(true)
    expect(isNonEmpty(profileData.summary)).toBe(true)
    expect(isNonEmpty(profileData.location)).toBe(true)
  })

  it('should contain a valid email address', () => {
    expect(profileData.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  })

  it('should contain a valid phone number', () => {
    expect(profileData.phone).toMatch(/^\+[1-9]\d{7,14}$/)
  })

  it('should contain valid profile asset references', () => {
    expect(isNonEmpty(profileData.avatar ?? '')).toBe(true)
    expect(profileData.cvUrl).toMatch(/\.pdf$/i)
  })
})

// ==================================================
// C. EDUCATION TESTING
// ==================================================

describe('Education Data', () => {
  it('should contain unique education IDs', () => {
    expect(hasUniqueValues(educationData.map((item) => item.id))).toBe(true)
  })

  it('should contain required education information', () => {
    expect(educationData.length).toBeGreaterThan(0)

    for (const item of educationData) {
      expect(isNonEmpty(item.id)).toBe(true)
      expect(isNonEmpty(item.institution)).toBe(true)
      expect(isNonEmpty(item.degree)).toBe(true)
      expect(isNonEmpty(item.fieldOfStudy)).toBe(true)
      expect(isNonEmpty(item.location)).toBe(true)
    }
  })

  it('should contain consistent education periods', () => {
    for (const item of educationData) {
      expect(Number.isInteger(item.startYear)).toBe(true)
      expect(item.startYear).toBeGreaterThan(0)

      expect(item.endYear === null || Number.isInteger(item.endYear)).toBe(true)

      expect(item.endYear === null || item.endYear >= item.startYear).toBe(true)

      expect(item.status !== 'graduated' || item.endYear !== null).toBe(true)

      expect(item.status !== 'ongoing' || item.endYear === null).toBe(true)
    }
  })

  it('should contain valid GPA values', () => {
    for (const item of educationData) {
      expect(item.gpa === null || item.gpaScale !== null).toBe(true)

      expect(item.gpa === null || item.gpa >= 0).toBe(true)

      expect(item.gpa === null || item.gpa <= (item.gpaScale ?? 0)).toBe(true)

      expect(item.gpaScale === null || item.gpaScale > 0).toBe(true)
    }
  })
})

// ==================================================
// D. EXPERIENCE TESTING
// ==================================================

describe('Experience Data', () => {
  it('should contain unique experience IDs', () => {
    expect(hasUniqueValues(experienceData.map((item) => item.id))).toBe(true)
  })

  it('should contain required experience information', () => {
    expect(experienceData.length).toBeGreaterThan(0)

    for (const item of experienceData) {
      expect(isNonEmpty(item.id)).toBe(true)
      expect(isNonEmpty(item.company)).toBe(true)
      expect(isNonEmpty(item.position)).toBe(true)
    }
  })

  it('should contain valid and consistent dates', () => {
    for (const item of experienceData) {
      expect(isValidMonth(item.startDate)).toBe(true)

      expect(item.endDate === null || isValidMonth(item.endDate)).toBe(true)

      expect(item.endDate === null || item.endDate >= item.startDate).toBe(true)
    }
  })

  it('should contain responsibilities and technologies', () => {
    for (const item of experienceData) {
      expect(item.responsibilities.length).toBeGreaterThan(0)
      expect(item.technologies.length).toBeGreaterThan(0)

      expect(item.responsibilities.every(isNonEmpty)).toBe(true)
      expect(item.technologies.every(isNonEmpty)).toBe(true)
    }
  })
})

// ==================================================
// E. SKILL TESTING
// ==================================================

describe('Skill Data', () => {
  it('should contain unique skill category IDs', () => {
    expect(hasUniqueValues(skillCategories.map((item) => item.id))).toBe(true)
  })

  it('should contain valid skill categories', () => {
    expect(skillCategories.length).toBeGreaterThan(0)

    for (const category of skillCategories) {
      expect(isNonEmpty(category.id)).toBe(true)
      expect(isNonEmpty(category.name)).toBe(true)
      expect(category.skills.length).toBeGreaterThan(0)
    }
  })

  it('should contain valid skill names', () => {
    for (const category of skillCategories) {
      for (const skill of category.skills) {
        expect(isNonEmpty(skill.name)).toBe(true)
      }
    }
  })

  it('should not contain duplicate skills within a category', () => {
    for (const category of skillCategories) {
      const skillNames = category.skills.map((skill) => skill.name.trim().toLowerCase())

      expect(hasUniqueValues(skillNames)).toBe(true)
    }
  })
})

// ==================================================
// F. PROJECT TESTING
// ==================================================

describe('Project Data', () => {
  it('should contain unique project IDs', () => {
    expect(hasUniqueValues(projectData.map((item) => item.id))).toBe(true)
  })

  it('should contain unique and valid project slugs', () => {
    expect(hasUniqueValues(projectData.map((item) => item.slug))).toBe(true)

    for (const item of projectData) {
      expect(item.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    }
  })

  it('should contain required project information', () => {
    expect(projectData.length).toBeGreaterThan(0)

    for (const item of projectData) {
      expect(isNonEmpty(item.id)).toBe(true)
      expect(isNonEmpty(item.title)).toBe(true)
      expect(isNonEmpty(item.description)).toBe(true)
      expect(item.technologies.length).toBeGreaterThan(0)
      expect(item.technologies.every(isNonEmpty)).toBe(true)
    }
  })

  it('should contain valid and consistent project dates', () => {
    for (const item of projectData) {
      expect(isValidMonth(item.startDate)).toBe(true)

      expect(item.endDate === null || isValidMonth(item.endDate)).toBe(true)

      expect(item.endDate === null || item.endDate >= item.startDate).toBe(true)
    }
  })

  it('should contain consistent project statuses', () => {
    for (const item of projectData) {
      expect(item.status !== 'completed' || item.endDate !== null).toBe(true)

      expect(item.status !== 'in-progress' || item.endDate === null).toBe(true)
    }
  })

  it('should contain valid external URLs when provided', () => {
    for (const item of projectData) {
      expect(item.repositoryUrl === null || isHttpsUrl(item.repositoryUrl)).toBe(true)

      expect(item.demoUrl === null || isHttpsUrl(item.demoUrl)).toBe(true)
    }
  })

  it('should contain valid optional cover references', () => {
    for (const item of projectData) {
      expect(item.coverImage === null || isNonEmpty(item.coverImage)).toBe(true)
    }
  })
})

// ==================================================
// G. CERTIFICATION TESTING
// ==================================================

describe('Certification Data', () => {
  it('should contain unique certification IDs', () => {
    expect(hasUniqueValues(certificationData.map((item) => item.id))).toBe(true)
  })

  it('should contain required certification information', () => {
    expect(certificationData.length).toBeGreaterThan(0)

    for (const item of certificationData) {
      expect(isNonEmpty(item.id)).toBe(true)
      expect(isNonEmpty(item.name)).toBe(true)
      expect(isNonEmpty(item.issuer)).toBe(true)
    }
  })

  it('should contain valid certification dates', () => {
    for (const item of certificationData) {
      expect(isValidDate(item.issueDate)).toBe(true)

      expect(item.expiryDate === null || isValidDate(item.expiryDate)).toBe(true)

      const precision = Math.min(
        item.issueDate.length,
        item.expiryDate?.length ?? item.issueDate.length,
      )

      expect(
        item.expiryDate === null ||
          item.expiryDate.slice(0, precision) >= item.issueDate.slice(0, precision),
      ).toBe(true)
    }
  })

  it('should contain valid optional credential references', () => {
    for (const item of certificationData) {
      expect(item.credentialUrl === null || isHttpsUrl(item.credentialUrl)).toBe(true)

      expect(item.credentialId === null || isNonEmpty(item.credentialId)).toBe(true)

      expect(item.image === null || isNonEmpty(item.image)).toBe(true)
    }
  })
})

// ==================================================
// H. SOCIAL LINK TESTING
// ==================================================

describe('Social Link Data', () => {
  it('should contain unique social platform IDs', () => {
    expect(hasUniqueValues(socialLinkData.map((item) => item.id))).toBe(true)
  })

  it('should contain valid social platform labels', () => {
    for (const item of socialLinkData) {
      expect(isNonEmpty(item.label)).toBe(true)
    }
  })

  it('should contain valid GitHub and LinkedIn URLs', () => {
    const github = socialLinkData.find((item) => item.id === 'github')

    const linkedin = socialLinkData.find((item) => item.id === 'linkedin')

    expect(github).toBeDefined()
    expect(linkedin).toBeDefined()

    expect(github?.url).toMatch(/^https:\/\/github\.com\/[a-zA-Z0-9-]+\/?$/)

    expect(
      linkedin?.url === null ||
        /^https:\/\/(?:www\.)?linkedin\.com\/in\/[^/\s]+\/?$/.test(linkedin?.url ?? ''),
    ).toBe(true)
  })

  it('should generate email URL from profile data', () => {
    const email = socialLinkData.find((item) => item.id === 'email')

    expect(email).toBeDefined()

    expect(email?.url).toBe(`mailto:${profileData.email}`)
  })

  it('should generate WhatsApp URL from profile data', () => {
    const whatsapp = socialLinkData.find((item) => item.id === 'whatsapp')

    const expectedUrl = profileData.phone
      ? `https://wa.me/${profileData.phone.replace(/\D/g, '')}`
      : null

    expect(whatsapp).toBeDefined()
    expect(whatsapp?.url).toBe(expectedUrl)
  })
})

// ==================================================
// I. MARKDOWN CONTENT TESTING
// ==================================================

describe('Markdown Content', () => {
  it('should contain referenced case study files', () => {
    for (const item of projectData) {
      const path = `../content/projects/${item.caseStudy}`

      expect(item.caseStudy === null || Object.hasOwn(markdownFiles, path)).toBe(true)
    }
  })

  it('should contain non-empty markdown content', () => {
    expect(Object.keys(markdownFiles).length).toBeGreaterThan(0)

    for (const content of Object.values(markdownFiles)) {
      expect(isNonEmpty(content)).toBe(true)
    }
  })

  it('should contain required case study sections', () => {
    const requiredSections = [
      'Overview',
      'Problem Statement',
      'Objectives',
      'My Role',
      'Tech Stack',
      'Key Features',
      'System Architecture',
      'UI/UX Design',
      'Testing & Quality',
      'Challenges & Solutions',
      'Results & Achievements',
      'Project Links',
    ]

    for (const content of Object.values(markdownFiles)) {
      const headings = Array.from(content.matchAll(/^##\s+(.+?)\s*$/gm), (match) =>
        match[1]?.trim(),
      )

      for (const section of requiredSections) {
        expect(headings).toContain(section)
      }
    }
  })
})
