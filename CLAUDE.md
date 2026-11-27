# Portfolio för Windows-program

Live: https://thermoptic.github.io – publiceras av GitHub Pages från `main` i https://github.com/Thermoptic/Thermoptic.github.io.

## Struktur
- Statisk sida: bara `index.html` (inline CSS, ingen build, inget ramverk) plus `icon-thelastfolder.png`, `icon-hide-icons-plus.png` och `icon-tr3wave.svg` i rotmappen.
- Testa genom att öppna `index.html` direkt i webbläsaren.

## Design
- Filträd i stil med en mappstruktur: lodrät linje till vänster med raka, lika långa 2 px-grenlinjer (`.program::before`) till varje program.
- Typsnitt: JetBrains Mono, vikt 300, från Google Fonts.
- Färger i `:root` (`--ink`, `--muted`, `--line`, `--bg`).
- Ska fungera på mobil (brytpunkt 760 px).
- Varje program är en `<section class="program">` med: ikon (64x64, mobil 48x48), rubrik "Namn/", rad 1 `repo.github` (länk) + version och datum, rad 2 nedladdningslänk med pilikon + beskrivning som börjar med "# ".
- Footern länkar till https://github.com/Thermoptic.

## Program just nu
TheLastFolder, HotlineJump, tr3wave, Hide-Icons-Plus.
- Ikonerna är kopior av bilden högst upp i varje programs README.
- HotlineJump har ingen README-ikon än, så den har en inbäddad SVG-pixelikon.
- Hide-Icons-Plus-ikonen använder `image-rendering: pixelated` (klassen `.px`).

## Känd status som behöver fixas senare
- HotlineJump och tr3wave har inga releaser: version/datum är platshållare och .exe-länkarna är `#`.
- HotlineJump har inget GitHub-repo än: dess repo.github-länk är `#`.
- tr3wave är ett privat repo: repo.github-länken ger 404 för besökare. Loggan (`icon-tr3wave.svg`) är kopierad från `tr3wave/assets/logo/popamp.svg`.
- Filnamnen `TheLastFolder.exe`, `tr3wave.exe` och `HideIconsPlus.exe` är gissade och ska matcha de riktiga filerna i varje release.
- TheLastFolder och Hide-Icons-Plus länkar till `.../releases/latest`. Versionsraderna (v0.4.0 · 2026-11-23 och v1.9.0 · 2026-11-26) är hämtade från deras riktiga releaser.

## Regler
- Håll det en enda `index.html` utan build-steg.
- Behåll den tunna monospace-stilen och de raka grenlinjerna.
- Fråga innan du ändrar designen eller pushar saker som inte är användarens egna ändringar.
- Pusha till `main` först när användaren säger till.
