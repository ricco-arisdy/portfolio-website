import { createRouter, createWebHistory } from 'vue-router'

import { NAVIGATION_ITEMS } from '@/utils/constants'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('@/views/ProjectsView.vue'),
    },
    {
      path: '/projects/:slug',
      name: 'project-detail',
      component: () => import('@/views/ProjectDetailView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],

  scrollBehavior(to, from, savedPosition) {
    // Restore scroll position on browser Back and Forward
    if (savedPosition) {
      return {
        ...savedPosition,
        behavior: 'instant',
      }
    }

    // Respect the user's motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Handle homepage section navigation
    if (to.name === 'home' && to.hash) {
      const sectionId = to.hash.slice(1)

      const isValidSection = NAVIGATION_ITEMS.some((item) => item.id === sectionId)

      if (isValidSection) {
        const target = document.getElementById(sectionId)

        if (target) {
          const navbar = document.getElementById('app-navbar')
          const navbarHeight = navbar?.getBoundingClientRect().height ?? 0

          return {
            el: target,
            top: navbarHeight,
            behavior: prefersReducedMotion ? 'instant' : 'smooth',
          }
        }
      }
    }

    // Scroll to top on page navigation
    return {
      top: 0,
      left: 0,
      behavior:
        to.name === 'home' && from.name === 'home' && !prefersReducedMotion ? 'smooth' : 'instant',
    }
  },
})

export default router
