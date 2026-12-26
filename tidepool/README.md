# Tidepool

A small Aqua-style desktop in the browser that shows my Mac apps. Plain HTML, CSS and JavaScript, no build step.

- **Add an app:** copy a block in `apps.js`, change the text, put its icon in `icons/` (without a ground shadow; the page draws one under every icon). The Dock, the desktop, the Apps menu and the window follow by themselves.
- **Add a web link to the desktop:** add a row to `links` at the top of `apps.js`.
- **Add a wallpaper:** add a row to `WALLPAPERS` in `wallpapers.js`.
- **Link straight to an app:** add its id to the address, as in `#loopce`.
- **See a full Dock:** add `?apps=12` to the address.
- **Try it on your own computer:** open `index.html` in a browser.
