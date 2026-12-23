# Rules for contributors and AI agents

These hold for every change, whether a person or an AI wrote it. [CONTRIBUTING.md](CONTRIBUTING.md)
has the setup and the way to work.

## The game in short

- **Towers are things from an office. Enemies are colleagues.** Nobody gets hurt: a colleague is
  dealt with and walks off.
- **Focus** is your health, **Coffee** is your money.
- Every tower has a verb of its own. If a new tower only shoots the one in front, it is too close to
  the Stapler.
- A thing does what it does in a real office, only far too well. A better model is the same thing,
  only bigger or sillier.
  A colleague has one habit, and you can see it from what they wear or carry. See `docs/ONTWERP.md`.
- Upgrades come out of a catalogue: five models per tower. At model 3 you choose one of two lines.
  Of every last model a player can have one. Every model looks different on the floor.
- A floor is one working day. The sun moves, the lamps come on, the boss comes at the end.
- A boss asks for another plan. More HP alone is not enough.
- Tone: dry office humour, short sentences.

## Hard rules

1. `npm run check` and `npm run build` pass.
2. A change in behaviour comes with a test. A bug fix comes with a test that fails without it.
3. **The simulation is deterministic.** `src/sim/` has no DOM, no `Math.random`, no `Date`, no
   timers. Use the game's own random numbers. Leave out `Math.sin`, `Math.cos`, `Math.pow` and
   friends: browsers round them differently, and multiplayer compares results.
4. **Game state is plain data.** Everything in it survives `JSON.stringify` and back. Saving,
   reconnecting and multiplayer depend on that.
5. All damage goes through one function, so shields and boxes cannot be skipped.
6. Text players see is English and lives in the data files or next to the screen that shows it.
   No em-dashes, no marketing words. Never put text in the page with `innerHTML`.
7. Towers, colleagues and floors are data in `src/sim/data/`.
8. Balance changes come with numbers from `npm run balance`, before and after.
9. Changes to a screen come with screenshots at phone (upright and sideways) and desktop size:
   `npx tsx tools/shot.ts out.png "/" 390x844`. Look at them.
10. Models are built by the scripts in `art/blender/`, never by hand. Read
    [docs/style/STYLE.md](docs/style/STYLE.md) first.
11. No secrets in the repo: no `.env`, no webhook addresses, no server logins.
12. Dependencies are pinned. A new one needs a reason.
13. No real brands, people or other people's work, in names, art or text.
14. `VERSION` and `CHANGELOG.md` change at release time only.

## If you are an AI agent

- Start with [HANDOFF.md](HANDOFF.md).
- Run the check before you say something works, and report failures as they are.
- Decisions go in [docs/BESLUITEN.md](docs/BESLUITEN.md) (Dutch): date, what, why.
