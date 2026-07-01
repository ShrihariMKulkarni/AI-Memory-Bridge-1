# AI Memory Bridge — Dev Context Sync (MVP)

A weekend-scope Chrome extension: pin key facts from ChatGPT, Claude, or Gemini,
tag them by project, and inject them into any of the three with one click.
Local-first (chrome.storage.local) — nothing leaves your browser in this version.

## Load it (unpacked, dev mode)

1. Open `chrome://extensions`
2. Toggle **Developer mode** (top right)
3. Click **Load unpacked**, select this `ai-memory-bridge` folder
4. Visit chatgpt.com, claude.ai, or gemini.google.com — a small 🧠 button
   appears bottom-right on each

## How to use

- **Save**: click 🧠 → the last exchange auto-fills the save box → add a
  project tag (e.g. `ecotrace`) → Save. Or select any text on the page,
  right-click → "Save selection to AI Memory Bridge".
- **Inject**: click 🧠 on any of the three sites → search → click "insert →"
  on a memory → it's typed into that site's input box, ready to send.
- **Manage everything**: click the extension icon in the toolbar for the
  full list — search, filter by project, pin, delete, export/import JSON.

## Files that matter if a site redesigns its UI

`shared/dom-utils.js` — `AMB_SELECTORS` holds the CSS selectors per platform
for the input box and the message turns. If ChatGPT/Claude/Gemini ship a
redesign and the widget stops finding text, this is the only file to fix.

## Known limitations (be upfront about these)

- **Manual, not automatic.** This MVP doesn't auto-extract facts with an
  LLM call — you choose what to save. That's a deliberate scope cut: it's
  more reliable, costs nothing to run, and avoids the "irrelevant context
  got injected" failure mode. Auto-extraction is a natural v2 (see below).
- **Selector-based scraping.** Reading the DOM to grab the last exchange
  will break when a site changes its markup. No official API exists for
  reading chat history on any of the three platforms.
- **Local only.** No cross-device sync yet — memories live in this browser's
  `chrome.storage.local`. Use Export/Import to move them manually for now.
- **`execCommand('insertText')`** is technically deprecated but still the
  most reliable way to insert text into contenteditable divs across sites
  without triggering their paste-sanitizers. Test on each site before relying
  on it heavily.

## Natural next steps, roughly in order of effort

1. **Auto-suggest on save** — when the panel opens, call a cheap model
   (e.g. Haiku) to suggest a 1-sentence memory + tag from the last exchange,
   pre-filling the box instead of dumping raw transcript text.
   See `anthropic_api_in_artifacts` pattern: a background.js fetch to
   `api.anthropic.com/v1/messages` with the exchange text.
2. **Cross-device sync** — swap `chrome.storage.local` for
   `chrome.storage.sync` (500 quota items, 8KB each — fine for facts, not
   full transcripts) or a small Supabase table if you want it on mobile too.
3. **Embeddings-based search** — replace `ambSearchRelevant`'s keyword
   overlap with a real vector search once you have >100 memories and
   keyword matching starts missing things.
4. **Auto-inject** — instead of requiring a click, detect when a new chat
   starts and silently prepend the top 1-2 relevant memories. Riskier
   (silent context injection can produce confusing answers if wrong), so
   ship manual-first and earn the right to automate.
