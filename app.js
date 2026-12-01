/* ============================================================
   WELLBEING HUB — UPDATED APP.JS
   Shared interactions for theme, menu, booking, services, events
   ============================================================ */

const A11Y_STORAGE_KEY = 'wellnest_a11y_prefs';
const A11Y_DEFAULTS = {
  textSize: 'default',
  highContrast: false,
  reducedMotion: false
};

function readStoredPreference(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.warn(`Unable to read the "${key}" preference from local storage.`, error);
    return null;
  }
}

function writeStoredPreference(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Unable to save the "${key}" preference to local storage.`, error);
  }
}

function removeStoredPreference(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Unable to remove the "${key}" preference from local storage.`, error);
  }
}

function readA11yPrefs() {
  const raw = readStoredPreference(A11Y_STORAGE_KEY);
  if (!raw) return { ...A11Y_DEFAULTS };

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.warn('Unable to parse saved accessibility preferences; defaults are being used.', error);
    return { ...A11Y_DEFAULTS };
  }

  return {
    textSize: ['default', 'lg', 'xl'].includes(parsed?.textSize) ? parsed.textSize : 'default',
    highContrast: Boolean(parsed?.highContrast),
    reducedMotion: Boolean(parsed?.reducedMotion)
  };
}

function applyA11yClasses(prefs) {
  const root = document.documentElement;
  root.classList.toggle('a11y-text-lg', prefs.textSize === 'lg');
  root.classList.toggle('a11y-text-xl', prefs.textSize === 'xl');
  root.classList.toggle('a11y-high-contrast', Boolean(prefs.highContrast));
  root.classList.toggle('a11y-reduced-motion', Boolean(prefs.reducedMotion));
}

applyA11yClasses(readA11yPrefs());
const initialTheme = readStoredPreference('theme');
if (
  initialTheme === 'dark' ||
  (!initialTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
) {
  document.documentElement.classList.add('dark');
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAccessibilityControls();
  initSmartSearch();
  initMobileMenu();
  initHeaderScroll();
  initFadeUp();
  initServiceCardTilt();
  initCommunityServicesControls();
  initBackToTop();
  initActiveNav();
  initServicesPage();
  initBookingWizard();
  initEventFilters();
  initEventsCalendar();
  initContactForm();
  initFeedbackForm();
  initFaqAccordion();
  initChatbot();
});

function initCommunityServicesControls() {
  const section = document.querySelector('.community-services-section');
  if (!section || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('community-services-visible', entry.isIntersecting);
  });

  observer.observe(section);
}

/* ── Desktop service card tilt ─────────────────────────────── */
function initServiceCardTilt() {
  const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!canTilt.matches || reducedMotion.matches) return;

  document.querySelectorAll('.service-tilt-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (document.documentElement.classList.contains('a11y-reduced-motion')) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty('--tilt-x', `${(-y * 10).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`);
      card.style.setProperty('--shadow-x', `${(x * 8).toFixed(2)}px`);
      card.style.setProperty('--shadow-y', `${(10 + Math.abs(y) * 6).toFixed(2)}px`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
      card.style.removeProperty('--shadow-x');
      card.style.removeProperty('--shadow-y');
    });
  });
}

/* ── Theme Toggle ─────────────────────────────────────────── */
function initTheme() {
  const themeBtn = document.getElementById('theme-btn');
  let isDark = false;

  function applyTheme(dark) {
    isDark = dark;
    document.documentElement.classList.toggle('dark', dark);

    if (themeBtn) {
      themeBtn.textContent = dark ? '☀️' : '🌙';
      themeBtn.setAttribute(
        'aria-label',
        dark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }

    writeStoredPreference('theme', dark ? 'dark' : 'light');
  }

  const savedTheme = readStoredPreference('theme');
  if (
    savedTheme === 'dark' ||
    (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)
  ) {
    applyTheme(true);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => applyTheme(!isDark));
  }
}

/* ── Shared Accessibility Controls ───────────────────────── */
function initAccessibilityControls() {
  const header = document.getElementById('site-header');
  const navRight = header?.querySelector('.nav-right');
  if (!header || !navRight) return;

  let prefs = readA11yPrefs();

  function savePrefs(nextPrefs) {
    prefs = { ...nextPrefs };
    applyA11yClasses(prefs);
    writeStoredPreference(A11Y_STORAGE_KEY, JSON.stringify(prefs));
  }

  const a11yBtn = document.createElement('button');
  a11yBtn.type = 'button';
  a11yBtn.id = 'a11y-btn';
  a11yBtn.className = 'a11y-btn';
  a11yBtn.setAttribute('aria-label', 'Accessibility settings');
  a11yBtn.setAttribute('aria-expanded', 'false');
  a11yBtn.setAttribute('aria-controls', 'a11y-panel');
  a11yBtn.setAttribute('aria-haspopup', 'dialog');
  a11yBtn.title = 'Accessibility settings';
  a11yBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="4.5" r="1.75"/>' +
    '<path d="M5 8.5h14"/>' +
    '<path d="M12 8.5v5.5"/>' +
    '<path d="M8.5 21l3.5-7 3.5 7"/>' +
    '</svg>';

  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn && themeBtn.parentNode === navRight) {
    navRight.insertBefore(a11yBtn, themeBtn);
  } else {
    navRight.prepend(a11yBtn);
  }

  const panel = document.createElement('div');
  panel.id = 'a11y-panel';
  panel.className = 'a11y-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'a11y-panel-title');
  panel.hidden = true;

  panel.innerHTML = `
    <div class="a11y-panel-header">
      <h2 id="a11y-panel-title" class="a11y-panel-title">Accessibility</h2>
      <button type="button" class="a11y-close-btn" id="a11y-close-btn" aria-label="Close accessibility settings">✕</button>
    </div>
    <div class="a11y-group">
      <span class="a11y-group-label" id="a11y-size-label">Text size</span>
      <div class="a11y-size-group" role="group" aria-labelledby="a11y-size-label">
        <button type="button" class="a11y-size-btn" data-a11y-size="default" aria-pressed="true">Default</button>
        <button type="button" class="a11y-size-btn" data-a11y-size="lg" aria-pressed="false">Large</button>
        <button type="button" class="a11y-size-btn" data-a11y-size="xl" aria-pressed="false">Extra Large</button>
      </div>
    </div>
    <div class="a11y-toggle-row">
      <div class="a11y-toggle-text">
        <span class="a11y-toggle-title" id="a11y-contrast-label">High contrast</span>
        <span class="a11y-toggle-desc">Stronger borders and text contrast</span>
      </div>
      <button type="button" class="a11y-switch" id="a11y-contrast-toggle" role="switch" aria-checked="false" aria-labelledby="a11y-contrast-label">
        <span class="a11y-switch-track" aria-hidden="true"><span class="a11y-switch-thumb"></span></span>
      </button>
    </div>
    <div class="a11y-toggle-row">
      <div class="a11y-toggle-text">
        <span class="a11y-toggle-title" id="a11y-motion-label">Reduced motion</span>
        <span class="a11y-toggle-desc">Minimize animations and smooth scroll</span>
      </div>
      <button type="button" class="a11y-switch" id="a11y-motion-toggle" role="switch" aria-checked="false" aria-labelledby="a11y-motion-label">
        <span class="a11y-switch-track" aria-hidden="true"><span class="a11y-switch-thumb"></span></span>
      </button>
    </div>
    <div class="a11y-panel-footer">
      <button type="button" class="a11y-reset-btn" id="a11y-reset-btn">Reset to default</button>
      <p class="a11y-status" id="a11y-status" role="status" aria-live="polite"></p>
    </div>
  `;

  header.appendChild(panel);

  const closeBtn = panel.querySelector('#a11y-close-btn');
  const sizeButtons = Array.from(panel.querySelectorAll('[data-a11y-size]'));
  const contrastToggle = panel.querySelector('#a11y-contrast-toggle');
  const motionToggle = panel.querySelector('#a11y-motion-toggle');
  const resetBtn = panel.querySelector('#a11y-reset-btn');
  const statusEl = panel.querySelector('#a11y-status');

  function syncUI() {
    sizeButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.a11ySize === prefs.textSize));
    });
    contrastToggle.setAttribute('aria-checked', String(prefs.highContrast));
    motionToggle.setAttribute('aria-checked', String(prefs.reducedMotion));
  }

  function announce(message) {
    if (statusEl) statusEl.textContent = message;
  }

  function setPanelOpen(open, returnFocus = false) {
    panel.hidden = !open;
    a11yBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      window.closeSiteSearchPanel?.(false);
      window.closeMobileMenu?.(false);
      window.closeChatPanel?.(false);
      document.body.classList.add('a11y-panel-open');
      closeBtn.focus();
    } else {
      document.body.classList.remove('a11y-panel-open');
      if (returnFocus) a11yBtn.focus();
    }
  }

  window.closeAccessibilityPanel = (returnFocus = false) => setPanelOpen(false, returnFocus);

  syncUI();

  a11yBtn.addEventListener('click', () => {
    setPanelOpen(panel.hidden);
  });

  closeBtn.addEventListener('click', () => {
    setPanelOpen(false, true);
  });

  sizeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextSize = btn.dataset.a11ySize;
      savePrefs({ ...prefs, textSize: nextSize });
      syncUI();
      const label = nextSize === 'default' ? 'Default' : nextSize === 'lg' ? 'Large' : 'Extra Large';
      announce(`Text size set to ${label}.`);
    });
  });

  contrastToggle.addEventListener('click', () => {
    const next = !prefs.highContrast;
    savePrefs({ ...prefs, highContrast: next });
    syncUI();
    announce(`High contrast ${next ? 'enabled' : 'disabled'}.`);
  });

  motionToggle.addEventListener('click', () => {
    const next = !prefs.reducedMotion;
    savePrefs({ ...prefs, reducedMotion: next });
    syncUI();
    announce(`Reduced motion ${next ? 'enabled' : 'disabled'}.`);
  });

  resetBtn.addEventListener('click', () => {
    prefs = { ...A11Y_DEFAULTS };
    applyA11yClasses(prefs);
    removeStoredPreference(A11Y_STORAGE_KEY);
    syncUI();
    announce('Accessibility preferences reset to default.');
  });

  document.addEventListener('click', event => {
    if (!document.contains(event.target)) return;
    if (!panel.hidden && !panel.contains(event.target) && !a11yBtn.contains(event.target)) {
      setPanelOpen(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (panel.hidden) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setPanelOpen(false, true);
      return;
    }

  });
}

