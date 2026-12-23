# Handoff

Voor wie dit overneemt. Bijgewerkt: 2026-12-23.

## Stand

- **Live**: zie `VERSION`. Op de server op poort 8092. `cad2.makkers.net` werkt zodra mick de stap in
  `docs/VOOR-MICK.md` heeft gedaan.
- **Klaar**: 15 levels met mini-games en bazen, titel, lift, resultaat, handboek, bewaren, geluid, teams, perks, promotie,
  Endless, Boss Rush, Ctrl+Alt+Del.
- **Net klaar (0.22)**: alle 16 torens en alle 25 collega's opnieuw ontworpen en gemodelleerd. Het ontwerp en de
  denkregels staan in `docs/ONTWERP.md`: lees dat voordat je een toren of collega aanpast.
- **Bezig met**: de levels opnieuw ontwerpen. Plan en stand per vloer: `docs/LEVELPLAN.md`. Vloer 2, 3, 4, 5, 7 en 8 zijn
  klaar. Nu aan de beurt: 9, 10 en 11, daarna 12, 14 en 15.
- **Nog zonder beeld**: mensen in de lift (`legs()` staat al in `floor.ts`, nog niet in `path_tiles` van
  `art/blender/levels.py`), deuren (`crossings` met `kind: 'door'`), lampen met een bewegingsmelder, een gebakken band.
- **Balans**: de bots `greedy` en `solid` halen elke vloer behalve 11 (`greedy` 0 van 3) en 15 (`greedy` 0 van 2). De bot
  `beginner` verliest op 6, 7, 8, 9, 10, 11, 13 en 14, vaak al rond golf 7 tot 11: de eerste golven daar zijn te zwaar.

## Waar staat wat

- `src/sim/`: de regels. Geen browser, geen toeval buiten de zaadjes in de spelstand.
- `src/render/`: het beeld. `src/game/`: een ronde (invoer, beeld, HUD). `src/ui/`: schermen en HUD.
- `src/app/`: app, schermvolgorde (`flow.ts`), bewaren, beeldsnelheid. `src/audio/`: geluid en muziek.
- `art/blender/`: alle modellen in code. `server/relay`: rondecijfers en feedback.
- `server/mp/` en `src/net/`: teams. De server speelt het echte spel en stuurt een logboek; `src/net/protocol.ts` legt uit hoe.

## Volgende stappen

1. Levels verbouwen volgens `docs/LEVELPLAN.md`, elk een release.
2. Balansronde met bots: waarde per toren, golven opnieuw schrijven (`tools/waves.ts <ids> write` kent nu zwaardere
   mensen, `courier:42x1.5`, in plaats van steeds meer), kansen voor een beginner op verdieping 3 tot 11.
3. Titelscherm met een eigen 3D-scene (reuzentoetsenbord).
4. Polish: fps per level op telefoon, geluid, animatie.

## Hoe werk je hier

- `npm run dev` (5180), `npm run check`, `npx tsx tools/shot.ts uit.png "/?hour=17" 1440x810`.
- Spelen per script met beelden: `npx tsx tools/drive.ts 1440x810 uitmap "/?floor=1" "eval skip(200); wait 900; shot a"`.
  In dev staan `app`, `flow` en `skip(seconden, bot)` op `window`. `FREE=1` zet vsync uit: goed voor fps meten, slecht voor
  tijd (beelden komen dan in stoten).
- Teams testen: `npm run mp` naast `npm run dev`, dan `npx tsx tools/team.ts uitmap` (twee browsers spelen samen een dag).
- Modellen van dichtbij: `/tools/sheet.html?m=towers/coffee/420,people/courier`.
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
