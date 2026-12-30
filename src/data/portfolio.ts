export const sections = [
  { id: 'about', label: 'About', color: '#b93526', mark: 'ABOUT' },
  { id: 'projects', label: 'Projects', color: '#295f94', mark: 'WORK' },
  { id: 'experience', label: 'Experience', color: '#506942', mark: 'EXP' },
  { id: 'contact', label: 'Contact', color: '#b17913', mark: 'CONTACT' },
] as const
export type Section = (typeof sections)[number]['id']
export const sectionFor = (path: string) => sections.find((s) => s.id === path.split('/')[1])

export const chapters = [
  'The problem',
  'Proposed solution',
  'My role',
  'Technical architecture',
  'Implementation decisions',
  'Challenges',
  'Results',
  'Lessons learned',
] as const
export type Project = {
  name: string
  description: string
  category: string
  stack: string[]
  cover?: string
  live?: string
  github?: string
  sample?: boolean
  study: Record<(typeof chapters)[number], string>
}
export type Entry = {
  kind: 'Employment' | 'Freelance' | 'Education' | 'Milestone'
  organization: string
  role: string
  period: string
  responsibilities: string[]
  achievements: string[]
}
export type Portfolio = {
  name: string
  role: string
  tagline: string
  about: {
    introduction: string
    background: string
    interests: string
    philosophy: string
    personal: string
    skills: string[]
    portrait?: string
  }
  projects: Project[]
  timeline: Entry[]
  contact: {
    email: string
    github: string
    linkedin: string
    socials: { label: string; url: string }[]
    resume: string
    availability: string
  }
}

// Blank fields show editorial prompts or omit the corresponding action.
export const portfolio: Portfolio = {
  name: 'Sam Strange',
  role: 'Developer',
  tagline: 'One spark. A whole world.',
  about: { introduction: '', background: '', interests: '', philosophy: '', personal: '', skills: [] },
  projects: [
    {
      name: 'Project title',
      category: 'Project category',
      sample: true,
      description: 'Add a short overview of the project, who it serves and what it does.',
      stack: [],
      study: {
        'The problem': 'Describe the need that prompted this project.',
        'Proposed solution': 'Outline the experience you designed for users.',
        'My role': 'Identify your contributions and collaborators.',
        'Technical architecture': 'Explain how the major systems communicate.',
        'Implementation decisions': 'Describe a trade-off and the choice you made.',
        Challenges: 'Walk through a difficult constraint and how you addressed it.',
        Results: 'Add verified outcomes and supporting evidence.',
        'Lessons learned': 'What would you change in the next iteration?',
      },
    },
  ],
  timeline: [],
  contact: {
    email: '',
    github: 'https://github.com/sachitdhakal',
    linkedin: '',
    socials: [],
    resume: '',
    availability: '',
  },
}
