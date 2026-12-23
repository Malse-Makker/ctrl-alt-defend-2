# Voor mick

Alleen dingen die jij moet doen. De rest gaat vanzelf door.

## 1. cad2.makkers.net aanzetten (2 minuten)

De server gebruikt nu Caddy in plaats van Nginx Proxy Manager. De DNS staat al goed. Het certificaat en websockets regelt Caddy zelf.

1. Log in op de server: `ssh ubuntu@makkers.net`
2. Open het bestand: `nano /home/ubuntu/caddy/conf/Caddyfile`
3. Zet dit onder het blok van `game.makkers.net`:

   ```
   cad2.makkers.net {
   	import host 8092
   }
   ```

4. Opslaan: Ctrl+O, Enter, Ctrl+X
5. Laden: `docker exec caddy caddy reload --config /etc/caddy/Caddyfile`
6. Kijk op https://cad2.makkers.net

Dit doe ik niet zelf, omdat ik van jou niets anders op de server mag aanraken.

Tot die tijd is de game alleen via een tunnel te zien, want de server laat van buiten alleen poort 80 en 443 door:

1. Laat dit draaien op je pc: `ssh -N -L 8092:127.0.0.1:8092 ubuntu@makkers.net`
2. Open http://localhost:8092
