# WellNest final technical test report

**Testing date:** 2026-11-29  
**Environment:** Windows desktop; website opened locally from `file://`. Exact Windows release was not recorded.  
**Browser:** Chromium 150.0.7871.250 through Electron 43.8.10, controlled with Playwright.  
**Test method:** Browser interaction checks, static HTML/resource review, and project Node.js scripts.  
**Status values:** PASS, FAIL, NOT TESTED.

The earlier regression check that waited for a one-minute breathing timer to finish was recorded during Task 9; its exact date was not retained. All other results below are from the final checks unless otherwise noted.

## Page smoke tests

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| P01 | Home (`index.html`) | Page, primary content and local assets load | Loaded locally; title, one H1, main landmark and images present | PASS |
| P02 | About (`about.html`) | Page and local assets load | Loaded locally without page or console error | PASS |
| P03 | Services (`services.html`) | Page and local assets load | Loaded locally without page or console error | PASS |
| P04 | Events (`events.html`) | Page and calendar load | Loaded locally; one main interactive calendar | PASS |
| P05 | Booking (`booking.html`) | Wizard page and assets load | Loaded locally; preselection and full demo flow exercised | PASS |
| P06 | Volunteering (`volunteering.html`) | Page and local assets load | Loaded locally without page or console error | PASS |
| P07 | News (`news.html`) | News and story sections load | Loaded locally; filters and article expansion exercised | PASS |
| P08 | Contact (`contact.html`) | Contact, feedback and FAQ load | Loaded locally; forms and FAQ exercised | PASS |
| P09 | Job seekers (`job-seekers.html`) | Page and local assets load | Loaded locally without page or console error | PASS |
| P10 | Breathe (`breathe.html`) | Activity controls and resources load | Loaded locally; controls, grounding and sensory activity exercised | PASS |
| P11 | Booking confirmation (`thankyou.html`) | Confirmation page loads and states demo limits | Extracted page states that no appointment was created, confirmed or sent and that personal details were not stored or transmitted | PASS |
| P12 | Message confirmation (`message-success.html`) | Confirmation says no real message was sent or saved | Form redirected to “Message Demo Complete”; page states no message was sent, saved or transmitted | PASS |
| P13 | Not-found page (`404.html`) | Local error page loads | Page loaded in the 13-page browser smoke test | PASS |

All 13 HTML pages passed the local browser smoke test: no page errors, browser-console errors, failed resource requests, missing titles or broken loaded images were observed.

## Functional tests

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| F01 | Desktop and mobile navigation | Navigation opens, closes and follows links | Desktop navigation loaded; mobile menu opened, exposed links and navigated successfully | PASS |
| F02 | Service filters, accordions and reset | Filters show the chosen category; accordions and reset work | Category controls, accordions, All Services/reset and Family Corner content were exercised | PASS |
| F03 | Service directory empty state | Unmatched service filtering shows a helpful empty state | A dedicated no-match state was not exercised in this final run | NOT TESTED |
| F04 | Events calendar | Previous/next, Today, date selection, categories and empty results work | Month/year changes, Today, date selection, filters and no-matching-events message were exercised | PASS |
| F05 | Booking wizard | Preselection, date/time, validation, review, preservation and confirmation work | Yoga Class preselection and 30 Nov 2026 at 10:00 AM completed; invalid email and phone showed errors; review retained details; confirmation stated no reservation or data transmission; repeat submission was blocked | PASS |
| F06 | Contact demonstration | Required fields and email errors appear; valid demo confirms without sending | Invalid email produced a helpful error; valid form reached “Message Demo Complete”; page states no real message was sent, saved or transmitted | PASS |
| F07 | Feedback demonstration | Rating/category required; comments optional; repeat submission prevented | Missing rating/category errors appeared; a valid 4-star demo confirmed comments were optional and no feedback was saved, sent or published; submit button disabled | PASS |
| F08 | Smart Search | Partial and case-insensitive matches, empty/no-results, clear, Escape and keyboard navigation work | “WORK” and “work” each returned 8 results; unknown query showed no-results; Clear and Escape worked; ArrowDown moved focus; a result exposed an internal link | PASS |
| F09 | WellNest Assistant | Open/close, quick action, relevant response, fallback and restart work | Open/close, Services quick action/link, unknown-question fallback and restart worked; responses remained navigation-oriented | PASS |
| F10 | FAQ accordion | Keyboard-operable question expands and collapses with state updates | First FAQ expanded with `aria-expanded=true` and visible answer; second activation collapsed it | PASS |
| F11 | News and success stories | Category filters, Read More/Close and illustrative labels work | Family filter showed 1 item; article expanded and closed; Success Stories showed 5 illustrative items | PASS |
| F12 | Breathing controls and timer choices | No timer and 1/3/5-minute choices display; start/pause/resume/stop/reset work | Displayed “No timer set”, 1:00, 3:00 and 5:00; controls changed state as expected | PASS |
| F13 | One-minute timer completion | Timer completes after one real minute at normal speed | Completion was observed during Task 9 regression testing; exact test date was not recorded | PASS |
| F14 | Grounding and sensory activity | Skip, next, previous, restart and preference suggestions work without saving choices | Skip/next/previous/restart returned to step 1; five sensory choices generated suggestions and the status stated choices were not saved or sent | PASS |
| F15 | Accessibility preferences | Text size, high contrast, reduced motion and reset persist without changing dark mode | Preferences persisted across pages; combined settings at 320px did not overflow; reset preserved dark mode | PASS |
| F16 | Dark mode and contrast fix | Theme persists and dark interactive text remains readable | Dark mode persisted; previously measured pill-hover contrast of 3.18:1 was corrected to 5.57:1; active event filter measured 5.32:1 | PASS |
| F17 | Keyboard access and focus | Skip link, focus order, visible focus and menu controls work | First Tab reached skip link; Enter moved to main content; focus outline measured 2.4px; mobile menu operated by keyboard | PASS |
| F18 | Urgent Help and back-to-top | Help guidance appears and back-to-top returns to page start | Urgent Help displayed 999/A&E and NHS 111 guidance; back-to-top completed after smooth scrolling | PASS |
| F19 | Timer duplicate-start guard | Repeated activation does not create multiple active timers | Start was disabled while running; a forced repeated start left the one-minute countdown at 0:59 instead of restarting it; Stop cleared the session | PASS |
| F20 | Hosting-level 404 routing | Host serves the 404 page for an unknown URL | The local `404.html` loaded, but no hosted deployment was available to test server routing | NOT TESTED |

