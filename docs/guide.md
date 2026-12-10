# How to Use Quota HUD for Gemini

Everything you need to know—explained in plain English, with no technical jargon.

## 1. What Does This Extension Do?

Google Gemini gives you two usage limits that refresh over time: a **short-term limit** (every 5 hours) and a **weekly limit**. Normally, you have to leave your chat and open Gemini's Usage settings page to see how much you have left.

**Quota HUD for Gemini** puts two thin, curved progress bars directly onto the left and right edges of the *"Ask Gemini"* typing box so you can see your remaining allowance at a glance—without blocking your screen or slowing down your browser.

> **Good to know:** This extension only works on `gemini.google.com` and keeps all information strictly on your own computer. Nothing is ever sent to any outside server.

## 2. How to Install (Choose Either Method)

### Option A: Chrome Web Store (Recommended — 1 Click)

1. Open the **[Quota HUD for Gemini Chrome Web Store page](https://chromewebstore.google.com/detail/quota-hud-for-gemini/occnigndainjgdeceeolfginneecllkj?utm_source=website&utm_medium=guide&utm_campaign=install_step)**.
2. Click **Add to Chrome** (works on Google Chrome, Microsoft Edge, and Brave) and open [gemini.google.com](https://gemini.google.com/app).

### Option B: 1-Click Userscript (Tampermonkey / Violentmonkey — Any Browser)

This is the **Userscript edition** (separate from the Chrome Web Store extension). It works on **Chrome, Firefox, Edge, Safari, and Brave** and updates automatically.

1. Install **[Tampermonkey](https://www.tampermonkey.net/)** or **[Violentmonkey](https://violentmonkey.github.io/)** in your browser.
2. Click **[quota-hud-for-gemini.user.js](https://apintocr.github.io/Quota-HUD-for-Gemini/quota-hud-for-gemini.user.js)** and click **Install**.
3. Open [gemini.google.com](https://gemini.google.com/app).

### Option C: Manual Chrome Extension (Load Unpacked)

1. **Download the file:** Go to the [GitHub Releases page](https://github.com/apintocr/Quota-HUD-for-Gemini/releases) and click `quota-hud-for-gemini-v1.0.0.zip` to download it.
2. **Unzip (extract) the folder:** Right-click the downloaded `.zip` file and choose **Extract All...** (on Windows) or double-click it (on Mac). Save the extracted folder somewhere you won't accidentally delete it, like your Documents folder.
3. **Open Chrome's Extensions page:** Open a new tab in Google Chrome, type `chrome://extensions` in the address bar, and press **Enter**.
4. **Turn on Developer mode:** In the top-right corner of the Extensions page, click the switch labeled **Developer mode** so it turns blue/on.
5. **Load the folder:** Click the **Load unpacked** button in the top-left corner, choose the extracted folder (the one that has `manifest.json` inside it), and open [gemini.google.com](https://gemini.google.com/app).

## 3. How to Read the Bars & Tooltip

Once installed, open [Gemini](https://gemini.google.com/app) and look at the rounded typing box at the bottom of the screen:

- **Left Curved Bar (Blue by default):** Shows your **5-hour usage limit**. By default, the number next to it (for example, `62%`) tells you how much you have **left** to use before the 5-hour timer resets.
- **Right Curved Bar (Orange by default):** Shows your **Weekly usage limit**. The number next to it (for example, `14%`) tells you how much weekly allowance remains.

![Point your mouse over either curved edge to open the info box showing both limits and when they reset.](assets/screenshot-1-tooltip.png)

> **Hover for exact reset times:** Move your mouse over either the left or right curved edge of the typing box. A small dark card pops up showing both percentages and the exact countdown (for example, *"Resets in 2h 14m"*).

## 4. Customizing Colors, Labels & Settings

To open settings:
- **Chrome Extension:** Click the **Extensions** puzzle-piece icon in the top-right corner of Chrome, then click **Quota HUD for Gemini** (you can also click the little **pin** icon next to it so it stays visible in your toolbar).
- **Userscript (Tampermonkey / Violentmonkey):** While on `gemini.google.com`, click your Userscript manager icon in the browser toolbar and choose **⚙ Quota HUD Settings**.

![All 3 settings tabs (General, Theme, and Advanced) update your Gemini page live—no page refresh needed.](assets/screenshot-3-popup.png)

### General Tab

- **Show curved bars:** Turn the colored arcs on or off.
- **Show percentage numbers:** Show or hide the small `62%` / `14%` numbers outside the typing box.
- **Show reset countdowns on screen:** Display the reset time next to the bars even without hovering.
- **Show active account badge:** Display which Google account is currently being tracked.
- **Label size:** Choose Small (`10px`), Medium (`12px`), or Large (`14px`) text.

### Theme Tab

- **Appearance:** Keep **Auto** to match Gemini's Light or Dark mode automatically, or force Light or Dark.
- **Color Theme:** Pick between **Classic** (Blue & Orange), **Forest** (Green & Purple), **Coral** (Cyan & Rose), or **Mono** (clean grayscale).
- **High Contrast:** Makes the bars and text sharper and easier to read.

### Advanced Tab

- **Display Mode:** Switch between **Remaining %** (how much you have left, default) and **Used %** (how much you have spent).
- **Account Selection:** Keep **Auto** to follow whichever tab is open, or pick a specific Google account.
- **Sync Settings:** Saves your theme and preferences across your Chrome browsers if you are signed into Chrome.
- **Changelog link (bottom):** Click `v1.0.0 · Changelog` at the bottom of the popup anytime to see what's new.

## 5. Using Multiple Google Accounts

If you sign into more than one Google account in Chrome (for example, a personal account and a work account), Gemini uses web addresses ending in `/u/0`, `/u/1`, and so on.

**Quota HUD for Gemini** detects which account you are using in that tab automatically and keeps each account's numbers separate. You can also lock the display to a specific account in the **Advanced** tab.

## 6. Common Questions

### Why do the bars say "--" instead of a percentage?

Free Google accounts—or accounts where Google hasn't turned on usage meters yet—don't have quota numbers on Gemini's Usage page. When no quota numbers are available, the extension shows `--`. Also, if you just installed it, refresh your Gemini tab once.

### I can't find the extension icon in Chrome.

Click the **puzzle-piece icon** in the top-right corner of Chrome (next to the address bar). Find **Quota HUD for Gemini** in the list and click the **pin icon** to keep it on your toolbar.

### Does it update in real time without slowing down my computer?

Yes. It only checks your quota when you open Gemini, finish sending a prompt, switch back to the tab, or open the popup. It never runs background timers when Gemini is closed.

### Can anyone else see my chats or account info?

No. Everything runs 100% locally inside your browser. It never reads your chat messages and never sends any data to external servers. See our [Privacy Policy](privacy.md) for details.