/* ── Shared Smart Search ─────────────────────────────────── */
function initSmartSearch() {
  const header = document.getElementById('site-header');
  const navRight = header?.querySelector('.nav-right');
  if (!header || !navRight) return;

  const SEARCH_INDEX = [
    { title: 'Breathe & Mindfulness Activities', category: 'Wellbeing', url: 'breathe.html', desc: 'Optional self-paced breathing, sensory grounding and everyday mindfulness activities. No breath holds; general wellbeing only.', keywords: 'breathe breathing breathing exercise mindfulness grounding sensory awareness 5 4 3 2 1 relaxation nature calm pause' },
    { title: '5-4-3-2-1 Sensory Grounding', category: 'Wellbeing', url: 'breathe.html#grounding', desc: 'Step-by-step sensory grounding activity noticing what you can see, feel, hear, smell and taste at your own pace.', keywords: 'grounding 5 4 3 2 1 sensory see feel hear smell taste calm mindfulness breathe' },
    { title: 'Everyday Sensory Preferences', category: 'Wellbeing', url: 'breathe.html#sensory-awareness', desc: 'Optional personal comfort check-in to explore preferred sounds, spaces, lighting and relaxing activities.', keywords: 'sensory awareness preferences lighting sound quiet space mindfulness breathe' },
    // Services (services.html)
    { title: 'Mental Health Counselling', category: 'Services', url: 'services.html?category=mental', desc: 'Illustrative service topic only; availability, qualifications and confidentiality are unverified.', keywords: 'counselling therapy anxiety depression mental health listening support' },
    { title: 'Crisis Support & Referrals', category: 'Services', url: 'services.html?category=mental', desc: 'Illustrative topic only; no WellNest crisis service is verified. For urgent help, use official NHS guidance.', keywords: 'crisis urgent emergency sos help referrals mental health' },
    { title: 'Community Groups & Events', category: 'Services', url: 'services.html?category=community', desc: 'Sample peer-support groups, coffee circles and local social activities.', keywords: 'community social peer group friendship coffee circle support groups' },
    { title: 'Fitness & Movement Classes', category: 'Services', url: 'services.html?category=community', desc: 'Illustrative class topics include yoga, pilates and movement; no local programme is confirmed.', keywords: 'fitness exercise yoga pilates movement chair yoga active' },
    { title: 'Mindfulness & Stress Management Resources', category: 'Services', url: 'services.html?category=mental#btn-mental', desc: 'General mindfulness information and official NHS Every Mind Matters resources; no WellNest service is confirmed.', keywords: 'mindfulness stress management meditation grounding relaxation wellbeing NHS mental health' },
    { title: 'Skills & Employment Support', category: 'Services', url: 'services.html?category=skills', desc: 'Illustrative topics include digital skills, CVs and employment guidance; no programme is confirmed.', keywords: 'skills employment computer digital cv workshop training' },
    { title: 'Housing & Welfare Advice', category: 'Services', url: 'services.html?category=skills', desc: 'Illustrative topic only; no advice provider, benefits guidance or service is verified.', keywords: 'housing welfare benefits money advice debt support' },
    { title: 'Youth Programme Examples', category: 'Services', url: 'services.html?category=family', desc: 'Illustrative youth activity topics only; programme availability and eligibility are unverified.', keywords: 'youth young people teenagers after school mentoring' },
    { title: 'Family Support & Parenting', category: 'Services', url: 'services.html?category=family#btn-family', desc: 'Discussion and practical guidance for parents and carers, with signposting to local support. Prototype example.', keywords: 'family parenting parents carers consultation support children' },
    { title: 'Family Corner', category: 'Services', url: 'services.html?category=family#btn-family', desc: 'Family activities, holiday camps, children’s sessions, early-years and primary play, parenting support and workshops. Prototype examples only.', keywords: 'family families parenting children kids toddler preschool early years primary school summer camp holiday activity workshop cooking support' },

    // Events (events.html & booking.html)
    { title: 'Mindful Nature Walk', category: 'Events', url: 'events.html?category=social', desc: 'Illustrative event listing; date, time, meeting point and availability are not verified.', keywords: 'nature walk outdoor mindful monday social' },
    { title: 'Coffee & Conversation Circle', category: 'Events', url: 'events.html?category=social', desc: 'Sample Tuesdays 2:00–3:30 pm in the Main Hub Café Area; informal social time. Free example.', keywords: 'coffee tea conversation chat social tuesday group' },
    { title: 'Yoga & Breathwork Class', category: 'Events', url: 'events.html?category=fitness', desc: 'Sample Wednesdays 6:00–7:00 pm in Studio B; gentle movement and breathing.', keywords: 'yoga breathwork stretching fitness wednesday studio' },
    { title: 'Digital Skills Development Drop-In', category: 'Events', url: 'events.html?category=skills', desc: 'Sample Thursdays 1:00–3:00 pm in the Computer Room; practical digital learning and online safety. Free example.', keywords: 'digital skills development drop-in computer email internet thursday workshop' },
    { title: 'Youth After-School Club', category: 'Events', url: 'events.html?category=youth', desc: 'Illustrative event listing; dates, venue, eligibility and availability are not verified.', keywords: 'youth club after school friday games mentoring' },
    { title: 'Family Fitness Day', category: 'Events', url: 'events.html?category=family', desc: 'Sample Saturdays 10:00 am–12:00 pm in the Multi-purpose Hall; active morning for all ages. Prototype example.', keywords: 'family fitness saturday dance games movement' },
    { title: 'Summer Activity Camp', category: 'Events', url: 'events.html?category=children', desc: 'Fictional prototype: 26–30 July 2027, weekdays 9:00 am–3:00 pm, ages 5–11, Main Hall and outdoor area. Free example; parent/carer registration via demo booking.', keywords: 'summer camp holiday school children kids ages 5 11 july 2027' },
    { title: 'Early-Years & Primary Play', category: 'Events', url: 'events.html?category=children', desc: 'Sample Tuesdays in term time, 10:00–11:30 am in the Family Room. Ages 0–5 with parent/carer and primary ages 5–11 with an adult. Free example.', keywords: 'early years preschool toddler nursery primary school children play story' },
    { title: 'Children’s Creative Club', category: 'Events', url: 'events.html?category=children', desc: 'Sample Wednesdays in term time, 4:00–5:30 pm, Activity Room, ages 5–11. Free example; use the booking demonstration.', keywords: 'children creative art craft workshop club school kids ages 5 11' },
    { title: 'Family Cooking & Learning Workshop', category: 'Events', url: 'events.html?category=family', desc: 'Sample second Saturdays, 1:00–3:00 pm in the Community Kitchen, ages 5–11 with a parent/carer. Free example.', keywords: 'family workshop cooking food learning children parent carer' },
    { title: 'Pilates for Core Strength', category: 'Events', url: 'events.html?category=fitness', desc: 'Sample Tuesdays and Thursdays 7:00–8:00 pm in Studio A; low-impact movement. Cost and suitability to be confirmed.', keywords: 'pilates core mobility fitness tuesday thursday' },
    { title: 'Evening Meditation Circle', category: 'Events', url: 'events.html?category=fitness', desc: 'Illustrative event listing; schedule, venue, facilitator and availability are not verified.', keywords: 'meditation relaxation mindfulness breathing stress' },
    { title: 'Arts & Crafts Workshop', category: 'Events', url: 'events.html?category=social', desc: 'Sample Saturdays 2:00–4:00 pm in the Art Studio; painting, collage and mixed media. Free example.', keywords: 'art crafts painting pottery creative workshop saturday' },
    { title: 'Community Reading & Learning Circle', category: 'Events', url: 'events.html?category=skills', desc: 'Sample second Sundays 3:00–4:30 pm in the Main Hub Lounge; shared reading and learning. Free example.', keywords: 'reading book club community learning sunday books' },
    { title: 'Personal Development Workshop', category: 'Events', url: 'events.html?category=skills', desc: 'Sample first Thursdays 4:30–6:00 pm in the Learning Room; goal-setting and communication activities. Free example.', keywords: 'personal development goals communication workshop skills confidence' },

    // Booking, Contact, FAQ & About
    { title: 'Book an Activity (Demo Wizard)', category: 'Booking', url: 'booking.html', desc: 'Try the four-step demonstration booking wizard for counselling, yoga, pilates, workshops, group activities or consultations.', keywords: 'book booking appointment reserve wizard session date time demo' },
    { title: 'Contact & Feedback Demo', category: 'Contact', url: 'contact.html', desc: 'Try the sample feedback form and view NHS urgent-help guidance. No enquiry is sent; contact details are not verified.', keywords: 'contact email phone address hours directions dagenham enquiry message' },
    { title: 'Frequently Asked Questions (FAQ)', category: 'Contact', url: 'contact.html#faq-heading', desc: 'Prototype information about service examples, the booking demonstration, volunteering, accessibility and urgent-help guidance.', keywords: 'faq questions answers help services booking volunteering accessibility' },
    { title: 'Website Feedback Demo', category: 'Contact', url: 'contact.html#feedback-title', desc: 'Optional demonstration feedback form with star rating, category and comments.', keywords: 'feedback rating stars review comment contact' },
    { title: 'About the WellNest Prototype', category: 'About', url: 'about.html', desc: 'Learn about the prototype’s intended principles and illustrative organisation details.', keywords: 'about mission vision values team dagenham wellnest' },

    // News (news.html)
    { title: 'Community Garden Announcement', category: 'News', url: 'news.html?category=community', desc: 'Illustrative notice format for a proposed shared garden activity; dates and arrangements are unconfirmed.', keywords: 'news community announcement garden planting activity' },
    { title: 'Community Learning Initiative', category: 'News', url: 'news.html?category=community', desc: 'Prototype update about possible digital and community learning sessions.', keywords: 'news upcoming initiative community learning skills digital' },
    { title: 'Neighbourhood Conversation Circle', category: 'News', url: 'news.html?category=community', desc: 'Illustrative update about an informal social activity for neighbours.', keywords: 'news community activity coffee conversation social' },
    { title: 'Illustrative Family Activity Update', category: 'News', url: 'news.html?category=family', desc: 'Example family activity notice; dates, providers and availability are not confirmed.', keywords: 'news family programme update cooking play children' },
    { title: 'Illustrative Volunteering Story: Shared Garden', category: 'News', url: 'news.html?category=volunteering', desc: 'Example volunteering story; no current opportunity or provider is confirmed.', keywords: 'news volunteering opportunity volunteer garden community' },
    { title: 'Wellbeing Article: Mindful Breaks', category: 'News', url: 'news.html?category=wellbeing', desc: 'General ideas for a mindful pause and finding suitable wellbeing resources.', keywords: 'news wellbeing article mindfulness gentle movement breathe' },
    { title: 'Community Connections: Illustrative Story', category: 'News', url: 'news.html?category=success', desc: 'Clearly labelled fictional scenario about trying a local community group.', keywords: 'news success story community connections illustrative' },
    { title: 'Family Participation: Illustrative Story', category: 'News', url: 'news.html?category=success', desc: 'Clearly labelled fictional scenario about taking part in a family activity.', keywords: 'news success story family participation illustrative' },
    { title: 'Skills Development: Illustrative Story', category: 'News', url: 'news.html?category=success', desc: 'Clearly labelled fictional scenario about exploring skills support.', keywords: 'news success story skills development illustrative digital' },
    { title: 'Volunteering: Illustrative Story', category: 'News', url: 'news.html?category=success', desc: 'Clearly labelled fictional scenario about helping with a community activity.', keywords: 'news success story volunteering illustrative garden' },
    { title: 'Community Wellbeing: Illustrative Story', category: 'News', url: 'news.html?category=success', desc: 'Clearly labelled fictional scenario about choosing a suitable community wellbeing activity.', keywords: 'news success story community wellbeing illustrative' },

    // Volunteering (volunteering.html)
    { title: 'Example Role: Welcome & Reception Volunteer', category: 'Volunteering', url: 'volunteering.html#opportunities', desc: 'Illustrative role idea: welcome visitors and help people find sessions. Availability and requirements are unverified.', keywords: 'volunteer welcome reception host greet' },
    { title: 'Example Role: Community Garden Volunteer', category: 'Volunteering', url: 'volunteering.html#opportunities', desc: 'Illustrative role idea: help with garden activities. Availability and requirements are unverified.', keywords: 'volunteer garden outdoor plants' },
    { title: 'Example Role: Events & Activities Volunteer', category: 'Volunteering', url: 'volunteering.html#opportunities', desc: 'Illustrative role idea: assist with events. Availability and requirements are unverified.', keywords: 'volunteer events activities workshops' },
    { title: 'Example Role: Digital Skills Buddy', category: 'Volunteering', url: 'volunteering.html#opportunities', desc: 'Illustrative role idea: support everyday digital skills. Availability and requirements are unverified.', keywords: 'volunteer digital skills buddy computer phone' },
    { title: 'Example Role: Learning Support Volunteer', category: 'Volunteering', url: 'volunteering.html#opportunities', desc: 'Illustrative role idea: assist with learning activities. Availability and requirements are unverified.', keywords: 'volunteer learning support workshops reading' },
    { title: 'Example Role: Activity Companion', category: 'Volunteering', url: 'volunteering.html#opportunities', desc: 'Illustrative role idea: accompany people to activities. Availability and requirements are unverified.', keywords: 'volunteer companion walks coffee movement' },

    // Job Opportunities / Job Seekers (job-seekers.html)
    { title: 'Example Topic: CV & Cover Letter Workshops', category: 'Job Seekers', url: 'job-seekers.html', desc: 'Illustrative topic only; no programme or availability is confirmed.', keywords: 'job cv cover letter applications work' },
    { title: 'Example Topic: Interview Coaching', category: 'Job Seekers', url: 'job-seekers.html', desc: 'Illustrative topic only; no programme or availability is confirmed.', keywords: 'job interview coaching practice work' },
    { title: 'Example Topic: Digital Skills Training', category: 'Job Seekers', url: 'job-seekers.html', desc: 'Illustrative topic only; no programme or availability is confirmed.', keywords: 'job digital skills training computer work' },
    { title: 'Example Topic: Job Search Guidance', category: 'Job Seekers', url: 'job-seekers.html', desc: 'Illustrative topic only; no programme or availability is confirmed.', keywords: 'job search vacancies employment opportunities' },
    { title: 'Example Topic: Vocational Courses', category: 'Job Seekers', url: 'job-seekers.html', desc: 'Illustrative topic only; no programme or availability is confirmed.', keywords: 'job vocational courses training career' },
    { title: 'Example Topic: One-to-One Mentoring', category: 'Job Seekers', url: 'job-seekers.html', desc: 'Illustrative topic only; no programme or availability is confirmed.', keywords: 'job mentoring career employment support' }
  ];

  const SUGGESTIONS = ['Yoga', 'Counselling', 'Volunteer', 'CV Workshop', 'Nature Walk', 'Family'];

  const searchBtn = document.createElement('button');
  searchBtn.type = 'button';
  searchBtn.id = 'site-search-btn';
  searchBtn.className = 'site-search-btn';
  searchBtn.setAttribute('aria-label', 'Search WellNest');
  searchBtn.setAttribute('aria-expanded', 'false');
  searchBtn.setAttribute('aria-controls', 'site-search-panel');
  searchBtn.setAttribute('aria-haspopup', 'dialog');
  searchBtn.title = 'Search WellNest';
  searchBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="7"/>' +
    '<path d="m20 20-3.5-3.5"/>' +
    '</svg>';

  const a11yBtn = document.getElementById('a11y-btn');
  const themeBtn = document.getElementById('theme-btn');
  if (a11yBtn && a11yBtn.parentNode === navRight) {
    navRight.insertBefore(searchBtn, a11yBtn);
  } else if (themeBtn && themeBtn.parentNode === navRight) {
    navRight.insertBefore(searchBtn, themeBtn);
  } else {
    navRight.prepend(searchBtn);
  }

  const panel = document.createElement('div');
  panel.id = 'site-search-panel';
  panel.className = 'site-search-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'site-search-title');
  panel.hidden = true;

  panel.innerHTML = `
    <div class="site-search-head">
      <h2 id="site-search-title" class="site-search-title">Search WellNest</h2>
      <button type="button" class="site-search-close" id="site-search-close" aria-label="Close search">✕</button>
    </div>
    <div class="site-search-bar">
      <label for="site-search-input" class="visually-hidden">Search services, events, news, volunteering and jobs</label>
      <input type="search" id="site-search-input" class="site-search-input" placeholder="Search services, events, news, volunteering, jobs..." autocomplete="off" />
      <button type="button" class="site-search-clear" id="site-search-clear" hidden>Clear</button>
    </div>
    <div class="site-search-suggestions" id="site-search-suggestions" role="group" aria-label="Search suggestions"></div>
    <p class="site-search-status" id="site-search-status" role="status" aria-live="polite"></p>
    <div class="site-search-results" id="site-search-results"></div>
  `;

  header.appendChild(panel);

  const closeBtn = panel.querySelector('#site-search-close');
  const inputEl = panel.querySelector('#site-search-input');
  const clearBtn = panel.querySelector('#site-search-clear');
  const suggestionsEl = panel.querySelector('#site-search-suggestions');
  const statusEl = panel.querySelector('#site-search-status');
  const resultsEl = panel.querySelector('#site-search-results');

  function scoreItem(item, terms) {
    const title = item.title.toLowerCase();
    const category = item.category.toLowerCase();
    const desc = item.desc.toLowerCase();
    const keywords = item.keywords.toLowerCase();

    let score = 0;
    for (const term of terms) {
      let matched = false;
      if (title.includes(term)) { score += 5; matched = true; }
      if (category.includes(term)) { score += 3; matched = true; }
      if (keywords.includes(term)) { score += 2; matched = true; }
      if (desc.includes(term)) { score += 1; matched = true; }
      if (!matched) return 0;
    }
    return score;
  }

  function renderSuggestions(query) {
    suggestionsEl.innerHTML = '';
    const q = query.trim().toLowerCase();
    const matching = q
      ? SEARCH_INDEX
          .filter(item => item.title.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q))
          .slice(0, 4)
          .map(item => item.title)
      : SUGGESTIONS;

    matching.forEach(label => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'site-search-chip';
      chip.textContent = label;
      chip.addEventListener('click', event => {
        event.stopPropagation();
        inputEl.value = label;
        runSearch();
        inputEl.focus();
      });
      suggestionsEl.appendChild(chip);
    });
  }

  function runSearch() {
    const raw = inputEl.value.trim();
    clearBtn.hidden = !raw;
    renderSuggestions(raw);
    resultsEl.innerHTML = '';

    if (!raw) {
      statusEl.textContent = 'Popular topics — type a keyword to search across WellNest.';
      SEARCH_INDEX.slice(0, 5).forEach(item => {
        resultsEl.appendChild(createResultEl(item));
      });
      return;
    }

    const terms = raw.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = SEARCH_INDEX
      .map(item => ({ item, score: scoreItem(item, terms) }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(entry => entry.item);

    if (!matches.length) {
      statusEl.textContent = `No results found for "${raw}".`;
      const empty = document.createElement('div');
      empty.className = 'site-search-empty';
      empty.innerHTML = `<p>No matching services, events, news, volunteering roles, or job support found for <strong>${raw.replace(/[<>&"]/g, '')}</strong>.</p><p>Try searching for <strong>Yoga</strong>, <strong>Counselling</strong>, <strong>Volunteer</strong>, <strong>CV</strong>, or <strong>Family</strong>.</p>`;
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'site-search-clear';
      resetBtn.textContent = 'Reset search';
      resetBtn.addEventListener('click', event => {
        event.stopPropagation();
        inputEl.value = '';
        runSearch();
        inputEl.focus();
      });
      empty.appendChild(resetBtn);
      resultsEl.appendChild(empty);
      return;
    }

    statusEl.textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'} found for "${raw}".`;
    matches.forEach(item => {
      resultsEl.appendChild(createResultEl(item));
    });
  }

  function createResultEl(item) {
    const link = document.createElement('a');
    link.className = 'site-search-result';
    link.href = item.url;
    link.innerHTML = `
      <div class="site-search-result-top">
        <span class="site-search-result-title">${item.title}</span>
        <span class="site-search-cat">${item.category}</span>
      </div>
      <p class="site-search-result-desc">${item.desc}</p>
    `;
    return link;
  }

  function setPanelOpen(open, returnFocus = false) {
    panel.hidden = !open;
    searchBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      window.closeAccessibilityPanel?.(false);
      window.closeMobileMenu?.(false);
      window.closeChatPanel?.(false);
      document.body.classList.add('site-search-open');
      runSearch();
      inputEl.focus();
    } else {
      document.body.classList.remove('site-search-open');
      if (returnFocus) searchBtn.focus();
    }
  }

  window.closeSiteSearchPanel = (returnFocus = false) => setPanelOpen(false, returnFocus);

  searchBtn.addEventListener('click', () => {
    setPanelOpen(panel.hidden);
  });

  closeBtn.addEventListener('click', () => {
    setPanelOpen(false, true);
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    runSearch();
    inputEl.focus();
  });

  inputEl.addEventListener('input', runSearch);

  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setPanelOpen(false, true);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const items = Array.from(
        panel.querySelectorAll('#site-search-input, .site-search-chip, .site-search-result')
      );
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      if (idx === -1) return;
      event.preventDefault();
      const nextIdx = event.key === 'ArrowDown'
        ? (idx + 1) % items.length
        : (idx - 1 + items.length) % items.length;
      items[nextIdx].focus();
    }
  });

  document.addEventListener('keydown', event => {
    if (!panel.hidden && event.key === 'Escape') {
      event.preventDefault();
      setPanelOpen(false, true);
    }
  });

  document.addEventListener('click', event => {
    if (!document.contains(event.target)) return;
    if (!panel.hidden && !panel.contains(event.target) && !searchBtn.contains(event.target)) {
      setPanelOpen(false);
    }
  });
}

