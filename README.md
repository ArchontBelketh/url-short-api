# Frontend Mentor - Shortly URL Shortening API Challenge Solution

This is my solution to the [Shortly URL shortening API Challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/url-shortening-api-landing-page-2ce3ob-G). The goal was to build a polished, responsive landing page that integrates with a URL shortening API and stays close to the provided design across desktop and mobile layouts.

## Table of contents

- [Overview](#overview)
- [Built with](#built-with)
- [Features](#features)
- [Accessibility](#accessibility)
- [What I focused on](#what-i-focused-on)
- [Known limitations](#known-limitations)

## Overview

Users should be able to:

- View the optimal layout for the site depending on their device's screen size
- Shorten any valid URL
- See a list of their shortened links, even after refreshing the browser
- Copy the shortened link to their clipboard in a single click
- Receive form validation feedback when the input is empty or invalid

This solution was built as a static front-end project using semantic HTML, structured CSS, and vanilla JavaScript with a focus on clean state handling, accessibility, and UI accuracy.

## Links

- Solution URL: `Add your Frontend Mentor solution URL here`
- Live Site URL: `Add your deployed site URL here`

## Built with

- Semantic HTML5
- CSS custom properties
- Flexbox
- CSS Grid
- Vanilla JavaScript
- Mobile-first responsive workflow
- `localStorage` for persistence
- CleanURI API for shortening links

## Features

- Responsive layout for mobile and desktop breakpoints
- Mobile navigation menu matching the provided design
- URL shortening form with client-side validation
- Persistent list of shortened links after page refresh
- Copy-to-clipboard interaction with feedback state
- Reusable button, card, and layout patterns
- Reduced-motion support for users who prefer less animation

## Accessibility

- Semantic landmarks for header, main content, sections, and footer
- Skip link for keyboard users
- Visible focus states
- Proper form labeling and validation messaging
- `aria-live` regions for dynamic error and copy feedback
- Keyboard-friendly mobile navigation with `Escape` close behavior
- Decorative icons marked appropriately to avoid noisy screen reader output

## What I focused on

- Keeping the UI close to the Frontend Mentor design on both desktop and mobile
- Avoiding fragile CSS overrides and keeping styles organized through variables and section-based structure
- Updating only the necessary DOM nodes instead of re-rendering the whole interface
- Separating menu state, form state, and copy state so the JavaScript stays predictable
- Building a solution that should behave well with Frontend Mentor's expected interaction checks

## Known limitations

- The project relies on the CleanURI API. Depending on deployment setup, CORS restrictions may block requests in production.
- The current solution is front-end only. A small serverless proxy may be needed for some hosting platforms.

