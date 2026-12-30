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
  tagline: 'One spark. A whole world.',
  about: {
    introduction: 'I’m Bishal, a software developer working across web, mobile and Linux. I build tools for people who run restaurants, sell handmade flowers and, occasionally, need a spare touchpad.',
    background: 'I spent two years teaching computer classes in Hetauda. Today I work on marketplace search, bookings and reporting at Hashtag Web Solutions.',
    interests: 'Input devices, API design and the small interactions that make an interface feel familiar.',
    philosophy: 'I start with the awkward cases. For Baresto, that meant asking what happens when two managers move the same table at once.',
    personal: 'I like turning everyday objects into interfaces. In Unfold, you open a sheet of paper to read my work. Here, you strike a match.',
    skills: ['TypeScript', 'React', 'Next.js', 'React Native', 'Elysia', 'FastAPI', 'Kotlin', 'Rust', 'Python', 'PostgreSQL', 'Redis', 'Docker'],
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
    {
      name: 'Bloom by Bitisha',
      category: 'Storefront & publishing',
      description: 'A catalog of handmade flowers and accessories that the shop owner can update herself.',
      github: 'https://github.com/bishalbaniya/Bloom-By-Bitisha',
      stack: ['React', 'Supabase', 'Cloudinary'],
      study: {
        'The problem': 'Every new bouquet needs a photograph and a place in the catalog.',
        'Proposed solution': 'Give the owner a dashboard where she can publish a piece in one edit.',
        'My role': 'I built the storefront and connected it to the owner dashboard.',
        'Technical architecture': 'React displays the catalog. Supabase handles sign-in and product records, and Cloudinary stores the photographs.',
        'Implementation decisions': 'The dashboard and storefront read the same product records.',
        Challenges: 'The catalog needs to be easy to browse while only the owner can edit it.',
        Results: 'The owner can publish a new bouquet without a code change.',
        'Lessons learned': 'Following a single photo from upload to product card helped me decide what belonged in the editor.',
      },
    },
    {
      name: 'Unfold',
      category: 'Interactive portfolio',
      description: 'A portfolio printed on a single digital sheet that opens in four directions.',
      github: 'https://github.com/bishalbaniya/unfold',
      stack: ['Next.js', 'TypeScript', 'Motion', 'CSS 3D'],
      study: {
        'The problem': 'How do you share a page inside a folded sheet of paper?',
        'Proposed solution': 'Give each panel its own URL and a hinge that connects it to the sheet.',
        'My role': 'I built the page layout, folding interactions and navigation.',
        'Technical architecture': 'Next.js handles routes. Motion and CSS transforms rotate the panels around their edges.',
        'Implementation decisions': 'The same hinge relationships determine where a panel sits and how it opens.',
        Challenges: 'Browser history needs to restore both the open panel and the reading position.',
        Results: 'Readers can link directly to a section and use Back to return to where they were reading.',
        'Lessons learned': 'Testing a direct link made me think through how the paper should look when someone skips the cover.',
      },
    },
  ],
  timeline: [
    {
      kind: 'Employment', organization: 'Hashtag Web Solutions Pvt. Ltd.',
      role: 'Software Developer', period: 'June 2026 – Present',
      responsibilities: [
        'I built product and seller search with rating filters, generated booking slots from provider availability and added daily sales reports in Nepal time.',
        'For a period tracking app, I built email sign-in and profile endpoints, set up PostgreSQL and Docker, and wrote the OpenAPI reference.',
      ],
      achievements: [],
    },
    {
      kind: 'Employment', organization: 'Real Unique Computer Institute Pvt. Ltd.',
      role: 'Computer Teacher & Lab Assistant', period: '2022 – 2024 · Hetauda',
      responsibilities: ['I taught computer classes in Hetauda and helped students practise in the lab.'],
      achievements: [],
    },
  ],
  contact: {
    email: 'bishal075baniya@gmail.com',
    github: 'https://github.com/bishalbaniya',
    linkedin: 'https://www.linkedin.com/in/bishalbaniya07/',
    socials: [
      { label: 'Instagram', url: 'https://www.instagram.com/bishalbaniya03/' },
      { label: 'X', url: 'https://x.com/bishal_baniya_' },
    ],
    resume: '',
    availability: 'Email me about a project or collaboration.',
  },
}