/* ── Mobile Menu ─────────────────────────────────────────── */
function initMobileMenu() {
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!menuBtn || !mobileMenu) return;

  let savedScrollY = 0;
  let savedBodyStyles = null;

  menuBtn.setAttribute('aria-controls', 'mobile-menu');
  mobileMenu.setAttribute('role', 'navigation');
  mobileMenu.setAttribute('aria-label', 'Mobile navigation');

  function lockPageScroll() {
    if (document.body.classList.contains('mobile-menu-open')) return;
    savedScrollY = window.scrollY;
    savedBodyStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow
    };
    document.body.classList.add('mobile-menu-open');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  }

  function unlockPageScroll() {
    if (!document.body.classList.contains('mobile-menu-open')) return;
    document.body.classList.remove('mobile-menu-open');
    const previous = savedBodyStyles || {};
    document.body.style.position = previous.position || '';
    document.body.style.top = previous.top || '';
    document.body.style.left = previous.left || '';
    document.body.style.right = previous.right || '';
    document.body.style.width = previous.width || '';
    document.body.style.overflow = previous.overflow || '';
    savedBodyStyles = null;
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, savedScrollY);
    root.style.scrollBehavior = previousScrollBehavior;
  }

  function openMenu() {
    window.closeAccessibilityPanel?.(false);
    window.closeSiteSearchPanel?.(false);
    window.closeChatPanel?.(false);
    lockPageScroll();
    mobileMenu.classList.add('open');
    menuBtn.textContent = '✕';
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    window.requestAnimationFrame(() => mobileMenu.querySelector('a[href]')?.focus());
  }

  menuBtn.addEventListener('click', () => {
    if (mobileMenu.classList.contains('open')) closeMenu(false);
    else openMenu();
  });

  function closeMenu(returnFocus = true) {
    if (!mobileMenu.classList.contains('open')) return;
    mobileMenu.classList.remove('open');
    menuBtn.textContent = '☰';
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    unlockPageScroll();
    if (returnFocus) menuBtn.focus();
  }

  window.closeMobileMenu = (returnFocus = false) => closeMenu(returnFocus);

  mobileMenu.addEventListener('click', event => {
    if (event.target.closest('a[href]')) closeMenu(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      return;
    }

    if (event.key === 'Tab' && mobileMenu.classList.contains('open')) {
      const links = Array.from(mobileMenu.querySelectorAll('a[href]'));
      const last = links.at(-1);
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        closeMenu(false);
        document.querySelector('main a[href], main button:not([disabled]), main input:not([disabled])')?.focus();
      }
    }
  });

  document.addEventListener('click', event => {
    if (
      mobileMenu.classList.contains('open') &&
      !mobileMenu.contains(event.target) &&
      !menuBtn.contains(event.target)
    ) {
      closeMenu(false);
    }
  });
}

/* ── Header Shadow ───────────────────────────────────────── */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader);
}

/* ── Fade-Up Animation ───────────────────────────────────── */
function initFadeUp() {
  const fadeItems = document.querySelectorAll('.fade-up');
  if (!fadeItems.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12 }
  );

  fadeItems.forEach(item => observer.observe(item));
}

/* ── SOS Button ──────────────────────────────────────────── */
function showSOS() {
  window.confirm(
    'URGENT HELP\n\nIf someone’s life is at risk or they cannot be kept safe, call 999 or go to A&E. For urgent mental health advice in England, call NHS 111 and select the mental health option.\n\nThis website is a prototype, not an emergency service. Its local contact details are samples and have not been verified.'
  );
}
window.showSOS = showSOS;

/* ── Back to Top ─────────────────────────────────────────── */
function initBackToTop() {
  const btt = document.getElementById('back-to-top');
  if (!btt) return;

  btt.addEventListener('click', () => {
    const reduceMotion =
      document.documentElement.classList.contains('a11y-reduced-motion') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  const toggleVisible = () => {
    btt.classList.toggle('visible', window.scrollY > 400);
  };

  toggleVisible();
  window.addEventListener('scroll', toggleVisible);
}

/* ── Active Navigation ───────────────────────────────────── */
function initActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  function addBreatheLink(container, desktopList = false) {
    if (!container || container.querySelector('a[href="breathe.html"]')) return;
    const link = document.createElement('a');
    link.href = 'breathe.html';
    link.textContent = 'Breathe';

    if (desktopList) {
      const item = document.createElement('li');
      item.appendChild(link);
      const servicesItem = container.querySelector('a[href="services.html"]')?.closest('li');
      if (servicesItem) servicesItem.after(item);
      else container.appendChild(item);
      return;
    }

    const servicesLink = container.querySelector('a[href="services.html"]');
    if (servicesLink) servicesLink.after(link);
    else container.appendChild(link);
  }

  addBreatheLink(document.querySelector('#site-header .nav-links'), true);
  addBreatheLink(document.getElementById('mobile-menu'));
  addBreatheLink(document.querySelector('footer .footer-links'));

  function removeDuplicateLinks(container) {
    if (!container) return;
    const seen = new Set();
    container.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (seen.has(href)) {
        const listItem = link.closest('li');
        if (listItem && container.contains(listItem)) listItem.remove();
        else link.remove();
      } else {
        seen.add(href);
      }
    });
  }

  const footerLinks = document.querySelector('footer .footer-links');
  if (footerLinks) {
    const ensureFooterLink = (href, label, beforeHref) => {
      const existing = Array.from(footerLinks.querySelectorAll('a[href]'))
        .find(link => link.getAttribute('href') === href);
      if (existing) return existing;

      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      const before = beforeHref && footerLinks.querySelector(`a[href="${beforeHref}"]`);
      if (before) before.before(link);
      else footerLinks.appendChild(link);
      return link;
    };

    ensureFooterLink('about.html', 'About');
    ensureFooterLink('services.html', 'Services');
    ensureFooterLink('events.html', 'Events');
    ensureFooterLink('breathe.html', 'Breathe');
    ensureFooterLink('services.html?category=family#btn-family', 'Family Corner', 'breathe.html');
    ensureFooterLink('services.html?category=mental#btn-mental', 'Wellbeing', 'breathe.html');
    ensureFooterLink('contact.html', 'Contact');
    const volunteeringLink = ensureFooterLink('volunteering.html', 'Volunteering');
    if (volunteeringLink.textContent.trim() === 'Volunteer') volunteeringLink.textContent = 'Volunteering';
    removeDuplicateLinks(footerLinks);
  }

  removeDuplicateLinks(document.querySelector('#site-header .nav-links'));
  removeDuplicateLinks(document.getElementById('mobile-menu'));

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http')) return;

    if (href === currentPath) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ── Services Page ───────────────────────────────────────── */
