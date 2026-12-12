@AGENTS.md

# Northline Code Structure

## Project overview

Northline is a private, server-rendered Next.js 16 website for premium transportation services in Nigeria. It uses the App Router, React 19, TypeScript, Tailwind CSS 4, and Lucide icons.

## Repository structure

```text
northliner/
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   └── vercel.svg
├── src/
│   ├── app/
│   │   ├── about/
│   │   │   └── page.tsx
│   │   ├── booking/
│   │   │   └── page.tsx
│   │   ├── contact/
│   │   │   └── page.tsx
│   │   ├── corporate/
│   │   │   └── page.tsx
│   │   ├── fleet/
│   │   │   ├── [slug]/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── services/
│   │   │   ├── [slug]/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── page.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── booking/
│   │   │   ├── BookingForm.tsx
│   │   │   └── QuickBooking.tsx
│   │   ├── contact/
│   │   │   └── ContactForm.tsx
│   │   ├── home/
│   │   │   ├── FinalCTA.tsx
│   │   │   ├── FleetPreview.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── Process.tsx
│   │   │   ├── ServicesPreview.tsx
│   │   │   ├── Testimonials.tsx
│   │   │   └── WhyChooseUs.tsx
│   │   ├── layout/
│   │   │   ├── Footer.tsx
│   │   │   └── Navbar.tsx
│   │   └── ui/
│   │       ├── ArrowLink.tsx
│   │       ├── PageHero.tsx
│   │       ├── ScrollToTop.tsx
│   │       └── SectionHeading.tsx
│   └── lib/
│       ├── data.ts
│       └── metadata.ts
├── .gitignore
├── .vscode/
│   └── settings.json
├── AGENTS.md
├── CLAUDE.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

## Routes

- `/` - home page, composed from home-section components
- `/about` - company information
- `/booking` - booking request experience
- `/contact` - contact details and enquiry form
- `/corporate` - corporate mobility services
- `/services` - services listing
- `/services/[slug]` - generated service detail pages
- `/fleet` - fleet listing
- `/fleet/[slug]` - generated vehicle detail pages
- `/not-found` - custom 404 page
- `/robots.txt` - crawler rules
- `/sitemap.xml` - route and detail-page sitemap

## Data model

`src/lib/data.ts` is the source of truth for static content:

- `navigation` - main navigation links
- `services` - service slug, title, description, image, and benefits
- `fleet` - vehicle slug, name, category, passenger/luggage capacity, image, description, and features
- `locations` - covered locations
- `testimonials` - customer quotes and attribution
- `contact` - phone, email, and address values

## Component groups

- `src/components/home/` - sections rendered on the home page
- `src/components/layout/` - site-wide navbar and footer
- `src/components/booking/` - booking form and quick-booking UI
- `src/components/contact/` - contact enquiry form
- `src/components/ui/` - reusable page, heading, link, and scroll helpers

## Dynamic pages

- `src/app/services/[slug]/page.tsx` uses `generateStaticParams()` and the `services` array.
- `src/app/fleet/[slug]/page.tsx` uses `generateStaticParams()` and the `fleet` array.
- Unknown dynamic slugs call `notFound()`.
- Page metadata is created through `src/lib/metadata.ts`.

## Styling and configuration

- `src/app/globals.css` contains Tailwind imports and shared classes such as `page-shell`, `section-pad`, `display-text`, and `eyebrow`.
- `src/app/layout.tsx` defines the root layout, Geist fonts, metadata, navbar, footer, and global content shell.
- `tsconfig.json` configures the `@/*` alias for imports from `src/*`.
- `next.config.ts` contains Next.js configuration.
- `postcss.config.mjs` configures Tailwind CSS.
- `eslint.config.mjs` contains lint rules.

## Package scripts

- `npm run dev` - start the Next.js development server with webpack
- `npm run build` - create a production build
- `npm run start` - run the production server
- `npm run lint` - run ESLint
