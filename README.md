# Google AI Studio Lag Fix

Lightweight and zero-dependency browser extension (Manifest V3) built to eliminate UI lag, typing delays, and browser freezes in **Google AI Studio** during long conversations (200k+ tokens).

## Why This Exists
Google AI Studio runs on Angular and keeps every message node (`ms-chat-turn`) mounted in the active DOM tree. Once a conversation grows past a few dozen turns or reaches hundreds of thousands of tokens, every keystroke triggers expensive layout recalculations and style reflows.

**AI Studio Lag Fixer** solves this by detaching older message nodes from the DOM while preserving them in memory, leaving only the **3 most recent turns** rendered on screen.

## Features
- **One-Click DOM Unloading:** Removes older `ms-chat-turn` elements from the active DOM, keeping only the latest **3** messages visible.
- **Instant Restore:** Re-inserts all detached messages back into their exact original positions with a single click whenever you need to review earlier context.
- **CSS Reflow Reduction:** Disables CSS transitions and animations inside chat turns and prompt inputs to minimize main-thread overhead.
- **Zero External Requests:** Runs 100% locally in your browser with no analytics, tracking, or background network calls.

## Project Structure
```text
├── manifest.json   # Extension configuration (Manifest V3, Chromium & Gecko compatible)
├── content.js      # DOM detachment and restoration logic (KEEP_COUNT = 3)
├── styles.css      # Floating button styling and animation overrides
├── LICENSE         # Open-source license file
└── README.md       # Documentation
```
*The formatting and appearance of the description have been improved using AI
