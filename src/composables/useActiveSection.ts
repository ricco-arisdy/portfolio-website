import { nextTick, onMounted, onUnmounted, readonly, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { projects } from '@/data/projects'
import { NAVIGATION_ITEMS, type SectionId } from '@/utils/constants'

export function useActiveSection() {
  const route = useRoute()
  const router = useRouter()

  const activeSection = ref<SectionId | null>(null)

  let observer: IntersectionObserver | null = null
  let animationFrameId: number | null = null

  let mounted = false
  let initialized = false

  let sections: {
    id: SectionId
    element: HTMLElement
  }[] = []

  function getNavbarHeight() {
    return document.getElementById('app-navbar')?.getBoundingClientRect().height ?? 0
  }

  function updateActiveSection() {
    if (route.name !== 'home') {
      return
    }

    // Clear stale state when homepage sections are unavailable
    if (sections.length === 0) {
      activeSection.value = null
      return
    }

    // Home is active at the top of the page
    if (window.scrollY <= 1) {
      activeSection.value = 'home'
      return
    }

    // Activate the last available section at the bottom of the page
    const documentHeight = document.documentElement.scrollHeight

    const isAtBottom = window.scrollY + window.innerHeight >= documentHeight - 2

    if (isAtBottom) {
      activeSection.value = sections[sections.length - 1]?.id ?? null
      return
    }

    // Detect the section below the sticky navbar
    const activationPoint = getNavbarHeight() + 2

    let currentSection: SectionId = 'home'

    for (const section of sections) {
      const rect = section.element.getBoundingClientRect()

      if (rect.top <= activationPoint) {
        currentSection = section.id
      }
    }

    activeSection.value = currentSection
  }

  function scheduleUpdate() {
    if (!mounted || animationFrameId !== null) {
      return
    }

    animationFrameId = window.requestAnimationFrame(() => {
      animationFrameId = null
      updateActiveSection()
    })
  }

  function cleanupObserver() {
    observer?.disconnect()
    observer = null

    window.removeEventListener('scroll', scheduleUpdate)
    window.removeEventListener('resize', scheduleUpdate)

    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }

    sections = []
  }

  function setupActiveSection() {
    cleanupObserver()

    // Project listing page
    if (route.name === 'projects') {
      activeSection.value = 'projects'
      return
    }

    // Valid project detail page
    if (route.name === 'project-detail') {
      const isValidProject = projects.some((project) => project.slug === route.params.slug)

      activeSection.value = isValidProject ? 'projects' : null
      return
    }

    // Unknown pages
    if (route.name !== 'home') {
      activeSection.value = null
      return
    }

    // Collect homepage sections
    for (const item of NAVIGATION_ITEMS) {
      const element = document.getElementById(item.id)

      if (element) {
        sections.push({
          id: item.id,
          element,
        })
      }
    }

    // Observe section visibility
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(scheduleUpdate, {
        threshold: 0,
      })

      for (const section of sections) {
        observer.observe(section.element)
      }
    }

    // Track scrolling and viewport changes
    window.addEventListener('scroll', scheduleUpdate, {
      passive: true,
    })

    window.addEventListener('resize', scheduleUpdate)

    updateActiveSection()
  }

  onMounted(async () => {
    mounted = true

    await router.isReady()
    await nextTick()

    if (!mounted) {
      return
    }

    // Enable route-driven setup only after initial router readiness
    initialized = true

    setupActiveSection()
  })

  watch(
    () => route.path,
    async () => {
      // Initial setup is handled by the mounted lifecycle
      if (!mounted || !initialized) {
        return
      }

      await nextTick()

      // Recheck lifecycle state after the asynchronous boundary
      if (!mounted || !initialized) {
        return
      }

      setupActiveSection()
    },
    {
      flush: 'post',
    },
  )

  onUnmounted(() => {
    mounted = false
    initialized = false

    cleanupObserver()
  })

  return {
    activeSection: readonly(activeSection),
  }
}
