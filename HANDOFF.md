# Handoff

Voor wie dit overneemt. Bijgewerkt: 2026-12-22.

## Stand

- **Live**: zie `VERSION`. Op de server op poort 8092. `cad2.makkers.net` werkt zodra mick de stap in
  `docs/VOOR-MICK.md` heeft gedaan.
- **Klaar**: alle 15 levels met mini-games en bazen, alle 14 torens, alle collega's, titel, lift, resultaat,
  handboek, bewaren, geluid. Multiplayer (server, lobby, meespelen, terugkomen na een refresh).
- **Bezig met**: Recognition uitgeven (perks) en promotie. Daarna Boss Rush, Endless en een balansronde.

## Waar staat wat

- `src/sim/`: de regels. Geen browser, geen toeval buiten de zaadjes in de spelstand.
- `src/render/`: het beeld. `src/game/`: een ronde (invoer, beeld, HUD). `src/ui/`: schermen en HUD.
- `src/app/`: app, schermvolgorde (`flow.ts`), bewaren, beeldsnelheid. `src/audio/`: geluid en muziek.
- `art/blender/`: alle modellen in code. `server/relay`: rondecijfers en feedback.
- `server/mp/` en `src/net/`: teams. De server speelt het echte spel en stuurt een logboek; `src/net/protocol.ts` legt uit hoe.

## Volgende stappen

1. Perks (Recognition uitgeven) en promotie na level 5, 10 en 15.
2. Boss Rush en Endless in het menu.
3. Balansronde met bots: level 10 en 11 iets makkelijker, minder Chasers per golf (level 14 heeft er 178 in één golf).
4. Titelscherm met een eigen 3D-scene (reuzentoetsenbord), polish, fps per level op telefoon.

## Hoe werk je hier

- `npm run dev` (5180), `npm run check`, `npx tsx tools/shot.ts uit.png "/?hour=17" 1440x810`.
- Spelen per script met beelden: `npx tsx tools/drive.ts 1440x810 uitmap "/?floor=1" "eval skip(200); wait 900; shot a"`.
  In dev staan `app`, `flow` en `skip(seconden, bot)` op `window`. `FREE=1` zet vsync uit: goed voor fps meten, slecht voor
  tijd (beelden komen dan in stoten).
- Teams testen: `npm run mp` naast `npm run dev`, dan `npx tsx tools/team.ts uitmap` (twee browsers spelen samen een dag).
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
