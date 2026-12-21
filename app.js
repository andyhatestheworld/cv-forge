/* ════════════════════════════════════════════════════════
   CV Forge - Live CV Builder
   Vanilla JS: state → editor form + live A4 preview.
   Autosaves to localStorage, exports/imports JSON,
   prints via the browser's "Save as PDF".
   ════════════════════════════════════════════════════════ */

'use strict';

const STORAGE_KEY = 'cvforge-data-v1';
/* bumped when the data format changes; mergeWithDefaults is the place
   to migrate older files */
const STATE_VERSION = 1;

/* ─── ICONS (stroke-style SVG, inherit currentColor) ──── */
const ICONS = {
    phone:    '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18" stroke-width="3"/></svg>',
    email:    '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/></svg>',
    pin:      '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    github:   '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/></svg>',
    linkedin: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4V8h4v1.5"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    globe:    '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>',
    car:      '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="7" width="22" height="10" rx="2"/><path d="M5 7V5a2 2 0 012-2h10a2 2 0 012 2v2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    cake:     '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-8a2 2 0 012-2h12a2 2 0 012 2v8"/><path d="M4 16c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0"/><path d="M2 21h20"/><path d="M12 7v4"/><path d="M12 2.5c.8.9 1.2 1.6 1.2 2.2a1.2 1.2 0 01-2.4 0c0-.6.4-1.3 1.2-2.2z"/></svg>',
    calendar: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    link:     '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>'
};

const ICON_LABELS = {
    phone: 'Phone', email: 'Email', pin: 'Location', github: 'GitHub',
    linkedin: 'LinkedIn', globe: 'Globe', car: 'Car',
    cake: 'Birthday', calendar: 'Calendar', link: 'Link'
};

const SECTION_ICONS = {
    summary:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0114 0v1"/></svg>',
    experience: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><line x1="12" y1="12" x2="12" y2="12" stroke-width="3"/></svg>',
    education:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10l-10-6L2 10l10 6 10-6z"/><path d="M6 12v5c0 1.1 2.7 3 6 3s6-1.9 6-3v-5"/><line x1="22" y1="10" x2="22" y2="16"/></svg>',
    projects:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 15a7 7 0 118 0c-.7.6-1 1.4-1 2.3v.2H9v-.2c0-.9-.3-1.7-1-2.3z"/><path d="M9.5 20.5h5"/><path d="M10.5 23h3"/></svg>',
    skills:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>',
    custom:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
};

/* icons a custom section can pick (the built-in sections' icons included) */
const sectionSvg = inner => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';

const CUSTOM_ICONS = {
    star:      SECTION_ICONS.custom,
    award:     sectionSvg('<circle cx="12" cy="8" r="6"/><path d="M8.2 13.2L7 22l5-3 5 3-1.2-8.8"/>'),
    heart:     sectionSvg('<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 000-7.8z"/>'),
    globe:     sectionSvg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>'),
    book:      sectionSvg('<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>'),
    people:    sectionSvg('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>'),
    flag:      sectionSvg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>'),
    music:     sectionSvg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    briefcase: SECTION_ICONS.experience,
    cap:       SECTION_ICONS.education,
    bulb:      SECTION_ICONS.projects,
    wrench:    SECTION_ICONS.skills
};

const CUSTOM_ICON_LABELS = {
    star: 'Star', award: 'Award', heart: 'Heart', globe: 'Globe', book: 'Book',
    people: 'People', flag: 'Flag', music: 'Music', briefcase: 'Briefcase',
    cap: 'Graduation cap', bulb: 'Light bulb', wrench: 'Wrench'
};

/* ─── COLOR THEMES ────────────────────────────────────── */
const THEMES = {
    navy:     { navy: '#1a2744', mid: '#2e4480', rule: '#c8ccda', tag: '#eef0f7' },
    burgundy: { navy: '#4a1a24', mid: '#7d2f42', rule: '#dac8cc', tag: '#f7eef0' },
    forest:   { navy: '#1a3324', mid: '#2e5c40', rule: '#c8d8cc', tag: '#eef5f0' },
    teal:     { navy: '#0f3a40', mid: '#20666f', rule: '#c5d6d8', tag: '#ecf4f5' },
    charcoal: { navy: '#262626', mid: '#4d4d4d', rule: '#cccccc', tag: '#f0f0f0' },
    black:    { navy: '#000000', mid: '#3a3a3a', rule: '#c9c9c9', tag: '#f1f1f1' },
    slate:    { navy: '#2b3947', mid: '#4d6478', rule: '#c9d0d6', tag: '#eef1f4' },
    ocean:    { navy: '#0f2f5c', mid: '#2059a8', rule: '#c5cfdd', tag: '#ecf1f8' },
    plum:     { navy: '#3a1f45', mid: '#68397c', rule: '#d5c8da', tag: '#f4eef7' },
    rust:     { navy: '#5c2b12', mid: '#96491f', rule: '#dccdc4', tag: '#f7f0ec' }
};

/* a full theme derived from one user-picked color */
function customTheme(hex) {
    const { h, s, l } = hexToHsl(hex);
    return {
        navy: readableOnWhite(hex),
        mid:  readableOnWhite(hslToHex(h, s, Math.min(Math.max(l + 16, 30), 62))),
        rule: hslToHex(h, Math.min(s, 30), 84),
        tag:  hslToHex(h, Math.min(s, 40), 95)
    };
}

/* contrast of a color against the white page (WCAG formula, 1 to 21) */
function contrastOnWhite(hex) {
    const n = parseInt(hex.slice(1), 16);
    const lin = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    const L = 0.2126 * lin(n >> 16 & 255) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255);
    return 1.05 / (L + 0.05);
}

/* the CV's name, titles and links use the theme colors as text on white:
   a custom color too light to read (white, yellow...) is darkened, keeping
   its hue, until it reaches the 4.5:1 contrast WCAG asks for */
function readableOnWhite(hex) {
    if (contrastOnWhite(hex) >= 4.5) return hex;
    const { h, s, l } = hexToHsl(hex);
    for (let x = l - 2; x > 0; x -= 2) {
        const c = hslToHex(h, s, x);
        if (contrastOnWhite(c) >= 4.5) return c;
    }
    return '#000000';
}

function hexToHsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) {
        if (max === r) h = ((g - b) / d + 6) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
    }
    const l = (max + min) / 2;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    return { h, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = k => {
        k = (k + h / 30) % 12;
        const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(c * 255).toString(16).padStart(2, '0');
    };
    return '#' + f(0) + f(8) + f(4);
}

/* only embedded images may be used as the photo */
const SAFE_PHOTO = /^data:image\//;

/* only plain web/mail/phone links; bare domains get https:// */
function safeLink(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';
    return 'https://' + u;
}

