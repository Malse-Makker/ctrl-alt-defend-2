# Handoff

Voor wie dit overneemt. Bijgewerkt: 2026-12-22.

## Stand

- **Live**: zie `VERSION`. Op de server op poort 8092. `cad2.makkers.net` werkt zodra mick de stap in
  `docs/VOOR-MICK.md` heeft gedaan.
- **Klaar**: enginekeuze, stijl, renderer, level 1 als style frame, HUD, Docker, uitrol.
- **Bezig met**: stap 3, de simulatie met alle regels, torens, collega's, tests en bots.

## Volgende stappen

1. Simulatie in `src/sim/` (regels uit versie 1, spelstand als gewone data).
2. `src/main.ts` is nu een demo die langs het pad loopt. Die maakt plaats voor het echte spel.
3. Modellen voor de andere 12 torens, 8 collega's en de bazen.
4. Level voor level uitbrengen.
5. Multiplayer, meta-shop, promotie, feedback. Daarna Boss Rush, Endless, balans, geluid.

## Hoe werk je hier

- `npm run dev` (5180), `npm run check`, `npx tsx tools/shot.ts uit.png "/?hour=17" 1440x810`.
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
- Zet nooit een `types`-blok in `nginx.conf` en geen `add_header` in een `location`.
