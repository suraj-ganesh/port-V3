export type ProjectCategory = 'video' | 'graphics' | 'web';

export type Project = {
  id: string;
  category: ProjectCategory;
  title: string;
  discipline: string;
  year: string;
  description: string;
  cover: string;
  alt: string;
  videoSrc?: string;
  href?: string;
  label: string;
};

export const profile = {
  name: 'Suraj Ganesh',
  firstName: 'Suraj',
  lastName: 'Ganesh',
  role: 'Video Editor & Motion Designer',
  location: 'Jhapa, Nepal',
  availability: 'Available for freelance & collaborations',
  company: { name: 'Kharaayo Inc.', url: 'https://surajganesh.com.np' },
  email: 'surajganesh404@gmail.com',
  phone: '+977 9745867068',
  phoneHref: 'tel:+9779745867068',
  website: 'https://surajganesh.com.np',
  websiteLabel: 'surajganesh.com.np',
  resume: '/SurajGaneshResume.pdf',
  portrait: '/media/profile.jpg',
  bio: 'Video editor producing digital content for media — skilled in DaVinci Resolve, Premiere Pro, and After Effects, with a strong command of color grading, motion graphics, and audio mixing.',
  summary:
    'Video Editor with hands-on experience producing digital content for a media organization. Skilled in DaVinci Resolve, Adobe Premiere Pro, and After Effects, with a strong command of color grading, motion graphics, and audio mixing. Works well with creative teams to deliver brand-aligned, broadcast-quality videos on deadline. Currently pursuing a BCA at Mechi Multiple Campus, Jhapa.',
  tagline: 'Every cut tells a story.',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/suraj-ganesh-8313532aa/' },
    { label: 'Behance', href: 'https://www.behance.net/surajganesh1' },
    { label: 'Instagram', href: 'https://www.instagram.com/_suraj.ganesh_/' },
    { label: 'GitHub', href: 'https://github.com/suraj-ganesh' },
    { label: 'X', href: 'https://x.com/Parzavel568' },
  ],
};

const cloud = (file: string) =>
  `https://res.cloudinary.com/kh9qsxt3/video/upload/${file}`;