/* ─── DEFAULT (EXAMPLE) DATA ──────────────────────────── */
function defaultState() {
    return {
        version: STATE_VERSION,
        theme: 'navy',
        customColor: '#1a2744',
        fontScale: 100,
        showIcons: true,
        headerCenter: false,
        sectionOrder: ['summary', 'experience', 'education', 'projects', 'skills'],
        custom: [],
        personal: { name: 'Andrei Example', photo: '' },
        contacts: [
            { icon: 'phone', text: '0700 000 000', link: '' },
            { icon: 'email', text: 'andrei@example.com', link: 'mailto:andrei@example.com' },
            { icon: 'pin',   text: 'Bucharest, Romania', link: '' },
            { icon: 'github', text: 'github.com/andrei-example', link: 'https://github.com/andrei-example' },
            { icon: 'linkedin', text: 'linkedin.com/in/andrei-example', link: 'https://linkedin.com/in/andrei-example' },
            { icon: 'globe', text: 'English: C1', link: '' }
        ],
        titles: {
            summary: 'Profile',
            experience: 'Professional Experience',
            education: 'Education',
            projects: 'Projects',
            skills: 'Technical Skills'
        },
        summary: 'Detail-oriented engineer with hands-on experience in web development and process automation. Passionate about building tools that save people time.',
        experience: [
            {
                company: 'Example Tech SRL', role: 'Junior Developer',
                location: 'Bucharest, RO', date: 'Jan. 2024 - Present',
                bullets: 'Developing and maintaining internal web applications.\nWriting Python scripts to automate repetitive tasks.\nCollaborating with the QA team on test planning and bug triage.'
            },
            {
                company: 'Retail Group SA', role: 'IT Support Intern',
                location: 'Bucharest, RO', date: 'Jun. 2023 - Dec. 2023',
                bullets: 'Provided first-line technical support for 100+ employees.\nMaintained hardware inventory and workstation deployments.'
            }
        ],
        education: [
            {
                degree: "Bachelor's Degree: Computer Science",
                institution: 'Politehnica University of Bucharest',
                date: 'Oct. 2020 - Jul. 2024',
                sub: ''
            }
        ],
        projects: [
            {
                name: 'CV Forge', tech: 'HTML, CSS, JavaScript', date: '2026', sub: '',
                links: 'github.com/andrei-example/cv-forge\nLive demo | cvforge.example.com',
                bullets: 'Built a live CV builder with real-time A4 preview and print-to-PDF export.\nFeatures: photo upload, color themes, JSON import/export, localStorage autosave.'
            }
        ],
        skills: [
            { category: 'Programming', items: 'Python, JavaScript, SQL' },
            { category: 'Web', items: 'HTML, CSS, REST APIs' },
            { category: 'Tools', items: 'Git, VS Code, MS Office' },
            { category: 'Soft skills', items: 'Communication, teamwork, problem solving' }
        ]
    };
}

/* ─── STATE ───────────────────────────────────────────── */
function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return mergeWithDefaults(JSON.parse(raw));
    } catch (e) { /* corrupted data → start fresh */ }
    return defaultState();
}

/* ─── DATA VALIDATION ─────────────────────────────────── */
/* Everything loaded from localStorage or an imported file passes through
   mergeWithDefaults: the state is rebuilt field by field, so a broken or
   hand-crafted file can neither crash the renderer nor inject markup. */

const isPlainObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* own keys only: "constructor" or "__proto__" are not themes or icons */
const hasKey = (obj, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k);

/* any value -> string; objects and arrays become '' */
const str = v => (typeof v === 'string' ? v
    : (typeof v === 'number' || typeof v === 'boolean') ? String(v) : '');

/* the fields each list entry keeps, all strings */
const ITEM_FIELDS = {
    contacts:   ['icon', 'text', 'link'],
    experience: ['company', 'role', 'location', 'date', 'bullets'],
    education:  ['degree', 'institution', 'date', 'sub'],
    projects:   ['name', 'tech', 'date', 'sub', 'links', 'bullets'],
    skills:     ['category', 'items'],
    custom:     ['title', 'sub', 'date', 'links', 'bullets']
};

function cleanItems(list, kind) {
    return list.filter(isPlainObject).map(x => {
        const item = {};
        for (const f of ITEM_FIELDS[kind]) item[f] = str(x[f]);
        return item;
    });
}

/* custom section ids end up in attributes and selectors: keep them plain */
const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;

/* true if a parsed file looks like CV Forge data at all */
function looksLikeCvData(data) {
    return isPlainObject(data) &&
        Object.keys(defaultState()).some(k => k !== 'version' && k in data);
}

function mergeWithDefaults(data) {
    const base = defaultState();
    if (!isPlainObject(data)) return base;

    const merged = { version: STATE_VERSION };

    merged.theme = hasKey(THEMES, data.theme) || data.theme === 'custom' ? data.theme : base.theme;
    merged.customColor = /^#[0-9a-fA-F]{6}$/.test(str(data.customColor)) ? data.customColor : base.customColor;
    merged.fontScale = Math.min(115, Math.max(85, Number(data.fontScale) || 100));
    merged.showIcons = data.showIcons !== false;
    merged.headerCenter = data.headerCenter === true;

    const personal = isPlainObject(data.personal) ? data.personal : {};
    merged.personal = {
        name: 'name' in personal ? str(personal.name) : base.personal.name,
        photo: SAFE_PHOTO.test(str(personal.photo)) ? personal.photo : ''
    };

    const titles = isPlainObject(data.titles) ? data.titles : {};
    merged.titles = {};
    for (const k of Object.keys(base.titles)) {
        merged.titles[k] = typeof titles[k] === 'string' ? titles[k] : base.titles[k];
    }

    merged.summary = 'summary' in data ? str(data.summary) : base.summary;

    for (const key of ['contacts', 'experience', 'education', 'projects', 'skills']) {
        merged[key] = Array.isArray(data[key]) ? cleanItems(data[key], key) : base[key];
    }
    for (const c of merged.contacts) if (!hasKey(ICONS, c.icon)) c.icon = 'link';

    /* custom sections: unsafe or duplicate ids get a fresh one,
       remembered so the saved section order still finds them */
    const builtIn = Object.keys(base.titles);
    const renamed = new Map();
    const usedIds = new Set();
    merged.custom = (Array.isArray(data.custom) ? data.custom : [])
        .filter(isPlainObject)
        .map((c, i) => {
            const oldId = str(c.id);
            let id = oldId;
            if (!SAFE_ID.test(id) || builtIn.includes(id) || usedIds.has(id)) {
                id = `custom-${Date.now().toString(36)}-${i}`;
                // only a malformed id is remapped in the order: a duplicate
                // or built-in id already belongs to another section
                if (oldId && !SAFE_ID.test(oldId) && !renamed.has(oldId)) renamed.set(oldId, id);
            }
            usedIds.add(id);
            return {
                id,
                title: str(c.title), // empty is fine: sectionTitle() shows "Custom section"
                icon: hasKey(CUSTOM_ICONS, c.icon) ? c.icon : 'star',
                items: Array.isArray(c.items) ? cleanItems(c.items, 'custom') : []
            };
        });

    /* section order: known keys only, each once, append anything missing */
    const valid = [...builtIn, ...merged.custom.map(c => c.id)];
    const order = [];
    for (const raw of (Array.isArray(data.sectionOrder) ? data.sectionOrder : base.sectionOrder)) {
        const k = renamed.get(str(raw)) || str(raw);
        if (valid.includes(k) && !order.includes(k)) order.push(k);
    }
    for (const k of valid) if (!order.includes(k)) order.push(k);
    merged.sectionOrder = order;

    return merged;
}

/* created only now: loadState needs every validation helper above */
let state = loadState();

let saveTimer = null;

function writeState() {
    saveTimer = null;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { console.warn('Could not save to localStorage:', e); }
}

function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(writeState, 300);
}

/* write a pending save right away when the tab is hidden or closed,
   so the last keystrokes are never lost */
function flushSave() {
    if (saveTimer === null) return;
    clearTimeout(saveTimer);
    writeState();
}
window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSave();
});

/* ─── UNDO / REDO ─────────────────────────────────────── */
const HISTORY_MAX = 100;
const undoStack = [];
const redoStack = [];
/* consecutive keystrokes into the same field share one undo step */
let lastEditBind = null;
let lastEditTime = 0;

const snapshot = () => JSON.stringify(state);

function pushHistory(before) {
    undoStack.push(before);
    if (undoStack.length > HISTORY_MAX) undoStack.shift();
    redoStack.length = 0;
    updateUndoButtons();
}

