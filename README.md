# ⚡ AI Studio Lag Fix

A lightweight, zero-dependency browser extension and userscript that eliminates UI lag in long **Google AI Studio** conversations by hiding older chat turns from the DOM layout and disabling heavy CSS transitions.

## Features
- **Auto-Hide Mode:** Automatically hides older messages as new responses stream in.
- **Adjustable History Limit:** Keep between `1` and `50` recent messages visible (`3` by default).
- **SPA-Aware:** Automatically resets state when switching between chats without a page reload.
- **Collapsible Floating Pill:** Minimizes to a single `⚡` button and adapts to mobile screens.
- **Cross-Platform:** Works on Windows, Linux, macOS, Android, and iOS.

---

## Installation

Download the latest release files from the [Releases](../../releases) page.

### Chromium Browsers (Windows, Linux, macOS)
*Supported: Chrome, Edge, Brave, Opera, Vivaldi, Yandex Browser, Arc.*
1. Download `ai-studio-lag-fix-vX.X.X-chromium.zip` and extract it (or drag the `.zip` directly).
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder (or drop the `.zip` onto the page).

### Firefox & Gecko Browsers (Windows, Linux, macOS)
*Supported: Waterfox, LibreWolf, Floorp, Zen Browser, Firefox Developer Edition / Nightly.*
1. Open `about:config`, search for `xpinstall.signatures.required`, and set it to `false`.
2. Download `ai-studio-lag-fix-vX.X.X-gecko.xpi` and drag it into the browser window.

*(For standard Release Firefox: open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → select the `.xpi` file).*

### Android
* **Firefox / Mull / Iceraven:**
  1. Go to **Settings → About Firefox** and tap the logo 5 times to enable Developer Mode.
  2. Go back to **Settings → Install extension from file** and select `ai-studio-lag-fix-vX.X.X-gecko.xpi`.
* **Kiwi Browser / Edge Canary:**
  1. Open **Extensions**, enable **Developer mode**, tap **+ (from .zip/.crx/.user.js)**, and select `ai-studio-lag-fix-vX.X.X-chromium.zip`.

### iOS / iPadOS (Safari)
1. Install the free **Userscripts** (or **Stay**) extension from the App Store.
2. Download `ai-studio-lag-fix.user.js` and place it into your Userscripts folder in the **Files** app.
3. Enable the extension in **Settings → Safari → Extensions** and allow access to `aistudio.google.com`.

---

## Building from Source

Run the PowerShell build script on Windows:
```powershell
.\build.ps1
```
This generates the `.zip`, `.xpi`, and `.user.js` artifacts inside the `dist/` directory.
