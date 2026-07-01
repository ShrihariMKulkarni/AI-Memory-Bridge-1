# 🧠 AI Memory Bridge — Dev Context Sync

A Chrome extension that lets you save important facts from your ChatGPT, Claude,
or Gemini conversations, and reuse them in any of the three — without retyping
your project context every single time.

> Every "AI memory" tool right now auto-remembers everything about you silently,
> stores it in the cloud, and hopes you trust them. This one does the opposite:
> **you** choose what's worth remembering, it stays on your laptop, and you see
> exactly what gets added before it's sent.

---

## The problem this solves

You explain your project to ChatGPT. Then you switch to Claude for a different
task and have to explain the *whole thing again*. Then Gemini. Every AI tool
has its own separate memory — none of them talk to each other.

This extension gives you one shared, portable memory that works across all three.

---

## What it actually does (in plain terms)

Think of it like a personal sticky-note board that follows you between ChatGPT,
Claude, and Gemini:

1. You're chatting with an AI and it says something worth remembering — your
   tech stack, a decision you made, a constraint for your project.
2. You click the 🧠 button and save that as a **memory**, tagged with a project
   name (like `ecotrace` or `startup-bible`).
3. Next week you're in a *different* AI and need it to know that same thing —
   instead of retyping it, you search your memories and click "insert," and
   it gets typed straight into the chat box for you.

That's the whole idea. Nothing happens automatically or invisibly — you're
always the one deciding what gets saved and what gets reused.

---

## Installation (takes about 2 minutes)

This isn't on the Chrome Web Store yet, so you install it manually — this is
completely normal for a dev-mode extension and doesn't require any coding.

1. Download this repository:
   - Click the green **Code** button → **Download ZIP**, or
   - `git clone https://github.com/yourusername/ai-memory-bridge.git`
2. Unzip it somewhere you'll remember (e.g. Desktop).
3. Open Chrome and go to `chrome://extensions` in the address bar.
4. Turn on **Developer mode** — it's a toggle switch in the top-right corner.
5. Click **Load unpacked** (top-left).
6. Select the `ai-memory-bridge` folder you unzipped.
7. You should now see the 🧠 icon appear in your Chrome toolbar (you may need
   to click the puzzle-piece icon and pin it so it's always visible).

That's it — no account, no sign-up, no API key needed for the basic version.

---

## How to use it — step by step

### Saving a memory

1. Go to `chatgpt.com`, `claude.ai`, or `gemini.google.com` and have a normal
   conversation.
2. You'll see a small floating 🧠 button in the bottom-right corner of the page.
3. Click it. A panel opens with a text box already filled in with your most
   recent exchange.
4. Edit that text down to just the important part (e.g. "Using React Native +
   Node.js + PostgreSQL for EcoTrace, targeting India-specific emission data").
5. Type a short project tag, like `ecotrace`.
6. Click **📌 Save as memory**. Done — it's now stored in your browser.

You can also just **highlight any text on the page**, right-click, and choose
"Save selection to AI Memory Bridge" — quicker if you already know exactly
what you want to save.

### Reusing a memory in a different AI

1. Open a new chat in any of the three supported sites.
2. Click the 🧠 button again.
3. Scroll down to the search box and type a keyword (e.g. "ecotrace").
4. Your saved memories matching that keyword will show up.
5. Click **insert →** on the one you want — it gets typed directly into the
   message box. You can edit it before sending, just like anything you type
   yourself.

### Managing everything you've saved

Click the 🧠 icon in your **Chrome toolbar** (not the floating one on the
page) — this opens a full list of every memory you've saved, across all
three sites. From here you can:
- **Search** by keyword
- **Filter** by project tag
- **Pin** a memory (pinned ones always show up first when you search)
- **Delete** anything you don't need anymore

---

## "What is Export JSON / Import JSON? Do I need it?"

Short answer: **no, you don't need it for normal use.** It's just a backup
and transfer feature, and it's completely optional. Here's what it's actually
for:

- **Export JSON** = "make a backup file of everything I've saved." Clicking
  it downloads a file called `ai-memory-bridge-export.json` to your computer.
  Think of it like exporting your contacts from your phone — it's just a
  plain text file listing all your memories.
- **Import JSON** = "load memories from a backup file back into the
  extension." You'd use this if:
  - You reinstalled the extension and want your old memories back
  - You want to move your memories to a different computer
  - You want to share a set of memories with a teammate (e.g. hand them your
    project's context so they don't have to re-explain it to their own AI)

If you never click Export or Import, nothing breaks — your memories just live
safely in Chrome's local storage the whole time. It's there for when you need
a backup, not something you have to manage day-to-day.

**JSON** itself is just a simple, readable text format for storing data — you
can even open the exported file in Notepad and read your own memories as
plain text if you're curious.

---

## Why this is different from other "AI memory" tools

Most competing tools (Mem0/OpenMemory, Vity, MemSync, and others) work by
**automatically** reading everything you say to an AI, deciding what's
"important" with their own AI model, and quietly injecting it back into
future chats — often stored on their own servers.

This project deliberately does the opposite:

| | Most AI memory tools | AI Memory Bridge |
|---|---|---|
| What gets saved | Auto-detected by an AI, invisibly | Only what **you** choose to save |
| Where it's stored | Their cloud servers | Your browser, locally |
| What gets injected | Silently added to your prompt | You see it, can edit it, before sending |
| Account required | Usually yes | No |
| Cost | Often subscription/token-based | Free, open source |

It's built specifically for developers and builders juggling multiple
projects across multiple AI tools — not general "remember my favorite
restaurants" style personal assistants.

---

## Known limitations (being upfront)

- Currently supports ChatGPT, Claude, and Gemini web apps only.
- Saving is manual — nothing gets auto-extracted (this is intentional, see
  above, but it does mean you have to actually click save).
- No cross-device sync yet — memories live in one browser on one computer.
  Use Export/Import to move them manually in the meantime.
- If any of the three sites redesigns their page layout, the 🧠 button or
  auto-fill may temporarily break until the selectors are updated (see
  `shared/dom-utils.js` in the code — that's the one file that needs fixing
  when this happens).

---

## Roadmap

- [ ] Optional AI-assisted save suggestions (still opt-in, never automatic)
- [ ] Cross-device sync
- [ ] Smarter search (embeddings instead of keyword matching)
- [ ] Support for more AI platforms

---

## Contributing

Issues and pull requests welcome. If a site's layout changes and the
extension breaks, that's usually a one-line fix in `shared/dom-utils.js` —
a great first contribution.

## License

MIT
