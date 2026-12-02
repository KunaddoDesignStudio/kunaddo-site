# Kunaddo Design Studio · Portfolio Website

Front-end code from the portfolio website of **Kunaddo Design Studio**, the web design studio of [Jeremiah Alagbe](https://github.com/contactkunaddotech-ctrl), Squarespace Circle Silver Partner, Lagos, Nigeria.

**Live site:** [kunaddo-studio.pages.dev](https://kunaddo-studio.pages.dev/)

## What the site does

The site is a static, multi-page portfolio generated with a small Python build script and served from Cloudflare Pages. This repository holds the main front-end script, `main.js`, which runs every interaction on the site with **no libraries or frameworks**.

## Features in `main.js`

- **Light and green theme switch**, remembered between visits
- **Accessible mobile menu** with a focus trap, Escape to close and focus returned to the menu button
- **Project showcase** in the hero that auto-advances, pauses on hover and supports arrow-key navigation
- **Work index** with industry filters, ranked live search and a "show more" limit on phones
- **Enquiry form** sent through FormSubmit, with a honeypot field and clear success and error states
- **Pricing estimator** that adds packages and add-ons, then pre-fills the enquiry form with the quote
- **Booking calendar** that picks a weekday and loads the matching day in a Calendly embed, only when the section is close to the viewport
- **Scroll effects:** reveal on scroll, word-by-word headings, a scroll-lit statement, a progress ring on the back-to-top button and a scroll-driven hero mask
- **Pointer effects on desktop:** card tilt, magnetic buttons and a custom cursor

## Accessibility and performance choices

- Every animation checks `prefers-reduced-motion` and is skipped when visitors turn motion off.
- Pointer effects only run on devices with a fine pointer, so phones stay light.
- Scroll work is batched into one `requestAnimationFrame` loop and uses passive listeners.
- `IntersectionObserver` drives reveals and lazy loading, with a fallback when it isn't supported.
- Browser storage is wrapped in `try/catch`, so the site still works in private browsing.

## Tech

`HTML` `CSS` `Vanilla JavaScript` `Python (static build)` `Cloudflare Pages` `Calendly` `FormSubmit`

## About the portfolio

The projects shown on the site are concept projects created for real client briefs, and the site says so on every case study.