export const projects: Project[] = [
  {
    id: 'draw-with-me-part-1',
    category: 'video',
    title: 'Draw With Me / Part 1',
    discipline: 'Short-form promo',
    year: '2025',
    description:
      'A short-form promotional edit built for social engagement — paced cuts, clean audio, and a brand-aligned finish for Kharaayo Inc.',
    cover: '/media/posters/social-media-campaign.webp',
    alt: 'Draw With Me part 1 poster',
    videoSrc: cloud('Draw_With_Me_part1.mp4'),
    label: 'Play edit',
  },
  {
    id: 'draw-with-me-part-2',
    category: 'video',
    title: 'Draw With Me / Part 2',
    discipline: 'Commercial promo',
    year: '2025',
    description:
      'Product-focused promo showing features and benefits with sound design and call-to-action graphics.',
    cover: '/media/posters/product-promo-video.webp',
    alt: 'Draw With Me part 2 poster',
    videoSrc: cloud('Draw_With_Me_part2.mp4'),
    label: 'Play edit',
  },
  {
    id: 'tech-team-intro',
    category: 'video',
    title: 'Tech Team Intro',
    discipline: 'Color grading',
    year: '2024',
    description:
      'Footage graded in DaVinci Resolve to set a cinematic mood, match shots, and deliver a consistent final look.',
    cover: '/media/posters/color-grading-showcase.webp',
    alt: 'Tech Team Intro poster',
    videoSrc: cloud('Tech_Team_Intro.mp4'),
    label: 'Play edit',
  },
  {
    id: 'aastha-paperflies-promo',
    category: 'video',
    title: 'Aastha Paperflies Promo',
    discipline: 'Motion design',
    year: '2024',
    description:
      'Animated titles, lower-thirds, and call-to-action graphics in After Effects for digital channels and brand campaigns.',
    cover: '/media/posters/motion-graphics-package.webp',
    alt: 'Aastha Paperflies promo poster',
    videoSrc: cloud('Aastha_Paperflies_Promo.mp4'),
    label: 'Play edit',
  },
  {
    id: 'product-design-explanation',
    category: 'video',
    title: 'Product Design Explanation',
    discipline: 'Audio / edit',
    year: '2024',
    description:
      'Dialogue cleanup, music-bed mixing, and sound design to deliver a broadcast-quality final output on deadline.',
    cover: '/media/posters/audio-mix-sound-design.webp',
    alt: 'Product design explanation poster',
    videoSrc: cloud('Product_Design_Explaination.mp4'),
    label: 'Play edit',
  },
  {
    id: 'salina-bhattrai-testimonial',
    category: 'video',
    title: 'Salina Bhattarai Testimonial',
    discipline: 'Brand storytelling',
    year: '2025',
    description:
      'A testimonial cut aligned to brand guidelines and audience expectations, shaped through close collaboration with the creative team.',
    cover: '/media/posters/brand-story-edit.webp',
    alt: 'Salina Bhattarai testimonial poster',
    videoSrc: cloud('Salina_Bhattrai_Testimonial.mp4'),
    label: 'Play edit',
  },
  {
    id: 'digital-marketing-workshop',
    category: 'video',
    title: 'Digital Marketing Workshop',
    discipline: 'Narrative pacing',
    year: '2024',
    description:
      'Narrative edit focused on pacing, continuity, and dialogue rhythm, cut in Premiere Pro with temp sound design.',
    cover: '/media/posters/short-film-cut.webp',
    alt: 'Digital Marketing Workshop poster',
    videoSrc: cloud('Digital_Marketing_Workshop.mp4'),
    label: 'Play edit',
  },
  {
    id: 'ayush-shah-workshop',
    category: 'video',
    title: 'Ayush Shah Workshop',
    discipline: 'Documentary / social',
    year: '2025',
    description:
      'Candid behind-the-scenes cut assembled from multi-cam coverage for social release.',
    cover: '/media/posters/bts-edit.webp',
    alt: 'Ayush Shah workshop poster',
    videoSrc: cloud('Ayush_Shah_Workshop.mp4'),
    label: 'Play edit',
  },
  {
    id: 'classmate-scribble-with-me',
    category: 'video',
    title: 'Classmate Scribble With Me',
    discipline: 'Commercial promo',
    year: '2024',
    description:
      'Promo cut for a marketing campaign — offer pacing, kinetic text callouts, and a hard-CTA ending.',
    cover: '/media/posters/marketing-promo-edit.webp',
    alt: 'Classmate Scribble With Me poster',
    videoSrc: cloud('Classmate_Scribble_with_Me.mp4'),
    label: 'Play edit',
  },
  {
    id: 'gyan-singh-testimonial',
    category: 'video',
    title: 'Gyan Singh Rajbanshi Testimonial',
    discipline: 'Vlog / social',
    year: '2024',
    description:
      'Fast-paced vlog edit with beat-synced cuts, speed ramps, and a warm cinematic grade.',
    cover: '/media/posters/travel-vlog-edit.webp',
    alt: 'Gyan Singh Rajbanshi testimonial poster',
    videoSrc: cloud('Gyan_Singh_Rajbanshi_Testimonial.mp4'),
    label: 'Play edit',
  },
  {
    id: 'buddha-jayanti',
    category: 'graphics',
    title: 'Buddha Jayanti',
    discipline: 'Motion poster',
    year: '2026',
    description: 'Animated greeting card design for a Buddha Jayanti campaign.',
    cover: '/media/posters/BuddhaJayantiPaperflies.webp',
    alt: 'Buddha Jayanti poster design',
    label: 'Poster design',
  },
  {
    id: 'dashain-greeting',
    category: 'graphics',
    title: 'Dashain Greeting',
    discipline: 'Motion poster',
    year: '2026',
    description: 'Festival greeting animation and visual system for Dashain.',
    cover: '/media/posters/Dashain1.webp',
    alt: 'Dashain greeting poster design',
    label: 'Poster design',
  },
  {
    id: 'tihar-greeting',
    category: 'graphics',
    title: 'Tihar Greeting',
    discipline: 'Motion poster',
    year: '2026',
    description: 'Tihar festival celebration visual with bold color and festive type.',
    cover: '/media/posters/TiharChattGreetingCard.webp',
    alt: 'Tihar greeting card design',
    label: 'Poster design',
  },
  {
    id: 'leap-board',
    category: 'graphics',
    title: 'Leap Board',
    discipline: 'Visual concept',
    year: '2026',
    description: 'Educational gaming concept design with playful, clear visual hierarchy.',
    cover: '/media/posters/LeapBoard1.webp',
    alt: 'Leap Board concept design',
    label: 'Concept design',
  },
  {
    id: 'classmate-notebook',
    category: 'graphics',
    title: 'Classmate Notebook',
    discipline: 'Product visual',
    year: '2026',
    description: 'Notebook showcase visual built for product-led social content.',
    cover: '/media/posters/classmate-notebook-showcase.webp',
    alt: 'Classmate notebook showcase design',
    label: 'Product visual',
  },
  {
    id: 'paperflies-notebook',
    category: 'graphics',
    title: 'Paperflies Notebook',
    discipline: 'Product visual',
    year: '2026',
    description: 'Product showcase visual for the Paperflies notebook line.',
    cover: '/media/posters/paperflies-notebook-showcase-5.webp',
    alt: 'Paperflies notebook showcase design',
    label: 'Product visual',
  },
  {
    id: 'card-design',
    category: 'graphics',
    title: 'Card Design',
    discipline: 'Motion / identity',
    year: '2026',
    description:
      'Animated business card design built around kinetic typography and a tight brand palette.',
    cover: '/media/posters/CardDesign.webp',
    alt: 'Card design poster',
    label: 'Design',
  },
  {
    id: 'ashmi-herbals',
    category: 'graphics',
    title: 'Ashmi Herbals',
    discipline: 'Product ad',
    year: '2026',
    description:
      'Product advertisement visual for Ashmi Herbals, built for social and digital placement.',
    cover: '/media/posters/ashmi-herbals.webp',
    alt: 'Ashmi Herbals product advertisement design',
    label: 'Design',
  },
  {
    id: 'fintrack',
    category: 'web',
    title: 'FinTrack',
    discipline: 'Full-stack web app',
    year: '2024',
    description:
      'A finance tracking web application for monitoring income, expenses, and spending patterns with a clear dashboard UI.',
    cover: '/media/web/fintrack.png',
    alt: 'FinTrack web application screenshot',
    href: 'https://kharcha.neocities.org',
    label: 'Visit site',
  },
  {
    id: 'oasis-watch',
    category: 'web',
    title: 'Oasis Watch',
    discipline: 'E-commerce front end',
    year: '2024',
    description:
      'A watch storefront interface focused on product presentation, browsing, and a clean purchase flow.',
    cover: '/media/web/oasis-watch.png',
    alt: 'Oasis Watch website screenshot',
    href: 'https://suraj-ganesh.github.io/Oasis_Watch/',
    label: 'Visit site',
  },
  {
    id: 'luminary',
    category: 'web',
    title: 'Luminary',
    discipline: 'Product landing page',
    year: '2024',
    description:
      'A product landing page for a lamp brand, balancing atmosphere, product detail, and conversion-focused layout.',
    cover: '/media/web/luminary.png',
    alt: 'Luminary landing page screenshot',
    href: 'https://suraj-ganesh.github.io/Luminary/',
    label: 'Visit site',
  },
];