function restore(json) {
    state = mergeWithDefaults(JSON.parse(json));
    lastEditBind = null;
    renderEditor();
    renderPreview();
    save();
    updateUndoButtons();
}

function undo() {
    if (!undoStack.length) return;
    redoStack.push(snapshot());
    restore(undoStack.pop());
}

function redo() {
    if (!redoStack.length) return;
    undoStack.push(snapshot());
    restore(redoStack.pop());
}

function updateUndoButtons() {
    document.getElementById('btn-undo').disabled = !undoStack.length;
    document.getElementById('btn-redo').disabled = !redoStack.length;
}

/* ─── HELPERS ─────────────────────────────────────────── */
const esc = s => String(s ?? '').replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function getPath(obj, path) {
    return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}

function setPath(obj, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    const target = keys.reduce((o, k) => o[k], obj);
    target[last] = value;
}

const bulletList = text =>
    String(text || '').split('\n').map(s => s.trim()).filter(Boolean);

/* one link per line, either "https://..." or "Label | https://..." */
function linkRow(text) {
    const links = bulletList(text).map(line => {
        const bar = line.indexOf('|');
        const label = bar === -1 ? '' : line.slice(0, bar).trim();
        const raw = bar === -1 ? line : line.slice(bar + 1).trim();
        const url = safeLink(raw);
        if (!url) return null;
        // without a label, show the bare address: readable on paper too
        const shown = label || raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
        const icon = /\bgithub\.com/i.test(url) ? ICONS.github : ICONS.link;
        return { url, shown, icon };
    }).filter(Boolean);

    return links.length
        ? `<div class="item-links">${links.map(l =>
            `<a href="${esc(l.url)}">${state.showIcons ? l.icon : ''}${esc(l.shown)}</a>`).join('')}</div>`
        : '';
}

/* ═══════════════════════════════════════════════════════
   PREVIEW RENDERING
   ═══════════════════════════════════════════════════════ */
const cvPage = document.getElementById('cv-page');
const cvScale = document.getElementById('cv-scale');
const previewEl = document.getElementById('preview');

function renderPreview() {
    const t = state.theme === 'custom'
        ? customTheme(state.customColor)
        : (THEMES[state.theme] || THEMES.navy);
    cvPage.style.setProperty('--navy', t.navy);
    cvPage.style.setProperty('--navy-mid', t.mid);
    cvPage.style.setProperty('--cv-accent', t.mid);
    cvPage.style.setProperty('--rule', t.rule);
    cvPage.style.setProperty('--tag-bg', t.tag);
    cvPage.style.setProperty('--fs', (13 * state.fontScale / 100) + 'px');

    document.title = (state.personal.name ? state.personal.name + ' - CV' : 'CV Forge');

    const contacts = state.contacts.map(c => {
        const icon = state.showIcons ? (ICONS[c.icon] || ICONS.link) : '';
        const link = safeLink(c.link);
        const text = link
            ? `<a href="${esc(link)}">${esc(c.text)}</a>`
            : esc(c.text);
        return `<span>${icon}${text}</span>`;
    }).join('');

    const photoSrc = SAFE_PHOTO.test(state.personal.photo || '') ? state.personal.photo : '';
    /* a centered header has no photo beside it: the photo stays saved,
       it is just not shown. Without a photo nothing is drawn either:
       the preview shows only what will be printed */
    const centered = state.headerCenter;
    const photo = centered || !photoSrc ? ''
        : `<div class="photo-area"><img src="${esc(photoSrc)}" alt="${esc(state.personal.name)}"></div>`;

    let html = `
    <header${centered ? ' class="header-centered"' : ''}>
        <div class="header-info">
            <h1>${esc(state.personal.name) || '&nbsp;'}</h1>
            <div class="contact-grid">${contacts}</div>
        </div>
        ${photo}
    </header>`;

    for (const key of state.sectionOrder) html += sectionPreview(key);

    paginate(html);
    fitPreview();
}

/* ─── PAGINATION ──────────────────────────────────────────
   The preview is cut into real A4 sheets (210 × 297 mm, the print
   margins inside them as padding), and printing prints exactly those
   sheets, one per page (see @media print). So the preview is the PDF.
   Entries never split across sheets, and a section title always moves
   to the next sheet together with its first entry. */
const MM = 96 / 25.4;                            // CSS px per mm
const PAGE_W = 210 * MM;
const SHEET_BODY_H = Math.floor(277 * MM) - 2;   // 297mm - 2×10mm margins, less a rounding safety

function newSheet() {
    const sheet = document.createElement('div');
    sheet.className = 'cv-sheet';
    const body = document.createElement('div');
    body.className = 'cv-sheet-body';
    sheet.appendChild(body);
    cvPage.appendChild(sheet);
    return body;
}

function paginate(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    cvPage.textContent = '';

    let body = newSheet();
    /* bottom edge of an element, measured from the top of its sheet's
       content box (.cv-sheet-body is the positioned ancestor) */
    const fits = el => el.offsetTop + el.offsetHeight <= SHEET_BODY_H;

    for (const node of [...tpl.content.children]) {
        if (node.tagName !== 'SECTION') { body.appendChild(node); continue; } // the header

        const heading = node.querySelector(':scope > h2');
        const units = [...node.children].filter(c => c !== heading);
        let part = null; // this section's element on the current sheet

        units.forEach((unit, i) => {
            const put = () => {
                if (!part || part.parentNode !== body) {
                    part = node.cloneNode(false); // same tag + data-key, no children
                    body.appendChild(part);
                    if (i === 0 && heading) part.appendChild(heading);
                }
                part.appendChild(unit);
            };

            const sheetWasEmpty = !body.firstChild;
            put();
            if (fits(unit) || sheetWasEmpty) return; // an over-tall entry alone on a sheet stays

            /* doesn't fit: take it back (with the title, if it was this
               section's first entry) and start the next sheet with it */
            unit.remove();
            if (!part.children.length || (part.children.length === 1 && part.firstChild === heading)) part.remove();
            body = newSheet();
            part = null;
            put();
        });
    }

    const sheets = cvPage.children;
    [...sheets].forEach((s, i) => { s.dataset.page = `Page ${i + 1} of ${sheets.length}`; });
}

