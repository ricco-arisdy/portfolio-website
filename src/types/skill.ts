export interface Skill {
  name: string
}

export interface SkillCategory {
  id: string
  name: string
  skills: Skill[]
}
