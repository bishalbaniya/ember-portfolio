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
  name: 'Bishal Baniya',
  role: 'Software Developer',
  tagline: 'Web, mobile and Linux.',
  about: {
    introduction: 'I build software for the web, phones and Linux. Sometimes I make them work together.',
    background: 'I spent two years teaching computer classes in Hetauda. Today I work on marketplace search, bookings and reporting at Hashtag Web Solutions.',
    interests: 'Input devices, API design and the small interactions that make an interface feel familiar.',
    philosophy: 'I like to start with a concrete question. What happens if two managers move the same table at once?',
    personal: 'One of my favourite experiments turned my Android phone into a Linux touchpad.',
    skills: ['TypeScript', 'React', 'Kotlin', 'Rust', 'Python', 'PostgreSQL', 'Redis', 'Docker'],
  },
  projects: [
    {
      name: 'Barepad',
      category: 'Android & Linux',
      description: 'A wireless touchpad that lets you control a Linux desktop from an Android phone.',
      github: 'https://github.com/bishalbaniya/barepad',
      stack: ['Kotlin', 'Rust', 'uinput', 'libinput'],
      study: {
        'The problem': 'How can a phone feel like a familiar trackpad, including multi-finger gestures?',
        'Proposed solution': 'Send finger positions to the computer and let Linux interpret each gesture.',
        'My role': 'I built the Android touch surface and the Linux input service.',
        'Technical architecture': 'The phone sends up to five contacts over a pinned TLS connection. A Rust service exposes them through uinput.',
        'Implementation decisions': 'The phone reports touches in landscape orientation. Scrolling and gestures stay on the desktop.',
        Challenges: 'A two-finger swipe needs to respect the user’s existing scroll direction.',
        Results: 'The desktop handles clicks, dragging, scrolling and gestures using its own settings.',
        'Lessons learned': 'Passing through the raw touches let me reuse the gesture handling already in Linux.',
      },
    },
    {
      name: 'Baresto',
      category: 'Restaurant management',
      description: 'A shared workspace for restaurant staff, owners and platform operators.',
      stack: ['Elysia', 'PostgreSQL', 'React Native'],
      github: 'https://github.com/bishalbaniya/restaurant-backend',
      study: {
        'The problem': 'Two managers can open the same floor plan and move the same table.',
        'Proposed solution': 'Check which version each manager saw before accepting an edit.',
        'My role': 'I worked on the shared API and the tools for managing dining rooms, tables and menus.',
        'Technical architecture': 'The staff app, website and admin console share an Elysia API backed by PostgreSQL.',
        'Implementation decisions': 'Each floor plan edit carries the revision that was on screen.',
        Challenges: 'A phone can still show an old layout after someone changes it on the web.',
        Results: 'Saving from an out-of-date screen can no longer silently overwrite a newer layout.',
        'Lessons learned': 'A revision check gives each client the same answer about whether an edit is safe to save.',
      },
    },
  ],
  timeline: [
    {
      kind: 'Employment', organization: 'Hashtag Web Solutions Pvt. Ltd.',
      role: 'Software Developer', period: 'June 2026 – Present',
      responsibilities: ['I work on marketplace search, service bookings and seller reporting. I also built authentication and profile APIs for a period tracking app.'],
      achievements: [],
    },
    {
      kind: 'Employment', organization: 'Real Unique Computer Institute Pvt. Ltd.',
      role: 'Computer Teacher & Lab Assistant', period: '2022 – 2024',
      responsibilities: ['I taught computer classes in Hetauda and helped students practise in the lab.'],
      achievements: [],
    },
  ],
  contact: {
    email: 'bishal075baniya@gmail.com',
    github: 'https://github.com/bishalbaniya',
    linkedin: 'https://www.linkedin.com/in/bishalbaniya07/',
    socials: [{ label: 'Instagram', url: 'https://www.instagram.com/bishalbaniya03/' }],
    resume: '',
    availability: 'Email me about a project or collaboration.',
  },
}
