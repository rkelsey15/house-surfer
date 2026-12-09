# House Surfer: status

Last updated: Dec 8, 2026 · Live: https://rkelsey15.github.io/house-surfer/ · Repo: rkelsey15/house-surfer (`main`)

## Phase
**Phase 5: Build, demo-complete push.** House Surfer is now a portfolio **demo**, not a live app (see DECISIONS.md): anyone with the link can play in about 60 seconds, with nothing but the browser. The plan and acceptance criteria are in `docs/02-user-stories.md`; we build one section at a time and pause for review after each.

Sections 1 to 7 are pushed (Nov 22).

**New order (Nov 22): UI polish (Part A, then Part B), then the case study, then PRD Appendix G last.**

**Pending: iPhone Safari test of Snap a house.** Ryan can't test on a phone yet. Everything about Snap was checked in headless Edge (phone and laptop sizes, fake camera file, fake location), but the camera sheet, the location prompt and HEIC library photos still need a real iPhone. Test steps were given on Nov 22; the live site already has the build.

## Demo-complete plan
| # | Section | State |
| --- | --- | --- |
| 1 | Demo framing: banner, Reset demo | **Done** |
| 2 | "Try this" guide | **Done** |
| 3 | Moderation (rule-based) | **Done** (44 tests, `npm test`) |
| 4 | Snap a house, lite | **Built and pushed; iPhone Safari test pending** |
| 5 | Top screen | **Done and pushed** |
| 6 | Profile: my comments, activity, badges | **Done and pushed** |
| 7 | Event logging and `/stats` | **Done and pushed** |
| 8 | "Sample" tag on seeded comments | Looks done already (tag shows in screenshots); confirm at the end |
| P | UI polish: Part A (accessibility basics + the 5 ideas) | **Done and pushed (Nov 23)** |
| P2 | UI polish: Part B (the look) | **Done and pushed (Nov 23)** |
| P3 | UI polish: Part C (less bland, surfing flow) | **Done and pushed (Nov 23)** |
| P4 | UI polish: Part D (theme setting moves to Profile, Top two columns on laptops) | **Done and pushed (Nov 23)** |
| P5 | UI polish: Part E (Profile "See all" pages, Profile laptop columns, ComingSoon deleted, welcome photo) | **Done and pushed (Nov 23)** |
| P6 | UI polish: Part F (sample photos on about 1 in 3 single-family homes) | **Done and pushed (Nov 23)** |
| P7 | UI polish: Part G (badge icons and Surfer Elite, demo bar on Profile, laptop layouts for welcome, home page and map list) plus the house drawing fixes | **Done and pushed (Nov 23)** |
| P8 | UI polish: Part H (map filter chips, "See all (N)", garage fence gaps, PRD "Map at city scale") | **Done and pushed (Nov 23)** |
| P9 | UI polish: Part I (equal badge cards, badge colors, one floating Demo button, illustration chip, map starts on top homes) | **Done and pushed (Nov 25)** |
| P10 | UI polish: Part J (four badges unlock, badge toast, profile avatars) | **Done and pushed (Nov 25)** |
| P11 | UI polish: Part K (featured badge, surfer card, sample surfers) | **Done and pushed (Nov 25)** |
| P12 | Workflow rule: rate a home before you comment on it | **Done and pushed (Nov 25)** |
| H | Handoff docs: `ARCHITECTURE.md`, `CONTRIBUTING.md`, README links, comments in tricky code | **Done and pushed (Nov 23)** |
| CS | Case study | Next |
| D1 | PRD Appendix G, "Path to a real launch" | To do, **last** (docs only) |
| D2 | Five UI polish ideas | Listed below; refine at the end |

## Built so far
- Map default: Gold, Hot and Home of the week, **847 of 13,028** (Gold 468, Hot 404); sample ratings are bell-shaped (Dec 8)
- Data pipeline: `npm run data` writes `public/data/homes.json`, 13,028 houses in Queen Anne, Magnolia and Fremont (16,223 with townhouses, hidden by a flag)
- App shell: handle picker with house rules, tab bar, Auto/Light/Dark theme (Appearance on Profile, default Auto)
- Surf feed, home page with threaded comments and likes, map and list with pins, search and filters
- Demo framing: dismissible banner (a floating pill at bottom-left on laptops), "Reset demo" on Profile with a confirm step; clears only `hs.` keys
- "Try this" checklist on the feed (rate 3, comment, see moderation, view the map); collapses on phones; reopens from Profile
- Snap a house (`/snap`): take or pick a photo on phones, upload or "Use a sample photo" on laptops; pick the house from the 5 nearest (if location is allowed) or by address search; shrunk to 1200 px on a canvas (drops GPS data); "No people or license plates" confirm; saved in IndexedDB on this device; the first photo becomes the home's cover; extra photos show in a strip; Reset demo deletes them
- Profile: handle, karma, homes rated and comments; My comments (newest first, opens the home, empty state links to the feed); Recent activity (last 10 actions, "2 min ago"); six badges (four can be earned); avatar picker; Settings
- Event logging: all 10 events (`report_filed` is not built, no report button) saved in `hs.events` with handle and fields, never comment text, photos or location. `/stats` (link on Profile): north-star ratings per active user for 4 weeks, plus per-event counts for the last 14 days (tap a row for the days), with a "Demo data: one visitor, this device only" note. Reset demo clears the log
- Top screen (`/top`): Home of the week card (crown), Hot this week (flame, top 5 by recent activity), Top rated (gold rule: 4.5+ with 3+ ratings, best first, 10 at a time with "Show more"). Uses the same stats as the map, so the two always agree. Friendly empty states; every row opens the home page
- Moderation: `src/lib/moderation.js` with word lists in `src/lib/moderation-words.js`. Blocks comments about people and insults on new comments, replies and edits. Handles spacing ("o w n e r s"), number swaps ("n3ighbors") and repeated letters, keeps "family room" and "neighborhood" working
- `src/lib/events.js`: event log in `hs.events` (capped at 2,000, fails quietly)
- Deploy: GitHub Pages via Actions on every push to `main`

## Left vs the PRD
| Item | State |
| --- | --- |
| Snap a house (photo, 5 nearest homes, IndexedDB, sample photo) | Built and live; **iPhone Safari check pending** |
| Top screen | Done |
| Profile: comments, recent activity, locked badges | Done |
| Event logging and `/stats` | Done |
| Accessibility basics (PRD Accessibility section) | Planned for the UI polish pass |
| Seed photos and a demo video with captions, case study, README polish | To do |
| V2 (Supabase, logins, Claude moderation) | Paper design only, not built |

