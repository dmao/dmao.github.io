import type { ImageMetadata } from 'astro'
import baxter from '../assets/clients/baxter.jpg'
import eastman from '../assets/clients/eastman.jpg'
import heritage from '../assets/clients/heritage.jpg'
import ing from '../assets/clients/ing.jpg'
import kaboo from '../assets/clients/kaboo.jpg'
import macs from '../assets/clients/macs.jpg'
import superlenny from '../assets/clients/superlenny.jpg'
import thrills from '../assets/clients/thrills.jpg'
import wiels from '../assets/clients/wiels.jpg'

export const services: { title: string; items: string[] }[] = [
  {
    title: 'Development',
    items: [
      'HTML, modern CSS, Sass',
      'TypeScript, JavaScript',
      'Svelte, SvelteKit',
      'Astro',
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

// Newest first. `years` is what projects show: each one takes the years of its company.
export const jobs = [
  { company: 'Fluid', role: 'Senior Frontend Developer', from: 'Apr 2023', to: 'Present', years: '2023–present', place: 'Remote' },
  { company: 'XWP', role: 'Frontend Developer, freelance', from: 'Feb 2020', to: 'Mar 2023', years: '2020–2023', place: 'Remote' },
  { company: 'GIG', fullName: 'Gaming Innovation Group', role: 'UI Developer', from: 'Oct 2014', to: 'Jan 2020', years: '2014–2020', place: 'Marbella, Spain' },
  { company: 'Afreak', fullName: 'Afreak consulting & communication', role: 'CTO / Frontend Developer', from: 'Jan 2013', to: 'May 2014', years: '2013–2014', place: 'Lomé, Togo' },
  { company: 'TenTwelve', role: 'Frontend Developer', from: 'Jan 2012', to: 'Nov 2012', years: '2012', place: 'Brussels, Belgium' },
  { company: 'Emakina', role: 'Frontend Developer', from: 'Jun 2007', to: 'Dec 2011', years: '2007–2011' },
] as const satisfies readonly {
  company: string
  fullName?: string
  role: string
  from: string
  to: string
  years: string
  place?: string
}[]

type Company = (typeof jobs)[number]['company']

export const yearsAt = (company: Company) => jobs.find((job) => job.company === company)?.years

export const projects: {
  name: string
  company: Company
  sector: string
  url: string
  image: ImageMetadata
}[] = [
  { name: 'Kaboo', company: 'GIG', sector: 'iGaming', url: 'https://www.kaboo.com', image: kaboo },
  { name: 'Thrills', company: 'GIG', sector: 'iGaming', url: 'https://www.thrills.com', image: thrills },
  { name: 'SuperLenny', company: 'GIG', sector: 'iGaming', url: 'http://www.superlenny.com', image: superlenny },
  { name: 'Heritage', company: 'Afreak', sector: 'Fashion', url: 'http://heritage-wax.com/fr/heritage', image: heritage },
  { name: 'Eastman', company: 'TenTwelve', sector: 'Dance', url: 'http://www.east-man.be/fr/', image: eastman },
  { name: 'Wiels', company: 'TenTwelve', sector: 'Museum', url: 'http://www.wiels.org/', image: wiels },
  { name: "Mac's", company: 'TenTwelve', sector: 'Museum', url: 'http://www.mac-s.be/', image: macs },
  { name: 'Baxter', company: 'Emakina', sector: 'Medical', url: 'http://www.baxter.be/fr/index.html', image: baxter },
  { name: 'ING', company: 'Emakina', sector: 'Bank', url: 'https://www.ing.be/en/retail/', image: ing },
]

export const moreProjects: {
  company: Company
  url: string
  items: { name: string; sector: string; url: string }[]
}[] = [
  {
    company: 'Emakina',
    url: 'https://emakina.be/',
    items: [
      { name: 'BNP Paribas Fortis', sector: 'Banking', url: 'https://www.bnpparibasfortis.be/portal/Start_BE_F.asp' },
      { name: 'Electrabel', sector: 'Energy', url: 'https://www.electrabel.be/' },
      { name: 'Deutsche Bank', sector: 'Banking', url: 'https://www.deutschebank.be/fr/home-prospect.html' },
      { name: 'Belgacom', sector: 'Telephony', url: 'https://www.proximus.be/fr/personal.html' },
    ],
  },
  {
    company: 'TenTwelve',
    url: 'http://www.tentwelve.com/',
    items: [
      { name: 'Fondation A Stichting', sector: 'Cultural', url: 'http://www.fondationastichting.be/' },
      { name: 'Cédric Charlier', sector: 'Fashion', url: 'http://www.cedric-charlier.com/' },
      { name: 'Tess Store', sector: 'Store', url: 'https://www.boutiquetess.be/' },
      { name: 'Zoom Architecture', sector: 'Architecture', url: 'http://www.zoomarchitecture.be/' },
    ],
  },
  {
    company: 'Afreak',
    url: 'http://afreak.net/',
    items: [
      { name: 'Hotel Sancta Maria', sector: 'Tourism', url: 'http://hotelsanctamaria.com/' },
      { name: 'Mary Travels', sector: 'Tourism', url: 'http://marytours-voyages.com/' },
    ],
  },
]