function initServicesPage() {
  const accordionItems = document.querySelectorAll('.accordion-item');
  const categoryFilters = document.querySelectorAll('.cat-chip[data-category]');
  const searchInput = document.getElementById('service-search');
  const clearBtn = document.getElementById('search-clear');
  const emptyState = document.getElementById('search-empty');
  const searchStatus = document.getElementById('service-search-status');

  if (!accordionItems.length) return;

  const headers = document.querySelectorAll('.accordion-header');
  const validCategories = ['all', 'mental', 'community', 'skills', 'family'];
  let activeCategory = 'all';

  accordionItems.forEach(item => {
    const countEl = item.querySelector('.acc-count');
    if (countEl) {
      item.dataset.totalCount = item.querySelectorAll('.service-card').length;
      item.dataset.originalLabel = countEl.textContent;
    }
  });

  function openAccordion(item) {
    const header = item.querySelector('.accordion-header');
    const body = item.querySelector('.accordion-body');

    item.classList.add('open');
    if (header) header.setAttribute('aria-expanded', 'true');
    if (body) body.setAttribute('aria-hidden', 'false');
  }

  function closeAccordion(item) {
    const header = item.querySelector('.accordion-header');
    const body = item.querySelector('.accordion-body');

    item.classList.remove('open');
    if (header) header.setAttribute('aria-expanded', 'false');
    if (body) body.setAttribute('aria-hidden', 'true');
  }

  function updateCategoryFilters() {
    categoryFilters.forEach(button => {
      const selected = button.dataset.category === activeCategory;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function resetAccordion() {
    accordionItems.forEach(item => {
      const isVisible = activeCategory === 'all' || item.dataset.section === activeCategory;
      item.style.display = isVisible ? '' : 'none';
      item.querySelectorAll('.service-card').forEach(card => {
        card.style.display = '';
      });

      const countEl = item.querySelector('.acc-count');
      if (countEl && item.dataset.originalLabel) {
        countEl.textContent = item.dataset.originalLabel;
      }

      closeAccordion(item);
    });

    if (emptyState) emptyState.style.display = 'none';
  }

  function selectCategory(category, shouldScroll) {
    if (!validCategories.includes(category)) return;

    activeCategory = category;
    updateCategoryFilters();
    resetAccordion();

    if (category !== 'all') {
      const target = document.querySelector(
        `.accordion-item[data-section="${category}"]`
      );
      if (target) {
        openAccordion(target);
        if (shouldScroll) {
          const reduceMotion =
            document.documentElement.classList.contains('a11y-reduced-motion') ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          window.setTimeout(
            () => target.scrollIntoView({
              behavior: reduceMotion ? 'auto' : 'smooth',
              block: 'start'
            }),
            60
          );
        }
      }
    }
  }

  categoryFilters.forEach(button => {
    button.addEventListener('click', () => {
      if (searchInput && searchInput.value) {
        searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
      }
      selectCategory(button.dataset.category, button.dataset.category !== 'all');
      if (searchStatus) {
        const visibleCards = Array.from(document.querySelectorAll('.accordion-item'))
          .filter(item => item.style.display !== 'none')
          .reduce((sum, item) => sum + item.querySelectorAll('.service-card').length, 0);
        searchStatus.textContent = `Showing ${visibleCards} services.`;
      }
    });
  });

  window.jumpToCategory = category => selectCategory(category, true);

  headers.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');

      accordionItems.forEach(closeAccordion);

      if (!isOpen) {
        openAccordion(item);
      }
    });
  });

  if (!searchInput) {
    resetAccordion();
    return;
  }

  function runServiceSearch() {
    const query = searchInput.value.toLowerCase().trim();
    let totalVisible = 0;

    if (clearBtn) clearBtn.hidden = !query;

    if (!query) {
      resetAccordion();
      if (searchStatus) {
        searchStatus.textContent = `Showing ${document.querySelectorAll('.service-card').length} services.`;
      }
      return;
    }

    if (activeCategory !== 'all') {
      activeCategory = 'all';
      updateCategoryFilters();
    }

    accordionItems.forEach(item => {
      const cards = item.querySelectorAll('.service-card');
      let sectionVisible = 0;

      cards.forEach(card => {
        const keywords = (card.dataset.keywords || '').toLowerCase();
        const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
        const text = (card.querySelector('p')?.textContent || '').toLowerCase();

        const match =
          keywords.includes(query) ||
          title.includes(query) ||
          text.includes(query);

        card.style.display = match ? '' : 'none';
        if (match) sectionVisible += 1;
      });

      if (sectionVisible > 0) {
        item.style.display = '';
        openAccordion(item);
      } else {
        closeAccordion(item);
        item.style.display = 'none';
      }

      // Update count badge dynamically
      const countEl = item.querySelector('.acc-count');
      if (countEl) {
        if (sectionVisible > 0) {
          countEl.textContent = sectionVisible === 1
            ? '1 result'
            : `${sectionVisible} results`;
        } else {
          countEl.textContent = '0 results';
        }
      }

      totalVisible += sectionVisible;
    });

    if (emptyState) {
      emptyState.style.display = totalVisible === 0 ? 'block' : 'none';
    }
    if (searchStatus) {
      searchStatus.textContent = totalVisible === 1
        ? 'Found 1 service.'
        : `Found ${totalVisible} services.`;
    }
  }

  searchInput.addEventListener('input', runServiceSearch);

  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      event.preventDefault();
      window.clearSearch();
    }
  });

  document.addEventListener('keydown', event => {
    const activeTag = document.activeElement?.tagName;
    if (
      event.key === '/' &&
      activeTag !== 'INPUT' &&
      activeTag !== 'TEXTAREA'
    ) {
      event.preventDefault();
      searchInput.focus();
    }
  });

  window.clearSearch = function () {
    searchInput.value = '';
    activeCategory = 'all';
    updateCategoryFilters();
    runServiceSearch();
    searchInput.focus();
  };

  runServiceSearch();

  const category = new URLSearchParams(window.location.search).get('category');
  if (category && validCategories.includes(category) && category !== 'all') {
    selectCategory(category, true);
  } else {
    updateCategoryFilters();
  }
}

/* ── Booking Wizard ──────────────────────────────────────── */
function initBookingWizard() {
  const firstStep = document.getElementById('step-1');
  if (!firstStep) return;

  let currentStep = 1;
  let bookingDemoSubmitted = false;

  // Auto-select service from URL
  const params = new URLSearchParams(window.location.search);
  const selectedService = params.get('service');
  if (selectedService) {
    const serviceRadio = Array.from(
      document.querySelectorAll('input[name="service"]')
    ).find(input => input.value === selectedService);
    if (serviceRadio) {
      serviceRadio.checked = true;
      const card = serviceRadio.closest('.service-card-select');
      if (card) card.classList.add('selected');
    }
  }

  function getStepElement(step) {
    return document.getElementById(`step-${step}`);
  }

  function showStep(step, focusHeading) {
    document.querySelectorAll('.booking-step').forEach(stepEl => {
      stepEl.hidden = true;
    });

    const currentEl = getStepElement(step);
    if (currentEl) currentEl.hidden = false;

    document.querySelectorAll('.stepper-new .step-item').forEach((btn, index) => {
      const stepNum = index + 1;
      btn.classList.remove('active', 'done');

      if (stepNum < step) {
        btn.classList.add('done');
        btn.disabled = false;
      } else if (stepNum === step) {
        btn.classList.add('active');
        btn.disabled = false;
      } else {
        btn.disabled = true;
      }

      if (stepNum === step) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const stepTitles = {
      1: 'Step 1 of 4: Choose a Session',
      2: 'Step 2 of 4: Pick a Date & Time',
      3: 'Step 3 of 4: Your Details',
      4: 'Step 4 of 4: Review & Confirm'
    };
    const progressText = document.getElementById('stepper-progress-text');
    const progressFill = document.getElementById('stepper-progress-fill');
    if (progressText) {
      progressText.textContent = stepTitles[step] || 'Demo Booking Complete';
    }
    if (progressFill) {
      progressFill.style.width = `${Math.min(step, 4) * 25}%`;
    }

    currentStep = step;
    updateSelectedServiceNotice();
    if (focusHeading && currentEl) {
      const heading = currentEl.querySelector('h2');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
  }

  function updateSelectedServiceNotice() {
    const note    = document.getElementById('selected-service-note');
    const nameEl  = document.getElementById('selected-service-name');
    const emojiEl = document.getElementById('selected-svc-emoji');
    if (!note || !nameEl) return;

    const checked  = document.querySelector('input[name="service"]:checked');
    const selected = checked?.value;
    const shouldShow = currentStep === 2 && !!selected;

    note.style.display = shouldShow ? 'flex' : 'none';
    if (selected) {
      nameEl.textContent = selected;
      if (emojiEl && checked) {
        const card  = checked.closest('.service-card-select');
        const emoji = card?.querySelector('.svc-emoji')?.textContent?.trim() || '🗓️';
        emojiEl.textContent = emoji;
      }
    }
  }

  const changeServiceLink = document.getElementById('change-service-link');
  if (changeServiceLink) {
    changeServiceLink.addEventListener('click', event => {
      event.preventDefault();
      showStep(1, true);
    });
  }

  document.querySelectorAll('input[name="service"]').forEach(input => {
    input.addEventListener('change', () => {
      document.querySelectorAll('.service-card-select').forEach(card => {
        card.classList.remove('selected');
      });
      input.closest('.service-card-select')?.classList.add('selected');
      const serviceErr = document.getElementById('error-service');
      if (serviceErr) serviceErr.style.display = 'none';
      updateSelectedServiceNotice();
      if (typeof window.updateSidebarSelection === 'function') {
        window.updateSidebarSelection();
      }
    });
  });

  document.querySelectorAll('.stepper-new .step-item[data-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetStep = Number(btn.dataset.step);
      if (targetStep && targetStep < currentStep) {
        showStep(targetStep, true);
      }
    });
  });

  document.querySelectorAll('[data-edit-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetStep = Number(btn.dataset.editStep);
      if (targetStep) showStep(targetStep, true);
    });
  });

  function clearStepErrors(stepElement) {
    stepElement.querySelectorAll('.field-error').forEach(el => el.remove());
    stepElement.querySelectorAll('.error-msg').forEach(el => {
      el.textContent = '';
      el.style.display = 'none';
    });
    stepElement.querySelectorAll('.input-error').forEach(el => {
      el.classList.remove('input-error');
      el.removeAttribute('aria-invalid');
    });
  }

  function showFieldError(input, message) {
    if (!input) return;

    input.classList.add('input-error');
    input.setAttribute('aria-invalid', 'true');
    const error = document.getElementById(`error-${input.id}`);
    if (error) {
      error.textContent = message;
      error.style.display = 'block';
    }
  }

  function validateCurrentStep() {
    const stepElement = getStepElement(currentStep);
    if (!stepElement) return true;

    clearStepErrors(stepElement);
    let valid = true;

    if (currentStep === 1) {
      const service = document.querySelector('input[name="service"]:checked');
      if (!service) {
        const error = document.getElementById('error-service');
        if (error) {
          error.textContent = 'Please choose a service before continuing.';
          error.style.display = 'block';
        }
        valid = false;
      }
    }

    if (currentStep === 2) {
      const dateInput = document.getElementById('date');
      const dateDisplay = document.getElementById('date-display');
      const timeInput = document.getElementById('time');
      const dateErr   = document.getElementById('error-date');
      const timeErr   = document.getElementById('error-time');

      if (dateErr) dateErr.style.display = 'none';
      if (timeErr) timeErr.style.display = 'none';

      if (!dateInput?.value.trim()) {
        if (dateDisplay) {
          dateDisplay.classList.add('input-error');
          dateDisplay.setAttribute('aria-invalid', 'true');
        }
        let dateMessage = 'Please select a valid date (DD / MM / YYYY).';
        const typedDigits = (dateDisplay?.value || '').replace(/\D/g, '');
        if (typedDigits.length === 8) {
          const dd = parseInt(typedDigits.slice(0, 2), 10);
          const mm = parseInt(typedDigits.slice(2, 4), 10) - 1;
          const yyyy = parseInt(typedDigits.slice(4, 8), 10);
          const parsed = new Date(yyyy, mm, dd);
          const now = new Date();
          const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          if (parsed.getFullYear() === yyyy && parsed.getMonth() === mm && parsed.getDate() === dd) {
            if (parsed < todayMid) {
              dateMessage = 'Please choose today or a future date (Monday to Saturday).';
            } else if (parsed.getDay() === 0) {
              dateMessage = 'WellNest is closed on Sundays. Please choose Monday to Saturday.';
            }
          }
        }
        if (dateErr) { dateErr.textContent = dateMessage; dateErr.style.display = 'block'; }
        valid = false;
      }

      if (!timeInput?.value.trim()) {
        if (timeErr) { timeErr.textContent = 'Please choose a time slot.'; timeErr.style.display = 'block'; }
        valid = false;
      }
    }

    if (currentStep === 3) {
      const nameInput = document.querySelector('input[name="name"]');
      const emailInput = document.querySelector('input[name="email"]');
      const phoneInput = document.querySelector('input[name="phone"]');

      if (!nameInput?.value.trim()) {
        showFieldError(nameInput, 'Please enter your full name.');
        valid = false;
      }

      if (!emailInput?.value.trim()) {
        showFieldError(emailInput, 'Please enter your email address.');
        valid = false;
      } else if (!validateEmail(emailInput.value.trim())) {
        showFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
      }

      if (!phoneInput?.value.trim()) {
        showFieldError(phoneInput, 'Please enter your phone number.');
        valid = false;
      } else if (!validatePhone(phoneInput.value.trim())) {
        showFieldError(phoneInput, 'Please enter a valid phone number.');
        valid = false;
      }
    }

    if (!valid) {
      const firstInvalid = stepElement.querySelector('.input-error');
      if (firstInvalid) {
        firstInvalid.focus();
      } else if (currentStep === 1) {
        stepElement.querySelector('input[name="service"]')?.focus();
      } else if (currentStep === 2) {
        const dateInput = document.getElementById('date');
        if (!dateInput?.value) document.getElementById('date-display')?.focus();
        else document.querySelector('.time-slot:not(:disabled)')?.focus();
      }
    }

    return valid;
  }

  ['name', 'email', 'phone'].forEach(id => {
    const input = document.getElementById(id);
    input?.addEventListener('input', () => {
      input.classList.remove('input-error');
      input.removeAttribute('aria-invalid');
      const err = document.getElementById(`error-${id}`);
      if (err) err.style.display = 'none';
    });
  });

  document.getElementById('date-display')?.addEventListener('input', function () {
    if (document.getElementById('date')?.value.trim()) {
      this.classList.remove('input-error');
      this.removeAttribute('aria-invalid');
    }
  });

  function getSummaryData() {
    const service  = document.querySelector('input[name="service"]:checked')?.value || '—';
    const rawDate  = document.getElementById('date')?.value || '';
    const prettyDate = rawDate ? new Date(rawDate + 'T12:00:00').toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) : '—';
    const time     = document.getElementById('time')?.value || '—';
    const name     = document.querySelector('input[name="name"]')?.value?.trim() || '—';
    const email    = document.querySelector('input[name="email"]')?.value?.trim() || '—';
    const phone    = document.querySelector('input[name="phone"]')?.value?.trim() || '—';
    const notes    = document.getElementById('notes')?.value?.trim() || 'None';
    return { service, prettyDate, time, name, email, phone, notes };
  }

  function updateReview() {
    const data = getSummaryData();
    const fields = {
      'review-service': data.service,
      'review-date': data.prettyDate,
      'review-time': data.time,
      'review-name': data.name,
      'review-email': data.email,
      'review-phone': data.phone,
      'review-notes': data.notes
    };

    Object.entries(fields).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  }

  function nextStep() {
    if (!validateCurrentStep()) return;

    if (currentStep < 4) {
      const next = currentStep + 1;
      showStep(next, true);

      if (next === 4) {
        updateReview();
      }
    }
  }

  function prevStep() {
    if (currentStep > 1) {
      showStep(currentStep - 1, true);
    }
  }

  function submitBooking() {
    if (bookingDemoSubmitted || currentStep !== 4) return;
    const submitButton = document.querySelector('#step-4 button[onclick="submitBooking()"]');
    if (submitButton?.disabled) return;
    bookingDemoSubmitted = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Demo Complete';
    }

    const data = getSummaryData();
    const fields = {
      'confirm-service': data.service,
      'confirm-date': data.prettyDate,
      'confirm-time': data.time,
      'confirm-name': data.name,
      'confirm-email': data.email,
      'confirm-phone': data.phone,
      'confirm-notes': data.notes
    };
    Object.entries(fields).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });

    document.querySelectorAll('.booking-step').forEach(stepEl => {
      stepEl.hidden = true;
    });
    const confirmEl = document.getElementById('step-confirmation');
    if (confirmEl) confirmEl.hidden = false;

    document.querySelectorAll('.stepper-new .step-item').forEach(btn => {
      btn.classList.remove('active');
      btn.classList.add('done');
      btn.removeAttribute('aria-current');
      btn.disabled = true;
    });
    const progressText = document.getElementById('stepper-progress-text');
    const progressFill = document.getElementById('stepper-progress-fill');
    if (progressText) progressText.textContent = 'Demo Booking Complete';
    if (progressFill) progressFill.style.width = '100%';

    const heading = confirmEl?.querySelector('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  document.getElementById('demo-reset-btn')?.addEventListener('click', () => {
    bookingDemoSubmitted = false;
    const submitButton = document.querySelector('#step-4 button[onclick="submitBooking()"]');
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Complete Demo Booking';
    }
    document.querySelectorAll('input[name="service"]').forEach(r => { r.checked = false; });
    document.querySelectorAll('.service-card-select').forEach(c => c.classList.remove('selected'));
    ['date', 'date-display', 'time', 'name', 'email', 'phone', 'notes'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    document.querySelectorAll('.time-slot').forEach(b => {
      b.classList.remove('time-selected');
      b.setAttribute('aria-pressed', 'false');
    });
    const calDisp = document.getElementById('cal-selected-display');
    if (calDisp) calDisp.style.display = 'none';
    window.resetBookingCalendar?.();
    const sidebarPanel = document.getElementById('sidebar-selection');
    if (sidebarPanel) sidebarPanel.style.display = 'none';
    showStep(1, true);
  });

  window.nextStep = nextStep;
  window.prevStep = prevStep;
  window.submitBooking = submitBooking;

  const requestedStep = Number(params.get('step'));
  const hasSelectedService = Boolean(
    document.querySelector('input[name="service"]:checked')
  );
  const initialStep = requestedStep === 2 && hasSelectedService ? 2 : 1;
  showStep(initialStep);
  if (typeof window.updateSidebarSelection === 'function') {
    window.updateSidebarSelection();
  }
}

