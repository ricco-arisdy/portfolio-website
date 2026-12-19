import type { SkillCategory } from '@/types/skill'

export const skillCategories = [
  {
    id: 'mobile-development',
    name: 'Mobile Development',
    skills: [
      { name: 'Flutter' },
      { name: 'Dart' },
      { name: 'Provider' },
      { name: 'GetX' },
      { name: 'Dio' },
      { name: 'HTTP' },
      { name: 'SharedPreferences' },
    ],
  },
  {
    id: 'software-testing',
    name: 'Software Testing',
    skills: [
      { name: 'Unit Testing' },
      { name: 'Manual Testing' },
      { name: 'Test Scenario Design' },
      { name: 'API Testing' },
      { name: 'User Acceptance Testing (UAT)' },
      { name: 'System Usability Scale (SUS)' },
    ],
  },
  {
    id: 'software-engineering',
    name: 'Software Engineering',
    skills: [
      { name: 'SDLC' },
      { name: 'System Design' },
      { name: 'MVVM' },
      { name: 'Clean Architecture' },
      { name: 'Feature-based Structure' },
    ],
  },
  {
    id: 'backend-database',
    name: 'Backend & Database',
    skills: [
      { name: 'REST API' },
      { name: 'MySQL' },
      { name: 'PHP' },
      { name: 'Go (Basic)' },
      { name: 'Firebase' },
    ],
  },
  {
    id: 'mobile-security',
    name: 'Mobile Security',
    skills: [
      { name: 'freeRASP' },
      { name: 'Root/Jailbreak Detection' },
      { name: 'Bootloader Check' },
      { name: 'Knox Check' },
    ],
  },
  {
    id: 'development-tools',
    name: 'Development Tools',
    skills: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Postman' },
      { name: 'Figma' },
      { name: 'VS Code' },
      { name: 'Trello' },
    ],
  },
  {
    id: 'soft-skills',
    name: 'Soft Skills',
    skills: [{ name: 'Problem Solving' }, { name: 'Teamwork' }, { name: 'Communication' }],
  },
] satisfies SkillCategory[]
