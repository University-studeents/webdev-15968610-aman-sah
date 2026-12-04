# WellNest Community Wellbeing Hub

## Project overview

WellNest is a static community wellbeing website prototype for the 505IT HCI and Web Development module. It demonstrates how residents might explore community support themes, activities, events and practical resources. It is not a real service directory, provider, booking system or contact channel.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Node.js syntax checks (no runtime packages or frameworks)

## Project structure

```text
404.html
about.html
booking.html
breathe.html
contact.html
events.html
index.html
job-seekers.html
message-success.html
news.html
services.html
thankyou.html
volunteering.html
css/
  style.css
  breathe.css
  wellnest-fixes.css
js/
  app.js
  breathe.js
images/
portfolio-evidence/
IMAGE_CREDITS.md
PROJECT-UPDATE-NOTES.md
README.md
TEST_REPORT.md
package.json
package-lock.json
```

The image folder contains only assets referenced by the website. `IMAGE_CREDITS.md` records their available provenance and the unresolved licensing checks.

## Website pages

| Page | File |
|---|---|
| Home | `index.html` |
| About | `about.html` |
| Services and Family Corner | `services.html` |
| Events calendar | `events.html` |
| Booking demonstration | `booking.html` |
| Volunteering | `volunteering.html` |
| News and illustrative success stories | `news.html` |
| Contact, feedback and FAQ | `contact.html` |
| Job-seeker information | `job-seekers.html` |
| Breathing and mindfulness activities | `breathe.html` |
| Booking demonstration confirmation | `thankyou.html` |
| Message demonstration confirmation | `message-success.html` |
| Not-found page | `404.html` |

## Main features

The prototype has 18 main feature groups: desktop and mobile navigation; service filters and accordions; Family Corner; the events calendar; the booking wizard; contact and feedback demonstrations; smart search; WellNest Assistant; FAQ; news and success-story filters; breathing controls; grounding; sensory-awareness preferences; accessibility settings; dark mode; urgent-help guidance; and back-to-top controls.

All service, event, schedule, organisation, location, price, contact and story details are examples unless independently verified. News and success-story content is explicitly illustrative and does not represent real residents or testimonials.

## Accessibility features

The site includes skip links, semantic landmarks, labelled controls, keyboard-operable menus and accordions, visible focus styling, text-size preferences, high contrast, reduced motion, dark mode and persistent preferences across pages. These features were functionally checked, but this testing does not establish WCAG conformance. See [TEST_REPORT.md](./TEST_REPORT.md) for what was and was not tested.

## Launch locally

### Open the static site

1. Extract the submission ZIP to a folder.
2. Open that folder and double-click `index.html`.
3. Use the site navigation to open the other pages.

### Optional local web server

If Python is installed, open PowerShell in the extracted folder and run:

```powershell
py -m http.server 8000
```

Then visit `http://localhost:8000` in a browser. Stop the server with `Ctrl+C`. No IDE, Cursor or Antigravity is required.

If Node.js is installed, run `npm test` or `npm run check` from the extracted folder. These commands check JavaScript syntax; they are not a full automated test suite.

## Using and testing the website

- Try service categories, expand service accordions, and use the Family Corner.
- Navigate the events calendar, change months, select a date and explore category filters.
- Follow an event's booking link, or open `booking.html?service=Yoga%20Class&step=2` to see event preselection. Complete the steps without entering personal details to view the review and confirmation.
- Try the topic-only enquiry form and website feedback form. Both provide demonstration confirmations only.
- Open Smart Search, search for topics or partial words, and try its keyboard controls.
- Open WellNest Assistant and use a quick action. It provides website navigation assistance, not medical advice.
- On Breathe, choose an optional timer and try start, pause, resume, stop, reset, grounding and sensory-awareness controls.
- Use the accessibility panel and dark-mode control to try the available display preferences.

## Prototype limitations and privacy

- WellNest is a university website prototype, not a live healthcare or community support provider. No real booking, message or feedback is created, transmitted, stored or published by these forms. Do not enter personal, contact or health information.
- The assistant uses built-in navigation responses. It has no external AI integration; chat text is shown only in the current page and is not sent or saved.
- Mood choices and sensory preferences stay in the current page and are not sent or saved.
- Dark mode and accessibility preferences are saved in browser local storage when available. They are the only information this site stores in that way; form entries and chat text are not persisted by the site.
- The website has no backend, database, analytics integration or payment processing.
- This prototype is in English only. It has no built-in translation or interpreter feature.
- The site requests fonts from Google Fonts when an internet connection is available; Google may receive basic connection information. External NHS pages have their own privacy practices. Local system fonts are used if Google Fonts cannot load.
- A locally opened `404.html` was checked. Actual hosting behaviour for unknown URLs depends on the eventual host and has not been tested.
- Public release should wait until image rights, organisation details, schedules, support information and external links have been verified.

## Image credits and known limitations

See [IMAGE_CREDITS.md](./IMAGE_CREDITS.md). Most photograph sources and licences, and the logo licence, remain unverified. One USDA image has US public-domain documentation, but rights outside the United States remain unverified. Do not treat the current inventory as permission for public redistribution.

## Testing record

The final technical test record is in [TEST_REPORT.md](./TEST_REPORT.md). It distinguishes browser-tested results from checks that were unavailable or not performed.