export const skills = [
  'Video Editing',
  'Motion Graphics',
  'Visual Storytelling',
  'Color Correction & Grading',
  'Audio Editing',
];

export const tools = [
  'DaVinci Resolve',
  'Adobe Premiere Pro',
  'After Effects',
  'CapCut',
  'Figma',
  'Canva',
  'Affinity',
];

export const experience = [
  {
    role: 'Video Editor',
    org: 'Kharaayo Inc.',
    period: '2025 — Present',
    points: [
      'Produce and edit video content for digital channels using DaVinci Resolve and Adobe Premiere Pro.',
      'Apply color grading, motion graphics, and audio mixing to deliver broadcast-quality outputs.',
      'Collaborate with creative teams to align visual storytelling with brand guidelines and deadlines.',
    ],
  },
  {
    role: 'Video Editor',
    org: 'Freelance / Learning',
    period: '2024 — 2025',
    points: [
      'Delivered freelance video projects from concept to final cut across varied client briefs.',
      'Built depth in color grading, motion graphics, and audio mixing through self-directed practice.',
    ],
  },
];

export const education = [
  {
    degree: 'Bachelor of Computer Application',
    school: 'Mechi Multiple Campus',
    period: '2023 — Present',
  },
  {
    degree: 'Higher Secondary Education (Science)',
    school: "St. Xavier's School, Deonia",
    period: '2021 — 2023',
  },
];

export const categoryCopy: Record<ProjectCategory, { index: string; title: string; note: string }> = {
  video: {
    index: '01',
    title: 'Motion picture edits',
    note: 'Promos, testimonials, workshops, and story cuts.',
  },
  graphics: {
    index: '02',
    title: 'Graphic & motion visuals',
    note: 'Posters, campaign visuals, and product concepts.',
  },
  web: {
    index: '03',
    title: 'Web builds',
    note: 'Interfaces and product sites built for clarity.',
  },
};
