/*
  Your apps live here. Add a block, save, push: the app gets a place in the Dock,
  an icon on the desktop, a row in the Apps menu and a window of its own.

  Needed:    id, name, icon, tagline, text
  Optional:  version, date, os, cpu, size, licence, github, download,
             features (list), news (list of [version, what changed]),
             screenshots (list of image files), shotsNote (a line under them), sample (true = marked as a made-up app)

  Icons: square SVG or PNG with a transparent background, 512 px or larger, in icons/.
  Leave out the shadow on the ground: the page draws one under every icon.
*/
window.SITE = {
  name: 'Tidepool',
  owner: 'Thermoptic',
  github: 'https://github.com/Thermoptic',
  readme: [
    'Hello, and welcome to my desktop. I write small programs for the Mac, and this is where they live.',
    'Double-click an icon, or click one in the Dock, to see what it does and where to get it. Everything here moves: drag the windows, roll one into the Dock with the yellow button, and make the place your own in Settings.',
    'All the source code is on GitHub. If something breaks, tell me there.'
  ],
  // web links on the desktop, under Read Me; each opens in a new browser window or tab
  links: [
    { name: 'Thermapptic', url: 'https://thermoptic.github.io/', icon: 'icons/web.svg' }
  ]
};

window.APPS = [
  {
    id: 'loopce',
    name: 'LoopCE',
    icon: 'icons/loopce.png',
    tagline: 'Loop, for those of us still on Catalina.',
    text: 'Hold a key, move the pointer, and the window goes where you want it. LoopCE is an unofficial port of the window manager Loop, which needs macOS 13, to macOS 10.15, with a few extra toys. It is an early version, made and tried on macOS 11 and not yet tested on Catalina itself.',
    version: '0.10.2',
    date: 'December 2026',
    os: 'macOS 10.15 Catalina or later',
    cpu: 'Intel',
    licence: 'GNU GPL v3. Based on Loop 1.2.0 by Kai Azim and contributors',
    github: 'https://github.com/Thermoptic/LoopCE',
    download: 'https://github.com/Thermoptic/LoopCE/releases',
    features: ['Moves and resizes windows from a radial menu or the keyboard', 'Saves exact positions and sizes, in pixels or percent', 'Keeps a strip of the screen free from windows', 'Has eight animated themes for the radial menu', 'Can maximize into only the space that no other window covers', 'Exports and imports settings, keybinds and placements'],
    screenshots: ['pictures/loopce-keybinds.png', 'pictures/loopce-placements.png', 'pictures/loopce-themes.png']
  },
  {
    id: 'deskbar',
    name: 'DeskBar',
    icon: 'icons/deskbar.png',
    tagline: 'A Windows-style taskbar for macOS Catalina.',
    text: 'DeskBar - Catalina Edition puts a taskbar along the bottom of the screen, with a Start button, a button for every window, a system tray and a clock. It is a port of DeskBar by Rajesh Goli to macOS 10.15, with many additions of its own.',
    version: '0.7.0',
    date: 'December 2026',
    os: 'macOS 10.15 Catalina or later',
    cpu: 'Intel',
    size: '2.5 MB',
    licence: 'MIT. Based on DeskBar by Rajesh Goli',
    github: 'https://github.com/Thermoptic/DeskbarCatalina',
    download: 'https://github.com/Thermoptic/DeskbarCatalina/raw/main/releases/DeskBar-Catalina-Edition-v0.7.0.zip',
    features: ['A button for every window, with live previews', '11 themes and 4 layouts', 'A system tray with a sound panel and music controls', 'Fold-out widgets for screenshots, system load, commands and desktops', 'Quick Folders and a Downloads stack', 'Mouse shortcuts and an Option-Tab window switcher'],
    news: [['0.7.0', 'Porcelain themes, a sound panel, a desktops widget and new screenshot clicks.']],
    screenshots: ['pictures/deskbar-themes.png', 'pictures/deskbar-widgets.png']
  },
  {
    id: 'notfinderce',
    name: 'NotFinderCE',
    icon: 'icons/notfinderce.png',
    tagline: 'NotFinder, now on Catalina too.',
    text: 'NotFinderCE is my port of the file manager NotFinder by PendelinP. The original needs macOS 12 or later and has no support for Catalina, so I made a fork of it and ported it to macOS 10.15. Now it runs there too. There is no ready-made download yet, but the GitHub page shows how to build it.',
    version: '0.1.26',
    date: 'December 2026',
    os: 'macOS 10.15 Catalina',
    cpu: 'Intel',
    licence: 'MIT. A fork of NotFinder by Philipp Pendelin and contributors',
    github: 'https://github.com/Thermoptic/NotFinderCE',
    features: ['List, icon, column and gallery views', 'Tabs and split panes', 'Search, filtering and hidden files', 'Previews of images, PDFs, text and video', 'Copy, rename and move, with undo', 'Open With and Quick Look rebuilt for Catalina', 'A new Toggle Full Screen command (⌃⌘F)'],
    screenshots: ['pictures/notfinderce-list.png', 'pictures/notfinderce-palette.png'],
    shotsNote: 'The pictures show the original NotFinder.'
  }
];