## 53-second tour video (Dec 8, committed, not pushed)
"Watch the 53-second tour" opens a dialog with the video from a secondary button under Start surfing on the sign-up screen and from an entry in the "i" menu (first after Try this guide, Start over stays last). Rules kept (houses only, block-level addresses, 44 px, light and dark, mobile first). **295 tests pass** (284 before; 11 new in `tests/tour.test.js`), build passes.
- **Label:** it said "1 minute" at first. The video is 53.1 s and the new poster's own title card says "A 53-second tour", so "1 minute" rounded it up by 7 seconds and the label now says "53-second" (button, menu entry, dialog title and name). If the video is re-recorded, change `TOUR_LABEL`, `TOUR_TITLE` and `TOUR_ARIA_LABEL` in `src/lib/tour.js` to the new length
- **Files and size of the commit:** `public/media/tour.mp4` is now **1.8 MB (1,802,572 bytes)**, 540 x 1169 as the browser reports it, 53.2 s, no audio track, index at the front so it starts early. It was first **10.6 MB (1080 wide)**, which was not the ~3 MB expected; Ryan replaced it with this smaller version before the first push, so the big file is not in any history. It is still about 95% of the commit. The poster is **`tour-poster.jpg`, 63 kB (64,748 bytes), 540 x 960**; the first version used a 838 KB PNG, which was removed from the commit before it was pushed (the PNG never reached GitHub). Nothing else heavy is in the commit (no extra copies, thumbnails or screenshots); `public/media/` holds exactly those two files and a test checks that. **Repo size:** a push uploads about **1.9 MB** (1,904,242 bytes: the video, 63 kB of poster and about 0.1 MB of code and docs), down from 11.2 MB with the 10.6 MB video; the history on GitHub grows from 6.8 MB to 8.7 MB, and the local `.git` folder is 8.8 MB (it was 19.6 MB before the PNG and the abandoned commits were cleaned out). Checked that the old video is gone: its blob and the abandoned commit no longer exist (`git cat-file`), `git fsck --unreachable` lists nothing, `git log --all -- public/media/tour.mp4` shows one commit, and `git count-objects -vH` shows an 8.3 MiB pack
- **Dialog:** native `<dialog>` + `showModal()` (`src/components/TourDialog.jsx`; words and video attributes in `src/lib/tour.js`). Normal `<video>`, native controls, poster, `preload="none"`, no autoplay, only on the page while the dialog is open (closing it stops the video). `role="dialog"` with an aria-label, a visible Close button (44 px, first in the dialog so it gets focus), summary text and "Tour recorded Dec 2026. The app uses sample data." under the video. URLs use `import.meta.env.BASE_URL`
- **Checked in headless Edge at 390 and 1280 px, light and dark:** the dialog is centered (a global `* { margin: 0 }` pinned it to the top-left until I set `margin: auto`), fits without scrolling, no sideways scroll, Close is 44 px. Focus goes to Close on open; Esc, Close and a tap on the backdrop each close it and focus returns to the button (to the "i" button when opened from the menu); the page behind is inert (`:modal`), Tab goes Close, video controls, the browser, then back to Close. **Network log:** nothing under `/media/` loads with the page; opening loads only the 63 kB poster (re-checked after the switch to JPEG); the mp4 loads only on Play. **New video, played to the end at 390 and 1280 px in headless Edge (normal speed, real clicks):** `ended`, 53.17 s in 53.2 s of real time, no error, nothing from the tour loaded before the dialog opened, only the poster on open, the mp4 only on Play; the last frame and its caption are readable, and Esc afterwards returns focus to the button
- **Page weight (build, before and after):** JS 531.12 kB to 533.00 kB (gzip 163.89 to 164.50), CSS 52.10 kB to 52.94 kB (gzip 14.16 to 14.35), index.html unchanged at 1.17 kB. First load grows by about 0.8 kB gzipped (the button and dialog code), nothing for the video. `dist` without media is 10,618,210 bytes; with the media 12.5 MB (was 21.8 MB with the first video), so **a deploy uploads 1.9 MB more** but visitors never download the video unless they play it
- **Docs:** DECISIONS (load on demand, re-record after big UI changes, native dialog, the JPEG poster and the label), ARCHITECTURE (components and `public/`)
- **Not done or not checked:** no real iPhone or Safari (full-screen and playing inline on iOS untested; `playsInline` is set), no screen reader pass; the video has burned-in captions only (no caption file, no transcript beyond the one-line summary); the button is below the fold on a short phone screen (at 390 x 844 it is just visible); the video is not linked from the README or the case study yet; nothing checks that the video still matches the app; the shrunk video was checked in a headless browser only, not by eye on a real phone (the captions are readable in the screenshots at 390 px); there is no audio track and no autoplay, so sound and autoplay policies were not exercised

## Hot rows say what made them hot (Dec 8, pushed)
Reported: Top, Hot this week showed a home with "1 rating" though Hot needs 2 or more ratings or comments in 7 days. **Cause:** not the seed (checked every home: recent sample ratings never exceed the sample count; seeded-hot homes have 4+ ratings; all 404 Hot homes on a fresh visit have 2+ ratings). It was the visitor's own activity: rate a home with no sample ratings once and comment once and it is Hot by the rule, but the row showed only the total rating count (1). Replying twice with no rating gives a Hot row that says "Not rated yet". **Fix (Ryan's choice of three):** keep the rule; Hot rows and the Home of the week card add a line like "1 rating and 2 comments this week" above "★ 4.0 · 1 rating". Rule, chip text, PRD table and all counts unchanged (Hot still 404 on a fresh visit). **284 tests pass** (278 before), build passes. Checked Top in headless Edge at 390 and 1280 px, light and dark, with that case seeded: line shows on the card and all 5 Hot rows, not on Top rated, no sideways scroll.
- **Code:** `computeStats` keeps `recentRatings` and `recentComments` (they add up to `activity`); a saved rating with no stars never counts as recent (cannot happen in the app today, a guard). `activityText` in `src/lib/format.js`; `.top-hot` line in `Top.jsx` and `styles.css` (body text color)
- **Tests** (`tests/hot.test.js`, 6): the seed never has more recent than total; for every Hot home in 6 visitor scenarios (fresh, the reported case, replies only, an old rating plus 2 comments, a deleted comment, 60 ratings and 5 comments) the line adds up to the activity, is 2+, and the rating count is at least the recent ratings; the exact reported text; fresh-visitor Hot homes have 2+ ratings; the crown has 3+ ratings in every scenario; the line is on Hot rows and the card only. The map-chip and Top equality tests are unchanged and pass
- **Docs:** user story 5.3, DECISIONS
- **Not done or not checked:** the line is on Top only (the map card, home page and List do not say why a home is hot); a Hot home can still show "1 rating" or "Not rated yet" in its rating line, by design; no screen reader pass on the new line

## Map tuned for a first visit (Dec 8, pushed)
Rules kept (houses only, block-level addresses, fuzzed pins, 44 px chips, light and dark, mobile first) and the shared chip rules in `rules.js` are unchanged; only the made-up sample ratings and the crown pin look changed. **278 tests pass** (271 before; 7 new or tightened, below), build passes. Checked in headless Edge at 390 and 1280 px, light and dark, on the default map, with All on and zoomed in on the crown: chips 44 px, no sideways scroll, the crown home on top of every pin.
- **Sample ratings** (`sampleRating` in `src/lib/sampleData.js`): the average is bell-shaped (2.57 plus two dice of 0.0 to 1.1, range 2.57 to 4.77) instead of flat 2.6 to 4.7. Which homes are rated and how many ratings each has are unchanged
- **Counts per chip, before and after** (13,028 houses, no visitor activity): Unrated 3,291 and 3,291; Under 3.5 3,901 and 3,666; 3.5 and up 4,351 and 5,603; **Gold 1,485 (11.4%) and 468 (3.6%)**; Hot 404 and 404 (3.1%); Home of the week 1 and 1; Mine 0 and 0. Gold by neighborhood: Queen Anne 182, Magnolia 226, Fremont 60. **Default map: 1,829 before, 847 after**
- **The crown moved** from the 600 block of N 47th St (Fremont) to the **400 block of Lynn St (Queen Anne), 4.75 from 4 ratings**; it is still Gold and Hot. Top rated = Gold = 468
- **Crown pin:** at least 1.75 times the other pins (7 px minimum, so it shows at city zoom), white halo with a thin dark edge, painted last; the crown badge shows at every zoom (was zoom 15 and in), 30 px (was 26), above every flame. Same diamond, purple and "Home of the week" chip name. **Flames:** 16 and 20 px (were 14 and 18), still from zoom 15. The canvas redraw box now covers the whole star, diamond and halo (Leaflet only covered the circle)
- **Tests:** `tests/chips.test.js` "more than 100 Gold and Hot" became two tests: Gold 3 to 5% and under 700, Hot 2 to 4%, one crown and it is Gold, Unrated about 1 in 4, every neighborhood has Gold and Hot, averages bunch in the middle. `tests/pinfilter.test.js`: the default is now also under 10% of homes. New `tests/weekpin.test.js` (5): diamond, purple and halo; bigger than every other pin at every zoom; painted last; crown at every zoom, flames bigger but still from zoom 15; chip name kept and `.chip` still 44 px. No test was loosened; Gold = Top rated, Hot = Hot this week and the crown tests are untouched and pass
- **Docs:** PRD (map scale line, pin picture row), user story 11.7 (847), DECISIONS (two entries)
- **Not done or not checked:** at city zoom the default view is still busy around Queen Anne (847 small pins; the 404 hot homes show as their own pin color until zoom 15); no real phone or screen reader pass; the halo was checked in screenshots, not for contrast by number; sample-photo and Surf screens were not re-looked at (their ratings shift with the new spread)

