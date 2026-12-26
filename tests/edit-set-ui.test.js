// Editing a logged set keeps the fields the edit screen doesn't show (a set from a bike ride has distance and
// heart rate, which Stationary Bike doesn't track).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { installFakeDom, byText, tick } from './helpers/fakedom.js';

const { body } = installFakeDom({ path: '/' });
const g = /** @type {any} */ (globalThis);
const realSetInterval = g.setInterval;
const handles = [];
g.setInterval = (...a) => { const id = realSetInterval(...a); handles.push(id); return id; };
after(() => handles.forEach((id) => clearInterval(id)));

const { store } = await import('../app/js/app.js').then(() => g.forge);
await tick(60);

const click = async (text) => {
  const els = byText(body, text, 'button');
  assert.ok(els[0], `no button "${text}"`);
  els[0].click();
  await tick(30);
};
const theSet = () => store.activeSession().sections.flatMap((x) => x.items).find((i) => i.id === 'bike1').sets[0];

test('editing a ride set keeps distance and heart rate', async () => {
  await click('Begin next session');
  await click('Pure Cardio');
  await click('Build workout');
  const s = structuredClone(store.activeSession());
  s.sections = [{ category: 'cardio', items: [{ id: 'bike1', exerciseId: 'card_2', name: 'Stationary Bike', targets: {},
    sets: [{ at: 5, timeSec: 1200, distance: 7.77, speed: 23.3, hr: 141 }] }] }];
  await store.saveSession(s);
  await tick(30);
  body.querySelectorAll('.set-pill')[0].click();
  await tick(30);
  const time = body.querySelectorAll('input').find((i) => i.attributes['aria-label'] === 'Time');
  time.value = '1260';
  time.dispatch('input');
  await click('Update set');
  assert.deepEqual(theSet(), { at: 5, timeSec: 1260, distance: 7.77, speed: 23.3, hr: 141 });
});