function sectionPreview(key) {
    if (key === 'summary') {
        return state.summary.trim()
            ? section('summary', `<p class="summary-text">${esc(state.summary)}</p>`)
            : '';
    }

    if (key === 'experience') {
        if (!state.experience.length) return '';
        return section('experience', state.experience.map(x => `
        <div class="item">
            <div class="item-header">
                <span>${esc(x.company)}</span>
                <span class="date">${esc(x.date)}</span>
            </div>
            <div class="item-subheader">
                <span>${esc(x.role)}</span>
                ${x.location ? `<span class="location">${state.showIcons ? ICONS.pin.replace('class="contact-icon"', 'width="10" height="10"') : ''}${esc(x.location)}</span>` : ''}
            </div>
            ${ulOf(x.bullets)}
        </div>`).join(''));
    }

    if (key === 'education') {
        if (!state.education.length) return '';
        return section('education', state.education.map(x => `
        <div class="item">
            <div class="item-header">
                <span>${esc(x.degree)}</span>
                <span class="date">${esc(x.date)}</span>
            </div>
            <div class="item-subheader"><span>${esc(x.institution)}</span></div>
            ${(x.sub || '').trim() ? `<div class="item-subheader"><span>${esc(x.sub)}</span></div>` : ''}
        </div>`).join(''));
    }

    if (key === 'projects') {
        if (!state.projects.length) return '';
        return section('projects', state.projects.map(x => `
        <div class="item">
            <div class="item-header">
                <span>${esc(x.name)} ${x.tech ? `<span class="tech">(${esc(x.tech)})</span>` : ''}</span>
                <span class="date">${esc(x.date)}</span>
            </div>
            ${(x.sub || '').trim() ? `<div class="item-subheader"><span>${esc(x.sub)}</span></div>` : ''}
            ${linkRow(x.links)}
            ${ulOf(x.bullets)}
        </div>`).join(''));
    }

    if (key === 'skills') {
        if (!state.skills.length) return '';
        return section('skills', `<div class="skills-grid">${
            state.skills.map(s =>
                `<div class="skill-cat"><strong>${esc(s.category)}:</strong>&nbsp;${esc(s.items)}</div>`
            ).join('')
        }</div>`);
    }

    /* custom section - shown once at least one entry has content */
    const c = state.custom.find(x => x.id === key);
    if (!c) return '';
    const items = c.items.filter(x =>
        (x.title || '').trim() || (x.sub || '').trim() || (x.date || '').trim() ||
        bulletList(x.links).length || bulletList(x.bullets).length);
    if (!items.length) return '';
    return `<section data-key="${esc(key)}"><h2>${state.showIcons ? (CUSTOM_ICONS[c.icon] || CUSTOM_ICONS.star) : ''}${esc(sectionTitle(key))}</h2>${items.map(x => `
        <div class="item">
            <div class="item-header">
                <span>${esc(x.title)}</span>
                <span class="date">${esc(x.date)}</span>
            </div>
            ${(x.sub || '').trim() ? `<div class="item-subheader"><span>${esc(x.sub)}</span></div>` : ''}
            ${linkRow(x.links)}
            ${ulOf(x.bullets)}
        </div>`).join('')}</section>`;
}

const DEFAULT_TITLES = defaultState().titles;

/* a section's title as printed: an emptied title field falls back to the
   default name, so the CV never shows a blank heading */
function sectionTitle(key) {
    const c = state.custom.find(x => x.id === key);
    if (c) return c.title.trim() || 'Custom section';
    return (state.titles[key] || '').trim() || DEFAULT_TITLES[key];
}

function section(key, inner) {
    return `<section data-key="${esc(key)}"><h2>${state.showIcons ? SECTION_ICONS[key] : ''}${esc(sectionTitle(key))}</h2>${inner}</section>`;
}