## Rule line is now a pill (Dec 8, pushed)
Rules kept (houses only, block-level addresses, 44 px chips, light and dark, mobile first). **271 tests pass** (265 before; 6 new in `tests/ruleline.test.js`, one old test rewritten in `tests/pinfilter.test.js`), build passes. Checked in headless Edge at 390 and 1280 px, light and dark: tapped every chip on and off, the pill never changed height (60 px at 390, 40 px at 1280), no sideways scroll, chips still 44 px.
- **Look:** a pill with a 2 px border and a soft tint, 14 px text (`.pinrule` in `src/styles.css`). Teal (`--brand`) when the chip is on, coral when off, plain dashed when nothing has been tapped yet (idle text). Text is ink on the tint: 4.5 to 1 or better in light and dark, also at the peak of the flash (tested)
- **Words:** bold "Gold, on:" then the rule in lower case, for example "Unrated, off: no ratings yet." The rule words are the same text as the PRD table (`ruleLine` in `src/lib/pins.js`), so Gold reads "Gold, on: average 4.5 or more from at least 3 ratings." (not your wording "4.5 or more with 3 or more ratings"). On or off is read from the live choice, so All and None update the line too
- **Which chip:** the one last tapped or focused. **Hover no longer changes it** (it used to); say if you want hover back
- **Flash:** 600 ms highlight whenever the text changes, including a second tap on the same chip. Off for reduced motion (checked: no animation under "reduce")
- **Screen readers:** the pill is hidden from them while it shows a rule, and one polite live region says the same line once. **The chips no longer have `aria-describedby`** (with both, the rule would be spoken twice on focus). Checked in the page that the live text equals the pill text after every tap
- **Docs:** PRD "See the rule", user story 11.10, DECISIONS
- **Not done or not checked:** no real screen reader pass (VoiceOver, NVDA): whether the announcement is spoken after the chip name on focus, and not dropped, is untested; the flash was checked by color change at 60 ms vs 800 ms, not by eye; on phones the chip row still scrolls sideways, so a chip tapped off screen scrolls into view but Mine starts hidden; the pill is on the Map and List only

