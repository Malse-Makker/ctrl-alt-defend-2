# Contributing

Pull requests are welcome, also ones written with an AI tool, as long as they follow
[AGENTS.md](AGENTS.md).

- A bug, a typo or a layout problem: open a pull request.
- A new tower, colleague, floor or rule: open an issue first.

## Setup

Node.js 24 or newer and git. Google Chrome or Chromium for screenshots. Blender 5.1 if you change
models.

```bash
git clone https://github.com/<you>/ctrl-alt-defend-2.git
cd ctrl-alt-defend-2
npm install
npm run dev
```

## Before you open a pull request

```bash
npm run check
npm run build
npx tsx tools/shot.ts out.png "/" 1440x810     # for changes you can see
npm run balance                                # for changes in numbers
```

The relay has its own tests:

```bash
cd server/relay && pip install -r requirements-dev.txt && python -m pytest -q
```

## The pull request

- One topic.
- Say what changed for the player in one line. That line ends up in the changelog.
- Leave `VERSION` and `CHANGELOG.md` alone.
- By contributing you agree that your work falls under [CC BY-NC 4.0](LICENSE).
