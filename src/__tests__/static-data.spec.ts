import { describe, expect, it } from 'vitest'

import { profile } from '@/data/profile'
import { aboutParagraphs } from '@/data/about'
import { education } from '@/data/education'
import { experiences } from '@/data/experiences'
import { skillCategories } from '@/data/skills'
import { projects } from '@/data/projects'
import { certifications } from '@/data/certifications'
import { socialLinks } from '@/data/socialLink'
import { featuredProjectPreview } from '@/data/featuredProjectPreview'

import { isValidSocialUrl } from '@/utils/socialLinks'

import type { Profile } from '@/types/profile'
import type { Education, EducationStatus } from '@/types/education'
import type { Experience, EmploymentType } from '@/types/experience'
import type { Project, ProjectCategory, ProjectStatus } from '@/types/project'
import type { Certification } from '@/types/certification'
import type { SocialLink, SocialPlatform } from '@/types/socialLink'
import type { AvailabilityStatus } from '@/types/profile'

// ==================================================
// A. IMPORT & TEST HELPERS
// ==================================================

const profileData: Profile = profile
const educationData: Education[] = education
const experienceData: Experience[] = experiences
const projectData: Project[] = projects
const certificationData: Certification[] = certifications
const socialLinkData: SocialLink[] = socialLinks
const previewData: Project = featuredProjectPreview

const availabilityStatuses: readonly AvailabilityStatus[] = [
  'open-to-work',
  'employed',
  'not-available',
]

const educationStatuses: readonly EducationStatus[] = ['ongoing', 'graduated', 'incomplete']

const employmentTypes: readonly EmploymentType[] = [
  'internship',
  'full-time',
  'part-time',
  'contract',
  'freelance',
]

const projectCategories: readonly ProjectCategory[] = ['mobile', 'qa', 'web', 'other']

const projectStatuses: readonly ProjectStatus[] = [
  'planned',
  'in-progress',
  'completed',
  'archived',
]

const socialPlatforms: readonly SocialPlatform[] = ['github', 'linkedin', 'email', 'whatsapp']

const markdownFiles = import.meta.glob<string>('../content/projects/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0
}

function hasUniqueValues(values: readonly string[]): boolean {
  return new Set(values).size === values.length
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

function hasUniqueNormalizedValues(values: readonly string[]): boolean {
  return hasUniqueValues(values.map(normalizeText))
}

function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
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
  return value.startsWith('https://') && isValidSocialUrl(value)
}