function ulOf(bullets) {
    const items = bulletList(bullets);
    return items.length ? `<ul>${items.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : '';
}

/* scale the A4 page down to fit narrow preview panes */
function fitPreview() {
    const available = previewEl.clientWidth - 48;
    const scale = Math.min(1, available / PAGE_W);
    cvScale.style.transform = `scale(${scale})`;
    cvScale.style.width = (PAGE_W * scale) + 'px';
    cvScale.style.height = (cvPage.offsetHeight * scale) + 'px';
}

window.addEventListener('resize', fitPreview);

/* brief accent outline on an editor block: shows where a click-to-edit
   jump landed, or which block was just moved */
function flash(el) {
    if (!el) return;
    el.classList.remove('ed-flash');
    void el.offsetWidth; // restart the animation if it is still running
    el.classList.add('ed-flash');
    setTimeout(() => el.classList.remove('ed-flash'), 1400);
}

/* ─── CLICK-TO-EDIT (preview → editor) ────────────────── */
/* open the editor panel for secKey, scroll to (and flash) the
   matching control; findTarget picks an element inside the panel */
function revealEditor(secKey, findTarget, focusSel) {
    const details = editorEl.querySelector(`details[data-sec="${CSS.escape(secKey)}"]`);
    if (!details) return;
    setView('edit'); // on a phone, the click came from the Preview view
    details.open = true;
    openSections.add(secKey);
    const target = (findTarget && findTarget(details)) || details;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    flash(target);
    if (focusSel) {
        const inp = target.querySelector(focusSel) || details.querySelector(focusSel);
        if (inp) inp.focus({ preventScroll: true });
    }
}

cvPage.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && (e.ctrlKey || e.metaKey)) return; // Ctrl/Cmd+click still follows the link
    if (a) e.preventDefault();

    if (e.target.closest('header')) {
        const span = e.target.closest('.contact-grid > span');
        if (span) {
            const i = [...span.parentNode.children].indexOf(span);
            return revealEditor('personal',
                d => d.querySelector(`.ed-contact[data-idx="${i}"]`),
                'input[data-bind$=".text"]');
        }
        if (e.target.closest('.photo-area'))
            return revealEditor('personal', d => d.querySelector('.photo-controls'));
        return revealEditor('personal', null, 'input[data-bind="personal.name"]');
    }

    const sec = e.target.closest('section[data-key]');
    if (!sec) return;
    const key = sec.dataset.key;

    if (e.target.closest('h2'))
        return revealEditor(key, null, 'input[data-bind^="titles."], input[data-bind$=".title"]');

    if (e.target.closest('.summary-text'))
        return revealEditor(key, null, 'textarea[data-bind="summary"]');

    const row = e.target.closest('.item, .skill-cat');
    if (row) {
        // a section can continue on the next sheet: count across all its parts
        const rows = cvPage.querySelectorAll(`section[data-key="${CSS.escape(key)}"] :is(.item, .skill-cat)`);
        const i = [...rows].indexOf(row);
        return revealEditor(key,
            d => d.querySelectorAll('.ed-item')[i],
            'input, textarea');
    }

    revealEditor(key);
});

/* ═══════════════════════════════════════════════════════
   EDITOR RENDERING
   ═══════════════════════════════════════════════════════ */
const editorEl = document.getElementById('editor');
const openSections = new Set(['personal']);

/* unique id per field, derived from its (unique) data-bind path */
const fieldId = bind => 'ed-' + bind.replace(/\./g, '-');

function field(label, bind, value, placeholder = '') {
    const id = fieldId(bind);
    return `<div class="ed-field">
        <label for="${id}">${label}</label>
        <input type="text" id="${id}" name="${id}" data-bind="${bind}" value="${esc(value)}" placeholder="${esc(placeholder)}">
    </div>`;
}

function area(label, bind, value, placeholder = '') {
    const id = fieldId(bind);
    return `<div class="ed-field">
        <label for="${id}">${label}</label>
        <textarea id="${id}" name="${id}" data-bind="${bind}" placeholder="${esc(placeholder)}">${esc(value)}</textarea>
    </div>`;
}

function itemBar(list, i, len) {
    return `<div class="ed-item-bar">
        <button class="mini-btn" data-action="move" data-list="${list}" data-idx="${i}" data-dir="-1" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="mini-btn" data-action="move" data-list="${list}" data-idx="${i}" data-dir="1" title="Move down" ${i === len - 1 ? 'disabled' : ''}>↓</button>
        <button class="mini-btn del" data-action="del" data-list="${list}" data-idx="${i}" title="Delete">✕</button>
    </div>`;
}

function sectionTitleField(key) {
    return field('Section title', `titles.${key}`, state.titles[key], DEFAULT_TITLES[key]);
}

/* section <summary> row: drag handle + label (buttons: see secActions) */
function secSummary(label, key) {
    return `<summary><span class="drag-handle" data-drag="sec:${esc(key)}" title="Drag to reorder">⠿</span><span class="sum-label">${esc(label)}</span></summary>`;
}

/* the section's ↑ / ↓ / ✕ buttons. Buttons may not live inside <summary>
   (keyboard and screen readers handle them badly there), so they sit
   just before the <details> and CSS lays them over its title row */
function secActions(key) {
    const c = state.custom.find(x => x.id === key);
    const label = c ? (c.title || 'Custom section') : (state.titles[key] || key);
    const i = state.sectionOrder.indexOf(key);
    const last = state.sectionOrder.length - 1;
    const k = esc(key), l = esc(label);
    return `<div class="sec-actions">
        <button class="mini-btn" data-action="sec-move" data-key="${k}" data-dir="-1" title="Move section up" aria-label="Move ${l} up" ${i <= 0 ? 'disabled' : ''}>↑</button>
        <button class="mini-btn" data-action="sec-move" data-key="${k}" data-dir="1" title="Move section down" aria-label="Move ${l} down" ${i === -1 || i >= last ? 'disabled' : ''}>↓</button>
        ${c ? `<button class="mini-btn del" data-action="sec-del" data-key="${k}" title="Delete section" aria-label="Delete ${l}">✕</button>` : ''}
    </div>`;
}

function renderEditor() {
    const s = key => openSections.has(key) ? 'open' : '';

    editorEl.innerHTML = `
    <p class="ed-save-note">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
        Saved automatically in this browser. Use Export to keep a backup.
    </p>

    <details ${s('personal')} data-sec="personal">
        <summary>Personal Info</summary>
        <div class="ed-body">
            ${field('Full name', 'personal.name', state.personal.name)}
            <div class="ed-field"><span class="ed-label">Photo</span>
                <div class="photo-controls">
                    <div class="photo-thumb">${state.personal.photo ? `<img src="${esc(state.personal.photo)}" alt="photo">` : 'none'}</div>
                    <button class="mini-btn" data-action="photo-pick">Upload…</button>
                    ${state.personal.photo ? '<button class="mini-btn del" data-action="photo-remove">Remove</button>' : ''}
                </div>
            </div>
            <div class="ed-field">
                <label class="ed-check">
                    <input type="checkbox" id="ed-headerCenter" name="ed-headerCenter" data-bind="headerCenter"
                           ${state.headerCenter ? 'checked' : ''}>
                    Center the personal info${state.personal.photo ? ' (hides the photo)' : ''}
                </label>
            </div>
            <div class="ed-field"><span class="ed-label">Contact lines (icon · text · optional link)</span></div>
            ${state.contacts.map((c, i) => `
            <div class="ed-contact" data-idx="${i}">
                <span class="drag-handle" data-drag="contact:${i}" title="Drag to reorder">⠿</span>
                <select id="ed-contacts-${i}-icon" name="ed-contacts-${i}-icon" data-bind="contacts.${i}.icon" aria-label="Contact icon">
                    ${Object.keys(ICONS).map(k =>
                        `<option value="${k}" ${c.icon === k ? 'selected' : ''}>${ICON_LABELS[k]}</option>`).join('')}
                </select>
                <input type="text" id="ed-contacts-${i}-text" name="ed-contacts-${i}-text" data-bind="contacts.${i}.text" value="${esc(c.text)}" placeholder="text shown" aria-label="Contact text">
                <input type="text" class="contact-link" id="ed-contacts-${i}-link" name="ed-contacts-${i}-link" data-bind="contacts.${i}.link" value="${esc(c.link)}" placeholder="link (optional)" aria-label="Contact link">
                <button class="mini-btn del" data-action="del" data-list="contacts" data-idx="${i}" title="Delete">✕</button>
            </div>`).join('')}
            <button class="add-btn" data-action="add" data-list="contacts">+ Add contact line</button>
        </div>
    </details>

    ${state.sectionOrder.map(key => {
        const body = editorSection(key, s);
        return body ? `<div class="ed-sec">${secActions(key)}${body}</div>` : '';
    }).join('')}

    <button class="add-btn sec-add" data-action="sec-add">+ Add custom section</button>

    <details ${s('appearance')} data-sec="appearance">
        <summary>Appearance</summary>
        <div class="ed-body">
            <div class="ed-field"><span class="ed-label">Color theme</span>
                <div class="theme-swatches">
                    ${Object.entries(THEMES).map(([k, t]) =>
                        `<button class="swatch ${state.theme === k ? 'active' : ''}" data-action="theme" data-theme="${k}"
                                 style="background:${t.navy}" title="${k[0].toUpperCase() + k.slice(1)}"
                                 aria-label="${k[0].toUpperCase() + k.slice(1)} theme" aria-pressed="${state.theme === k}"></button>`).join('')}
                    <label class="swatch swatch-custom ${state.theme === 'custom' ? 'active' : ''}" data-theme="custom"
                           title="Custom color…" style="background:${esc(state.customColor)}">
                        <input type="color" id="ed-customColor" name="ed-customColor" data-bind="customColor" value="${esc(state.customColor)}">
                    </label>
                </div>
            </div>
            <div class="ed-field">
                <label class="ed-check">
                    <input type="checkbox" id="ed-showIcons" name="ed-showIcons" data-bind="showIcons" ${state.showIcons ? 'checked' : ''}>
                    Show icons in the CV
                </label>
            </div>
            <div class="ed-field"><label for="ed-fontScale">Font size - shrink to fit one page</label>
                <div class="ed-range">
                    <input type="range" id="ed-fontScale" name="ed-fontScale" min="85" max="115" step="1" data-bind="fontScale" value="${state.fontScale}">
                    <output>${state.fontScale}%</output>
                </div>
            </div>
            <p class="ed-hint">Everything autosaves in your browser. Use Export to back up your data as JSON, and Print / PDF -> "Save as PDF" to get the final document.</p>
        </div>
    </details>

    <a class="source-link" href="https://github.com/andyhatestheworld/cv-forge/" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/></svg>
        View source code
    </a>`;
}

function editorSection(key, s) {
    if (key === 'summary') return `
    <details ${s('summary')} data-sec="summary">
        ${secSummary(sectionTitle('summary'), 'summary')}
        <div class="ed-body">
            ${sectionTitleField('summary')}
            ${area('Short profile text (leave empty to hide the section)', 'summary', state.summary)}
        </div>
    </details>`;

    if (key === 'experience') return `
    <details ${s('experience')} data-sec="experience">
        ${secSummary(sectionTitle('experience'), 'experience')}
        <div class="ed-body">
            ${sectionTitleField('experience')}
            ${state.experience.map((x, i, arr) => `
            <div class="ed-item">
                ${itemBar('experience', i, arr.length)}
                <div class="ed-row">
                    ${field('Company', `experience.${i}.company`, x.company)}
                    ${field('Period', `experience.${i}.date`, x.date, 'e.g. Jan. 2024 - Present')}
                </div>
                <div class="ed-row">
                    ${field('Role', `experience.${i}.role`, x.role)}
                    ${field('Location', `experience.${i}.location`, x.location)}
                </div>
                ${area('Responsibilities - one bullet per line', `experience.${i}.bullets`, x.bullets)}
            </div>`).join('')}
            <button class="add-btn" data-action="add" data-list="experience">+ Add experience</button>
        </div>
    </details>`;

    if (key === 'education') return `
    <details ${s('education')} data-sec="education">
        ${secSummary(sectionTitle('education'), 'education')}
        <div class="ed-body">
            ${sectionTitleField('education')}
            ${state.education.map((x, i, arr) => `
            <div class="ed-item">
                ${itemBar('education', i, arr.length)}
                ${field('Degree / program', `education.${i}.degree`, x.degree)}
                <div class="ed-row">
                    ${field('Institution', `education.${i}.institution`, x.institution)}
                    ${field('Period', `education.${i}.date`, x.date)}
                </div>
                ${field('Subtitle (optional)', `education.${i}.sub`, x.sub, 'e.g. GPA 9.20 · Thesis: Automated UI testing')}
            </div>`).join('')}
            <button class="add-btn" data-action="add" data-list="education">+ Add education</button>
        </div>
    </details>`;

    if (key === 'projects') return `
    <details ${s('projects')} data-sec="projects">
        ${secSummary(sectionTitle('projects'), 'projects')}
        <div class="ed-body">
            ${sectionTitleField('projects')}
            ${state.projects.map((x, i, arr) => `
            <div class="ed-item">
                ${itemBar('projects', i, arr.length)}
                <div class="ed-row">
                    ${field('Project name', `projects.${i}.name`, x.name)}
                    ${field('Year', `projects.${i}.date`, x.date)}
                </div>
                ${field('Tech stack', `projects.${i}.tech`, x.tech, 'e.g. PHP, SQLite, Stripe API')}
                ${field('Subtitle (optional)', `projects.${i}.sub`, x.sub, 'e.g. Personal project · Team of 3')}
                ${area('Links - one per line, or "Label | link"', `projects.${i}.links`, x.links,
                       'github.com/you/project\nLive demo | myproject.com')}
                ${area('Description - one bullet per line', `projects.${i}.bullets`, x.bullets)}
            </div>`).join('')}
            <button class="add-btn" data-action="add" data-list="projects">+ Add project</button>
        </div>
    </details>`;

    if (key === 'skills') return `
    <details ${s('skills')} data-sec="skills">
        ${secSummary(sectionTitle('skills'), 'skills')}
        <div class="ed-body">
            ${sectionTitleField('skills')}
            ${state.skills.map((x, i, arr) => `
            <div class="ed-item">
                ${itemBar('skills', i, arr.length)}
                <div class="ed-row">
                    ${field('Category', `skills.${i}.category`, x.category)}
                    ${field('Items', `skills.${i}.items`, x.items, 'e.g. Python, SQL, Git')}
                </div>
            </div>`).join('')}
            <button class="add-btn" data-action="add" data-list="skills">+ Add skill category</button>
        </div>
    </details>`;

    /* custom section editor */
    const ci = state.custom.findIndex(c => c.id === key);
    if (ci === -1) return '';
    const c = state.custom[ci];
    return `
    <details ${s(key)} data-sec="${esc(key)}">
        ${secSummary(sectionTitle(key), key)}
        <div class="ed-body">
            ${field('Section title', `custom.${ci}.title`, c.title, 'Custom section')}
            <div class="ed-field"><span class="ed-label">Section icon</span>
                <div class="icon-picker" role="group" aria-label="Section icon">
                    ${Object.keys(CUSTOM_ICONS).map(k => {
                        const on = (c.icon || 'star') === k;
                        return `<button class="icon-btn${on ? ' active' : ''}" data-action="sec-icon" data-key="${esc(key)}" data-icon="${k}"
                                    title="${CUSTOM_ICON_LABELS[k]}" aria-label="${CUSTOM_ICON_LABELS[k]}" aria-pressed="${on}">${CUSTOM_ICONS[k]}</button>`;
                    }).join('')}
                </div>
            </div>
            <p class="ed-hint">The section appears in the CV once at least one entry below has content. Leave "Subtitle", "Links" and "Details" empty for simple one-line entries.</p>
            ${c.items.map((x, i, arr) => `
            <div class="ed-item">
                ${itemBar(`custom.${ci}.items`, i, arr.length)}
                <div class="ed-row">
                    ${field('Title', `custom.${ci}.items.${i}.title`, x.title)}
                    ${field('Date / period', `custom.${ci}.items.${i}.date`, x.date)}
                </div>
                ${field('Subtitle (optional)', `custom.${ci}.items.${i}.sub`, x.sub)}
                ${area('Links (optional) - one per line, or "Label | link"', `custom.${ci}.items.${i}.links`, x.links,
                       'credential.net/your-certificate\nVerify | example.com/cert/123')}
                ${area('Details - one bullet per line', `custom.${ci}.items.${i}.bullets`, x.bullets)}
            </div>`).join('')}
            <button class="add-btn" data-action="add" data-list="custom.${ci}.items">+ Add entry</button>
        </div>
    </details>`;
}

/* new-item templates */
const NEW_ITEM = {
    contacts:   () => ({ icon: 'link', text: '', link: '' }),
    experience: () => ({ company: '', role: '', location: '', date: '', bullets: '' }),
    education:  () => ({ degree: '', institution: '', date: '', sub: '' }),
    projects:   () => ({ name: '', tech: '', date: '', sub: '', links: '', bullets: '' }),
    skills:     () => ({ category: '', items: '' })
};

/* lists like "custom.0.items" get the generic custom-entry template */
function newItemFor(list) {
    return NEW_ITEM[list] ? NEW_ITEM[list]() : { title: '', sub: '', date: '', links: '', bullets: '' };
}

/* ─── EDITOR EVENTS (delegated) ───────────────────────── */
editorEl.addEventListener('input', e => {
    const bind = e.target.dataset.bind;
    if (!bind) return;
    const before = snapshot();
    let value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (bind === 'fontScale') {
        value = Number(value);
        e.target.closest('.ed-range').querySelector('output').textContent = value + '%';
    }
    const now = Date.now();
    if (bind !== lastEditBind || now - lastEditTime > 1200) pushHistory(before);
    lastEditBind = bind;
    lastEditTime = now;
    setPath(state, bind, value);
    if (bind === 'customColor') {
        state.theme = 'custom';
        e.target.closest('.swatch').style.background = value;
        editorEl.querySelectorAll('.swatch').forEach(b =>
            b.classList.toggle('active', b.dataset.theme === 'custom'));
    }
    if (/^custom\.\d+\.title$/.test(bind) || /^titles\.\w+$/.test(bind)) {
        // keep the panel header label in sync with the section title while typing
        const details = e.target.closest('details');
        details.querySelector('.sum-label').textContent = sectionTitle(details.dataset.sec);
    }
    renderPreview();
    save();
});

editorEl.addEventListener('click', e => {
    if (e.target.closest('.drag-handle')) { e.preventDefault(); return; }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.closest('summary')) e.preventDefault(); // don't toggle the panel
    const { action, list, idx, dir, theme, key } = btn.dataset;

    if (action === 'photo-pick') {
        document.getElementById('photo-file').click();
        return;
    }

    const before = snapshot();

    if (action === 'add') {
        getPath(state, list).push(newItemFor(list));
    } else if (action === 'del') {
        getPath(state, list).splice(Number(idx), 1);
    } else if (action === 'move') {
        const i = Number(idx), j = i + Number(dir);
        const arr = getPath(state, list);
        if (j < 0 || j >= arr.length) return;
        [arr[i], arr[j]] = [arr[j], arr[i]];
    } else if (action === 'sec-add') {
        const id = 'custom-' + Date.now().toString(36);
        state.custom.push({
            id, title: 'New Section', icon: 'star',
            items: [{ title: '', sub: '', date: '', links: '', bullets: '' }]
        });
        state.sectionOrder.push(id);
        openSections.add(id);
    } else if (action === 'sec-move') {
        const order = state.sectionOrder;
        const i = order.indexOf(key), j = i + Number(dir);
        if (i === -1 || j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
    } else if (action === 'sec-icon') {
        const c = state.custom.find(x => x.id === key);
        if (!c || !hasKey(CUSTOM_ICONS, btn.dataset.icon) || c.icon === btn.dataset.icon) return;
        c.icon = btn.dataset.icon;
    } else if (action === 'sec-del') {
        if (!confirm('Delete this section and all its entries?')) return;
        state.custom = state.custom.filter(c => c.id !== key);
        state.sectionOrder = state.sectionOrder.filter(k => k !== key);
        openSections.delete(key);
    } else if (action === 'theme') {
        state.theme = theme;
    } else if (action === 'photo-remove') {
        state.personal.photo = '';
    } else {
        return;
    }
    pushHistory(before);
    lastEditBind = null;
    renderEditor();
    renderPreview();
    save();

    /* the editor was rebuilt: highlight the moved section or entry, keep
       it in view, and keep the focus on its arrow (or its other arrow at
       the top/bottom), so repeated presses keep working from the keyboard */
    if (action === 'sec-icon') {
        const picked = [...editorEl.querySelectorAll('.icon-btn.active')]
            .find(b => b.dataset.key === key);
        if (picked) picked.focus({ preventScroll: true });
    }

    if (action === 'sec-move' || action === 'move') {
        const isMoved = action === 'sec-move'
            ? b => b.dataset.key === key
            : b => b.dataset.list === list && b.dataset.idx === String(Number(idx) + Number(dir));
        const arrows = [...editorEl.querySelectorAll(`[data-action="${action}"]`)].filter(isMoved);
        if (!arrows.length) return;
        const next = arrows.find(b => b.dataset.dir === dir && !b.disabled)
            || arrows.find(b => !b.disabled) || arrows[0];
        next.focus({ preventScroll: true });
        next.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        flash(action === 'sec-move'
            ? next.closest('.ed-sec').querySelector('details')
            : next.closest('.ed-item'));
    }
});

/* ─── DRAG & DROP (sections + contact lines, mouse and touch) ── */
let dragInfo = null;      // { type: 'sec' | 'contact', id, pointerId, startY, x, active }
let dragSnapshot = null;  // state before the drag, pushed on a real drop

function moveInArray(arr, from, to) {
    const [item] = arr.splice(from, 1);
    if (from < to) to--;
    arr.splice(Math.max(0, Math.min(arr.length, to)), 0, item);
}

function clearDropMarks() {
    editorEl.querySelectorAll('.drop-above, .drop-below')
        .forEach(el => el.classList.remove('drop-above', 'drop-below'));
}

const isBelow = (y, el) => {
    const r = el.getBoundingClientRect();
    return y >= r.top + r.height / 2;
};

/* the drop target under a screen point (HTML5 drag events never fire on
   touch, so the whole drag runs on pointer events instead) */
function targetAtPoint(x, y, type) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    if (type === 'sec') {
        // the pointer may be over the details or over its buttons beside it
        const wrap = el.closest('.ed-sec');
        const d = wrap && wrap.querySelector('details[data-sec]');
        return d && state.sectionOrder.includes(d.dataset.sec) ? d : null;
    }
    return el.closest('.ed-contact');
}

/* keep scrolling the editor while the pointer rests near its edges */
let lastPointerY = 0;
let scrollRAF = null;

function autoScroll() {
    if (!dragInfo || !dragInfo.active) { scrollRAF = null; return; }
    const r = editorEl.getBoundingClientRect();
    const edge = 46;
    if (lastPointerY < r.top + edge) editorEl.scrollTop -= 9;
    else if (lastPointerY > r.bottom - edge) editorEl.scrollTop += 9;
    scrollRAF = requestAnimationFrame(autoScroll);
}

function endDrag(commit, y) {
    const info = dragInfo;
    dragInfo = null;
    if (scrollRAF) { cancelAnimationFrame(scrollRAF); scrollRAF = null; }
    clearDropMarks();
    editorEl.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'));
    if (!info || !info.active) return;

    const t = commit ? targetAtPoint(info.x, y, info.type) : null;
    let movedSel = null; // the dropped block, highlighted after re-render
    if (t) {
        if (info.type === 'sec') {
            const order = state.sectionOrder;
            const from = order.indexOf(info.id);
            const to = order.indexOf(t.dataset.sec) + (isBelow(y, t) ? 1 : 0);
            if (from !== -1) moveInArray(order, from, to);
            movedSel = `details[data-sec="${CSS.escape(info.id)}"]`;
        } else {
            const item = state.contacts[Number(info.id)];
            moveInArray(state.contacts, Number(info.id), Number(t.dataset.idx) + (isBelow(y, t) ? 1 : 0));
            movedSel = `.ed-contact[data-idx="${state.contacts.indexOf(item)}"]`;
        }
    }

    if (snapshot() !== dragSnapshot) {
        pushHistory(dragSnapshot);
        lastEditBind = null;
        renderEditor();
        renderPreview();
        save();
        if (movedSel) flash(editorEl.querySelector(movedSel));
    }
}

editorEl.addEventListener('pointerdown', e => {
    const h = e.target.closest && e.target.closest('.drag-handle');
    if (!h || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const [type, id] = h.dataset.drag.split(':');
    dragInfo = { type, id, pointerId: e.pointerId, startY: e.clientY, x: e.clientX, active: false };
    dragSnapshot = snapshot();
    lastPointerY = e.clientY;
    h.setPointerCapture(e.pointerId);
});

editorEl.addEventListener('pointermove', e => {
    if (!dragInfo || e.pointerId !== dragInfo.pointerId) return;
    lastPointerY = e.clientY;
    dragInfo.x = e.clientX;

    /* a few pixels of movement separate a drag from a stray tap */
    if (!dragInfo.active) {
        if (Math.abs(e.clientY - dragInfo.startY) < 6) return;
        dragInfo.active = true;
        const h = e.target.closest('.drag-handle');
        const block = dragInfo.type === 'sec' ? h.closest('.ed-sec') : h.closest('.ed-contact');
        if (block) block.classList.add('dragging');
        if (!scrollRAF) scrollRAF = requestAnimationFrame(autoScroll);
    }
    e.preventDefault();

    const t = targetAtPoint(e.clientX, e.clientY, dragInfo.type);
    clearDropMarks();
    if (t) t.classList.add(isBelow(e.clientY, t) ? 'drop-below' : 'drop-above');
});

editorEl.addEventListener('pointerup', e => {
    if (!dragInfo || e.pointerId !== dragInfo.pointerId) return;
    endDrag(true, e.clientY);
});

editorEl.addEventListener('pointercancel', e => {
    if (!dragInfo || e.pointerId !== dragInfo.pointerId) return;
    endDrag(false, e.clientY);
});

/* remember which editor sections are open across re-renders */
editorEl.addEventListener('toggle', e => {
    const sec = e.target.dataset && e.target.dataset.sec;
    if (!sec) return;
    if (e.target.open) openSections.add(sec);
    else openSections.delete(sec);
}, true);

/* ─── PHOTO UPLOAD (resized via canvas → dataURL) ─────── */
document.getElementById('photo-file').addEventListener('change', e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const img = new Image();
    img.onload = () => {
        const MAX_W = 440; // 4× display size, plenty for print
        const scale = Math.min(1, MAX_W / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        pushHistory(snapshot());
        lastEditBind = null;
        state.personal.photo = canvas.toDataURL('image/jpeg', 0.88);
        URL.revokeObjectURL(img.src);
        renderEditor();
        renderPreview();
        save();
    };
    img.onerror = () => {
        URL.revokeObjectURL(img.src);
        alert('Could not read that image file.');
    };
    img.src = URL.createObjectURL(file);
});

/* ─── EDIT / PREVIEW SWITCH (narrow screens, see .view-tabs) ── */
const viewButtons = document.querySelectorAll('.view-tabs button');

function setView(view) {
    if (document.body.dataset.view === view) return;
    document.body.dataset.view = view;
    viewButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    if (view === 'preview') fitPreview();
}

viewButtons.forEach(b => b.addEventListener('click', () => {
    setView(b.dataset.view);
    window.scrollTo(0, 0);
}));

setView('edit');

/* ─── TOOLBAR ─────────────────────────────────────────── */
document.getElementById('btn-print').addEventListener('click', () => window.print());

/* overflow menu - holds Import/Export/Reset on narrow screens */
const moreBtn = document.getElementById('btn-more');
const overflowMenu = document.getElementById('tb-overflow');

function closeOverflow() {
    if (!overflowMenu.classList.contains('open')) return;
    overflowMenu.classList.remove('open');
    moreBtn.setAttribute('aria-expanded', 'false');
}

moreBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = overflowMenu.classList.toggle('open');
    moreBtn.setAttribute('aria-expanded', String(open));
});

/* close after picking an action, on an outside click, on Escape or resize */
overflowMenu.addEventListener('click', e => { if (e.target.closest('.tb-btn')) closeOverflow(); });
document.addEventListener('click', e => { if (!overflowMenu.contains(e.target)) closeOverflow(); });
window.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverflow(); });
window.addEventListener('resize', closeOverflow);

document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-redo').addEventListener('click', redo);

/* Ctrl/Cmd+Z / +Y - outside form fields, where native undo applies */
window.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
});

/* save text as a file; the URL is freed a moment later, not at once,
   so slower browsers (Safari) still get to start the download */
function download(ext, text, type) {
    const blob = new Blob([text], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const name = (state.personal.name || 'cv').trim().replace(/\s+/g, '_');
    a.download = `cvforge_${name}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

document.getElementById('btn-export').addEventListener('click', () =>
    download('json', JSON.stringify(state, null, 2), 'application/json'));

document.getElementById('btn-markdown').addEventListener('click', () =>
    download('md', cvToMarkdown(), 'text/markdown;charset=utf-8'));

/* ─── MARKDOWN EXPORT ─────────────────────────────────────
   The CV as plain Markdown, in the same section order as the preview
   and leaving out the same empty sections. */

/* user text inside Markdown: escape the characters that would turn into
   formatting, and a line start that would become a heading or a list */
const mdEsc = s => String(s || '').trim()
    .replace(/([\\`*_[\]<>|])/g, '\\$1')
    /* always, not only before a space: "---" would become a horizontal rule */
    .replace(/^([#+-])/, '\\$1')
    .replace(/^(\d+)([.)])(?=\s|$)/, '$1\\$2');

const mdUrl = u => u.replace(/[ ()]/g, c => ({ ' ': '%20', '(': '%28', ')': '%29' }[c]));

const mdLink = (text, url) => (url ? `[${mdEsc(text) || mdUrl(url)}](${mdUrl(url)})` : mdEsc(text));

/* "a · b · c" from the parts that are not empty */
const mdJoin = parts => parts.filter(Boolean).join(' · ');

const mdBullets = text => bulletList(text).map(b => `- ${mdEsc(b)}`).join('\n');

/* project / custom-entry links, same "Label | link" rules as the preview */
function mdLinks(text) {
    return mdJoin(bulletList(text).map(line => {
        const bar = line.indexOf('|');
        const label = bar === -1 ? '' : line.slice(0, bar).trim();
        const raw = bar === -1 ? line : line.slice(bar + 1).trim();
        const url = safeLink(raw);
        return url ? mdLink(label || raw.replace(/^https?:\/\//i, '').replace(/\/+$/, ''), url) : '';
    }));
}

/* one entry: "### title", a meta line, links, bullets */
const mdEntry = (title, meta, links, bullets) =>
    [title && `### ${title}`, meta, links, bullets].filter(Boolean).join('\n\n');

function mdSection(key) {
    if (key === 'summary') {
        const paras = bulletList(state.summary).map(mdEsc).join('\n\n');
        return paras && `## ${mdEsc(sectionTitle('summary'))}\n\n${paras}`;
    }
    if (key === 'experience' && state.experience.length) {
        return `## ${mdEsc(sectionTitle('experience'))}\n\n` + state.experience.map(x => mdEntry(
            mdEsc(x.company),
            mdJoin([x.role.trim() && `*${mdEsc(x.role)}*`, mdEsc(x.location), mdEsc(x.date)]),
            '', mdBullets(x.bullets))).join('\n\n');
    }
    if (key === 'education' && state.education.length) {
        return `## ${mdEsc(sectionTitle('education'))}\n\n` + state.education.map(x => mdEntry(
            mdEsc(x.degree),
            mdJoin([mdEsc(x.institution), mdEsc(x.date)]),
            mdEsc(x.sub), '')).join('\n\n');
    }
    if (key === 'projects' && state.projects.length) {
        return `## ${mdEsc(sectionTitle('projects'))}\n\n` + state.projects.map(x => mdEntry(
            mdEsc(x.name) + (x.tech.trim() ? ` (${mdEsc(x.tech)})` : ''),
            mdJoin([x.sub.trim() && `*${mdEsc(x.sub)}*`, mdEsc(x.date)]),
            mdLinks(x.links), mdBullets(x.bullets))).join('\n\n');
    }
    if (key === 'skills' && state.skills.length) {
        return `## ${mdEsc(sectionTitle('skills'))}\n\n` + state.skills
            .map(s => `- **${mdEsc(s.category)}:** ${mdEsc(s.items)}`).join('\n');
    }
    const c = state.custom.find(x => x.id === key);
    if (!c) return '';
    const items = c.items.filter(x => x.title.trim() || x.sub.trim() || x.date.trim() ||
        bulletList(x.links).length || bulletList(x.bullets).length);
    return items.length ? `## ${mdEsc(sectionTitle(key))}\n\n` + items.map(x => mdEntry(
        mdEsc(x.title),
        mdJoin([x.sub.trim() && `*${mdEsc(x.sub)}*`, mdEsc(x.date)]),
        mdLinks(x.links), mdBullets(x.bullets))).join('\n\n') : '';
}

function cvToMarkdown() {
    const contacts = mdJoin(state.contacts
        .filter(c => c.text.trim())
        .map(c => mdLink(c.text, safeLink(c.link))));
    const parts = [
        `# ${mdEsc(state.personal.name) || 'CV'}`,
        contacts,
        ...state.sectionOrder.map(mdSection)
    ];
    return parts.filter(Boolean).join('\n\n') + '\n';
}

document.getElementById('btn-import').addEventListener('click', () =>
    document.getElementById('import-file').click());

document.getElementById('import-file').addEventListener('change', e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        const INVALID = 'That file is not a valid CV Forge JSON export.';
        let imported;
        try {
            const data = JSON.parse(reader.result);
            if (!looksLikeCvData(data)) throw new Error('not CV Forge data');
            imported = mergeWithDefaults(data);
        } catch (err) {
            alert(INVALID);
            return;
        }
        /* swap the state in only if it renders; otherwise put the old one
           back, so a bad file never reaches the undo history or storage */
        const before = snapshot();
        try {
            state = imported;
            renderEditor();
            renderPreview();
        } catch (err) {
            console.error('Import failed to render:', err);
            state = mergeWithDefaults(JSON.parse(before));
            renderEditor();
            renderPreview();
            alert(INVALID);
            return;
        }
        pushHistory(before);
        lastEditBind = null;
        save();
    };
    reader.readAsText(file);
});

document.getElementById('btn-reset').addEventListener('click', () => {
    if (!confirm('Reset everything to the example CV? Your current data will be lost.')) return;
    pushHistory(snapshot());
    lastEditBind = null;
    state = defaultState();
    renderEditor();
    renderPreview();
    save();
});

/* ─── INIT ────────────────────────────────────────────── */
renderEditor();
renderPreview();
updateUndoButtons();
