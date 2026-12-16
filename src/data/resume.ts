export const services: { title: string; items: string[] }[] = [
  {
    title: 'Development',
    items: [
      'HTML, modern CSS, Sass',
      'TypeScript, JavaScript',
      'Svelte, SvelteKit, Astro',
      'WordPress, Vue.js',
      'Storybook',
      'Vitest, Testing Library, Playwright',
      'Node.js APIs',
      'Supabase',
      'Vite, ESLint, Stylelint, Git',
    ],
  },
  {
    title: 'Skills',
    items: [
      'Front-end / UI development',
      'Design systems and component libraries',
      'Embeddable widgets',
      'Dashboards and back-office interfaces',
      'Accessibility',
      'Responsive design',
      'User experience',
      'Technical documentation',
      'AI-assisted development with Claude Code',
    ],
  },
]

// Newest first
export const jobs: {
  role: string
  company: string
  place?: string
  from: string
  to: string
  work?: string[]
  clients?: string[]
}[] = [
  {
    role: 'Senior Frontend Developer',
    company: 'Fluid',
    place: 'Remote',
    from: 'Apr 2023',
    to: 'Present',
    work: [
      'Build the payment widget that online casinos embed in their site',
      'Build the analytics dashboard: charts, tables and filters',
      'Maintain the component library in Storybook, with accessibility and tests',
      'Write the developer documentation',
    ],
  },
  {
    role: 'Frontend Developer, freelance',
    company: 'XWP',
    place: 'Remote',
    from: 'Feb 2020',
    to: 'Mar 2023',
    work: [
      'Built the front end of the starter theme for WordPress VIP projects',
      'Styled blocks and patterns, and set up design tokens in theme.json',
      'Documented the CSS and the blocks for other developers',
    ],
  },
  {
    role: 'UI Developer',
    company: 'Gaming Innovation Group',
    place: 'Marbella, Spain',
    from: 'Oct 2014',
    to: 'Jan 2020',
    clients: ['Kaboo', 'Thrills', 'SuperLenny'],
  },
  {
    role: 'CTO / Frontend Developer',
    company: 'Afreak consulting & communication',
    place: 'Lomé, Togo',
    from: 'Jan 2013',
    to: 'May 2014',
    clients: ['Heritage', 'Hotel Sancta Maria', 'Mary Travels'],
  },
  {
    role: 'Frontend Developer',
    company: 'TenTwelve',
    place: 'Brussels, Belgium',
    from: 'Jan 2012',
    to: 'Nov 2012',
    clients: [
      'Wiels',
      "Mac's",
      'Eastman',
      'Fondation A Stichting',
      'Cédric Charlier',
      'Tess Store',
      'Zoom Architecture',
    ],
  },
  {
    role: 'Frontend Developer',
    company: 'Emakina',
    place: 'Belgium',
    from: 'Jun 2007',
    to: 'Dec 2011',
    clients: ['ING', 'BNP Paribas Fortis', 'Deutsche Bank', 'Electrabel', 'Belgacom', 'Baxter'],
  },
]
