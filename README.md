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
## Installation

### Chrome / Edge / Brave / Opera (Chromium)
1. Download this repository as a ZIP archive and extract it (or run `git clone`).
2. Open `chrome://extensions/` in your browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder.

### Firefox / Waterfox (Gecko)
1. Zip the extension files (`manifest.json`, `content.js`, `styles.css`) directly into a `.zip` or `.xpi` file (make sure `manifest.json` is at the root of the archive, not inside a subfolder).
2. Open `about:debugging#/runtime/this-firefox` (or `about:addons` in Waterfox/Firefox Developer Edition with signature checks disabled).
3. Click **Load Temporary Add-on...** and select `manifest.json` or the packaged archive.

## Usage
1. Open [Google AI Studio](https://aistudio.google.com).
2. A floating button **`⚡ Unload old (keep 3)`** will appear in the bottom-right corner.
3. Click it once your chat gets long to detach all messages except the last 3.
4. Click **`👁 Restore hidden (N)`** at any time to bring all hidden messages back into the DOM.

> **Note:** Unloading messages only affects local browser rendering. Your full conversation history remains intact in Google AI Studio's context window and state.

## Customization
To change the number of visible messages, edit the `KEEP_COUNT` constant at the top of `content.js`:
const KEEP_COUNT = **3**;

## Contributing
Pull requests and issues are welcome. If Google AI Studio updates its internal DOM structure (e.g., renaming `ms-chat-turn`), feel free to open an issue or submit a fix.

## License
This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---
*The formatting and appearance of the description have been improved using AI.*
