# CTRL-ALT-DEFEND 2

[English](README.md) | **Nederlands**

Spelen: https://game.makkers.net

Een tower defense voor de browser over je werk afkrijgen. Collega's lopen door het kantoor naar
je bureau. Jij zet kantoorspullen langs het looppad om ze weg te houden. Elke verdieping is één
werkdag: je begint in de ochtendzon en eindigt met een baas als de lampen aan zijn.

Je kunt het spelen zonder te lezen. Filmpjes laten zien wat iemand doet en wat helpt, en een handje
wijst de volgende stap aan. Het kan de kaarten voorlezen, het draait op een telefoon, en een verdieping
die je gespeeld hebt kun je daarna ook zonder verbinding spelen.

Dit is een nieuwe versie, van de grond af, van
[CTRL-ALT-DEFEND](https://github.com/Malse-Makker/ctrl-alt-defend-game). De regels komen daarvandaan.
De engine, de modellen, het licht en de bediening zijn nieuw.

> Gemaakt met hulp van AI (Claude), als eigen project om te leren over AI, spelontwerp en 3D in de
> browser. Niet commercieel.

## Hoe ver het is

In [CHANGELOG.md](CHANGELOG.md) staat wat er in de live versie zit, in [HANDOFF.md](HANDOFF.md)
waar nu aan gewerkt wordt.

## Zelf draaien

Je hebt Node.js 24 of nieuwer nodig.

```bash
npm install
npm run dev        # http://127.0.0.1:5180
npm run check      # typecheck en tests
npm run build      # productieversie in dist/
```

De modellen staan in de repo (`public/models/`). Blender 5.1 is alleen nodig als je ze verandert:

```bash
npx tsx tools/export-levels.ts
blender -b --factory-startup --python art/blender/build.py -- people towers movers items level:1
```

## Hoe het in elkaar zit

| Map | Wat |
|---|---|
| `src/sim/` | de spelregels: gewone TypeScript, zonder browser, overal dezelfde uitkomst |
| `src/sim/data/` | torens, collega's, verdiepingen |
| `src/render/` | Three.js met eigen shaders: één lichtmodel voor alles |
| `src/ui/` | de bediening: meters, klok, toetsenbord |
| `art/blender/` | elk model als code, en het gebakken licht per verdieping |
| `server/relay/` | bewaart feedback en rondecijfers en stuurt feedback door naar een chatkanaal |
| `deploy/`, `docker-compose.yml` | de containers |
| `docs/` | enginekeuze, stijl, besluiten |

## Meedoen

De huisregels staan in [AGENTS.md](AGENTS.md), de werkwijze in [CONTRIBUTING.md](CONTRIBUTING.md)
(allebei Engels).

## Licentie

[CC BY-NC 4.0](LICENSE), Malse-Makker. Lettertypes en bibliotheken: zie [CREDITS.md](CREDITS.md).
