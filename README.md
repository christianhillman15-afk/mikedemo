# Mike's Maintenance — Website

A fast, modern, fully responsive marketing website for **Mike's Maintenance**, an
appliance repair & handyman business based in **Montclair, California**, serving a
**50-mile radius** across the Inland Empire.

Built with plain **HTML, CSS and JavaScript** — no build step, no dependencies — so
it loads fast and can be hosted anywhere (GitHub Pages, Netlify, Vercel, any static host).

## Features

- **Flashy, professional design** in a green / white / black palette with a warm amber accent.
- **Sticky header** with scroll state, animated underline nav, and a mobile hamburger menu.
- **Hero** with an animated gradient backdrop and an inline "Free Quote" form.
- **Animated stat counters**, scroll-reveal animations, and floating UI accents.
- **Services grid** covering every trade from the business description:
  appliance repair, electrical, plumbing, gas line work, heating & cooling, and handyman.
- **Why Us**, **How It Works**, **Service Area**, **Reviews**, **CTA banner**, and a full **Contact** section.
- **Floating call button** on mobile for one-tap calling.
- **Accessibility**: skip link, semantic landmarks, ARIA labels, keyboard support, and
  `prefers-reduced-motion` handling.
- **SEO**: meta tags, Open Graph, and `LocalBusiness` JSON-LD structured data.

## Project structure

```
.
├── index.html     # Page markup and content
├── styles.css     # All styling and responsive layout
├── script.js      # Nav, scroll reveals, counters, form handling
├── favicon.svg    # Site icon
└── README.md
```

## Run locally

It's a static site — just open `index.html` in a browser, or serve the folder:

```bash
# Python
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Customize for the business

A few placeholders should be swapped for the real business details before going live:

| What | Where | Current placeholder |
| ---- | ----- | ------------------- |
| Phone number | `index.html` (several `tel:` links) and `script.js` JSON-LD is in `index.html` | `(909) 555-0199` |
| Email | `index.html` (`mailto:` links + JSON-LD) | `info@mikesmaintenance.com` |
| Reviews | `#reviews` section in `index.html` | Sample testimonials |
| Stats | `data-count` attributes in `#stats` | Years, jobs, rating, radius |

> The contact forms are front-end demos that show a success message. To actually
> receive submissions, point the form at a backend or a form service (e.g. Formspree,
> Netlify Forms) in `script.js` / the `<form>` tags.

## Deploy with GitHub Pages

1. Push to your repository.
2. In **Settings → Pages**, set the source to the branch root (`/`).
3. Your site goes live at `https://<user>.github.io/<repo>/`.