/* ── Event Filters ───────────────────────────────────────── */
function initEventFilters() {
  document.querySelectorAll('.filter-buttons').forEach(filterGroup => {
    const buttons = filterGroup.querySelectorAll('.filter-btn[data-category]');
    if (!buttons.length) return;

    const newsGrid = document.getElementById('news-grid');
    const successGrid = document.getElementById('success-stories-grid');
    const successSection = document.getElementById('success-stories-section');
    const newsCards = newsGrid ? Array.from(newsGrid.querySelectorAll('.news-card')) : [];
    const successCards = successGrid ? Array.from(successGrid.querySelectorAll('.news-card')) : [];
    const cards = newsGrid
      ? [...newsCards, ...successCards]
      : document.querySelectorAll('.event-card, .recurring-card');
    const emptyState = document.getElementById('news-empty');
    const filterStatus = document.getElementById(
      newsGrid ? 'story-filter-status' : 'event-filter-status'
    );

    function applyFilter(category, activeButton) {
      buttons.forEach(button => {
        const isActive = button === activeButton;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });

      let visibleCount = 0;
      cards.forEach(card => {
        const matches = category === 'all' || card.dataset.category === category;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      if (newsGrid) newsGrid.hidden = !newsCards.some(card => !card.hidden);
      if (successSection) successSection.hidden = !successCards.some(card => !card.hidden);
      if (emptyState) emptyState.hidden = visibleCount > 0;
      if (filterStatus) {
        const label = newsGrid
          ? (visibleCount === 1 ? 'news item' : 'news items')
          : (visibleCount === 1 ? 'event' : 'events');
        filterStatus.textContent = `${visibleCount} ${label} shown.`;
      }
    }

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        applyFilter(button.dataset.category, button);
      });
    });

    const defaultButton = filterGroup.querySelector('.filter-btn[data-category="all"]');
    const requestedCategory = new URLSearchParams(window.location.search).get('category');
    const requestedButton = requestedCategory
      ? filterGroup.querySelector(`.filter-btn[data-category="${requestedCategory}"]`)
      : null;
    if (requestedButton) {
      applyFilter(requestedCategory, requestedButton);
    } else if (defaultButton) {
      applyFilter('all', defaultButton);
    }

    const resetButton = emptyState?.querySelector('#news-reset');
    if (resetButton && defaultButton) {
      resetButton.addEventListener('click', () => defaultButton.click());
    }
  });
}

