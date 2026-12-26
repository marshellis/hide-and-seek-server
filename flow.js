// What a published page does, played by two pretend players: meet, start, see each other, leave.
// Part of the tests, and played against the live server after every deploy: node flow.js wss://hide-and-seek-server.fly.dev/
const { player, live, assert } = require('./kit/try');

async function flow(url) {
  const query = { room: 'check-' + Math.random().toString(36).slice(2, 10) };   // never the room the children are in
  const a = await player(url, { query }), b = await player(url, { query });
  const [ia, ib] = await Promise.all([a, b].map((p) => p.next((m) => m.type === 'welcome').then((m) => m.id)));
  a.say({ type: 'join', hex: 0x123456, shape: 'Bean' }); b.say({ type: 'join', hex: 0x654321, shape: 'Cone' });
  const lobby = await a.next((m) => m.type === 'lobby' && m.players.length === 2 && m.players[1].shape === 'Cone');
  assert.equal(lobby.hostId, ia); assert.deepEqual(lobby.players.map((p) => p.id), [ia, ib]);
  b.say({ type: 'ready' });
  for (const p of [a, b]) assert.equal((await p.next((m) => m.type === 'start', 15000)).humans.length, 2);
  a.say({ type: 'snap', st: 'play', t: 1, c: [] }); await b.next((m) => m.type === 'snap' && m.st === 'play');
  b.say({ type: 'state', x: 1, y: 2, z: 3 }); assert.equal((await a.next((m) => m.type === 'state')).id, ib);
  b.say({ type: 'snap', st: 'cheat' }); b.say({ type: 'shoot', d: 1 }); await a.next((m) => m.type === 'shoot');
  assert.ok(!a.got.some((m) => m.type === 'snap'), 'only the host speaks for the game');
  a.ws.close();   // the host goes: the game stops, the other one is host now
  await b.next((m) => m.type === 'abort'); assert.equal((await b.next((m) => m.type === 'lobby' && m.players.length === 1)).hostId, ib);
  b.ws.close(); await b.closed();
}

module.exports = { flow };
if (require.main === module) live(flow);
