# Voor mick

Je hoeft nu niets te doen. De game staat op https://game.makkers.net.

## Terug naar versie 1

Versie 1 staat uit. De containers, de map en de data staan er nog. Dit commando zet versie 1 terug op game.makkers.net:

```bash
ssh ubuntu@makkers.net "cd ctrl-alt-defend-2 && sed -i 's/^WEB_PORT=.*/WEB_PORT=8092/' .env && docker compose up -d --no-build --no-deps web && docker start ctrl-alt-defend-relay ctrl-alt-defend-mp ctrl-alt-defend-web"
```

Versie 2 draait dan weer op poort 8092, die van buiten niet bereikbaar is. Zet daarna in `deploy/target` op je pc `PORT=8092`.

Rol versie 1 niet uit zolang versie 2 op game.makkers.net staat. Ze willen allebei poort 8090.
