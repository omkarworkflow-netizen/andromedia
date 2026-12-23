# ANDROMEDIA site (design demo)

A single-page marketing site for ANDROMEDIA, a social media growth agency in Ulhasnagar, Maharashtra. Static HTML, CSS and
JavaScript, no build step, no dependencies, ready for GitHub Pages.

---

## The three things you'll want to change

### 1. The brand name (one line)

Open `assets/js/site-config.js`:

```js
brand:      "Andromedia",   // <- prose name
brandUpper: "ANDROMEDIA",   // <- logo wordmark
brandMark:  "A",            // <- letter in the logo chip
```

Every heading, label, the footer, the page title, the Instagram links and the social preview
title are painted from that file on load. Change it there and the whole site follows. Nothing else
in the HTML hardcodes the name.

### 2. The demo safeguards (remove both when the site goes live)

The site is a design demo, so it is kept out of search results and labelled as a preview.

| Safeguard | Where it lives | How to remove |
|---|---|---|
| "Demo preview" ribbon at the top | `index.html`, the `<div class="demo-bar">` block near the top of `<body>`, marked `DEMO SAFEGUARD 2 of 2` | Delete that whole div |
| `noindex` meta tags | `index.html`, `<head>`, marked `DEMO SAFEGUARD 1 of 2` | Delete the two `<meta name="robots">` / `<meta name="googlebot">` lines |
| `robots.txt` | repo root | Delete the file |
| One line under the client quotes | `index.html`, `.clients__disclaimer` | Delete that paragraph |

The client reviews themselves are written to look real, as asked. Those four places are what tell a
visitor the site is a demo, so remove all four together when real reviews go in.

### 3. The client logos and reviews

`index.html`, the `#clients` section. Six logo tiles and three quotes, written to look real for the
demo. Replace the names, the initials in the round marks, and the quote text plus the attribution
line (name, then role + business).

---

## How the lead form works

The form is a full section at the bottom of the page (`#enquiry`), not a popup. Every package button,
the hero button, the nav button and the contact button scroll to it and preselect the tier that was
clicked. It collects:

- first name (required)
- surname (required)
- email (required, validated)
- phone / WhatsApp (required, validated as a 10-digit Indian mobile)
- business name (required)
- package interest (dropdown, pre-selected by whichever button was clicked)
- business details / notes (optional)

**Delivery route: FormSubmit.** GitHub Pages is static, so the form posts to a free FormSubmit
endpoint that emails each submission to `omkarworkflow@gmail.com`. No account, no server, no API
key on the page, no monthly submission cap worth worrying about at this size.

- Endpoint: `https://formsubmit.co/ajax/omkarworkflow@gmail.com`, set in
  `assets/js/site-config.js` → `leadEndpoint`. The form also carries it as a native `action`, so a
  script failure still posts.
- The email address is already printed in the contact section, so putting it in the endpoint
  exposes nothing new.
- Each submission arrives as a clean table: name, phone, email, business, niche, location,
  package, notes, plus the page URL.
- Spam: hidden honeypot field (`_honey`); bots that fill it get a fake success and nothing is sent.
- **One-time activation per domain.** The first time a new domain posts to FormSubmit, it emails an
  "Activate Form" link to `omkarworkflow@gmail.com`. Click it once and that domain is live. This is
  per domain, so a custom domain later needs one more click.

**When the Google Sheets backend arrives:** the delivery target lives in one place,
`assets/js/site-config.js` -> `leadEndpoint`, and the same URL is repeated once in the form's native
`action` in `index.html`. Swap both for the Sheets endpoint (an Apps Script web app URL) and nothing
else changes. Until then FormSubmit keeps every lead arriving as email, so nothing is lost.

**To switch to a Google Form instead:** create the form with the same fields, click the ⋮ menu →
"Get pre-filled link", fill each field with a dummy value, click "Get link" and read the
`entry.XXXXX` parameter for each field. Then in `assets/js/main.js`, in `leadForm()`, change the
`fetch(...)` block to post `URLSearchParams` to
`https://docs.google.com/forms/d/e/<FORM_ID>/formResponse`. Responses then live in the form's
Responses tab and can be linked to a Google Sheet. Nothing else in the form changes.

**To check it still works:** open the site, submit the form with your own number, and look for an
email titled "New lead from the website" within a minute.

## Deploying to GitHub Pages

1. Create a repository under `omkarworkflow-netizen`.
2. Push these files to the default branch.
3. Settings → Pages → Source: "Deploy from a branch" → branch `main`, folder `/ (root)` → Save.
4. The site appears at `https://omkarworkflow-netizen.github.io/<repo-name>/` in about a minute.

`.nojekyll` is included so GitHub Pages serves the files as-is.

---

## File map

```
index.html               the page
404.html                 not-found page
robots.txt               demo-only: keeps the site out of search
.nojekyll                tells GitHub Pages to skip Jekyll
assets/css/styles.css    all styling
assets/js/site-config.js brand name, email, lead endpoint
assets/js/main.js        animation, nav, modal, form validation and submit
```

## Notes on the design

- Type: Instrument Serif for display, Inter for text, system mono for labels.
- Palette (matched to the @official_andromedia page): near-black navy `#05070C`, white
  `#F6F8FC`, electric blue `#2E6BFF`.
- Motion: preloader counter, masked headline reveal, scroll reveals, marquees, magnetic buttons,
  custom cursor, card tilt with a spotlight that follows the pointer, counters, rotating hero line,
  scroll progress bar, sticky header that hides on scroll down.
- Everything respects `prefers-reduced-motion: reduce`.
- The form also carries a native `action` pointing at the same endpoint, so if the script ever
  fails to run the form still posts to FormSubmit instead of doing nothing.
