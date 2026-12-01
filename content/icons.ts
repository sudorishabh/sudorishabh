/** Filled 24×24 brand glyphs. */
export const BRAND = {
  github:
    'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
  linkedin:
    'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3zM9.5 9.75h3.8v1.54h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55V21h-4z',
  x: 'M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.7H5.58l11.09 14.5Z',
  writing:
    'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  resume: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z',
};

/** Stroked 24×24 UI icons (dock, command menu). */
export const ICONS: Record<string, string> = {
  skills: 'M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 17.5l9 5 9-5',
  work: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  experience: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  contact: 'M4 6h16v12H4zM4 7l8 6 8-6',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  external: 'M7 17 17 7M8 7h9v9',
  opensource: 'M6 3v12M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9',
  writing: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4',
  terminal: 'M4 17l6-5-6-5M12 19h8',
  cv: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  ask: 'M4 5h16v11H10l-5 4v-4H4z',
};

/**
 * Tech → [Simple Icons slug, brand hex, fallback monogram]. A null slug renders
 * a monogram tile, and so does any icon the CDN fails to serve.
 */
export const TECH: Record<string, [string | null, string, string?]> = {
  TypeScript: ['typescript', '3178C6'],
  JavaScript: ['javascript', 'F7DF1E', 'JS'],
  Python: ['python', '3776AB'],
  Go: ['go', '00ADD8'],
  Rust: ['rust', '000000'],
  SQL: [null, 'E38C00', 'SQL'],
  CSS: ['css', '663399', 'CSS'],
  React: ['react', '61DAFB'],
  'Next.js': ['nextdotjs', '000000'],
  'Tailwind CSS': ['tailwindcss', '06B6D4'],
  'Framer Motion': ['framer', '0055FF', 'FM'],
  'Node.js': ['nodedotjs', '5FA04E'],
  tRPC: ['trpc', '2596BE'],
  GraphQL: ['graphql', 'E10098'],
  WebSockets: [null, '8B5CF6', 'WS'],
  PostgreSQL: ['postgresql', '4169E1'],
  Prisma: ['prisma', '2D3748'],
  Redis: ['redis', 'FF4438'],
  SQLite: ['sqlite', '003B57'],
  Docker: ['docker', '2496ED'],
  AWS: [null, 'FF9900', 'AWS'],
  Vercel: ['vercel', '000000'],
  Kubernetes: ['kubernetes', '326CE5'],
  'GitHub Actions': ['githubactions', '2088FF'],
  Playwright: [null, '2EAD33', 'PW'],
};
