import { Link } from "@/types";
import { hasStudentResults } from "@/data/student-results";

const allLinks: (Link & { icon: string })[] = [
  {
    title: 'Bosh sahifa',
    key: 'home',
    href: '/',
    thumbnail: '/assets/nav-link-previews/landing.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7m-9 2v6m0 0h4m-4 0H7m4-6v6" /></svg>`
  },
  {
    title: 'Men haqimda',
    key: 'about',
    href: '/about',
    thumbnail: '/assets/nav-link-previews/about.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.657 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`
  },
  {
    title: 'Rezyume',
    key: 'resume',
    href: '/resume',
    thumbnail: '/assets/nav-link-previews/about.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>`
  },
  {
    title: "Ko'nikmalar",
    key: 'skills',
    href: '/#skills-cv',
    thumbnail: '/assets/nav-link-previews/skills.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 3a1 1 0 00-1 1v4.25H5.25a1 1 0 000 2H8.75v4.25a1 1 0 001 1h4.25v3.5a1 1 0 102 0v-3.5h4.25a1 1 0 100-2h-4.25v-4.25a1 1 0 00-1-1H9.75V4a1 1 0 00-1-1z" /></svg>`
  },
  {
    title: 'Loyihalar',
    key: 'projects',
    href: '/projects',
    thumbnail: '/assets/nav-link-previews/projects.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7h18M3 12h18M3 17h18" /></svg>`
  },
  {
    title: 'Xizmatlar',
    key: 'services',
    href: '/services',
    thumbnail: '/assets/nav-link-previews/services.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>`
  },
  {
    title: 'Sertifikatlar',
    key: 'certificates',
    href: '/certificates',
    thumbnail: '/certificates/mohirdev-django-3-thumb.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>`
  },
  {
    title: "O'quvchilarim",
    key: 'students',
    href: '/students',
    thumbnail: '/assets/nav-link-previews/about.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>`
  },
  {
    title: 'Bloglar',
    key: 'blog',
    href: '/blog',
    thumbnail: '/assets/nav-link-previews/blog.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21H5a2 2 0 01-2-2V7a2 2 0 012-2h5l2 2h7a2 2 0 012 2v10a2 2 0 01-2 2z" /></svg>`
  },
  {
    title: "Bog'lanish",
    key: 'contact',
    href: '/#contact',
    thumbnail: '/assets/nav-link-previews/contact.webp',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>`
  }
];

// "O'quvchilarim" — faqat natijalar qo'shilgandan keyin (src/data/student-results.ts)
const links = allLinks.filter((l) => l.key !== "students" || hasStudentResults);

export { links };
