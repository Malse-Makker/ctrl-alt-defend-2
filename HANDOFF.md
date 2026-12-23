# Handoff

Voor wie dit overneemt. Bijgewerkt: 2026-12-23.

## Stand

- **Live**: zie `VERSION`. Op de server op poort 8092, die van buiten niet bereikbaar is: kijk via een tunnel
  (`docs/VOOR-MICK.md`). `cad2.makkers.net` werkt zodra mick daar stap 1 heeft gedaan.
- **Klaar**: 15 levels met mini-games en bazen, titel, lift, resultaat, handboek, bewaren, geluid, teams, perks, promotie,
  Endless, Boss Rush, Ctrl+Alt+Del.
- **Klaar sinds 0.22**: alle 16 torens en alle 25 collega's opnieuw ontworpen en gemodelleerd. Het ontwerp en de
  denkregels staan in `docs/ONTWERP.md`: lees dat voordat je een toren of collega aanpast.
- **Klaar sinds 0.23**: alle vloeren hebben een eigen vorm en één ding dat beweegt (`docs/LEVELPLAN.md`), en het titelscherm
  is een bureau met drie reuzentoetsen. Dat bureau is gewoon een level met nummer 0 (`levels/title.ts`, `open: true`).
- **Balans** (3 rondes per bot op 7, 8 en 13, 1 ronde op 6, 9 t/m 12, 14 en 15; vloer 1 t/m 5 niet opnieuw gemeten): `greedy` en
  `solid` halen al deze vloeren. `beginner` verliest nog op 7 (golf 13), 8 (golf 12) en 13 (laatste golf). Zwaardere golven maken het niet
  vanzelf moeilijker, want meer collega's is ook meer Coffee: draai ook aan `pay` (`PAY=0.7 npx tsx tools/waves.ts 9 tune`).
- **Snelheid** (deze pc, 0.23): 66 tot 84 beelden per seconde op 1440x810 (zeven vloeren), 137 tot 167 op
  telefoonformaat (vloer 7, 13 en 15). Nog niet op een echte telefoon gemeten.

## Waar staat wat

- `src/sim/`: de regels. Geen browser, geen toeval buiten de zaadjes in de spelstand.
- `src/render/`: het beeld. `src/game/`: een ronde (invoer, beeld, HUD). `src/ui/`: schermen en HUD.
- `src/app/`: app, schermvolgorde (`flow.ts`), bewaren, beeldsnelheid. `src/audio/`: geluid en muziek.
- `art/blender/`: alle modellen in code. `server/relay`: rondecijfers en feedback.
- `server/mp/` en `src/net/`: teams. De server speelt het echte spel en stuurt een logboek; `src/net/protocol.ts` legt uit hoe.

## Volgende stappen

1. Eigen bazen voor vloer 9, 10 en 13: daar komen nu bazen van eerdere vloeren terug.
2. Vloer 7 en 8 haalbaar maken voor de bot `beginner`.
3. Polish: meten op een echte telefoon, geluid van de lift en de deuren naluisteren, minder driehoeken per toren.

## Hoe werk je hier

- `npm run dev` (5180), `npm run check`, `npx tsx tools/shot.ts uit.png "/?hour=17" 1440x810`.
- Spelen per script met beelden: `npx tsx tools/drive.ts 1440x810 uitmap "/?floor=1" "eval skip(200); wait 900; shot a"`.
  In dev staan `app`, `flow` en `skip(seconden, bot)` op `window`. `FREE=1` zet vsync uit: goed voor fps meten, slecht voor
  tijd (beelden komen dan in stoten).
- Teams testen: `npm run mp` naast `npm run dev`, dan `npx tsx tools/team.ts uitmap` (twee browsers spelen samen een dag).
- Modellen van dichtbij: `/tools/sheet.html?m=towers/coffee/420,people/courier`.
- Modellen staan ingepakt op schijf (`squeeze` in `art/blender/pack.py`, `unsqueeze` in `src/render/pack.ts`).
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
