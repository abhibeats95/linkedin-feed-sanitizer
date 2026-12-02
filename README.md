# LinkedIn Feed Hider

A small Chrome / Edge extension with a persistent on/off switch. Enabled by default.
Hides home-feed posts, promoted posts, LinkedIn News, sorting controls and loading placeholders.
Keeps the post composer, navigation, other sidebar cards, messaging and individual post pages available.
Supports the current LinkedIn layout and includes selectors for the classic layout.

## What it does

- **On:** hides the scrolling home feed, including promoted posts, and the LinkedIn News card.
- **Off:** restores those sections immediately in open LinkedIn tabs.
- Remembers your choice locally across page reloads and browser sessions.
- Applies to home-feed routes, including For you and Network/Following.
- Leaves your post composer, profile, jobs, network, messaging and individual post pages available.

This changes what is displayed in your browser. It does not delete posts, unfollow
people, or change your LinkedIn account settings. Sidebar games and other sidebar
cards remain visible. LinkedIn may still load hidden content in the background.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder in this project.
4. Reload any LinkedIn tabs that were already open.
5. Open **LinkedIn Feed Hider** from the browser's Extensions menu. Use **Hide feed & news** to toggle it.

No build step or dependencies. Keep the folder in place while the extension is installed.
The only permission is extension storage, plus a content script limited to `https://www.linkedin.com/*`.
There are no analytics, network requests or external scripts; only the on/off preference is stored locally.

## Updating an installed copy

After pulling or downloading updated files, open the browser's extensions page,
click **Reload** on LinkedIn Feed Hider, then refresh your LinkedIn tabs.

## Verify

Run `npm test` for route, navigation, storage-update and failure checks.
The automated tests cover the extension logic with simulated browser APIs;
they do not prove that selectors still match every live LinkedIn layout.
Live installed-extension verification is pending.
For browser verification: confirm posts disappear when on, return immediately when off,
and the choice persists after reopening the popup and reloading LinkedIn.
Visit a profile or individual post, then return home, to check navigation scoping.

LinkedIn can change its page structure. If posts reappear after a site update, check
`content.css` against the new feed container and composer markup.