/* ── Interactive Events Calendar (events.html) ───────────── */
function initEventsCalendar() {
  const calendarEl = document.getElementById('events-calendar');
  const gridEl = document.getElementById('cal-grid');
  const monthLabelEl = document.getElementById('cal-month-label');
  const prevBtn = document.getElementById('cal-prev');
  const nextBtn = document.getElementById('cal-next');
  const todayBtn = document.getElementById('cal-today');
  const clearDateBtn = document.getElementById('cal-clear-date');
  const headingEl = document.getElementById('cal-events-heading');
  const subtitleEl = document.getElementById('cal-events-subtitle');
  const listEl = document.getElementById('cal-events-list');

  if (!calendarEl || !gridEl || !monthLabelEl || !listEl) return;

  const WEEKLY_SCHEDULE = {
    1: [
      {
        title: 'Mindful Nature Walk',
        category: 'social',
        categoryLabel: 'Social',
        time: '10:00 AM – 11:30 AM',
        location: 'Hub entrance',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Reserve Your Place →'
      },
      {
        title: 'Evening Meditation Circle',
        category: 'fitness',
        categoryLabel: 'Mental Health',
        time: '5:30 PM – 6:15 PM',
        location: 'Quiet Room',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Book Session →'
      }
    ],
    2: [
      {
        title: 'Coffee & Conversation Circle',
        category: 'social',
        categoryLabel: 'Social',
        time: '2:00 PM – 3:30 PM',
        location: 'Main Hub, Café Area',
        audience: 'Adults and older teenagers (prototype example)',
        cost: 'Free (prototype example)',
        image: 'images/community-group.jpg',
        imageWidth: 1920,
        imageHeight: 1280,
        imageAlt: 'Community group members placing their hands together',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Join the Circle →'
      },
      {
        title: 'Pilates for Core Strength',
        category: 'fitness',
        categoryLabel: 'Fitness',
        time: '7:00 PM – 8:00 PM',
        location: 'Studio A',
        href: 'booking.html?service=Pilates%20Class&step=2',
        cta: 'Book This Class →'
      },
      {
        title: 'Early-Years & Primary Play',
        category: 'children',
        categoryLabel: 'Children',
        time: '10:00 AM – 11:30 AM',
        location: 'Family Room',
        audience: 'Ages 0–5 with a parent/carer; primary ages 5–11 with an adult',
        cost: 'Free (prototype example)',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Book Play Session →'
      }
    ],
    3: [
      {
        title: 'Evening Meditation Circle',
        category: 'fitness',
        categoryLabel: 'Mental Health',
        time: '5:30 PM – 6:15 PM',
        location: 'Quiet Room',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Book Session →'
      },
      {
        title: 'Yoga & Breathwork Class',
        category: 'fitness',
        categoryLabel: 'Fitness',
        time: '6:00 PM – 7:00 PM',
        location: 'Studio B',
        href: 'booking.html?service=Yoga%20Class&step=2',
        cta: 'Reserve Your Mat →'
      },
      {
        title: 'Children’s Creative Club',
        category: 'children',
        categoryLabel: 'Children',
        time: '4:00 PM – 5:30 PM',
        location: 'Activity Room',
        audience: 'Children aged 5–11; adult arrangements must be confirmed',
        cost: 'Free (prototype example)',
        image: 'images/news-art-therapy.jpg',
        imageWidth: 800,
        imageHeight: 533,
        imageAlt: 'Paintbrushes and colourful paints for a creative activity',
        href: 'booking.html?service=Skills%20Workshop&step=2',
        cta: 'Book Creative Club →'
      }
    ],
    4: [
      {
        title: 'Digital Skills Development Drop-In',
        category: 'skills',
        categoryLabel: 'Skills',
        time: '1:00 PM – 3:00 PM',
        location: 'Computer Room',
        audience: 'Adults building everyday digital skills (prototype example)',
        cost: 'Free (prototype example)',
        image: 'images/service-digital.jpg',
        imageWidth: 800,
        imageHeight: 533,
        imageAlt: 'People learning together around a laptop',
        href: 'booking.html?service=Skills%20Workshop&step=2',
        cta: 'Book Drop-In →'
      },
      {
        title: 'Pilates for Core Strength',
        category: 'fitness',
        categoryLabel: 'Fitness',
        time: '7:00 PM – 8:00 PM',
        location: 'Studio A',
        href: 'booking.html?service=Pilates%20Class&step=2',
        cta: 'Book This Class →'
      }
    ],
    5: [
      {
        title: 'Youth After-School Club',
        category: 'youth',
        categoryLabel: 'Youth',
        time: '4:00 PM – 6:00 PM',
        location: 'Youth Wing',
        href: 'contact.html',
        cta: 'Enquire About a Place →'
      },
      {
        title: 'Evening Meditation Circle',
        category: 'fitness',
        categoryLabel: 'Mental Health',
        time: '5:30 PM – 6:15 PM',
        location: 'Quiet Room',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Book Session →'
      }
    ],
    6: [
      {
        title: 'Family Fitness Day',
        category: 'family',
        categoryLabel: 'Family',
        time: '10:00 AM – 12:00 PM',
        location: 'Multi-purpose Hall',
        audience: 'Families with children of all ages; adult supervision required',
        cost: 'Free (prototype example)',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Book Family Session →'
      },
      {
        title: 'Arts & Crafts Workshop',
        category: 'social',
        categoryLabel: 'Social',
        time: '2:00 PM – 4:00 PM',
        location: 'Art Studio',
        audience: 'Adults and older teenagers; beginners welcome (prototype example)',
        cost: 'Free (prototype example)',
        image: 'images/news-art-therapy.jpg',
        imageWidth: 800,
        imageHeight: 533,
        imageAlt: 'Paintbrushes and colourful paints for an arts and crafts session',
        href: 'booking.html?service=Skills%20Workshop&step=2',
        cta: 'Save a Place →'
      }
    ]
  };

  const today = new Date();
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDateKey = formatDateKey(today);
  let activeCategory = 'all';

  function formatDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function getEventsForDate(date) {
    const dow = date.getDay();
    const dayOfMonth = date.getDate();
    const events = [...(WEEKLY_SCHEDULE[dow] || [])];

    // Second Sunday of the month: Reading & Book Club
    if (dow === 0 && dayOfMonth >= 8 && dayOfMonth <= 14) {
      events.push({
        title: 'Community Reading & Learning Circle',
        category: 'skills',
        categoryLabel: 'Skills',
        time: '3:00 PM – 4:30 PM',
        location: 'Main Hub Lounge',
        audience: 'Adults and older teenagers; all reading levels (prototype example)',
        cost: 'Free (prototype example)',
        image: 'images/hero-workshop.jpg',
        imageWidth: 1920,
        imageHeight: 1280,
        imageAlt: 'Audience attending a community learning presentation',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Join Book Club →'
      });
    }

    if (dow === 6 && dayOfMonth >= 8 && dayOfMonth <= 14) {
      events.push({
        title: 'Family Cooking & Learning Workshop',
        category: 'family',
        categoryLabel: 'Family',
        time: '1:00 PM – 3:00 PM',
        location: 'Community Kitchen',
        audience: 'Children aged 5–11 with a parent/carer',
        cost: 'Free (prototype example)',
        image: 'images/service-nutrition.jpg',
        imageWidth: 800,
        imageHeight: 533,
        imageAlt: 'Two people preparing food together in a kitchen',
        href: 'booking.html?service=Skills%20Workshop&step=2',
        cta: 'Book Family Workshop →'
      });
    }

    if (dow === 4 && dayOfMonth <= 7) {
      events.push({
        title: 'Personal Development Workshop',
        category: 'skills',
        categoryLabel: 'Personal Development',
        time: '4:30 PM – 6:00 PM',
        location: 'Learning Room',
        audience: 'Adults and older teenagers (prototype example)',
        cost: 'Free (prototype example)',
        image: 'images/hero-community-event.jpg',
        imageWidth: 1920,
        imageHeight: 1280,
        imageAlt: 'A facilitator guiding a group discussion around a table',
        href: 'booking.html?service=Skills%20Workshop&step=2',
        cta: 'Book an Activity →'
      });
    }

    if (formatDateKey(date) === '2027-07-26') {
      events.push({
        title: 'Summer Activity Camp (sample week begins)',
        category: 'children',
        categoryLabel: 'Children',
        time: '9:00 AM – 3:00 PM, 26–30 July 2027',
        location: 'Main Hall and outdoor area',
        audience: 'Children aged 5–11; parent/carer registration',
        cost: 'Free (fictional prototype example)',
        href: 'booking.html?service=Group%20Activity&step=2',
        cta: 'Register for Camp Demo →'
      });
    }

    return activeCategory === 'all'
      ? events
      : events.filter(item => item.category === activeCategory);
  }

  function renderCalendar() {
    const monthStart = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const monthName = monthStart.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    monthLabelEl.textContent = monthName;

    // Monday-first grid offset (0 = Mon ... 6 = Sun)
    const startOffset = (monthStart.getDay() + 6) % 7;
    const todayKey = formatDateKey(today);

    gridEl.innerHTML = '';

    for (let i = 0; i < startOffset; i += 1) {
      const spacer = document.createElement('span');
      spacer.className = 'cal-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      gridEl.appendChild(spacer);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(viewYear, viewMonth, day);
      const key = formatDateKey(date);
      const dayEvents = getEventsForDate(date);
      const isToday = key === todayKey;
      const isSelected = key === selectedDateKey;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      btn.dataset.date = key;
      if (isToday) {
        btn.classList.add('is-today');
        btn.setAttribute('aria-current', 'date');
      }
      if (dayEvents.length > 0) btn.classList.add('has-events');
      if (isSelected) btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', String(isSelected));

      const fullLabel = date.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const countText = dayEvents.length === 1 ? '1 event' : `${dayEvents.length} events`;
      btn.setAttribute('aria-label', `${fullLabel}, ${dayEvents.length ? countText : 'no events'}`);

      const numSpan = document.createElement('span');
      numSpan.textContent = String(day);
      btn.appendChild(numSpan);

      if (dayEvents.length > 0) {
        const dot = document.createElement('span');
        dot.className = 'cal-day-dot';
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      }

      btn.addEventListener('click', () => {
        selectedDateKey = key;
        renderCalendar();
        renderEventList();
      });

      gridEl.appendChild(btn);
    }
  }

  function renderEventList() {
    listEl.innerHTML = '';

    if (selectedDateKey) {
      const date = parseDateKey(selectedDateKey);
      const formatted = date.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const events = getEventsForDate(date);

      if (headingEl) headingEl.textContent = formatted;
      if (subtitleEl) {
        subtitleEl.textContent = events.length
          ? `${events.length} ${events.length === 1 ? 'session' : 'sessions'} scheduled`
          : 'No sessions match this date and filter';
      }
      if (clearDateBtn) clearDateBtn.hidden = false;

      if (!events.length) {
        const empty = document.createElement('div');
        empty.className = 'cal-empty';
        empty.innerHTML = '<p>No sessions scheduled for this date under the current filter.</p>';
        const showMonthBtn = document.createElement('button');
        showMonthBtn.type = 'button';
        showMonthBtn.className = 'cal-clear-btn';
        showMonthBtn.textContent = 'View all events this month';
        showMonthBtn.addEventListener('click', () => {
          selectedDateKey = null;
          renderCalendar();
          renderEventList();
        });
        empty.appendChild(showMonthBtn);
        listEl.appendChild(empty);
        return;
      }

      events.forEach(item => {
        listEl.appendChild(createEventItemEl(item, formatted));
      });
      return;
    }

    // Month overview when date selection is cleared
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric'
    });
    if (headingEl) headingEl.textContent = `Events in ${monthLabel}`;
    if (clearDateBtn) clearDateBtn.hidden = true;

    const monthItems = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(viewYear, viewMonth, day);
      const events = getEventsForDate(date);
      if (events.length) {
        const dateLabel = date.toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short'
        });
        events.forEach(ev => monthItems.push({ ev, dateLabel }));
      }
    }

    if (subtitleEl) {
      subtitleEl.textContent = `${monthItems.length} ${monthItems.length === 1 ? 'session' : 'sessions'} this month`;
    }

    if (!monthItems.length) {
      const empty = document.createElement('div');
      empty.className = 'cal-empty';
      empty.innerHTML = '<p>No sessions match this category in the selected month.</p>';
      listEl.appendChild(empty);
      return;
    }

    monthItems.slice(0, 12).forEach(({ ev, dateLabel }) => {
      listEl.appendChild(createEventItemEl(ev, dateLabel));
    });

    if (monthItems.length > 12) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'cal-clear-btn';
      moreBtn.textContent = `Show all ${monthItems.length} sessions`;
      moreBtn.addEventListener('click', () => {
        moreBtn.remove();
        monthItems.slice(12).forEach(({ ev, dateLabel }) => {
          listEl.appendChild(createEventItemEl(ev, dateLabel));
        });
      });
      listEl.appendChild(moreBtn);
    }
  }

  function createEventItemEl(item, dateLabel) {
    const article = document.createElement('article');
    article.className = 'cal-event-item';
    article.innerHTML = `
      <div class="cal-event-top">
        <span class="event-tag tag-${item.category}">${item.categoryLabel}</span>
        <span class="cal-event-date-label">${dateLabel}</span>
      </div>
      <h4>${item.title}</h4>
      <p class="cal-event-meta">${item.time} • ${item.location}</p>
      <a href="${item.href}" class="pill-btn">${item.cta}</a>
    `;
    if (item.image) {
      const image = document.createElement('img');
      image.className = 'cal-event-photo';
      image.src = item.image;
      image.width = item.imageWidth;
      image.height = item.imageHeight;
      image.alt = item.imageAlt || '';
      image.loading = 'lazy';
      image.decoding = 'async';
      article.querySelector('.cal-event-top').after(image);
    }
    if (item.audience || item.cost) {
      const details = document.createElement('p');
      details.className = 'cal-event-meta';
      details.textContent = [item.audience && `Suitable for: ${item.audience}`, item.cost && `Cost: ${item.cost}`]
        .filter(Boolean)
        .join(' • ');
      article.querySelector('.cal-event-meta').after(details);
    }
    return article;
  }

  prevBtn?.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    selectedDateKey = null;
    renderCalendar();
    renderEventList();
  });

  nextBtn?.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    selectedDateKey = null;
    renderCalendar();
    renderEventList();
  });

  todayBtn?.addEventListener('click', () => {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    selectedDateKey = formatDateKey(today);
    renderCalendar();
    renderEventList();
  });

  clearDateBtn?.addEventListener('click', () => {
    selectedDateKey = null;
    renderCalendar();
    renderEventList();
  });

  const requestedCategory = new URLSearchParams(window.location.search).get('category');
  const filterButtons = document.querySelectorAll('.filter-buttons .filter-btn[data-category]');
  if (Array.from(filterButtons).some(button => button.dataset.category === requestedCategory)) {
    activeCategory = requestedCategory;
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category || 'all';
      renderCalendar();
      renderEventList();
    });
  });

  renderCalendar();
  renderEventList();
}