## Responsive tests

Each listed width was checked across all 13 pages at 900px height: 117 page/viewport checks total. Six key pages were also checked in portrait (390 × 844) and landscape (844 × 390).

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| R01 | 320px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R02 | 375px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R03 | 390px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R04 | 414px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R05 | 768px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R06 | 1024px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R07 | 1200px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R08 | 1440px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R09 | 1920px viewport | No horizontal overflow or clipped layout | All 13 pages passed; no horizontal overflow | PASS |
| R10 | Portrait/landscape spot checks | Key layouts remain usable in both orientations | Six key pages passed at 390 × 844 and 844 × 390 without horizontal overflow | PASS |

## Accessibility and technical checks

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| A01 | Static HTML structure | Unique IDs, one H1/main per page, labels, alt text and local references | All 13 pages had unique IDs, one H1 and one main landmark; no missing image alt attributes or broken local targets were found | PASS |
| A02 | Internal links and resources | Local links and resources resolve | Reviewed 439 local links, 72 image references, 14 local script references and 27 stylesheet references; no missing local targets | PASS |
| A03 | Browser errors and images | No runtime errors, failed local requests or missing images | Smoke test found no page/console errors, failed requests or broken loaded images | PASS |
| A04 | JavaScript syntax (`npm test`) | Both JavaScript files parse | `node --check js/app.js` and `node --check js/breathe.js` passed | PASS |
| A05 | JavaScript syntax (`npm run check`) | Both JavaScript files parse | Both configured syntax checks passed | PASS |
| A06 | Contrast spot checks | Sampled text and components meet relevant AA contrast thresholds | Light body 10.45:1; light muted 6.82:1; dark body 15.75:1; dark muted 9.82:1; fixed dark hover 5.57:1; high-contrast dark hover 21:1 | PASS |
| A07 | Browser zoom at 200% | Content remains usable without loss | Hands-on 200% zoom was not performed | NOT TESTED |
| A08 | Real screen-reader operation | Controls and announcements work with a screen reader | No hands-on screen-reader session was available | NOT TESTED |
| A09 | Lighthouse/axe audit | Automated audit provides actual findings and scores | Lighthouse and axe were not available; no score is claimed | NOT TESTED |
| A10 | External resource reachability | External NHS and font URLs load and remain current | External URLs were not independently opened and verified in this final run | NOT TESTED |
| A11 | Data handling | User-entered form/chat/sensory data is not transmitted or persisted | Source review found no form/chat/sensory transmission or persistence; local storage is used for theme and accessibility preferences only | PASS |
| A12 | External font request | Font loading uses only expected public font resources | Google Fonts stylesheet is referenced; its request discloses ordinary connection metadata. Offline font fallback was not separately measured | PASS |
| A13 | Performance benchmark | Record measured loading or performance results | No Lighthouse, network waterfall or timed load benchmark was run | NOT TESTED |
| A14 | CSS source size | Record final stylesheet bytes without inferring load-time gain | Combined CSS was 196,558 bytes; recorded pre-cleanup total was 197,569 bytes, a 1,011-byte (0.51%) source-size reduction, not a measured speed improvement | PASS |