## Map chips and Top share one set of rules (Dec 8, pushed)
Rules kept (houses only, block-level addresses, no names or prices, 44 px, light and dark). **265 tests pass** (247 before; 18 new or rewritten in `tests/pinfilter.test.js` and the new `tests/chips.test.js`), build passes. Checked in headless Edge at 390 and 1280 px, light and dark: no sideways scroll, every chip and "See all" button 44 px.
- **One definition table** in the comments of `src/lib/rules.js` and in the PRD ("Map filter chips: one set of rules"). A chip is its rule, not the pin look; a home shows under **every** chip whose rule it meets. Counts on the sample data (13,028 houses): **Unrated 3,291, Under 3.5 3,901, 3.5 and up 4,351, Gold 1,485, Hot 404, Home of the week 1, Mine 0** (the first four never overlap and add up to every home). The crown home (600 block of N 47th St, Fremont, 4.75 from 8 ratings) now shows under Gold and Hot too. The old Gold chip skipped it (its pin kind was "week"), so Gold was 1,484 and Top rated 1,485; both are 1,485 now
- **Rename:** "3.5 to 4.4" is "3.5 and up" (average 3.5 or more and not Gold yet; screen reader name "Homes rated 3.5 and up"). Chip keys are unchanged, so saved choices still work. 4.8 from 2 ratings is "3.5 and up" until a third rating makes it Gold; no sample home is in that state, only a visitor's ratings can create one
- **Exception removed:** homes you rated are hidden like any other unless a chip they meet is on (`passesPinFilter(stat, on, mine)`, tests rewritten). The "Top rated" and "Unrated" buttons on the map use the Gold and Unrated rules too, so a crown home under 4.5 is no longer in "Top rated"
- **Mine chip** (last, off by default, name "Mine, homes I rated", person icon). Saved choices from earlier visits are kept as they were with Mine off (tested). "All" turns all seven on
- **Default count: 1,829 of 13,028**, the same as before (Gold, Hot and Home of the week; the crown is always Hot, so dropping the rated-home exception changes nothing for a fresh visitor)
- **Top "See all (N)":** under Hot this week (404) and Top rated (1,485), 44 px buttons like Profile's. They open the Map List with only that chip on and, for Top rated, the Top rated button on; the map then shows exactly 404 and 1,485 (checked on screen). It **overwrites the saved chip choice** (it is saved like any chip change; All brings the rest back) and the Top rated button stays on until you change it, like any map filter
- **"Saved. Turn on Mine to see your rated homes."** shows in the Saved bar on a home page and under the stars on Surf when you rate a home the chips hide and Mine is off (status region). Checked: it does not overlap Next house at 390 px (button text no longer wraps)
- **Rule line (item 8, restyled and hover removed in the next section):** tap, focus (Tab) or hover a chip and "Hot: 2 or more ratings or comments in the last 7 days." shows under the chips (it replaces the "Showing top homes" line while a rule shows). Screen readers get the rule as the chip's description and the visible line is hidden from them so it is not read twice
- **Code:** stats maths moved to `src/lib/statsCore.js` (no React, so tests run the real code; `homeStats.js` is a thin hook), `mapIntent.js` (Top's See all), `useRatedHidden.js`. Test 9 (`tests/chips.test.js`): the count behind each chip equals the Top count for the same rule, with and without 60 visitor ratings and 5 comments, plus the PRD table matches the on-screen rule text
- **Not done or not checked:** no screen reader pass (VoiceOver, NVDA) on the rule descriptions, the Mine chip or the status messages; the Surf message is only shown while the rated home is on screen (it goes when you tap Next); on phones the chip row still scrolls sideways (Mine is the last chip, so it is off screen until you scroll); the Saved message reads the saved chips, which is the same choice the Map opens with

## Scaling to more neighborhoods: docs only (Dec 8, pushed)
No code changed in this commit. Written down so it is ready when the demo grows:
- **PRD:** new section "Scaling to more neighborhoods (V2 or later, not built)" after "Map at city scale": clustering vs loading by area (which problem each fixes), pipeline change and loading/error states, accessibility (bubble labels, List view stays the keyboard alternative, filters before clustering), the trigger (about 4 neighborhoods, about 20,000 homes or about 7 to 8 MB raw), and backend only at city-wide scale
- **User stories:** new section 10 in `docs/02-user-stories.md` (10.1 clustering, 10.2 loading by area, 10.3 the trigger), each with Given/When/Then criteria, marked not part of the demo build
- **ARCHITECTURE:** new "What would change at scale" section
- **DECISIONS:** clustering and loading by area are V2, with the why
- **Not done or not checked:** the trigger numbers are planning estimates, not measured on a phone; the stories have no tests because nothing is built

## Magnolia and Fremont added (Dec 8, pushed)
Rules kept: no owner names, block-level addresses, pins fuzzed 25 to 50 m (inside each home's own neighborhood), no prices. No neighborhood picker (as asked). **247 tests pass** (241 before, 6 new in `tests/neighborhood.test.js`), build passes.
- **How the areas are defined:** Queen Anne and Magnolia are the city's official district outlines; **Fremont is not a district**, so it comes from the city's finer `nma_nhoods_sub` layer (`S_HOOD='Fremont'`). The list is `NEIGHBORHOODS` at the top of `scripts/build-homes.mjs`; a parcel on a shared edge goes to the first one listed
- **Data:** `homes.json` is **5,939 KB raw (about 5.8 MB), 616 KB gzipped** (was 2,284 KB and 273 KB). Under the 8 MB stop. 16,223 homes in the file, 10 dropped for no usable address. **Houses shown in the app (townhouses hidden): 13,028 = Queen Anne 5,391, Magnolia 5,977, Fremont 1,660** (with townhouses: 6,720, 6,563, 2,940). Queen Anne is unchanged: all 6,720 homes have the same id, pin and walk score as before
- **App:** each home has a `neighborhood`. The label under every address now starts with it ("Fremont · Duplex · Craftsman era", via `typeLine`, so feed, home page, map, list, Top and Snap all show it). Profile now says "Anonymous · surfing since Dec 2026" (no neighborhood); Map search says "Search streets"; Snap's far-away message lists the neighborhoods from the data; Credits adds "Neighborhood outlines: City of Seattle Neighborhood Map Atlas". The map opens centered on all three (zoom 13 on laptops, 12 on phones) instead of on Queen Anne. A sample comment that said "Classic Queen Anne look" now says "Classic gables and turret energy" (it shows on random homes in any neighborhood). **Nothing to change:** there are no share texts, neighborhood filters or neighborhood stats in the app
- **Map (390 px, headless Edge, CPU slowed 4x, about 9 Mbps, gzip like GitHub Pages, one run each unless noted):** still opens on the top homes only: **1,829 of 13,028** (was 770 of 5,391). Pins painted at **2.1 s** (Queen Anne alone: 1.4 and 1.7 s in two runs; unthrottled CPU 1.3 s vs 0.8 s). The extra is mostly the data file: 667 KB over the wire, fetched in 0.73 s (was 274 KB, 0.30 s). Panning at the opening zoom and at street level: about 60 frames a second, worst frame 22 to 33 ms, none over 50 ms, same as before. Zooming in to street level dropped a few frames: worst 92 ms, 3 frames over 50 ms (Queen Anne alone: 83 ms, 1 frame); no frames over 50 ms with the CPU unthrottled. No sideways scroll
- **Walkability, steep hill, highlights, era tags, drawings, sample photos (houses only):** every home has a walk score, an era tag and a drawing. Homes with **at least one highlight chip: Queen Anne 4,696 of 5,391 (87%), Magnolia 5,616 of 5,977 (94%), Fremont 1,253 of 1,660 (75%)**. Steep hill: Queen Anne 21%, Magnolia 13%, Fremont 10%. Walk score median: Queen Anne 72, Fremont 80, Magnolia 43 (range 3 to 67; Magnolia is mostly residential streets, so low is plausible but I did not compare with a real walk). Sample photos on 34%, 35% and 33% of single-family homes (same rule as before: picked from the id)
- **Data script fixes on the way:** the saved OpenStreetMap file ignored its area, so it would have left new homes with no walk score; it now remembers its box and downloads again when the area grows. The first run failed twice on Overpass (HTTP 502) and worked on the retry. OpenStreetMap places: 1,971 (was 1,649); elevation tiles: 30
- **Not done or not checked:** no real iPhone or real throttled phone (headless Edge only, software rendering); the zoom-in frame drops come with 404 flame and crown markers (was 163) that appear at zoom 15 for every hot home in all three areas, not only the visible ones. Drawing only the visible ones is the first fix if it feels slow. Screens other than the map and list were not re-looked at by eye; Fremont's outline was not compared with a street map beyond the map screenshot; `design/prototype.html` and the PRD mockup text still say Queen Anne (a design file); no screen reader pass
- **Next trigger (PRD "Scaling to more neighborhoods"):** about 4 neighborhoods, about 20,000 homes or about 7 to 8 MB raw. Now 3, 13,028 (16,223 in the file) and 5.8 MB, so adding one more neighborhood would be the time to look at clustering and loading by area

## Home highlights (Dec 8, pushed)
Second job of the day, one commit. Rules kept: no owner names, block-level addresses, no prices. Checked at 390 and 1280 px, light and dark (headless Edge, a home with 3 chips plus the Walkability and Steep hill tags, one with 1 chip, one with none): no sideways scroll. 241 tests pass, build passes.
- **Columns checked first.** Exist: ResBldg `Stories`, `SqFtOpenPorch`, `SqFtEnclosedPorch`, `SqFtDeck`, four fireplace counts, `SqFtFinBasement`, `DaylightBasement`, `SqFtGarageAttached`, `SqFtGarageBasement`, `YrRenovated`, `BrickStone` (percent); Parcel `SqFtLot`, `SeattleSkyline`, `PugetSound`, `Olympics`, `MtRainier`, `LakeWashington`, `Cascades`, `SmallLakeRiverCreek`. **Missing:** a Lake Union view (the county has no such column; chip says "Lake or creek view"), where a porch is ("front" is not claimed), and a daylight basement size (only yes or no)
- **Data:** `npm run data` stores them sparsely under short keys (see ARCHITECTURE). `homes.json` is **2,284 KB, up from 1,908 KB (+376 KB, +20%)**; gzipped about 273 KB vs 202 KB (+72 KB, +36%). All 6,720 homes (townhouses included) are still there; 99% have at least one stored fact
- **Chips:** of the **5,391 houses, 4,696 (87%) get at least one chip and 1,988 get all three.** Views: 1,029 houses have a view of average or better (Puget Sound 494, Olympics 371, skyline 343, Cascades 220, lake or creek 95, Mt. Rainier 84; no Lake Washington views on Queen Anne). Rules and order in DECISIONS.md. Code: `scripts/highlights.mjs`, `src/lib/highlights.js`, the chips under the era line in `HomePage.jsx`
- Tests (`tests/highlights.test.js`, 13): fact reading, thresholds, the 3 limit, view order, no Lake Union or "front", the sentence, page order, and that `homes.json` has only known keys. `tests/walk.test.js` allowed-keys list updated
- **Odd but harmless:** on this rebuild 3 of 6,720 homes got a different fuzzed pin (about 100 to 200 m) and slightly different walk counts. The data script fetches parcel shapes live from King County GIS each run, so the county's own data probably moved. Nothing exact is saved
- **Not done or not checked:** the chip rules were not compared with a real house (for example whether "Skyline view" matches what you see from the street); no screen reader pass on the chip list; chips do not show on the feed card, the map or the list; the description is only on the home page; no filter by view or lot size; the assessor's view ratings are the county's opinion and are not credited on the Credits screen yet

## "i" button moved to the header (Dec 8, pushed)
Parts A to K, the rate-before-comment rule and walkability kept. Checked at 390 and 1280 px, light and dark (headless Edge): one button, 44 px, no sideways scroll, nothing crowded (at 390 px the logo ends at 160 px, karma starts at 256, the button is at 330 to 374; at 1280 px it sits 8 px right of the Profile tab).
- **Was:** a round button floating bottom-left on every screen (84 px above the tab bar on phones, 16 px from the corner on laptops)
- **Now:** last item in the top bar, top right (`DemoMenu` is rendered inside the header in `App.jsx`). Label and tooltip "About this demo / Start over". On the sign-up screen it is fixed top right. Panel drops down from it; Esc, outside tap and Enter by keyboard all work, focus ring is 3 px, focus returns to the button. "Start over" still asks, then clears to the sign-up screen (tested). On laptops the tabs moved 52 px left to make room
- Tests: `tests/demomenu.test.js` (inside the header, no bottom rule, label, 44 px). 228 tests pass
- **Not done or not checked:** no screen reader pass; on phones the button is not beside Profile because Profile is in the bottom tab bar

## Rate before you comment (Nov 25, pushed)
Workflow rule change. Parts A to K and walkability kept. Checked at 390 and 1280 px, light and dark (headless Edge, fresh visitor); 226 tests pass, build passes, no sideways scroll.
- **Rule:** a home has three actions: Skip, Rate it and go on to Next, Rate it and comment. A new top-level comment needs a star rating on that home (already rated counts). Replies and edits do not. Code: `src/lib/commentRule.js`, the top composer in `HomePage.jsx`
- **Box without a rating:** Post is dimmed and `aria-disabled` (still reachable by keyboard), a status line says "Rate this home to leave a comment.", clicking Post saves nothing and keeps the text. Picking a star enables Post at once, text kept. Seen working in all four size and theme combinations
- **Surf:** Next still needs a rating; Skip saves nothing; Comments opens the home, with the box focused only when the home is rated. No path comments without a rating
- **Try this guide:** "Open a home and comment" is now "Rate a home, then comment on it"; "Rate 3 homes" already matched
- **Docs:** PRD (core loop, user story, requirements, future ideas note) and `docs/02-user-stories.md` (new section 9, AC 9.1 to 9.8, AC 2.1 wording)
- Tests (`tests/commentRule.test.js`): blocked without a rating, allowed after rating, allowed if already rated, replies allowed without one, the line, the wiring (top box only, replies and edits not gated), Surf has no comment-and-skip path, guide wording
- **Not done or not checked:** the rule is only enforced on screen (V2 needs the database to enforce it); on laptops the stars are in the left column and the box in the right, not directly above it; no screen reader pass on the dimmed Post button; a visitor with old saved comments on unrated homes keeps them

## UI polish Part K (Nov 25, pushed)
Parts A to J and walkability kept. Checked at 390 and 1280 px, light and dark (headless Edge, seeded data); 218 tests pass, build passes, no sideways scroll.
- **Featured badge:** Profile, Badges, "Edit featured badge", tap an earned badge (toggle buttons with `aria-pressed`, the choice is read out in a status line). Default Surfer Elite if earned, else the first earned. One value, `hs.featured_badge`; Reset demo clears it. `?badges=earned` on the Profile still previews every badge
- **Where it shows:** a 24 px colored circle next to the handle in the Profile header and on that person's comments and replies; Surfer Elite is a black "ELITE" pill with a gold edge. Accessible name like "First Steps badge"
- **Surfer card:** tap any commenter's handle. Popover on laptops, bottom sheet on phones. Shows handle, "Surfing since <month year>", homes rated, comments and all earned badges with short descriptions. No karma, locked badges, progress, activity or ratings. Esc, outside tap and Close dismiss it; focus returns to the handle; 44 px Close button. Checked: sheet role is a modal dialog, the popover is not; your own handle shows your real numbers
- **Sample surfers:** GableGazer7, CedarSurfer12, PorchLightPete and TurretTom21 have made-up stats and 1 to 3 badges and say "Sample surfer". Other sample commenters show a bare "Sample surfer" card. TurretTom21 shows the ELITE pill
- **Karma** stays "karma", on your own Profile only (DECISIONS)
- **Bug fixed on the way:** the small "sample" tag on sample comments had floated loose since Part F (a global CSS rule); now scoped to photos
- Tests added (`tests/featured.test.js`): default featured badge, one-badge limit, saved choice and Reset, card keys, card never has karma or locked badges, sample surfers follow the badge rules. Two older tests updated for the move of the badge icons to `badgeArt.jsx` and a sheet radius
- **Not done or not checked:** no screen reader pass on the card or the featured picker; the popover can run off the right edge of a very narrow comment column (not seen at 1280 px); the card does not cover the Profile "My comments" rows (they show no handle); handles on the Top and Map screens do not open a card (only comments do)

## UI polish Part J (Nov 25, pushed)
Parts A to I and walkability kept. Checked at 390 and 1280 px, light and dark (headless Edge, with seeded data: 25 ratings, 10 comments); 210 tests pass, build passes, no sideways scroll.
- **Four badges unlock**, computed from data on the device (rules in `src/lib/badgeRules.js`, none stored): First Steps 5 rated homes, Block Walker 25, Good Neighbor Voice 10 comments, Curb Photographer 5 different homes snapped. Earned = full color, no lock. Crowd Favorite and Surfer Elite stay locked and say "Needs other surfers (V2)"
- **Toast:** "Badge earned: name" (live region, one at a time, 6 seconds or Dismiss) the first time a badge unlocks; logs `badge_earned {badge}` (name only). "First time" comes from the event log, so there is no new storage. Seeded test: three unlocked at once, three events, no repeat after reload
- **Avatars:** tap the profile picture, pick one of 8 colored houses (teal, green, blue, purple, coral, amber, pink, slate), 44 px buttons; saved as one value, `hs.avatar`; Reset demo clears it. Focus returns to the picture; Esc closes. No photo upload
- Tests added (`tests/badges.test.js`): each unlock rule at its edge, five photos of one house is not five, the two V2 badges never unlock, `badge_earned` is a known event, avatar cleaning and Reset
- **Not done or not checked:** Curb Photographer was tested by logic only (no seeded photos on screen); the toast can sit over the avatar for a few seconds; no screen reader pass on the toast or the avatar picker; sample ratings do not count toward Block Walker; the `docs/02-user-stories.md` AC 7.1 event list is not updated

## UI polish Part I (Nov 25, pushed)
Parts A to H and walkability kept. Checked at 390 and 1280 px, light and dark (headless Edge): no sideways scroll; 183 tests pass, build passes.
- **Badge cards:** all six are 148 px tall and the same width in every row (checked by measuring); name and how-to clamp to two lines
- **Badge colors:** First Steps green, Block Walker blue, Good Neighbor Voice purple, Crowd Favorite coral, Curb Photographer amber, Surfer Elite gold on black. Locked keeps its color, lighter tint, dashed edge, small lock. New tokens `--b-green` etc. in all three theme blocks; contrast tests added (3:1)
- **"COMING SOON" removed** from each card. The how-to line stays; the note above the grid now reads "No badge unlocks in the demo. Tap one to see how to earn it."
- **Demo button:** the Profile Demo bar and the top strip are gone. One 44 px round "i" button floats bottom-left on every screen (also on sign-up, with Start over only). Opens a panel with "Try this guide" and "Start over" (still asks first). `aria-expanded`, Esc and outside click close it, focus returns to the button, focus moves into the panel on open (all checked). Code: `DemoMenu.jsx`; `DemoBanner.jsx` and `DemoBar.jsx` deleted
- **Note text** is now "Earn badges by using the demo. Two need other surfers (coming in V2)."
- **Illustration chip (item 5):** every house drawing has "Illustration, not this home" bottom-right ("Illustration" under 150 px tall; charcoal #3e4442 at 88%, white 11.5 px, 8 px corners). Alt text: "Illustration, not this home: a Craftsman-era duplex, built 1924". Real and sample photos unchanged; the butterfly roof is untouched. Contrast tested over white and black
- **Map default (item 6):** **770 of 5,391 homes** show at first (631 Gold, 163 Hot, 1 Home of the week, some overlap) plus any home you rated, so nothing was added from the lower chips. The line "Showing top homes. Tap All to see every house." sits under the chips while that default is on. A saved choice from an earlier visit is kept
- **Clash to know about:** on phones the button sits just above the tab bar (clears it), but it does float over the bottom-left corner of page content while scrolling, and the "Saved" bar covers it briefly. A compact alternative would be an "i" button in the app bar. Not done: the Map screen at 390 px was not looked at with the button over it; screen reader pass

## Walkability and Steep hill (Nov 25, pushed)
Free OpenStreetMap places plus free elevation tiles, worked out in the data script. Formula and reasons in DECISIONS.md.
- **Data:** `homes.json` is now 1,908 KB (was 1,378 KB, +530 KB, +38%; gzipped about 205 KB vs 159 KB). Each home has `walk` (0 to 100), `places` (five counts) and, on steep homes only, `hill: true`. No coordinates were added; the exact point is used in memory only. `npm run data` takes about 1 to 2 minutes the first time (one Overpass request, 12 elevation tiles), seconds after that
- **Scores:** range 24 to 100, median 72. 627 homes 90+, 2,871 at 70 to 89, 1,212 at 50 to 69, 2,008 at 25 to 49, 2 under 25. 1,565 homes (23%) are steep. 1,649 OpenStreetMap places were used
- **App:** home page shows "Walkability Very walkable, 80", up to 4 count pills and a "Steep hill" pill; Credits has an OpenStreetMap section. Phone and laptop, light and dark, no sideways scroll. 171 tests pass, build passes. Code: `scripts/walkability.mjs`, `scripts/elevation.mjs`, `src/lib/walk.js`
- **Not done or not checked:** the score is not shown on the feed card, the map or the list, and there is no filter or sort by it; I did not compare any score with a real walk; screen reader pass on the pills; townhouses (hidden) have scores too; the Overpass download depends on a free public server being up on the day you rebuild with `--refresh`

## Design kit (Nov 25, pushed)
Ryan's reusable UI kit is in `design/ui-kit/` (tokens, components, JS, gallery) for prototypes, the case study page and the demo video. **Not used by the app**: nothing in `src/` imports it and app styles are untouched. `README.md` explains each piece and `theme-surfer`. CLAUDE.md and `ARCHITECTURE.md` have the "start from the kit, don't mix with `src/styles.css`, 44 px" note.
- Checked: all 4 files present; build passes and `dist` holds no kit files (Vite only bundles what `index.html` imports); 162 tests pass
- **Two fixes to the kit while checking:** `gallery.html` had unfilled placeholders (`<!--INLINE_CSS-->`, `<!--INLINE_JS-->`) so it opened unstyled; it now links the three files. And the State toggle and Clickable flow showed every pane at once; added `.kit [hidden]{display:none !important}` to `components.css`
- **Not done or noticed:** the gallery looks at the system dark/light setting, and in dark mode the page background is the portfolio navy behind a teal-themed card area (the `theme-surfer` class is on `main`, not `body`); fonts load from Google Fonts (needs internet); the clickable flow was seen on its first screen only, not clicked through; the `.seg` state buttons are 36 px, not 44

## UI polish Part H (Nov 23, pushed)
Parts A to G kept. Checked at 390 and 1280 px, light and dark (headless Edge): chips are 44 px tall, no sideways scroll; 162 tests pass, build passes.
- **Map filter chips** replace the Legend: Unrated, Under 3.5, 3.5 to 4.4, Gold, Hot, Home of the week, each with its pin shape (flame and crown for the last two). All on by default; **All** and **None** buttons; a live count ("Showing 3,452 of 5,391"). The same filter applies to the map pins and the List view, together with search, Top rated and style. Saved in `hs.map_pins`. Each chip's screen reader name says its state: "Gold homes, shown" / "Gold homes, hidden"; a check mark shows "on" too. With None on, the List says to tap All. Rule for Hot: a hot home shows if Hot is on, whatever its pin type (see DECISIONS). Code: `PinFilter` in `MapScreen.jsx`, rules in `pins.js`
- **See all (N)** always shows on My comments and Recent activity when there is at least 1 item (it used to need more than 5)
- **Fences leave a gap at garage and carport doors** (ranch garage and carport, colonial garage, modern stacked boxes) as well as the front door. Check on `#/drawings` (and `?flip=1`)
- **PRD:** new "Map at city scale" section under Scaling by stage (clustering, neighborhood picker, "Search this area", heat map), marked future and not built
- Tests added: chip rule, saved choice cleaning, chip names, garage gaps in every shape, variant and mirror
- **Not done or not checked:** screen reader pass on the chips; the phone map toolbar is taller again (three rows); at 900 to 1100 px the chip row scrolls sideways rather than wrapping

## UI polish Part G (Nov 23, pushed)
Parts A to F kept. Checked at 390 and 1280 px, light and dark (headless Edge screenshots of Profile, welcome, home page, Map list and the drawing grid); 156 tests pass, build passes, no sideways scroll on any screen checked.
- **Badge icons:** each badge has its own 2 px line icon: First Steps (footprints), Block Walker (pin on a street), Good Neighbor Voice (speech bubble with a house), Crowd Favorite (heart), Curb Photographer (camera), Surfer Elite (star riding a wave). Locked is gray with a small lock; earned is in color (teal, gold, coral); Surfer Elite earned is black with a gold edge. Nothing can be earned in the demo, so all six show locked. To see the earned look: open `#/profile?badges=earned` (design preview only). Code: `Badge.jsx`, icons in `Icons.jsx`, data in `BADGES` in `profileLists.js`
- **Tap a badge** to open "How to earn it:" under it (a button with `aria-expanded`). Surfer Elite shows: 25+ comments, 50+ likes received, no blocked comments in the last 30 days, "Locked in the demo"
- **Demo controls moved to the top of Profile:** a slim bar on laptops, a compact row on phones ("Demo", "Try this guide", "Start over"). "Start over" still asks first ("Clear all your demo data on this device?", Cancel, Yes, reset). The old Demo section at the bottom is gone. Code: `DemoBar.jsx`
- **Welcome screen on laptops (1024 px and up):** the Queen Anne photo fills the left half, the name form sits on the right. Phones unchanged
- **Home page on laptops:** picture, rating and stars on the left and stay in view while you scroll; comments on the right. Phones unchanged. The home page frame widens to 1160 px like Surf
- **Map list on laptops (900 px and up):** search, home count, filter chips and the style menu are one toolbar row across the top, so the list below shows more homes (about 4 cards show at 800 px tall). Phones unchanged
- **House drawing fixes (found while checking):** roofs are now built from their walls (`src/lib/houseGeometry.js`): centered, 5 px overhang (was 14 to 20), and reaching 1 px into the wall so no gap or hairline can show. Fixed: the butterfly roof floated above its walls (the wall top now follows the roof underside), the Victorian tower left a 2 px gap to the main wall, and chimneys now rise through the roof instead of hovering above it. Fences leave a gate gap at the front door in every shape, variant and mirrored layout (the rail used to run across the door). **Drawing grid:** open `#/drawings` (not linked anywhere) for every shape and variant; add `?flip=1`, `?units=2` or `?units=3`, `?pal=3` to see mirrored, attached and other colors
- Tests added: six badges and the Surfer Elite rule, one icon per badge, contrast of every badge color pair, roofs centered with a small overhang, every roof comes from a helper, the fence never covers a door (all shapes, variants, mirrored)
- **Not done or not checked:** no real earning logic for badges (V2: needs other people's likes and moderation history); screen reader pass on the badge buttons (the ranch garage and carport fence gap was fixed in Part H); I did not look at every earned badge at 390 px

## UI polish Part F (Nov 23, pushed)
Parts A to E kept. Checked at 390 and 1280 px, light and dark: no sideways scroll; 136 tests pass, build passes.
- **20 stock photos** in `public/images/sample/` (Pexels, free license, checked one by one by eye: no people, no apartment blocks, no readable plates; Queen Anne Victorian, Craftsman and ordinary single-family styles). 1200 px wide WebP, 71 to 190 KB each, **3.23 MB in total**. Credits (photographer plus links) are in `SAMPLE_PHOTOS` in `src/lib/credits.js`, shown on a new **Credits screen** (`#/credits`, linked from Credits on Profile). Text only, so the page itself downloads no photos
- **Which homes:** about 1 in 3 **single-family** homes (1,685 of the 5,391 houses, 31%). Picked from the home id (a hash), so a home always shows the same photo on every screen and device. Duplexes and triplexes always keep their drawing, because a one-house photo on a duplex would mislead. Code: `src/lib/stockCovers.js`.
- **Label and alt text:** every stock cover has a dark chip on the photo, "Sample photo, not this home" (just "Sample photo" on the small 64 to 72 px thumbnails in lists and Top), and alt text that starts "Sample photo, not this home."
- **Real photos win:** order is the visitor's own Snap photo, then your photo from `public/images/homes/`, then a stock photo, then the drawing (`chooseCover`, tested)
- **Lazy loading:** every cover photo has `loading="lazy"`. In the Map list on a phone, photos far down the list were not downloaded. A visitor only pays for the photos on the screens they scroll to: about one per three houses, roughly 165 KB each
- Tests added: the files exist and are under 200 KB, share is 30 to 37%, same home same photo, every photo used, duplexes never get one, real photos beat samples
- **Not done or not checked:** the stock photos are not screened by software (looked at by eye only); map pins do not use photos; a few photos show a small house number or sign too small to read at normal size (the "214" on the green Queen Anne, "30" on the autumn one); the photographers' names come from each Pexels page and are not verified beyond that

## UI polish Part D (done and pushed Nov 23)
Parts A to C kept. Checked at 390 and 1280 px, light and dark; 130 tests pass, build passes.
- **Appearance setting:** Auto / Light / Dark is only on Profile, Settings, "Appearance" (with a line "Auto follows your device's light or dark setting"). It was also on the welcome screen; removed there. Auto is the default for new visitors. Saved choice, `theme_changed` event and screen-reader label kept. `ARCHITECTURE.md` needed no change (it never mentioned where the switch is)
- **Top screen on laptops (1024 px and wider):** Home of the week full width, then Hot this week and Top rated side by side. Phones stay one column

## UI polish Part E (Nov 23, pushed)
Parts A to D kept. Checked at 390 and 1280 px, light and dark; 132 tests pass, build passes, no sideways scroll.
- **Profile lists:** My comments and Recent activity show the latest 5 with "See all" (only when there are more than 5). `#/profile/comments` and `#/profile/activity` list everything newest first, grouped under Today / Yesterday / dated headings, 20 at a time with "Show more", and "Back to Profile" at the top
- **Profile on laptops (1024 px and up):** stats row across the top, then two columns. Left: My comments, Recent activity. Right: Badges, Settings (Appearance, Surfer name, Product numbers with View stats). Credits and Demo run full width underneath. Phones stay one column
- **Deleted** `src/screens/ComingSoon.jsx` (unused); `ARCHITECTURE.md` updated (screens, components, Profile row)
- **Welcome photo:** now a green and yellow Queen Anne style Victorian (Pexels, Bryce Carithers), picked by Ryan from 3 options (a Craftsman and another Victorian were the others). The banner is taller (230 px, was 170). The old sidewalk photo stays on the Profile "No comments yet" picture. There are now 3 stock photos, all credited on the photo and in Credits on Profile
- New tests: date grouping, and the activity list with no limit

### Wasted space on a 1280 px laptop (ideas only, nothing built)
1. **Snap a house:** two buttons at the top and the rest of the screen empty. Idea: a drop zone plus a "your snaps" strip and a short tips panel on the right
2. **Home page:** one 528 px column with 350 px of empty on each side. Idea: picture and rating on the left (sticky), comments on the right
3. **Welcome screen:** 420 px form in the middle of a wide page. Idea: big house photo on the left half, form on the right
4. **Stats:** one narrow column that scrolls. Idea: the week tiles on the left, the event table on the right
5. **Top, Home of the week:** the card is 1,128 px wide with a 210 px picture. Idea: picture left, text right, so the card is about 120 px shorter
6. **Profile:** the right column ends well before the left. Idea: move Credits into it
7. **Map list pane:** search, three chips and the style menu take three rows. Idea: one row of chips and a smaller menu, so more homes show
8. **Surf:** when the guide is closed the card sits alone. Fine as is; if wanted, an "up next" strip of 3 small houses
## Handoff docs (done Nov 23)
A new engineer, or their AI assistant, can start from the README and be productive without Ryan:
- `docs/ARCHITECTURE.md`: what each folder and key file does, data flow (with a Mermaid diagram that GitHub draws), where each feature lives, the data shapes that are the contract (`homes.json`, `hs.*` keys, events, IndexedDB), and "Rebuilding it elsewhere"
- `docs/CONTRIBUTING.md`: install, run, test, build; branch and pull request steps; the project rules; reading order (README, STATUS, ARCHITECTURE, PRD and acceptance criteria, DECISIONS)
- README has a "For engineers" section linking both
- Short "why" comments added in 5 files (no code changed, 42 comment lines): `MapScreen.jsx` (canvas pins and the private Leaflet methods), `moderation.js` (the 5-step check and why rules), `HomePage.jsx` (why `key={id}`, sample vs real comments), `useStoredState.js`, `homeStats.js` (the crown rule)
- The Mermaid block was checked with Mermaid's own parser (valid flowchart); the doc links and file paths were checked to exist
- **Keep these two docs current:** when a data shape, storage key, event or feature location changes, update the matching table in `ARCHITECTURE.md`


## UI polish Part A (done and pushed Nov 23)
Target: WCAG 2.2 AA (PRD Accessibility). Checked by hand-driven headless Edge at 390 and 1280 px, light and dark: every tap target 44 px or more, every control has a name, no text under 4.5:1, no sideways scroll, Tab order and focus ring on every stop.
- Tap targets 44 px: demo note close, "Try this" toggle and close, map card close, chips, buttons, comment actions, tabs, map zoom buttons
- Map pins differ by shape: hollow circle (unrated), circle (under 3.5), square (3.5 to 4.4), star (4.5+), diamond with crown (top of the week), flame badge (hot). Legend on the map (replaced in Part H by filter chips)
- Screen readers: stars "Rate 4 of 5 stars" plus "You rated this 4 of 5"; Like, Reply, Edit, Delete and Close have names; house drawings say "Illustration of a Craftsman-era duplex, built 1924"; map has a region label pointing to the List
- Keyboard: 3 px focus ring, "Skip to content" link, tab bar comes before the page in the code so Tab order matches the laptop layout; laptop demo note shrinks to an "i" button after 5 seconds
- Blocked comment: focus moves to the message, with a "Why?" line naming house rule 1
- Reduced motion: transitions off and map zoom animation off when the device asks
- Contrast fixes: darker secondary text, darker gold (text and stars), a stronger border color for inputs and buttons (3:1), karma pill color; empty stars are outlines
- Tests: 114 pass (new: contrast of every color pair in both themes, labels, pin shapes, legend, "Why?" text)

**Not yet done or not checked (say so in the case study):** screen reader run (VoiceOver, NVDA); 200% zoom by eye (only 390 px width checked); map pins are not keyboard-reachable (the List view is the full alternative); pin colors against map tiles not measured; focus does not move to the page heading after a screen change; the phone map toolbar takes about a quarter of the screen now that chips are 44 px (candidate for Part B); automated scanner (axe) not run.

## UI polish Part B (done and pushed Nov 23)
Everything from Part A kept (44 px targets, labels, contrast, focus ring, pin shapes). Logo drawing unchanged. Re-audited at 320, 390, 640 (about 200% zoom of a laptop window) and 1280 px, light and dark: no small targets, unnamed controls, low-contrast text, off-screen controls or sideways scroll.
- Logo is a real link, "House Surfer, home", 44 px tall, with hover and focus styles; goes to Surf from any page (not a link on the sign-up screen)
- Buttons: three styles (primary, secondary, quiet) plus one icon-only circle button; one corner radius scale (8 small, 12 controls and chips, 16 cards; circles stay round)
- One icon set (2 px line, round ends): the old text glyphs (x, down arrow, up arrow, back arrow, check, lock) are now icons; profile picture is an outline house
- Phone map toolbar: search and Map/List share one row, filters are one row that scrolls sideways (the count scrolls with them); about 12% of the screen instead of about 25%
- Type scale (24 screen title, 18 section title, 16 card title, 14 body, 12.5 small) and spacing scale (4, 8, 12, 16, 24) as tokens; every screen now has a real h1 (Surf and Map keep theirs hidden for screen readers); in-text links use the brand color
- Bug fixed on the way: on phones the Map screen's search box sat under the app bar because the map ignored the demo strip above it
- Tests: 117 pass (new: radius scale, icon line weight, three button styles)

**Still open for polish:** screen reader run, axe scan, real 200% zoom on a laptop browser (checked by narrow window width instead), map pin contrast against tiles.

## UI polish Part C (done and pushed Nov 23)
Parts A and B kept (re-audited at 320, 390, 1024 and 1280 px, light and dark: no small targets, unnamed controls, low contrast, off-screen controls or sideways scroll).
- **Surf on laptops (1024 px and wider):** the house card is bigger (764 px wide, 400 px tall picture) with the "Try this" guide as a panel on its right; if the guide is dismissed the card centers. On phones the guide stays a small card above the house that you can collapse
- **Stock photos (2, Pexels, free to use, credited):** a hero on the welcome screen and pictures on empty states (Profile "No comments yet", Top "No top homes yet", Surf "You've surfed them all"). Credit text sits on each photo and links are in a new Credits section on Profile. Never shown on a home or address (a test checks the files live in `public/images/mood/`)
- **Richer house drawings:** 6 shape families (new: colonial for late-century homes), 3 or 4 roof/porch variants each, 8 color palettes per era, chimneys, shutters, mirrored layouts, trees (bush, round, pine, tall), picket fences, flower beds, clouds; windows glow warm in dark mode. Same home always gets the same drawing. Tests check variety (600+ distinct looks across 720 homes)
- **Surf flow:** a home opened from Surf has a "Next house" button next to Back. After a rating or comment saves, a "Saved" bar with "Next house" appears at the bottom of the screen. Next house opens the next house's page (top of page, focus on its title) and logs `home_viewed` with source `feed`. It replaces the history entry, so Back still goes straight to Surf, which shows the house you got to
- **Own photos folder ready:** `public/images/homes/` with a README and an empty `covers.json` (see below)
- Tests: 130 pass (new: house design variety, feed order and Next house, credits and sample-cover parsing)

**Not seen on screen yet:** the Top and Surf "surfed them all" empty states (the sample data fills Top, and the feed has 5,000+ homes). They use the same component as the Profile one, which was checked.

## Adding your own house photos (10 to 15 sample covers)
Do this when you have the photos. Nothing changes until `covers.json` lists a photo.
1. **Find each home's id.** Open the home in the app: the address bar ends with the id, like `#/home/055c5ad4`
2. **Photo rules:** taken by you from a public sidewalk. No people, no license plates, no close-up house numbers. No listing photos and no stock photos (CLAUDE.md rule 4)
3. **Remove location data** from each file: right-click it, Properties, Details tab, "Remove Properties and Personal Information", "Create a copy with all possible properties removed"
4. **Shrink it** to about 1200 px wide and under about 250 KB (Paint: Resize, then Save as JPEG)
5. **Save it** in `public/images/homes/` named by the id, for example `055c5ad4.jpg`
6. **List it** in `public/images/homes/covers.json`: `{ "055c5ad4": { "file": "055c5ad4.jpg" }, "1a2b3c4d": { "file": "1a2b3c4d.jpg" } }`
7. Run `npm run dev`, open that home, check it, then commit. A photo a visitor snaps of the same home takes priority over your sample cover

## UI polish ideas (original list, all five done in Part A)
1. **Bigger tap targets:** the close buttons on the demo note and "Try this" card are about 28 px; bring every control to 44 px, and make the tiny ▾ on "Try this" larger.
2. **Pins that differ by shape, not only color:** hollow circle, filled circle, diamond and so on, so color-blind visitors can read the map (PRD Accessibility).
3. **Screen-reader labels:** stars read "Rate 4 of 5 stars", icon buttons get names, house drawings get a one-line description.
4. **Quieter demo note on laptops:** the bottom-left pill covers a little of the list; shrink it to an "i" icon after a few seconds.
5. **Better blocked-comment moment:** move focus to the message so screen readers read it, and add a short "Why?" line that explains the house rule.

## Product decisions, Nov 25 (docs only, pushed)
Written into `docs/01-prd.md` (requirements table, V2, Future ideas, Risks, Open questions) and `docs/DECISIONS.md`:
- **Profile pictures:** 8 built-in house avatars in V1 and the demo; about 20 in V2; photo upload is a later V2 item, not planned for the demo (needs image moderation, safe storage, size limits, a report path and a check against the anonymous-handle rule)
- **Karma:** the name stays for now and karma is private (others never see it). Idea only: spend karma on "super likes"
- **Badges:** earned automatically; V2 features one badge next to a username and a username card shows earned badges only. Crowd Favorite and Surfer Elite need other users, so they stay locked in the demo. Idea only: Surfer Elite color by year ("Elite '27")
- **Open question removed:** "What should karma be called?" (also "Which badges make the first set?" is closed: six built). New open question: which image moderation approach, if upload is ever built
- The featured badge and the username card are not in the demo; nothing in `src/` changed

## Open questions
- Which image moderation approach for profile photos, if upload is ever built? (later V2)
- ~~Which neighborhood is second?~~ Magnolia and Fremont added Dec 8. Which one is fourth? (Four is where the scaling work in the PRD starts to matter)
- Moderation word lists are a starter set. Does Ryan want to review `src/lib/moderation-words.js` before the demo goes out?

## Known loose ends
- Likes received stay 0 in single-player; sample-comment likes must be dropped in V2
- Moderation is rules only: it misses clever wording and can block a harmless comment (for example "man cave", "the people's choice"). Stated up front in the case study; V2 adds an AI check
- **iPhone test of Snap a house is pending** (see Phase). It has only been tested in headless Edge (with a fake camera file and fake location). Things only a real phone can show: the camera sheet, the location prompt, HEIC photos from the library
- Photos are not screened by software, only by the visitor's "no people or license plates" confirm. V2 adds an AI photo check
- The Snap "Use a sample photo" button still makes a drawing in code (labeled "Sample drawing"). Separately, about 1 in 3 single-family homes show a stock sample photo as their cover (Part F)
- Snap covers show on the feed, home page, list and Top, but map pins do not use photos
- Top lists are capped at 10 rows with "Show more" so a long page of 5,000+ homes never renders at once
- Tests: `npm test` covers moderation, the event log and stats, the Profile lists (my comments, activity, relative times, badges), the Snap helpers (shrink size, nearest 5, address search) and the Top lists (gold rule, hot order, home of the week, empty data). Everything else is checked by hand in headless Edge at phone (390 px) and laptop (1280 px) sizes