/* ── Contact form demo ───────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-form-status');
  if (!form || !status) return;

  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const topicInput = document.getElementById('contact-topic');
  const messageInput = document.getElementById('contact-message');
  const submitButton = form.querySelector('button[type="submit"]');
  let demoSubmitted = false;

  function setError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (input) {
      input.classList.add('input-error');
      input.setAttribute('aria-invalid', 'true');
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
  }

  function clearError(input, errorId) {
    const errorEl = document.getElementById(errorId);
    if (input) {
      input.classList.remove('input-error');
      input.removeAttribute('aria-invalid');
    }
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  [
    [nameInput, 'error-contact-name', 'input'],
    [emailInput, 'error-contact-email', 'input'],
    [topicInput, 'error-contact-topic', 'change'],
    [messageInput, 'error-contact-message', 'input']
  ].forEach(([input, errorId, evt]) => {
    input?.addEventListener(evt, () => clearError(input, errorId));
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (demoSubmitted) return;

    let valid = true;
    let firstInvalid = null;

    clearError(nameInput, 'error-contact-name');
    clearError(emailInput, 'error-contact-email');
    clearError(topicInput, 'error-contact-topic');
    clearError(messageInput, 'error-contact-message');
    status.textContent = '';
    status.classList.remove('form-status-visible');

    if (!nameInput?.value.trim()) {
      setError(nameInput, 'error-contact-name', 'Please enter your full name.');
      firstInvalid = firstInvalid || nameInput;
      valid = false;
    }

    const emailVal = emailInput?.value.trim() || '';
    if (!emailVal) {
      setError(emailInput, 'error-contact-email', 'Please enter your email address.');
      firstInvalid = firstInvalid || emailInput;
      valid = false;
    } else if (!validateEmail(emailVal)) {
      setError(emailInput, 'error-contact-email', 'Please enter a valid email address (for example name@example.com).');
      firstInvalid = firstInvalid || emailInput;
      valid = false;
    }

    if (!topicInput?.value.trim()) {
      setError(topicInput, 'error-contact-topic', 'Please choose a topic for your message.');
      firstInvalid = firstInvalid || topicInput;
      valid = false;
    }

    if (!messageInput?.value.trim()) {
      setError(messageInput, 'error-contact-message', 'Please enter your message before sending.');
      firstInvalid = firstInvalid || messageInput;
      valid = false;
    }

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

    demoSubmitted = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Demo Complete';
    }

    status.textContent = 'Message Demo Complete. This demonstration did not send or save your message.';
    status.classList.add('form-status-visible');
    status.focus();
    window.location.assign('message-success.html');
  });
}

/* ── Website feedback demo (contact.html) ────────────────── */
function initFeedbackForm() {
  const form = document.getElementById('feedback-form');
  const status = document.getElementById('feedback-form-status');
  if (!form || !status) return;

  const ratingInputs = Array.from(form.querySelectorAll('input[name="feedback-rating"]'));
  const ratingOptions = Array.from(form.querySelectorAll('.feedback-rating-option'));
  const categorySelect = document.getElementById('feedback-category');
  const commentsInput = document.getElementById('feedback-comments');
  const submitButton = form.querySelector('button[type="submit"]');
  let demoSubmitted = false;

  function syncStarUI() {
    const selected = ratingInputs.find(input => input.checked);
    const val = selected ? Number(selected.value) : 0;
    ratingOptions.forEach((opt, idx) => {
      opt.classList.toggle('is-active', idx < val);
      opt.classList.toggle('is-selected', idx + 1 === val);
    });
  }

  function showError(errorId, message, field) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
    if (field) {
      field.classList.add('input-error');
      field.setAttribute('aria-invalid', 'true');
    }
  }

  function clearError(errorId, field) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
    if (field) {
      field.classList.remove('input-error');
      field.removeAttribute('aria-invalid');
    }
  }

  ratingInputs.forEach(input => {
    input.addEventListener('change', () => {
      syncStarUI();
      clearError('error-feedback-rating');
    });
  });

  categorySelect?.addEventListener('change', () => {
    clearError('error-feedback-category', categorySelect);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (demoSubmitted) return;

    clearError('error-feedback-rating');
    clearError('error-feedback-category', categorySelect);
    status.textContent = '';
    status.classList.remove('form-status-visible');

    const selectedRating = ratingInputs.find(input => input.checked);
    const selectedCategory = categorySelect?.value.trim() || '';
    let valid = true;
    let firstInvalid = null;

    if (!selectedRating) {
      showError('error-feedback-rating', 'Please select a star rating from 1 to 5.');
      firstInvalid = firstInvalid || ratingInputs[0];
      valid = false;
    }

    if (!selectedCategory) {
      showError('error-feedback-category', 'Please choose a feedback category.', categorySelect);
      firstInvalid = firstInvalid || categorySelect;
      valid = false;
    }

    if (!valid) {
      firstInvalid?.focus();
      return;
    }

    demoSubmitted = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Feedback Demo Complete';
    }
    const ratingLabel = selectedRating.value === '1' ? '1 star' : `${selectedRating.value} stars`;
    const categoryLabel = categorySelect.options[categorySelect.selectedIndex]?.text || selectedCategory;
    const hasComments = Boolean(commentsInput?.value.trim());
    status.textContent = `Feedback Demo Complete (${ratingLabel}, ${categoryLabel}${hasComments ? ', comment included' : ''}). No feedback was saved, sent or published.`;
    status.classList.add('form-status-visible');
    status.focus();
  });

  form.addEventListener('reset', () => {
    demoSubmitted = false;
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Feedback Demo';
    }
    clearError('error-feedback-rating');
    clearError('error-feedback-category', categorySelect);
    window.requestAnimationFrame(() => {
      syncStarUI();
      status.textContent = 'Feedback form cleared. Nothing was saved.';
      status.classList.add('form-status-visible');
    });
  });

  syncStarUI();
}

/* ── Validation Helpers ──────────────────────────────────── */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^[\d\s+()\-\u2013]+$/.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

window.validateEmail = validateEmail;
window.validatePhone = validatePhone;


/* ── FAQ Accordion (contact.html) ──────────────────────────── */
function initFaqAccordion() {
  const accordion = document.getElementById('faq-accordion');
  if (!accordion) return;

  const items = Array.from(accordion.querySelectorAll('.faq-item'));

  function openItem(item) {
    const trigger = item.querySelector('.faq-trigger');
    const body = item.querySelector('.faq-body');
    item.classList.add('faq-open');
    trigger.setAttribute('aria-expanded', 'true');
    body.style.maxHeight = body.scrollHeight + 'px';
  }

  function closeItem(item) {
    const trigger = item.querySelector('.faq-trigger');
    const body = item.querySelector('.faq-body');
    item.classList.remove('faq-open');
    trigger.setAttribute('aria-expanded', 'false');
    body.style.maxHeight = '';
  }

  items.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    // Keyboard: Space / Enter handled natively by <button>
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('faq-open');
      items.forEach(closeItem);    // close all
      if (!isOpen) openItem(item); // open the clicked one if it was closed
    });
  });

  // Arrow-key navigation between triggers
  accordion.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const triggers = items.map(i => i.querySelector('.faq-trigger'));
    const idx = triggers.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    if (e.key === 'ArrowDown') triggers[(idx + 1) % triggers.length].focus();
    else if (e.key === 'ArrowUp') triggers[(idx - 1 + triggers.length) % triggers.length].focus();
    else if (e.key === 'Home') triggers[0].focus();
    else if (e.key === 'End') triggers[triggers.length - 1].focus();
  });
}


/* ═══════════════════════════════════════════════════════════
   WellNest Assistant Chatbot
   ═══════════════════════════════════════════════════════════ */