## Bugs discovered and fixed

- Final contrast spot checks found dark-mode event/service pill hover text at **3.18:1**, below the normal-text target. The two dark hover rules in `css/style.css` now use the dark background foreground token. Retests measured **5.57:1** for the dark hover state and **5.32:1** for the active event filter.
- No other confirmed critical runtime or local-resource defects were found in the final checks.

## Image licensing and prototype content

- `IMAGE_CREDITS.md` lists 28 used photograph records: 25 remain **UNVERIFIED**, two Unsplash photo pages and licences were verified for the new Services and Breathe heroes, and the USDA image has US public-domain documentation.
- The USDA / Shakeitha Stone image has US public-domain documentation; rights in other jurisdictions remain unverified.
- `logo.png` is not a photograph; its creator and licence are unverified.
- Eight unused photographs and an unrelated PDF remain in the original project and were not copied into the clean submission folder.
- The news page explicitly labels sample articles and fictional success stories. Other service, schedule, event, location and contact details are also presented as prototype information; they require real-world verification before public launch.

## Submission-copy verification

The following rows document the original Task 10 package before the hero-image update. The refreshed package is retested below.

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| S01 | Clean submission folder | Include required website, documentation and portfolio evidence; exclude unrelated items | Copy contains 13 HTML, 3 CSS, 2 JS, 27 referenced image assets, 4 evidence images and required documentation/configuration; excludes `.github` deployment workflow, unused photos and unrelated PDF | PASS |
| S02 | ZIP integrity and contents | Archive opens, has root `index.html`, all required files and no unrelated files | ZIP opened and contains 55 entries, 13 HTML pages, 3 CSS, 2 JS, 27 images, 4 evidence images and root documentation; no unrelated PDF, unused photo or deployment workflow | PASS |
| S03 | Extracted website launch | Extracted page loads with relative CSS, JavaScript, images and links | Extracted `index.html` loaded with CSS, hero image and search; a search result navigated to extracted `events.html`; no page or console errors | PASS |
| S04 | Extracted confirmations | Confirmation pages load and clearly state demonstration limitations | Extracted booking and message confirmation pages state no real appointment/message was created, sent, stored or transmitted | PASS |
| S05 | Extracted JavaScript check | Packaged JavaScript parses | `npm test` passed after extraction | PASS |

**Submission folder:** `C:\Users\HP\Downloads\Aman antigravity a\WellNest-Community-Wellbeing-Hub-Submission`  
**Original Task 10 ZIP target:** `C:\Users\HP\Downloads\Aman antigravity a\WellNest-Community-Wellbeing-Hub-Final.zip`  
**Original pre-update ZIP size:** 8,841,968 bytes. That archive had 55 entries and placed `index.html` at its root.

## Hero image replacement retest

