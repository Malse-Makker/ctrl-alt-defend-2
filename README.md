# CTRL-ALT-DEFEND 2

**English** | [Nederlands](README.nl.md)

Play it: https://game.makkers.net

A tower defense for the browser about getting your work done. Colleagues walk through the office
to your desk. You put office gear along the walkway to keep them away. Each floor is one working
day: it starts in the morning sun and ends with a boss when the lamps are on.

You can play it without reading. Little films show what somebody does and what helps, and a hand
points at the next step. It can read the cards out loud, it runs on a phone, and once you have
played a floor you can play it again without a connection.

This is a new version, built from scratch, of
[CTRL-ALT-DEFEND](https://github.com/Malse-Makker/ctrl-alt-defend-game). The rules come from
there. The engine, the models, the light and the interface are new.

> Made with the help of AI (Claude) as a personal project to learn about AI, game design and 3D
> in the browser. Non-commercial.

## Where it stands

See [CHANGELOG.md](CHANGELOG.md) for what is in the live version and [HANDOFF.md](HANDOFF.md) for
what is being worked on.

## Run it

You need Node.js 24 or newer.

```bash
npm install
npm run dev        # http://127.0.0.1:5180
npm run check      # typecheck and tests
npm run build      # production build in dist/
```

The models in `public/models/` are in the repo, so you only need Blender 5.1 if you change them:

```bash
npx tsx tools/export-levels.ts
blender -b --factory-startup --python art/blender/build.py -- people towers movers items level:1
```

## How it is put together

| Path | What |
|---|---|
| `src/sim/` | the rules of the game: plain TypeScript, no browser, same result everywhere |
| `src/sim/data/` | towers, colleagues, floors |
| `src/render/` | Three.js with its own shaders: one light model for everything |
| `src/ui/` | the interface: meters, clock, keyboard |
| `art/blender/` | every model as code, and the light baked per floor |
| `server/relay/` | keeps feedback and round stats, passes feedback on to a chat channel |
| `deploy/`, `docker-compose.yml` | the containers |
| `docs/` | engine choice, style, decisions (mostly in Dutch) |

## Contributing

Read [AGENTS.md](AGENTS.md) for the house rules and [CONTRIBUTING.md](CONTRIBUTING.md) for the way
to work.

## License

[CC BY-NC 4.0](LICENSE), Malse-Makker. Fonts and libraries: see [CREDITS.md](CREDITS.md).
