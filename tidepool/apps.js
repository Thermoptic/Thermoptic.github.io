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
    id: 'marmalade',
    name: 'Marmalade',
    icon: 'icons/marmalade.svg',
    tagline: 'Clipboard history that sticks.',
    text: 'Marmalade keeps the last 200 things you copied in the menu bar. Click one, and it is ready to paste again. Text, links and images, all in one jar.',
    version: '1.2',
    date: 'December 2026',
    os: 'macOS 10.15 Catalina or later',
    cpu: 'Intel and Apple silicon',
    size: '3.8 MB',
    licence: 'MIT',
    github: 'https://github.com/Thermoptic',
    download: 'https://github.com/Thermoptic',
    features: ['Keeps the last 200 things you copied', 'Handles text, links and images', 'Finds old copies as you type', 'Pins the ones you use every day', 'Forgets everything when you ask it to'],
    news: [['1.2', 'Remembers images too.'], ['1.1', 'Pinned items stay at the top.'], ['1.0', 'First release.']],
    sample: true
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