**Retest date:** 2026-11-29  
**Browser:** Chromium 150.0.7871.250 through Electron 43.8.10, controlled with Playwright.  
**Test method:** Loaded the local `file://` pages, decoded each hero image, checked responsive widths and captured browser console/page errors.

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| H01 | Hero image source audit | Main page heroes have unique image sources; no other duplicates are introduced | Audited 10 HTML pages with split/integrated hero sections. Before replacement, About/Services shared `hero-community-people.jpg` and Breathe/Events shared `events-nature-path.jpg`; after replacement all 10 hero sources are unique | PASS |
| H02 | About and Events preservation | Keep the existing About and Events hero photos | `about.html` still references `hero-community-people.jpg`; `events.html` still references `events-nature-path.jpg` | PASS |
| H03 | Services hero image | Local image loads with meaningful alt text and matching dimensions/metadata | `hero-services-community.jpg` loaded at 1600 × 1200, with descriptive alt text and matching Open Graph/Twitter references | PASS |
| H04 | Breathe hero image | Local image loads with meaningful alt text and matching dimensions/metadata | `hero-breathe-mindfulness.jpg` loaded at 1600 × 1200, with descriptive alt text and matching Open Graph reference | PASS |
| H05 | Image source and licence verification | Source pages identify creators and applicable licences | Services source page names Centre for Ageing Better and states Public Domain / Unsplash dual licence; no individual photographer is named. Breathe source page names Luca Bravo and states Unsplash License | PASS |
| H06 | Services hero responsive checks | Hero loads without horizontal overflow at desktop, tablet and mobile widths | At 1440 × 900, 768 × 1024 and 390 × 844, image decoded successfully; document scroll width matched client width at each size | PASS |
| H07 | Breathe hero responsive checks | Hero loads without horizontal overflow at desktop, tablet and mobile widths | At 1440 × 900, 768 × 1024 and 390 × 844, image decoded successfully; document scroll width matched client width at each size | PASS |
| H08 | Browser errors | No page or console errors while loading and resizing affected pages | No console errors or page errors were recorded on either affected page | PASS |
| H09 | Shared CSS image isolation | Page-specific replacements do not change another page's hero | Hero image URLs remain in their respective HTML pages; shared CSS supplies layout, crop and overlay only and contains no page-specific hero photo URL | PASS |
| H10 | Final ZIP integrity and contents | Archive opens with portable relative paths and all required submission files | Python ZIP integrity check passed; 57 entries use forward-slash paths: root `index.html`, 13 HTML, 3 CSS, 2 JS, 29 images, 4 evidence images, documentation and package files | PASS |
| H11 | Extracted Services page | Extracted Services page loads its hero, CSS and JavaScript using relative paths | Extracted page loaded `hero-services-community.jpg` at 1600px natural width; CSS applied and `js/app.js` loaded, with no console/page errors | PASS |
| H12 | Extracted Breathe page | Extracted Breathe page loads its hero, CSS and JavaScript using relative paths | Extracted page loaded `hero-breathe-mindfulness.jpg` at 1600px natural width; CSS applied and `js/breathe.js` loaded, with no console/page errors | PASS |
| H13 | Packaged JavaScript syntax | Submission copy passes its existing syntax test | `npm test` passed in the refreshed submission folder (`node --check js/app.js` and `node --check js/breathe.js`) | PASS |

**Refreshed submission folder:** `C:\Users\HP\Downloads\Aman antigravity a\WellNest-Community-Wellbeing-Hub-Submission`  
**Refreshed final ZIP:** `C:\Users\HP\Downloads\Aman antigravity a\WellNest-Community-Wellbeing-Hub-Final.zip`

## Full-page section sweep

**Test date:** 2026-11-29  
**Browser:** Chromium 150.0.7871.250 through Electron 43.8.10.  
**Method:** Loaded each HTML page locally, scrolled through every `main` section to trigger lazy resources, decoded section images, and checked page structure, duplicate IDs, local request failures and browser errors.

| Test ID | Feature | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| SW01 | Home and About sections | Main sections and their images render | `index.html` (7 sections) and `about.html` (6 sections) loaded; no broken images | PASS |
| SW02 | Services and Events sections | Main sections, filters/calendar areas and images render | `services.html` (5 sections) and `events.html` (4 sections) loaded; no broken images | PASS |
| SW03 | Booking and Volunteering sections | Main sections and images render | `booking.html` (4 sections) and `volunteering.html` (4 sections) loaded; no broken images | PASS |
| SW04 | News and Contact sections | Main sections, articles/forms and images render | `news.html` (4 sections) and `contact.html` (6 sections) loaded; no broken images | PASS |
| SW05 | Job Seekers and Breathe sections | Main sections and images render | `job-seekers.html` (4 sections) and `breathe.html` (6 sections) loaded; no broken images | PASS |
| SW06 | Confirmation and 404 pages | Main content renders on pages without section elements and the not-found page | `thankyou.html` and `message-success.html` loaded with main content; `404.html` loaded its not-found section | PASS |
| SW07 | Page structure | Each page has one main landmark and one H1; IDs are unique | All 13 pages had one main landmark, one main H1 and no duplicate IDs | PASS |
| SW08 | Image loading and text alternatives | Main images load and have alt attributes | All main images decoded; zero broken images and zero missing alt attributes | PASS |
| SW09 | Runtime/resource errors | No browser errors or failed local requests | Zero console errors, page errors or failed `file://` requests across all 13 pages | PASS |
| SW10 | JavaScript syntax | Existing test command passes | `npm test` passed; `node --check` succeeded for both JavaScript files | PASS |
