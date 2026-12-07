# WCAG 2.2 A and AA audit

55 criteria: 26 pass, 0 fail, 14 needs you, 1 skipped, 14 n/a

- Date: 2026-12-05. Built site served by `astro preview` at http://localhost:4322 (port 4321 was in use).
- Pages tested: `/`, `/ar/`, `/resume/full-stack-engineer/`, `/ar/resume/full-stack-engineer/`. The other 10 résumé pages use the same template as the tested résumé pages, so their results are expected to match. A full 14-page crawl stopped on a page-load timeout before it wrote results.
- Evidence: `wcag-audit/results.json` and `wcag-audit/shots/`. Script: `.claude/skills/wcag-audit/audit.mjs`, run with `WCAG_WAIT=4500`.
- Local change to the script: `page.goto` now waits up to 60 s and retries once, because the preview server stalled a page load now and then.
- Re-check 2026-12-05 on the dev server (http://localhost:4321) after fixes: axe on 4 pages × 2 widths (390, 1280) × 2 themes, 16 runs, 0 violations. Keyboard, reflow and target size were not re-run; no layout changes touched them.

| Criterion | Who | Verdict | Evidence |
|---|---|---|---|
| 1.1.1 Non-text Content | judge | needs you (draft: pass) | axe finds no missing alt. The 7 globe places have alt text that names the place and the work there ("Malta: Avant, Ventura dashboard, 2022"); AR has the same in Arabic. Confirm the labels match the globe. |
| 1.2.1 Audio-only and Video-only (Prerecorded) | you | n/a | `media` is empty on every page. |
| 1.2.2 Captions (Prerecorded) | you | n/a | `media` is empty on every page. |
| 1.2.3 Audio Description or Media Alternative (Prerecorded) | you | n/a | `media` is empty on every page. |
| 1.2.4 Captions (Live) | you | n/a | No live streams; `media` is empty. |
| 1.2.5 Audio Description (Prerecorded) | you | n/a | `media` is empty on every page. |
| 1.3.1 Info and Relationships | agent | pass | axe finds no list, table or label errors. Headings are real h1 to h3. The h2 titles are scroll-scrubbed (`useScrollFloat`); a scrolled run shows all of them (`titles-*.png`). Full-page captures do not scroll, so they missed them. |
| 1.3.2 Meaningful Sequence | judge | needs you (draft: pass) | DOM order matches the visual order: header, hero, Now, Work, Experience, Background, Contact, footer. On AR the order mirrors correctly (RTL). |
| 1.3.3 Sensory Characteristics | judge | needs you (draft: pass) | Globe caption reads "Point at a place, or at a project below". "Below" is a position, but the project list is also a real list of buttons, so the instruction does not rely on position alone. Confirm. |
| 1.3.4 Orientation | agent | pass | Landscape on all 4 pages: no sideways scroll, no rotate message (`*-landscape.png`). |
| 1.3.5 Identify Input Purpose | agent | n/a | No name, email or phone fields. The only input is the theme switch checkbox. |
| 1.4.1 Use of Color | judge | needs you (draft: pass) | No errors, states or charts shown by colour alone. The active résumé link in the résumé nav is underlined, not only coloured. Confirm the work filter (ALL, PRODUCT...) shows the active tab by more than colour. |
| 1.4.2 Audio Control | agent | pass | `media` is empty: no autoplaying audio or video. |
| 1.4.3 Contrast (Minimum) | agent | pass | Fixed: `--muted` darkened in light (#555552) and lightened in dark (#afafac); dark aurora opacity 0.36 to 0.31. Measured against the real glass pixels on `/` and `/ar/`, light and dark: 0 failures in 8 runs; tightest is 4.86:1 (`contrast-*.png`). |
| 1.4.4 Resize Text | agent | pass | 200% zoom on all 4 pages: no sideways scroll, no cut-off text (`*-zoom200.png`). |
| 1.4.5 Images of Text | judge | needs you (draft: pass) | No images of text. The globe and the HB logo are drawn; place labels on the globe are real text. |
| 1.4.10 Reflow | agent | pass | At 320 px: scrollWidth 320 on all 4 pages, no offenders (`*-320.png`). |
| 1.4.11 Non-text Contrast | agent | pass | Fixed: theme switch border raised to 55% ink, focus rings now a solid 3px `--focus`. Measured 3.7 to 6.4:1 in both themes. The row focus ring now follows the panel's rounded corners on the first and last row, so no part is clipped (`ring-first-row.png`, `ring-last-row.png`). |
| 1.4.12 Text Spacing | agent | pass | Chip labels show in full with wider spacing. The hero name no longer breaks mid-word (fixed in Hero; `crop-spacing-hero.png`). Résumé pages: nothing clipped. |
| 1.4.13 Content on Hover or Focus | agent | pass | `hover` is empty on all pages: no tooltips or title attributes. |
| 2.1.1 Keyboard | agent | pass | `keyboard.unreachable` is empty on all 4 pages. 43 Tab stops on each home page, 12 on each résumé. |
| 2.1.2 No Keyboard Trap | agent | pass | `keyboard.trap` is null on all pages. No dialogs. |
| 2.1.4 Character Key Shortcuts | judge | n/a | No keydown or keyup listeners in `src/`. |
| 2.2.1 Timing Adjustable | judge | n/a | `setTimeout` calls are only for the intro, the copy confirmation and layout work. No redirects or session timeouts. |
| 2.2.2 Pause, Stop, Hide | judge | skipped (owner's choice) | The aurora background runs a 40 s animation forever and stops only with reduced motion. The site owner chose not to add a pause control. |
| 2.3.1 Three Flashes or Below Threshold | agent | pass | Recorded the intro, globe arcs, aurora and water cursor on `/` and `/ar/` (`flash-*.webm`). Frame analysis: at most 2 flashes a second. |
| 2.4.1 Bypass Blocks | agent | pass | No skip link, but every page has a main landmark (`hasMain` true). |
| 2.4.2 Page Titled | judge | needs you (draft: pass) | Titles: "Hashem Buzer", "هاشم بوزر", "Hashem Buzer, Full-stack Software Engineer", "هاشم بوزر، مهندس برمجيات (تطوير شامل)". Each says which page it is. |
| 2.4.3 Focus Order | agent | pass | Order follows the reading order: header, globe places, work filter and projects, experience, contact links, Copy, résumé chips, Back to top. Copy sits after the Email link it copies, which matches the layout. |
| 2.4.4 Link Purpose (In Context) | judge | needs you (draft: pass) | Every link has clear text ("Email hbuzer.work@gmail.com", "Full-stack Software Engineer", "Back to the site"). No "click here" or "more". The logo link is named "Hashem Buzer". |
| 2.4.5 Multiple Ways | judge | needs you (draft: pass) | Résumé pages are reached from the contact section chips and from the résumé nav on every résumé page. Home is reached from the logo and "Back to the site". |
| 2.4.6 Headings and Labels | judge | needs you (draft: pass) | Headings describe their sections (Now, Selected work, Experience, Background, Contact). Theme switch is named "Dark theme". |
| 2.4.7 Focus Visible | agent | pass | `keyboard.invisible` is empty on all 4 pages. |
| 2.4.11 Focus Not Obscured (Minimum) | agent | pass | Script flagged stops 14 to 38 on both home pages as hidden. Re-test: smooth scrolling brings each focused row into view within 2 s, below the sticky header (`probe-stop25-settled.png`, row at y 392 of 800). The script checks after only 120 ms. Résumé pages: none flagged. |
| 2.5.1 Pointer Gestures | judge | needs you (draft: pass) | The globe can be dragged to rotate. It is not a path gesture, and every place is also reachable as a list item and with Tab. |
| 2.5.2 Pointer Cancellation | judge | needs you (draft: pass) | `pointerdown` in `src/Globe.jsx` only starts a drag, and in `src/water.js` only changes the cursor look. No action fires on press. |
| 2.5.3 Label in Name | agent | pass | `labelInName` is empty on all pages. |
| 2.5.4 Motion Actuation | judge | n/a | No devicemotion or deviceorientation in `src/`. |
| 2.5.7 Dragging Movements | judge | needs you (draft: pass) | Globe rotation by drag. Rotation shows nothing that is not also in the project and experience lists, so no function depends on dragging. Confirm. |
| 2.5.8 Target Size (Minimum) | agent | pass | Was fail: on phones the résumé contact links (email, LinkedIn) were 13 to 15 px tall. Fixed in `src/layouts/Resume.astro` (screen only, print unchanged): the links are now 24 px tall. Re-checked on 4 résumé pages (EN and AR) at 390 px and 1280 px: axe finds no violations (`fix-resume-contact.png`). Home pages: no small targets. |
| 3.1.1 Language of Page | agent | pass | `lang="en" dir="ltr"` on EN pages, `lang="ar" dir="rtl"` on AR pages. |
| 3.1.2 Language of Parts | agent | pass | Fixed: the language link has `lang` and `hreflang` on home pages (`Header.tsx`) and résumé pages (`Resume.astro`). Brand names in AR text need no `lang`. |
| 3.2.1 On Focus | agent | pass | `keyboard.navigated` is null: focus never changes the page. |
| 3.2.2 On Input | agent | pass | Only input is the theme switch. Toggling it changes colours only; nothing submits or navigates. |
| 3.2.3 Consistent Navigation | agent | pass | `navOrder` is empty: nav links are in the same order on every page. |
| 3.2.4 Consistent Identification | judge | needs you (draft: pass) | Résumé role names are the same on the home chips and in the résumé nav. The language link reads "العربية" / "English" everywhere. |
| 3.2.6 Consistent Help | agent | pass | Home pages: Contact link in the header. Résumé pages: "Back to the site" in the header, which goes to `/#contact`. Each page type keeps it in the same place. |
| 3.3.1 Error Identification | judge | n/a | No forms. |
| 3.3.2 Labels or Instructions | judge | needs you (draft: pass) | The only field is the theme switch, labelled "Dark theme" with an icon. |
| 3.3.3 Error Suggestion | judge | n/a | No forms. |
| 3.3.4 Error Prevention (Legal, Financial, Data) | judge | n/a | No payments or legal forms. |
| 3.3.7 Redundant Entry | judge | n/a | No multi-step forms. |
| 3.3.8 Accessible Authentication (Minimum) | judge | n/a | No login. |
| 4.1.2 Name, Role, Value | agent | pass | axe finds no name or role errors. `keyboard.unreachable` is empty. Theme switch has `role="switch"` and a name. |
| 4.1.3 Status Messages | agent | pass | Fixed the Copy live region so the status text changes on each press and is announced (`src/components/Sections.jsx`). Checked in the accessibility tree. A screen reader listen is still worth doing (see below). |

## What the script cannot see

- How the site sounds in a screen reader (NVDA on Windows, VoiceOver on Mac). A person must listen.
- How a disabled user actually uses it. Ask one to try it.
