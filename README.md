# Hide & Seek server

```
npm install
npm start          # listens on PORT (default 8080)
```

Point the game at it: open `hide-and-seek.html?server=ws://localhost:8080`
(use `wss://` when the server is behind HTTPS). `&room=name` makes a private room.
Or set `window.HS_SERVER = 'wss://your-server'` before the game script.

Anyone who clicks Play starts a 10-second lobby countdown; everyone in the room by then
plays together, remaining slots become bots (7 slots total).

## Deploy
Merging to `main` tests, deploys to Fly when nobody is playing, and plays `flow.js` against the live server; if that fails the previous
version comes back. By hand: `node <room-kit>/bin/deploy.mjs <this checkout>`. Never a bare `flyctl deploy`.
`kit/` (the game pass and what all room servers share) comes from [marshellis/room-kit](https://github.com/marshellis/room-kit): change it there, not here.