function initChatbot() {

  /* ── Knowledge base ───────────────────────────────────── */
  const RULES = [
    {
      id: 'greeting',
      keywords: ['hello', 'hi', 'hey', 'hiya', 'good morning', 'good afternoon', 'good evening', 'howdy', 'greetings', 'start'],
      html: `Hello! 👋 I'm the <strong>WellNest Assistant</strong> — an automated navigation helper.<br>What can I help you find today?`,
      chips: ['Services', 'Events', 'News', 'Success Stories', 'Breathe', 'Book a session', 'Volunteer', 'Job Seekers', 'Contact us']
    },
    {
      id: 'news',
      keywords: ['news', 'community update', 'announcement', 'announcements', 'article', 'articles', 'success story', 'success stories', 'family programme update', 'volunteering opportunity', 'wellbeing article'],
      html: `The News page contains community announcements, programme updates and clearly labelled illustrative success-story scenarios. Dates and all fictional examples are marked as prototypes; there are no genuine participant quotes, achievements or statistics.<br><br><a href="news.html">Browse all community news →</a><br><a href="news.html?category=success">View illustrative success stories →</a>`,
      chips: ['News', 'Success Stories', 'Events', 'Services']
    },
    {
      id: 'breathe',
      keywords: ['breathe', 'breathing', 'breathing exercise', 'mindfulness', 'sensory grounding', 'sensory awareness', '5-4-3-2-1'],
      html: `The <strong>Breathe page</strong> offers optional self-paced breathing cues, sensory grounding and everyday preference ideas. There is no breath holding, no automatic start, and you can stop at any time. These are general wellbeing activities, not medical treatment.<br><br><a href="breathe.html">Open Breathe &amp; Mindfulness →</a><br><a href="https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/what-is-mindfulness/" target="_blank" rel="noopener noreferrer">NHS mindfulness guidance ↗</a>`,
      chips: ['Breathe', 'Services', 'Contact us']
    },
    {
      id: 'services',
      keywords: ['service', 'services', 'offer', 'provide', 'what do you do', 'what does wellnest', 'programme', 'programmes', 'program', 'programs', 'available', 'free'],
      html: `This prototype describes community support, movement, skills and family activities. Programme availability, costs and referral requirements need to be confirmed with the provider.<br><br>
• Mental health counselling &amp; crisis support<br>
• Social groups &amp; befriending<br>
• Yoga, pilates &amp; fitness classes<br>
• Digital skills &amp; employment support<br>
• Housing &amp; welfare advice<br>
• Youth programmes (ages 11–18)<br>
• Family support<br><br>
<a href="services.html">Browse all services →</a>`,
      chips: ['Book a session', 'Events', 'Contact us']
    },
    {
      id: 'events',
      keywords: ['event', 'events', 'calendar', 'class', 'classes', 'activity', 'activities', 'schedule', 'workshop', 'workshops', 'upcoming', 'yoga', 'pilates', 'fitness', 'garden', 'walk', 'walks', 'group session', 'run', 'today', 'art', 'craft', 'crafts', 'cooking', 'learning', 'personal development', 'skills development'],
      html: `The prototype Events page includes arts and crafts, family cooking, community learning, personal development, digital skills and social activities, alongside movement classes. Dates, costs and availability are examples only.<br><br>Browse the <a href="events.html?category=social">Social</a>, <a href="events.html?category=skills">Skills</a> or <a href="events.html?category=family">Family</a> filters, then use an activity’s booking link to try the demo wizard. No real place is reserved.`,
      chips: ['Book a session', 'Services', 'Contact us']
    },
    {
      id: 'booking',
      keywords: ['book', 'booking', 'bookings', 'appointment', 'appointments', 'reserve', 'sign up', 'register', 'join', 'enrol', 'enroll', 'session', 'sessions', 'slot', 'slots'],
      html: `You can explore our <strong>demonstration booking wizard</strong> to see how session booking works.<br><br>
⚠️ <strong>Demo only</strong> — no real reservation is made. No verified contact channels are available on this prototype; contact an actual provider directly.<br><br>
<a href="booking.html">Try the booking demo →</a>`,
      chips: ['Events', 'Services', 'Contact us']
    },
    {
      id: 'volunteer',
      keywords: ['volunteer', 'volunteering', 'volunteers', 'give back', 'help out', 'give time', 'reception volunteer', 'community support role', 'garden volunteer', 'companion'],
      html: `The Volunteering page shows illustrative role examples. Current vacancies, requirements and availability have not been verified:<br>
• Welcome &amp; Reception<br>
• Community Garden<br>
• Events &amp; Activities<br>
• Digital Skills Buddy<br>
• Learning Support<br>
• Activity Companion<br><br>
<a href="volunteering.html">View the illustrative role examples →</a>`,
      chips: ['Services', 'Events', 'Contact us']
    },
    {
      id: 'jobs',
      keywords: ['job', 'jobs', 'career', 'career advice', 'work', 'employ', 'employment', 'employment advice', 'vacancy', 'vacancies', 'hire', 'hiring', 'opportunity', 'opportunities', 'position', 'recruit', 'cv', 'resume', 'job seek', 'job seekers'],
      html: `The Job Seekers page describes prototype information about digital skills, CV workshops and employment guidance. Check current services with a verified provider; this site does not confirm vacancies.<br><br>
    <a href="job-seekers.html">View job-seeker information →</a>`,
      chips: ['Services', 'Volunteer', 'Contact us']
    },
    {
      id: 'contact',
      keywords: ['contact', 'phone', 'call', 'email', 'address', 'location', 'find', 'directions', 'open', 'opening hours', 'times', 'hours', 'reach', 'get in touch', 'speak to', 'where are you', 'dagenham'],
      html: `No verified address, phone number, email or opening hours are available for this prototype. The contact form is a demonstration and does not send a message.<br><br><a href="contact.html">Open the contact demonstration →</a>`,
      chips: ['Services', 'Events', 'Book a session']
    },
    {
      id: 'mental_health',
      keywords: ['mental health', 'counsell', 'counselling', 'counseling', 'therapy', 'therapist', 'anxiety', 'depression', 'stress', 'stress management', 'mindfulness', 'meditation', 'emotional', 'talking therapy', 'crisis', 'urgent help', 'emergency', 'danger', 'wellbeing support', 'medical', 'medical advice', 'doctor', 'gp', 'diagnosis', 'treatment', 'symptoms'],
      html: `I'm a website navigation assistant, not a medical adviser. The Services page has general wellbeing information and links to NHS resources; service details are prototype examples and need confirmation.<br><br>
    If someone's life is at risk or they cannot be kept safe, call <strong>999</strong> or go to A&amp;E. For urgent mental health advice in England, call <strong>NHS 111</strong> and select the mental health option.<br><br>
    <a href="https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/" target="_blank" rel="noopener noreferrer">Read NHS urgent mental health guidance ↗</a><br>
    <a href="services.html?category=mental#btn-mental">Open illustrative wellbeing information →</a> · <a href="https://www.nhs.uk/every-mind-matters/" target="_blank" rel="noopener noreferrer">NHS Every Mind Matters ↗</a>`,
      chips: ['Contact us', 'Services']
    },
    {
      id: 'youth',
      keywords: ['youth', 'young people', 'teenager', 'teenagers', 'teen', 'teens', 'young adult', 'age 11', 'age 18', 'children programme'],
      html: `The Family Corner includes illustrative youth-activity examples. Programme availability, ages, costs and referral requirements are not verified; confirm details with a real provider.<br><br><a href="services.html?category=family#btn-family">View the youth-service examples →</a>`,
      chips: ['Events', 'Contact us']
    },
    {
      id: 'family',
      keywords: ['family', 'families', 'parent', 'parents', 'parenting', 'carer', 'carers', 'baby', 'toddler', 'toddlers', 'child', 'children', 'kids', 'early years', 'primary school', 'summer camp', 'holiday camp', 'family workshop', 'family activities'],
      html: `The Family Corner prototype lists family activities, a summer activity camp, children’s creative sessions, early-years and primary play, parenting support and family workshops.<br><br><strong>All programme dates, ages, costs and venues are fictional examples, not confirmed offers.</strong> Book buttons open a demonstration wizard only; no real place is reserved.<br><br><a href="services.html?category=family#btn-family">Explore the Family Corner →</a> · <a href="events.html?category=family">Family events</a> · <a href="events.html?category=children">Children’s events</a>`,
      chips: ['Services', 'Events', 'Book a session', 'Contact us']
    },
    {
      id: 'accessibility',
      keywords: ['accessibility', 'accessible', 'contrast', 'high contrast', 'font size', 'text size', 'motion', 'reduced motion', 'screen reader', 'keyboard navigation', 'disability', 'impairment', 'a11y', 'wheelchair'],
      html: `This website has built-in <strong>accessibility settings</strong> — click the <strong>♿ icon</strong> in the navigation bar to adjust:<br>
• Text size (Default / Large / Extra Large)<br>
• High Contrast mode<br>
• Reduced Motion<br><br>
Preferences are saved and apply across all pages.`,
      chips: ['Contact us', 'Services']
    },
    {
      id: 'cancel',
      keywords: ['cancel', 'cancellation', 'change booking', 'reschedule', 'missed', 'no show', 'withdraw'],
      html: `The online booking wizard is a demonstration only and does not create appointments. For a real session, check the provider's cancellation policy and verified contact details. Contact details on this prototype are samples.<br><br><a href="contact.html">View the prototype contact page →</a>`,
      chips: ['Contact us', 'Events']
    },
    {
      id: 'housing',
      keywords: ['housing', 'housing advice', 'house', 'home', 'welfare', 'benefit', 'benefits', 'financial', 'money', 'debt', 'council', 'rent', 'eviction'],
      html: `The Services page includes illustrative housing and welfare advice examples. Availability, costs and provider details have not been verified.<br><br><a href="services.html?category=skills#btn-skills">View the advice-service examples →</a>`,
      chips: ['Services', 'Contact us']
    },
    {
      id: 'digital',
      keywords: ['digital', 'computer', 'internet', 'online', 'smartphone', 'tablet', 'tech', 'technology', 'it skills', 'digital skill', 'online safety', 'email'],
      html: `The website shows examples of digital-skills support, such as practising email, internet use and online safety. No course availability, cost or provider is verified.<br><br><a href="job-seekers.html">View job-seeker support examples →</a>`,
      chips: ['Job Seekers', 'Events', 'Contact us']
    },
    {
      id: 'thanks',
      keywords: ['thank', 'thanks', 'cheers', 'great', 'helpful', 'perfect', 'brilliant', 'awesome', 'lovely', 'wonderful', 'appreciate'],
      html: `You're welcome! 😊 Is there anything else I can help you find?`,
      chips: ['Services', 'Events', 'Contact us']
    },
    {
      id: 'bye',
      keywords: ['bye', 'goodbye', 'see you', 'that\'s all', 'done', 'finished', 'no thanks', 'nothing else'],
      html: `No problem! Feel free to chat again any time. Have a great day! 🌿`,
      chips: []
    }
  ];

  /* Quick-action label → keyword mapping */
  const CHIP_MAP = {
    'Services':     'what services do you offer',
    'Events':       'what events are on',
    'News':         'latest community news and success stories',
    'Success Stories': 'show success stories',
    'Breathe':      'breathe mindfulness activities',
    'Book a session': 'how do I book',
    'Volunteer':    'how can I volunteer',
    'Job Seekers':  'job opportunities',
    'Contact us':   'contact and opening hours'
  };

  const FALLBACK_HTML = `I'm not sure about that one. Here are some things I <em>can</em> help with:`;
  const FALLBACK_CHIPS = ['Services', 'Events', 'News', 'Success Stories', 'Breathe', 'Book a session', 'Volunteer', 'Job Seekers', 'Contact us'];

  /* ── Build widget DOM ─────────────────────────────────── */
  function buildWidget() {
    const wrap = document.createElement('div');
    wrap.id = 'wellnest-chat-widget';

    wrap.innerHTML = `
      <button id="chat-toggle-btn" aria-label="Open WellNest Assistant" aria-expanded="false" aria-haspopup="dialog" title="WellNest Assistant">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <span id="chat-unread-badge" aria-hidden="true"></span>
      </button>

      <div id="chat-panel" role="dialog" aria-labelledby="chat-panel-title" aria-modal="false" hidden>
        <div class="chat-header">
          <div class="chat-title-group">
            <div class="chat-bot-avatar" aria-hidden="true">🌿</div>
            <div class="chat-title-text">
              <span class="chat-title-name" id="chat-panel-title">WellNest Assistant</span>
              <span class="chat-title-sub">Automated navigation assistant</span>
            </div>
          </div>
          <div class="chat-header-btns">
            <button class="chat-header-btn" id="chat-restart-btn" aria-label="Restart conversation" title="Restart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.68"/></svg>
            </button>
            <button class="chat-header-btn" id="chat-close-btn" aria-label="Close chat" title="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" width="15" height="15" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>

        <div id="chat-messages" role="log" aria-live="polite" aria-label="Chat messages" aria-atomic="false"></div>

        <div class="chat-input-row">
          <label for="chat-input" class="visually-hidden">Type your message</label>
          <input type="text" id="chat-input" placeholder="Ask me anything…" autocomplete="off" maxlength="250" aria-label="Your message">
          <button id="chat-send-btn" aria-label="Send message">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>

        <p class="chat-disclaimer">I'm an automated assistant — not a human adviser. For real support, <a href="contact.html">contact us</a>. Do not share sensitive personal information.</p>
      </div>
    `;

    document.body.appendChild(wrap);
  }

  /* ── State & refs ─────────────────────────────────────── */
  buildWidget();

  const toggleBtn  = document.getElementById('chat-toggle-btn');
  const panel      = document.getElementById('chat-panel');
  const closeBtn   = document.getElementById('chat-close-btn');
  const restartBtn = document.getElementById('chat-restart-btn');
  const messages   = document.getElementById('chat-messages');
  const input      = document.getElementById('chat-input');
  const sendBtn    = document.getElementById('chat-send-btn');
  const badge      = document.getElementById('chat-unread-badge');

  let isOpen   = false;
  let welcomed = false;
  let closeTimeoutId = null;
  let pendingReplyTimeoutId = null;

  /* ── Open / close ─────────────────────────────────────── */
  function openPanel() {
    window.clearTimeout(closeTimeoutId);
    window.closeMobileMenu?.(false);
    window.closeAccessibilityPanel?.(false);
    window.closeSiteSearchPanel?.(false);
    document.body.classList.add('chat-panel-open');
    panel.hidden = false;
    panel.classList.remove('chat-closing');
    panel.classList.add('chat-opening');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', 'Close WellNest Assistant');
    badge.style.display = 'none';
    isOpen = true;

    if (!welcomed) {
      welcomed = true;
      appendBotMessage(
        `Welcome to <strong>WellNest Community Hub</strong>! 🌿<br>I'm an automated assistant here to help you navigate our services. What would you like to know?`,
        ['Services', 'Events', 'News', 'Success Stories', 'Breathe', 'Book a session', 'Volunteer', 'Job Seekers', 'Contact us']
      );
    }

    setTimeout(() => input.focus(), 240);
  }

  function closePanel(returnFocus = true) {
    if (!isOpen) return;
    panel.classList.remove('chat-opening');
    panel.classList.add('chat-closing');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Open WellNest Assistant');
    isOpen = false;
    closeTimeoutId = window.setTimeout(() => {
      panel.hidden = true;
      panel.classList.remove('chat-closing');
      document.body.classList.remove('chat-panel-open');
      if (returnFocus) toggleBtn.focus();
    }, 220);
  }

  window.closeChatPanel = (returnFocus = false) => closePanel(returnFocus);

  function restartConversation() {
    window.clearTimeout(pendingReplyTimeoutId);
    pendingReplyTimeoutId = null;
    messages.innerHTML = '';
    welcomed = true;
    appendBotMessage(
      `Conversation restarted. 🔄 What can I help you find?`,
      ['Services', 'Events', 'News', 'Success Stories', 'Breathe', 'Book a session', 'Volunteer', 'Job Seekers', 'Contact us']
    );
  }

  /* ── Append messages ──────────────────────────────────── */
  function appendBotMessage(html, chips) {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-msg bot';

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = html;
    wrapper.appendChild(bubble);

    if (chips && chips.length) {
      const chipRow = document.createElement('div');
      chipRow.className = 'chat-chips';
      chips.forEach(label => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-chip';
        btn.textContent = label;
        btn.addEventListener('click', () => handleChip(label));
        chipRow.appendChild(btn);
      });
      wrapper.appendChild(chipRow);
    }

    messages.appendChild(wrapper);
    scrollToBottom();
  }

  function appendUserMessage(text) {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-msg user';
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.textContent = text;
    wrapper.appendChild(bubble);
    messages.appendChild(wrapper);
    scrollToBottom();
  }

  function showTyping() {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-msg bot';
    wrapper.id = 'chat-typing-indicator';
    wrapper.innerHTML = `<div class="chat-typing"><span></span><span></span><span></span></div>`;
    messages.appendChild(wrapper);
    scrollToBottom();
    return wrapper;
  }

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  /* ── Match a rule ─────────────────────────────────────── */
  function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function keywordMatches(lower, kw) {
    if (/^[a-z0-9]/.test(kw) && /[a-z0-9]$/.test(kw)) {
      return new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i').test(lower);
    }
    return lower.includes(kw);
  }

  function findRule(text) {
    const lower = text.toLowerCase().trim();
    let bestRule = null;
    let bestScore = 0;

    RULES.forEach((rule, index) => {
      let score = 0;
      rule.keywords.forEach(kw => {
        if (keywordMatches(lower, kw)) {
          // Prefer topic rules over generic greeting/thanks/bye when both appear
          const isConversational = rule.id === 'greeting' || rule.id === 'thanks' || rule.id === 'bye';
          score += (isConversational ? 1 : 10) + kw.length;
        }
      });
      if (score > bestScore || (score === bestScore && score > 0 && bestRule === null)) {
        bestScore = score;
        bestRule = rule;
      } else if (score > 0 && score === bestScore && index < RULES.indexOf(bestRule)) {
        bestRule = rule;
      }
    });

    return bestRule;
  }

  /* ── Handle user input ────────────────────────────────── */
  function handleUserInput(text) {
    if (!text.trim()) return;
    window.clearTimeout(pendingReplyTimeoutId);
    document.getElementById('chat-typing-indicator')?.remove();
    appendUserMessage(text);
    input.value = '';

    const typingEl = showTyping();

    pendingReplyTimeoutId = window.setTimeout(() => {
      pendingReplyTimeoutId = null;
      typingEl.remove();
      const rule = findRule(text);
      if (rule) {
        appendBotMessage(rule.html, rule.chips);
      } else {
        appendBotMessage(FALLBACK_HTML, FALLBACK_CHIPS);
      }
    }, 480);
  }

  /* ── Handle chip click ────────────────────────────────── */
  function handleChip(label) {
    const query = CHIP_MAP[label] || label;
    window.clearTimeout(pendingReplyTimeoutId);
    document.getElementById('chat-typing-indicator')?.remove();
    appendUserMessage(label);
    const typingEl = showTyping();
    pendingReplyTimeoutId = window.setTimeout(() => {
      pendingReplyTimeoutId = null;
      typingEl.remove();
      const rule = findRule(query);
      if (rule) {
        appendBotMessage(rule.html, rule.chips);
      } else {
        appendBotMessage(FALLBACK_HTML, FALLBACK_CHIPS);
      }
    }, 400);
  }

  /* ── Event listeners ──────────────────────────────────── */
  toggleBtn.addEventListener('click', () => {
    isOpen ? closePanel() : openPanel();
  });

  closeBtn.addEventListener('click', closePanel);
  restartBtn.addEventListener('click', restartConversation);

  sendBtn.addEventListener('click', () => handleUserInput(input.value));

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleUserInput(input.value);
    }
  });

  /* Escape key closes panel */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) closePanel();
  });

  /* Show unread badge after a brief delay (teaser) */
  setTimeout(() => {
    if (!isOpen) {
      badge.style.display = 'block';
      toggleBtn.dataset.unread = 'true';
    }
  }, 3000);
}