function isImageReference(value: string): boolean {
  return (
    isNonEmpty(value) &&
    value === value.trim() &&
    (/\.(webp|png|jpe?g|svg|avif|gif)(?:[?#].*)?$/i.test(value) ||
      /^data:image\/(?:webp|png|jpeg|svg\+xml|avif|gif);/i.test(value))
  )
}

// ==================================================
// B. PROFILE TESTING
// ==================================================

describe('Profile Data', () => {
  // TC-DATA-001
  it('should contain required profile information', () => {
    expect(isNonEmpty(profileData.fullName)).toBe(true)
    expect(isNonEmpty(profileData.headline)).toBe(true)
    expect(isNonEmpty(profileData.summary)).toBe(true)
    expect(isNonEmpty(profileData.location)).toBe(true)
  })

  // TC-DATA-002
  it('should contain a valid email address', () => {
    expect(isValidSocialUrl(`mailto:${profileData.email}`)).toBe(true)
  })

  // TC-DATA-003
  it('should contain a valid phone number', () => {
    expect(profileData.phone).toMatch(/^\+[1-9]\d{7,14}$/)
  })

  // TC-DATA-004
  it('should contain valid profile asset references', () => {
    expect(isNonEmpty(profileData.avatar ?? '')).toBe(true)
    expect(profileData.cvUrl).toMatch(/\.pdf$/i)
  })

  // TC-DATA-036
  it('should contain a supported availability status when provided', () => {
    expect([null, ...availabilityStatuses]).toContain(profileData.availability)
  })

  // TC-DATA-037
  it('should contain trimmed required profile fields', () => {
    const fields = [
      profileData.fullName,
      profileData.headline,
      profileData.summary,
      profileData.location,
      profileData.email,
    ]

    for (const value of fields) {
      expect(value).toBe(value.trim())
    }
  })

  // TC-DATA-038
  it('should resolve the CV URL using the application base URL', () => {
    expect(profileData.cvUrl).toBe(`${import.meta.env.BASE_URL}documents/CV_Mobile_Developer.pdf`)
  })

  // TC-DATA-039
  it('should contain a supported avatar image reference', () => {
    expect(isImageReference(profileData.avatar ?? '')).toBe(true)
  })
})

// ==================================================
// C. ABOUT TESTING
// ==================================================

describe('About Data', () => {
  // TC-DATA-040
  it('should contain at least one background paragraph', () => {
    expect(aboutParagraphs.length).toBeGreaterThan(0)
  })

  // TC-DATA-041
  it('should contain non-empty background paragraphs', () => {
    expect(aboutParagraphs.every(isNonEmpty)).toBe(true)
  })

  // TC-DATA-042
  it('should contain trimmed background paragraphs', () => {
    for (const paragraph of aboutParagraphs) {
      expect(paragraph).toBe(paragraph.trim())
    }
  })

  // TC-DATA-043
  it('should not contain duplicate background paragraphs', () => {
    expect(hasUniqueNormalizedValues(aboutParagraphs)).toBe(true)
  })
})

// ==================================================
// D. EDUCATION TESTING
// ==================================================

describe('Education Data', () => {
  // TC-DATA-005
  it('should contain unique education IDs', () => {
    expect(hasUniqueValues(educationData.map((item) => item.id))).toBe(true)
  })

  // TC-DATA-006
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

  // TC-DATA-007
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

  // TC-DATA-008
  it('should contain valid GPA values', () => {
    for (const item of educationData) {
      expect(item.gpa === null || item.gpaScale !== null).toBe(true)

      expect(item.gpa === null || item.gpa >= 0).toBe(true)

      expect(item.gpa === null || item.gpa <= (item.gpaScale ?? 0)).toBe(true)

      expect(item.gpaScale === null || item.gpaScale > 0).toBe(true)
    }
  })

  // TC-DATA-044
  it('should contain supported education statuses', () => {
    for (const item of educationData) {
      expect(educationStatuses).toContain(item.status)
    }
  })

  // TC-DATA-045
  it('should contain finite GPA and GPA scale values when provided', () => {
    for (const item of educationData) {
      expect(item.gpa === null || Number.isFinite(item.gpa)).toBe(true)

      expect(item.gpaScale === null || Number.isFinite(item.gpaScale)).toBe(true)
    }
  })

  // TC-DATA-046
  it('should contain valid education identifier formats', () => {
    for (const item of educationData) {
      expect(isValidSlug(item.id)).toBe(true)
    }
  })
})

// ==================================================
// E. EXPERIENCE TESTING
// ==================================================

describe('Experience Data', () => {
  // TC-DATA-009
  it('should contain unique experience IDs', () => {
    expect(hasUniqueValues(experienceData.map((item) => item.id))).toBe(true)
  })

  // TC-DATA-010
  it('should contain required experience information', () => {
    expect(experienceData.length).toBeGreaterThan(0)

    for (const item of experienceData) {
      expect(isNonEmpty(item.id)).toBe(true)
      expect(isNonEmpty(item.company)).toBe(true)
      expect(isNonEmpty(item.position)).toBe(true)
    }
  })

  // TC-DATA-011
  it('should contain valid and consistent dates', () => {
    for (const item of experienceData) {
      expect(isValidMonth(item.startDate)).toBe(true)

      expect(item.endDate === null || isValidMonth(item.endDate)).toBe(true)

      expect(item.endDate === null || item.endDate >= item.startDate).toBe(true)
    }
  })

  // TC-DATA-012
  it('should contain responsibilities and technologies', () => {
    for (const item of experienceData) {
      expect(item.responsibilities.length).toBeGreaterThan(0)
      expect(item.technologies.length).toBeGreaterThan(0)

      expect(item.responsibilities.every(isNonEmpty)).toBe(true)
      expect(item.technologies.every(isNonEmpty)).toBe(true)
    }
  })

  // TC-DATA-047
  it('should contain supported employment types', () => {
    for (const item of experienceData) {
      expect(employmentTypes).toContain(item.employmentType)
    }
  })

  // TC-DATA-048
  it('should not contain duplicate responsibilities within an experience', () => {
    for (const item of experienceData) {
      expect(hasUniqueNormalizedValues(item.responsibilities)).toBe(true)
    }
  })

  // TC-DATA-049
  it('should not contain duplicate technologies within an experience', () => {
    for (const item of experienceData) {
      expect(hasUniqueNormalizedValues(item.technologies)).toBe(true)
    }
  })

  // TC-DATA-050
  it('should contain valid experience identifier formats', () => {
    for (const item of experienceData) {
      expect(isValidSlug(item.id)).toBe(true)
    }
  })
})

// ==================================================
// F. SKILL TESTING
// ==================================================

describe('Skill Data', () => {
  // TC-DATA-013
  it('should contain unique skill category IDs', () => {
    expect(hasUniqueValues(skillCategories.map((item) => item.id))).toBe(true)
  })

  // TC-DATA-014
  it('should contain valid skill categories', () => {
    expect(skillCategories.length).toBeGreaterThan(0)

    for (const category of skillCategories) {
      expect(isNonEmpty(category.id)).toBe(true)
      expect(isNonEmpty(category.name)).toBe(true)
      expect(category.skills.length).toBeGreaterThan(0)
    }
  })

  // TC-DATA-015
  it('should contain valid skill names', () => {
    for (const category of skillCategories) {
      for (const skill of category.skills) {
        expect(isNonEmpty(skill.name)).toBe(true)
      }
    }
  })

  // TC-DATA-016
  it('should not contain duplicate skills within a category', () => {
    for (const category of skillCategories) {
      expect(hasUniqueNormalizedValues(category.skills.map((skill) => skill.name))).toBe(true)
    }
  })

  // TC-DATA-051
  it('should contain valid skill category identifier formats', () => {
    for (const category of skillCategories) {
      expect(isValidSlug(category.id)).toBe(true)
    }
  })

  // TC-DATA-052
  it('should contain unique skill category names', () => {
    expect(hasUniqueNormalizedValues(skillCategories.map((category) => category.name))).toBe(true)
  })

  // TC-DATA-053
  it('should contain trimmed category and skill names', () => {
    for (const category of skillCategories) {
      expect(category.name).toBe(category.name.trim())

      for (const skill of category.skills) {
        expect(skill.name).toBe(skill.name.trim())
      }
    }
  })
})

// ==================================================
// G. PROJECT TESTING
// ==================================================

describe('Project Data', () => {
  // TC-DATA-017
  it('should contain unique project IDs', () => {
    expect(hasUniqueValues(projectData.map((item) => item.id))).toBe(true)
  })

  // TC-DATA-018
  it('should contain unique and valid project slugs', () => {
    expect(hasUniqueValues(projectData.map((item) => item.slug))).toBe(true)

    for (const item of projectData) {
      expect(isValidSlug(item.slug)).toBe(true)
    }
  })

  // TC-DATA-019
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

  // TC-DATA-020
  it('should contain valid and consistent project dates', () => {
    for (const item of projectData) {
      expect(isValidMonth(item.startDate)).toBe(true)

      expect(item.endDate === null || isValidMonth(item.endDate)).toBe(true)

      expect(item.endDate === null || item.endDate >= item.startDate).toBe(true)
    }
  })

  // TC-DATA-021
  it('should contain consistent project statuses', () => {
    for (const item of projectData) {
      expect(item.status !== 'completed' || item.endDate !== null).toBe(true)

      expect(item.status !== 'in-progress' || item.endDate === null).toBe(true)
    }
  })

  // TC-DATA-022
  it('should contain valid external URLs when provided', () => {
    for (const item of projectData) {
      expect(item.repositoryUrl === null || isHttpsUrl(item.repositoryUrl)).toBe(true)

      expect(item.demoUrl === null || isHttpsUrl(item.demoUrl)).toBe(true)
    }
  })

  // TC-DATA-023
  it('should contain valid optional cover references', () => {
    for (const item of projectData) {
      expect(item.coverImage === null || isImageReference(item.coverImage)).toBe(true)
    }
  })

  // TC-DATA-054
  it('should contain supported project categories', () => {
    for (const item of projectData) {
      expect(projectCategories).toContain(item.category)
    }
  })

  // TC-DATA-055
  it('should contain supported project statuses', () => {
    for (const item of projectData) {
      expect(projectStatuses).toContain(item.status)
    }
  })

  // TC-DATA-056
  it('should contain boolean featured flags', () => {
    for (const item of projectData) {
      expect(typeof item.featured).toBe('boolean')
    }
  })

  // TC-DATA-057
  it('should not contain duplicate technologies within a project', () => {
    for (const item of projectData) {
      expect(hasUniqueNormalizedValues(item.technologies)).toBe(true)
    }
  })

  // TC-DATA-058
  it('should contain valid project identifier formats', () => {
    for (const item of projectData) {
      expect(isValidSlug(item.id)).toBe(true)
    }
  })

  // TC-DATA-059
  it('should contain case study filenames matching their project slugs', () => {
    for (const item of projectData) {
      expect([null, `${item.slug}.md`]).toContain(item.caseStudy)
    }
  })
})

// ==================================================
// H. CERTIFICATION TESTING
// ==================================================

describe('Certification Data', () => {
  // TC-DATA-024
  it('should contain unique certification IDs', () => {
    expect(hasUniqueValues(certificationData.map((item) => item.id))).toBe(true)
  })

  // TC-DATA-025
  it('should contain required certification information', () => {
    expect(certificationData.length).toBeGreaterThan(0)

    for (const item of certificationData) {
      expect(isNonEmpty(item.id)).toBe(true)
      expect(isNonEmpty(item.name)).toBe(true)
      expect(isNonEmpty(item.issuer)).toBe(true)
    }
  })

  // TC-DATA-026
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

  // TC-DATA-027
  it('should contain valid optional credential references', () => {
    for (const item of certificationData) {
      expect(item.credentialUrl === null || isHttpsUrl(item.credentialUrl)).toBe(true)

      expect(item.credentialId === null || isNonEmpty(item.credentialId)).toBe(true)

      expect(item.image === null || isImageReference(item.image)).toBe(true)
    }
  })

  // TC-DATA-060
  it('should contain valid certification identifier formats', () => {
    for (const item of certificationData) {
      expect(isValidSlug(item.id)).toBe(true)
    }
  })

  // TC-DATA-061
  it('should contain trimmed credential IDs when provided', () => {
    for (const item of certificationData) {
      expect(item.credentialId).toBe(item.credentialId?.trim() ?? null)
    }
  })

  // TC-DATA-062
  it('should not contain duplicate credential IDs from the same issuer', () => {
    const credentialKeys = certificationData.flatMap((item) =>
      item.credentialId === null
        ? []
        : [JSON.stringify([normalizeText(item.issuer), item.credentialId.trim()])],
    )

    expect(hasUniqueValues(credentialKeys)).toBe(true)
  })
})

// ==================================================
// I. SOCIAL LINK TESTING
// ==================================================

describe('Social Link Data', () => {
  // TC-DATA-028
  it('should contain unique social platform IDs', () => {
    expect(hasUniqueValues(socialLinkData.map((item) => item.id))).toBe(true)
  })

  // TC-DATA-029
  it('should contain valid social platform labels', () => {
    for (const item of socialLinkData) {
      expect(isNonEmpty(item.label)).toBe(true)
    }
  })

  // TC-DATA-030
  it('should contain valid GitHub and LinkedIn URLs', () => {
    const github = socialLinkData.find((item) => item.id === 'github')
    const linkedin = socialLinkData.find((item) => item.id === 'linkedin')

    expect(github).toBeDefined()
    expect(linkedin).toBeDefined()

    expect(github?.url).toMatch(/^https:\/\/github\.com\/[a-zA-Z0-9-]+\/?$/)

    expect(
      linkedin?.url === null ||
        /^https:\/\/(?:www\.)?linkedin\.com\/in\/[^/?#\s]+\/?$/.test(linkedin?.url ?? ''),
    ).toBe(true)
  })

  // TC-DATA-031
  it('should generate email URL from profile data', () => {
    const email = socialLinkData.find((item) => item.id === 'email')

    expect(email).toBeDefined()
    expect(email?.url).toBe(`mailto:${profileData.email}`)
  })

  // TC-DATA-032
  it('should generate WhatsApp URL from profile data', () => {
    const whatsapp = socialLinkData.find((item) => item.id === 'whatsapp')

    const expectedUrl = profileData.phone
      ? `https://wa.me/${profileData.phone.replace(/\D/g, '')}`
      : null

    expect(whatsapp).toBeDefined()
    expect(whatsapp?.url).toBe(expectedUrl)
  })

  // TC-DATA-063
  it('should contain exactly the supported social platforms', () => {
    expect(socialLinkData.map((item) => item.id).sort()).toEqual([...socialPlatforms].sort())
  })

  // TC-DATA-064
  it('should contain valid social URLs whenever provided', () => {
    for (const item of socialLinkData) {
      expect(item.url === null || isValidSocialUrl(item.url)).toBe(true)
    }
  })

  // TC-DATA-065
  it('should contain URLs matching their social platform domains', () => {
    const expectedHosts = {
      github: ['github.com'],
      linkedin: ['linkedin.com', 'www.linkedin.com'],
      whatsapp: ['wa.me'],
    }

    function matchesPlatform(link: SocialLink): boolean {
      if (link.url === null) {
        return true
      }

      if (!isValidSocialUrl(link.url)) {
        return false
      }

      const url = new URL(link.url)

      if (link.id === 'email') {
        return url.protocol === 'mailto:'
      }

      return (
        url.protocol === 'https:' &&
        expectedHosts[link.id].includes(url.hostname) &&
        url.port === ''
      )
    }

    for (const item of socialLinkData) {
      expect(matchesPlatform(item), `Invalid URL for ${item.id}`).toBe(true)
    }
  })
})

// ==================================================
// J. MARKDOWN CONTENT TESTING
// ==================================================

describe('Markdown Content', () => {
  // TC-DATA-033
  it('should contain referenced case study files', () => {
    for (const item of projectData) {
      const path = `../content/projects/${item.caseStudy}`

      expect(item.caseStudy === null || Object.hasOwn(markdownFiles, path)).toBe(true)
    }
  })

  // TC-DATA-034
  it('should contain non-empty markdown content', () => {
    expect(Object.keys(markdownFiles).length).toBeGreaterThan(0)

    for (const content of Object.values(markdownFiles)) {
      expect(isNonEmpty(content)).toBe(true)
    }
  })

  // TC-DATA-035
  it('should contain required case study sections', () => {
    const requiredStandardSections = [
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
    ]

    const requiredCompactSections = [
      'Project Overview',
      'Project Information',
      'Key Features',
      'Technology Stack',
      'Project Outcome',
    ]

    for (const [path, content] of Object.entries(markdownFiles)) {
      const project = projectData.find((item) => path === `../content/projects/${item.caseStudy}`)

      const requiredSections =
        project?.detailLayout === 'compact' ? requiredCompactSections : requiredStandardSections

      const headings = Array.from(content.matchAll(/^##\s+(.+?)\s*$/gm), (match) =>
        match[1]?.trim(),
      )

      for (const section of requiredSections) {
        expect(headings).toContain(section)
      }
    }
  })

  // TC-DATA-066
  it('should not reuse case study files across different projects', () => {
    const caseStudies = projectData.flatMap((item) =>
      item.caseStudy === null ? [] : [item.caseStudy],
    )

    expect(hasUniqueValues(caseStudies)).toBe(true)
  })
})

// ==================================================
// K. FEATURED PROJECT PREVIEW TESTING
// ==================================================

describe('Featured Project Preview Data', () => {
  // TC-DATA-067
  it('should contain valid placeholder identity and content', () => {
    expect(isValidSlug(previewData.id)).toBe(true)
    expect(isValidSlug(previewData.slug)).toBe(true)
    expect(isNonEmpty(previewData.title)).toBe(true)
    expect(isNonEmpty(previewData.description)).toBe(true)
  })

  // TC-DATA-068
  it('should be configured as a planned featured placeholder', () => {
    expect(previewData.category).toBe('other')
    expect(previewData.status).toBe('planned')
    expect(previewData.featured).toBe(true)
  })

  // TC-DATA-069
  it('should not contain real project dates or technologies', () => {
    expect(previewData.startDate).toBe('')
    expect(previewData.endDate).toBeNull()
    expect(previewData.technologies).toEqual([])
  })

  // TC-DATA-070
  it('should remain isolated from real project data and references', () => {
    expect(projectData.some((item) => item.id === previewData.id)).toBe(false)
    expect(projectData.some((item) => item.slug === previewData.slug)).toBe(false)

    expect(previewData.coverImage).toBeNull()
    expect(previewData.repositoryUrl).toBeNull()
    expect(previewData.demoUrl).toBeNull()
    expect(previewData.caseStudy).toBeNull()
  })
})
