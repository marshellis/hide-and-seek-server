// node --test test.js
const { test } = require('node:test');
const { standardTests, start, player, assert } = require('./kit/try');
const { flow } = require('./flow');

standardTests({
  room: 'hide-and-seek', guest: /^Player \d+$/, flow, tooBig: 70 * 1024,
  hello: async (p) => { const { id } = await p.next((m) => m.type === 'welcome'); return (await p.next((m) => m.type === 'lobby')).players.find((x) => x.id === id).name; },
});

test('the eighth player is told the room is full, and rooms do not mix', async () => {
  const s = await start();
  try {
    for (let i = 0; i < 7; i++) await player(s.url);
    const p = await player(s.url); await p.next((m) => m.type === 'full'); await p.closed();
    const q = await player(s.url, { query: { room: 'ours' } }); assert.equal((await q.next((m) => m.type === 'lobby')).players.length, 1);
  } finally { s.stop(); }
});

test('GAME_PASS_REQUIRED=1 refuses a guest', async () => {
  const s = await start({ GAME_PASS_REQUIRED: '1' });
  try { const p = await player(s.url); await p.next((m) => m.type === 'signin'); assert.equal(await p.closed(), 4001); } finally { s.stop(); }
});
