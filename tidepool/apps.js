/*
  Your apps live here. Add a block, save, push: the app gets a place in the Dock,
  an icon on the desktop, a row in the Apps menu and a window of its own.

  Needed:    id, name, icon, tagline, text
  Optional:  version, date, os, cpu, size, licence, github, download,
             features (list), news (list of [version, what changed]),
             screenshots (list of image files), sample (true = marked as a made-up app)

  Icons: square SVG or PNG with a transparent background, 512 px or larger, in icons/.
*/
window.SITE = {
  name: 'Tidepool',
  owner: 'Thermoptic',
  github: 'https://github.com/Thermoptic',
  readme: [
    'Hello, and welcome to my desktop. I write small programs for the Mac, and this is where they live.',
    'Double-click an icon, or click one in the Dock, to see what it does and where to get it. Everything here moves: drag the windows, roll one into the Dock with the yellow button, and make the place your own in Settings.',
    'All the source code is on GitHub. If something breaks, tell me there.'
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
    id: 'porthole',
    name: 'Porthole',
    icon: 'icons/porthole.svg',
    tagline: 'Keep an eye on another window.',
    text: 'Porthole cuts out a small, live, round view of any window and floats it above the rest. Watch the export finish while you get on with something else.',
    version: '0.9 beta',
    date: 'November 2026',
    os: 'macOS 11 Big Sur or later',
    cpu: 'Intel only, for now',
    size: '2.1 MB',
    licence: 'MIT',
    github: 'https://github.com/Thermoptic',
    download: 'https://github.com/Thermoptic',
    features: ['Shows any window, live and round', 'Stays on top of everything', 'Zooms with a scroll of the mouse', 'Fades when the pointer comes near', 'Closes with a double-click'],
    news: [['0.9 beta', 'Fades when the pointer comes near.'], ['0.8 beta', 'First public test.']],
    sample: true
  }
];
