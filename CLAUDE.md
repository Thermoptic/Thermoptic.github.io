# Portfolio för Windows-program

Live: https://thermoptic.github.io – publiceras av GitHub Pages från `main` i https://github.com/Thermoptic/Thermoptic.github.io.

## Struktur
- Statisk sida: bara `index.html` (inline CSS, ingen build, inget ramverk) plus `icon-thelastfolder.png`, `icon-hotlinedirectory.png`, `icon-hide-icons-plus.png`, `icon-tr3wave.png` och `icon-tidytiles.png` i rotmappen. Mappen `tr3wave/` är tr3waves egen produktsida (egen session, rör den inte härifrån).. Mappen `catalina/` är en fristående guide ("Speed up Catalina", engelska/svenska) för att optimera en gammal iMac med macOS Catalina; den länkas inte från portfolion.
- Testa genom att öppna `index.html` direkt i webbläsaren.

## Design
- Filträd i stil med en mappstruktur: lodrät linje till vänster med raka, lika långa 2 px-grenlinjer (`.program::before`) till varje program.
- Typsnitt: JetBrains Mono, vikt 300, från Google Fonts.
- Färger i `:root` (`--ink`, `--muted`, `--line`, `--bg`).
- Ska fungera på mobil (brytpunkt 760 px).
- Varje program är en `<section class="program">` med: ikon (64x64, mobil 48x48), rubrik "Namn/", rad 1 `repo.github` (länk) + version och datum, rad 2 nedladdningslänk med pilikon + beskrivning som börjar med "# ".
- Footern länkar till https://github.com/Thermoptic.
- Hover-effekt: när man håller musen över ett programs ikon/rubrik/text skrivs en kort slogan fram som med ett tangentbord (`data-slogan` på `<section>`, `.slogan` efter `<h2>`, litet inbäddat `<script>`). Den stannar kvar tills sidan laddas om.

- Versionsrad: `data-repo` på varje `<section>`; ett inbäddat skript hämtar senaste releasen från GitHubs API (`/releases`, inkl. prereleases, cache 1 h i localStorage) och skriver över `.ver` och `.date`. Den statiska texten i HTML är reserv (privata repon som HotlineDirectory ger 404 och behåller den).

## Program just nu
TheLastFolder, HotlineDirectory, Hide-Icons-Plus, tr3wave och TidyTiles (längst ner).
- Ikonerna är kopior av bilden högst upp i varje programs README. HotlineDirectory-ikonen kommer från `Icons/bubblegum_ikoner/bubblegum_64x64_4x.png` i dess repo.
- HotlineDirectory-, Hide-Icons-Plus-, tr3wave- och TidyTiles-ikonerna använder `image-rendering: pixelated` (klassen `.px`).

## Känd status som behöver fixas senare
- TidyTiles: publikt repo med riktiga releaser (v0.2.1 · 2026-12-06). Releasen är en zip (`TidyTiles-<ver>-x64.zip`), därför heter länken `TidyTiles.zip` och pekar på `/releases`.
- tr3wave: repot https://github.com/Thermoptic/tr3wave är privat (404 för besökare) och har inga releaser; v0.1.0 · 2026-12-01 och `tr3wave.exe` är platshållare/gissade. Produktsidan https://thermoptic.github.io/tr3wave/ är publik och länkas i beskrivningen.
- HotlineDirectory har inga releaser: version/datum (v0.4.1 · 2026-11-28) är platshållare och .exe-länken är `#`.
- HotlineDirectory är ett privat repo: repo.github-länken ger 404 för besökare. Beskrivningen är den gamla HotlineJump-texten.
- Filnamnen `TheLastFolder.exe`, `HotlineDirectory.exe` och `HideIconsPlus.exe` är gissade och ska matcha de riktiga filerna i varje release.
- TheLastFolder och Hide-Icons-Plus länkar till `.../releases` (alla tre exe-länkar går till respektive releases-sida). Versionsraderna (v0.4.0 · 2026-11-23 och v1.9.0 · 2026-11-26) är hämtade från deras riktiga releaser.

## Regler
- Håll det en enda `index.html` utan build-steg.
- Behåll den tunna monospace-stilen och de raka grenlinjerna.
- Fråga innan du ändrar designen eller pushar saker som inte är användarens egna ändringar.
- Pusha till `main` först när användaren säger till.
