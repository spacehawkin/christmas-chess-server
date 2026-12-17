// Connection server for Christmas Chess.
// It only introduces players to each other (signalling). Moves and chat go directly between players.
const { PeerServer } = require('peer');

const port = Number(process.env.PORT) || 9000;

PeerServer(
  {
    port,
    host: '0.0.0.0',          // listen on every network address (needed on hosting services)
    path: '/',
    key: 'peerjs',            // the default key the game uses
    proxied: true,            // hosting services put a proxy in front
    allow_discovery: false,   // nobody can list the players
    alive_timeout: 20000,     // forget a player 20 s after they vanish (the game pings every 5 s), so stale names clear quickly
    concurrent_limit: 1000,
    corsOptions: { origin: true },
  },
  () => console.log('Christmas Chess connection server listening on port ' + port)
);
