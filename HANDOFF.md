# Handoff

Voor wie dit overneemt. Bijgewerkt: 2026-12-22.

## Stand

- **Live**: zie `VERSION`. Op de server op poort 8092. `cad2.makkers.net` werkt zodra mick de stap in
  `docs/VOOR-MICK.md` heeft gedaan.
- **Klaar**: engine, stijl, renderer, hele simulatie met tests en bots, het speelbare spel (titel, lift,
  ronde, resultaat, menu, handboek, geluid, bewaren), level 1, alle 22 collega's en bazen als model.
- **Bezig met**: level 2 en verder. Per level: vloer, meubels, golven, mini-game, nieuwe torens als model.

## Waar staat wat

- `src/sim/`: de regels. Geen browser, geen toeval buiten de zaadjes in de spelstand.
- `src/render/`: het beeld. `src/game/`: een ronde (invoer, beeld, HUD). `src/ui/`: schermen en HUD.
- `src/app/`: app, schermvolgorde (`flow.ts`), bewaren, beeldsnelheid. `src/audio/`: geluid en muziek.
- `art/blender/`: alle modellen in code. `server/`: relay (klaar), `mp` (komt nog).

## Volgende stappen

1. Modellen voor de andere 12 torens en de levels 2 tot en met 15, elk level een release.
2. Multiplayer (`server/mp`, netwerk-`Driver` naast `LocalDriver`), meta-shop, promotie.
3. Boss Rush en Endless in het menu, balansronde met bots.
4. Titelscherm met een eigen 3D-scene (reuzentoetsenbord), polish, telefoon.

## Hoe werk je hier

- `npm run dev` (5180), `npm run check`, `npx tsx tools/shot.ts uit.png "/?hour=17" 1440x810`.
- Spelen per script met beelden: `npx tsx tools/drive.ts 1440x810 uitmap "/?floor=1" "eval skip(200); wait 900; shot a"`.
  In dev staan `app`, `flow` en `skip(seconden, bot)` op `window`. `FREE=1` zet vsync uit: goed voor fps meten, slecht voor
  tijd (beelden komen dan in stoten).
- Modellen van dichtbij: `/tools/sheet.html?m=towers/coffee/420,people/chaser`.
- Modellen bouwen: `npx tsx tools/export-levels.ts`, daarna
  `blender -b --factory-startup --python art/blender/build.py -- people towers movers items level:1`
  (`--draft` voor snel kijken).
- Uitbrengen: `VERSION` en `CHANGELOG.md` bijwerken, committen, `tools/release.sh`. Het adres van de
  server staat in `deploy/target` (niet in git, zie `tools/deploy.sh`).
- Besluiten: `docs/BESLUITEN.md`. Vragen voor mick: `docs/VOOR-MICK.md`.

## Valkuilen

- Headless Chrome: `--use-angle=gl-egl` is de Intel-chip, `vulkan` de losse kaart.
- Een nieuwe `iPos`-buffer vraagt een nieuwe vertex array: daarom `geo.dispose()` in `puppets.ts`.
- Het alfakanaal van het beeld is de gloed. Doorzichtige dingen moeten alfa met rust laten.
- Korte klassenamen botsen snel over schermen heen (`.go`, `.fl`): zoek eerst of een naam al bestaat.
- Zet nooit een `types`-blok in `nginx.conf` en geen `add_header` in een `location`.
