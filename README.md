<p align="center"><img src="docs/banner.svg" alt="cv-forge: a CV builder that lives entirely in your browser" width="100%"></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/andyhatestheworld/cv-forge" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/dependencies-none-3fb950" alt="Dependencies: none">
  <img src="https://img.shields.io/badge/build%20step-none-3fb950" alt="Build step: none">
  <img src="https://img.shields.io/badge/HTML%20%7C%20CSS%20%7C%20JS-vanilla-555" alt="Vanilla HTML, CSS and JavaScript">
</p>

# CV Forge

Type on the left, watch your CV take shape on real A4 pages on the right, hit **Print / PDF**: done. One static page, no frameworks, no build step, no server, no account and no tracking. Your data never leaves the browser.

> If this saved you time, consider leaving a star - it helps others find it.

**[Live demo](https://andyhatestheworld.github.io/cv-forge/)**: the whole app, running in your browser. Nothing you type is uploaded anywhere.

Most online CV builders want an account, an email address, often a subscription, and they keep your personal data on their servers. The rest are templates in a word processor, where one extra line pushes half a page onto the next one. CV Forge is a single page that does one thing: a clean, easy to read CV, with a preview that shows exactly what the PDF will look like, page by page.

![CV Forge: the editor on the left, the live A4 preview on the right](preview.png)

It works on a phone too: **Edit** and **Preview** buttons switch between the editor and the CV, and the secondary buttons move into a "..." menu.

<img src="preview-mobile.png" alt="CV Forge running on a phone" width="300">

## Why I built it

I wanted a simple, clean and easy to read CV for myself, and I could not find a tool that just did that.

So I built the tool I wanted: everything on one page, everything stored on my own machine, and a preview I can trust. When the preview says two pages, the PDF has two pages, broken in the same places.

## What's in it

| Part | What it does |
| --- | --- |
| **The editor** | Every part of the CV as a form: personal info, contact lines, profile, experience, education, projects, skills and your own sections. |
| **The live preview** | Real A4 sheets that update on every keystroke. Click anything on them (a name, a job, a heading) and the editor jumps to that exact field. |
| **The pagination** | Cuts the CV into A4 pages the way the printer will: an entry is never split, and a section title never stays alone at the bottom of a page. |
| **Print / PDF** | Uses the browser's own print engine, so the PDF has real, selectable text and clickable links, and it is the preview, page for page. |
| **Import / Export** | Your CV as a JSON file, to back it up or move it to another device. Anything imported is checked field by field first. |
| **Markdown** | The same CV as a `.md` file: for a GitHub profile, a personal site, or pasting into a form. |

### Editing

- **Custom sections**: Certifications, Volunteering, Languages, anything. Each entry has a title, a date, a subtitle, links and bullets, and each section picks its own icon.
- **Reorder everything**: sections with the **↑ / ↓** buttons or by dragging, entries with **↑ / ↓**, contact lines by dragging. Whatever moved is highlighted for a moment, so you see where it went.
- **Links under projects and custom entries**: one per line, as `link` or `Label | link`. Clickable in the PDF, readable on paper, and GitHub links get the GitHub icon on their own.
- **Subtitles** for projects and education: "Personal project · Team of 3", "GPA 9.20 · Thesis: ...".
- **Contact lines with icons**: phone, email, location, GitHub, LinkedIn, globe, car, birthday, calendar or a plain link.
- **Undo / Redo** for every change (edits, deletes, reorders, imports, even a reset), with `Ctrl+Z` and `Ctrl+Y` or `Ctrl+Shift+Z` (`Cmd` on a Mac) outside the text fields.
- **Rename every section title**, so the CV can be in any language.

### Appearance

- **10 color themes** (navy, burgundy, forest, teal, charcoal, black, slate, ocean, plum, rust) or **any color you pick**, with the rest of the palette worked out from it.
- **Photo**, optional: resized in the browser and stored with your CV, never uploaded.
- **Centered header**: name and contacts centered on the page. It hides the photo while it is on; the photo stays saved and comes back when you turn it off.
- **Icons on or off**, for a plainer, more traditional look.
- **Font size from 85% to 115%**, to make a CV fit on exactly one page.

## Try it in 30 seconds

There is nothing to install. Either open the **[live demo](https://andyhatestheworld.github.io/cv-forge/)**, or run it locally:

```bash
git clone https://github.com/andyhatestheworld/cv-forge
cd cv-forge
```

Then open `index.html` in a browser (a double click is enough). Replace the example data on the left, click **Print / PDF** and choose **Save as PDF**.

To host your own copy, put `index.html`, `app.js` and `style.css` on any static host. On a fork, GitHub Pages works out of the box: set *Settings -> Pages -> Source* to **GitHub Actions**, and [the workflow](.github/workflows/pages.yml) publishes the app on every push to `main`.

> **Tip:** exported files are named `cvforge_<your_name>.json` and `.md`, and they hold your personal data. Keep them out of public repositories; this repository's `.gitignore` already excludes them.

## How it works

1. **One state.** A single JavaScript object holds the whole CV. The editor form and the preview are both drawn from it, so they can never disagree.
2. **Draw.** Every change redraws the CV as HTML. Everything you type is escaped, so text that looks like HTML stays text, and links are limited to `http(s)`, `mailto` and `tel`.
3. **Cut into pages.** The CV is poured into A4 sheets (210 x 297 mm, with the print margins inside them) entry by entry. An entry that does not fit moves to the next sheet whole, and takes its section title with it if it was the first one.
4. **Print.** The print stylesheet gives the page no margins and prints each sheet on a page of its own. The browser does not decide where to break anything, so the PDF is the preview. With no margin left, it also has nowhere to print its date and URL headers.
5. **Save.** The CV is saved to `localStorage` a moment after you stop typing, and at once when the tab is hidden or closed.

## Your data

- **It stays in this browser.** It is saved in `localStorage` for this site only. Clearing the site's data, or using another browser or device, means starting over, so use **Export** to keep a copy.
- **Imports are checked.** A JSON file is rebuilt field by field before it is used: wrong types and unknown keys are dropped, a photo must be an embedded image, and only `http(s)`, `mailto` and `tel` links become links (an address typed without one, like `github.com/you`, gets `https://`; anything else, like `javascript:`, stays plain text). A file that is not a CV Forge export is refused without touching your current CV, and if an import still fails to show, your previous CV is put back.
- **The format has a version** (`"version": 1`), so a future version of CV Forge can recognise files exported today and convert them.

## Limits

- **Check the PDF in your browser once.** Pages and breaks were compared against real PDFs made with Chrome; Edge, Opera, Brave and Chrome on Android use the same engine. Firefox supports the print rules used here but has not been tested yet. Safari, on a Mac or an iPhone, has the weakest support for print page rules and may use other margins or a different scale.
- **Leave the print dialog on its defaults.** Scale *Default / 100%* and margins *Default*. Changing them changes the PDF, and it is no longer the preview.
- **An entry longer than a whole page is not split.** It gets a page of its own and runs past the bottom. Split it into two entries.
- **The font is the system's.** Segoe UI on Windows, Arial where it is missing, so a CV can wrap a little differently on another computer. The preview always matches the PDF made on the same computer.
- **One layout.** A single-column layout, the kind applicant tracking systems read best. There are no templates to choose from (yet).

## Project structure

```text
cv-forge/
+-- index.html           # the page: toolbar, editor panel, preview
+-- app.js               # state, validation, editor, preview, pagination, import/export, Markdown
+-- style.css            # the app, the CV document, and the print rules
+-- .github/workflows/
|   +-- pages.yml        # publishes the app to GitHub Pages on every push to main
+-- docs/
|   +-- banner.svg       # the image at the top of this README
|   +-- social-preview.svg  # the picture shown when the repository or the demo link is shared
|   +-- social-preview.png  # the same picture, as uploaded to GitHub and used by the demo page
+-- preview.png          # screenshots used in this README
+-- preview-mobile.png
+-- .gitignore           # keeps exported CVs (cvforge_*.json, cvforge_*.md) out of the repository
+-- LICENSE
```

## How it was tested

I tested the app by hand while building it, and again for every change:

- **Functional testing**: every feature, checked to do what it should: editing, adding and deleting entries, reordering, themes, photo upload, import and export, undo and redo, printing.
- **Edge cases**: very long names and titles, a CV of several pages, empty sections, an empty CV, an entry longer than a page, the smallest and the largest font size.
- **Negative testing**: trying to break it on purpose. Broken JSON, files that are not CVs, wrong types and `null` everywhere, HTML pasted into text fields, links without `https://`, `javascript:` links, and a crafted file that tried to run script through a section id.
- **Print testing**: PDFs printed with Chrome and compared with the preview: same number of pages, every page starting and ending with the same entry.
- **UI checks**: window sizes from a phone to a wide screen, every button state (hover, disabled, active), keyboard use, and the issues reported by Chrome DevTools.
- **Retesting**: after each change, the older features again, to make sure nothing broke.

## Contributing

Bug reports and ideas are welcome. If a CV prints differently from its preview, please say which browser and system you used, and attach an exported JSON with made-up data, **never your real CV**.

There is no build step: edit the files and reload `index.html`. Before opening a pull request, run through the checks above that touch your change, and print a CV of two pages or more to PDF.

## How it was built

The first version was written in vanilla HTML, CSS and JavaScript.

## License

[MIT](LICENSE).

## Credits

- [Feather Icons](https://feathericons.com) by Cole Bemis, under the [MIT license](https://github.com/feathericons/feather/blob/main/LICENSE): most of the icons in the app and in the CV come from this set, some of them slightly changed.
