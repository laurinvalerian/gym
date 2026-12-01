'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../app/src/main/assets/program.js');
const V1 = require('./fixtures/program-v1.js');   // erster Plan (Gym)
const V2 = require('./fixtures/program-v2.js');   // Homegym-Plan
const GL = require('../app/src/main/assets/logic.js');

let n = 0; const uid = () => 'id' + (n++);
const fresh = () => ({ weights: [{ d: '2026-11-20', kg: 82 }], workouts: [], exercises: [{ id: 'old', name: 'Test' }], plans: [{ id: 'p', name: 'Alt', items: [] }], settings: { cycle: { start: '2026-11-27' }, deload: {}, deloadOn: true } });
const exOf = (S, id) => S.exercises.find(e => e.id === id);
const named = (S, name) => S.exercises.filter(e => e.name === name);
const id = (S, name) => named(S, name)[0].id;
const planOf = (S, day) => S.plans.find(p => p.day === day);
const workout = (S, wid, day, start, items) => S.workouts.push({ id: wid, planId: planOf(S, day).id, name: planOf(S, day).name, start, end: start + 1, items });

/** Handy-Stand nach dem Homegym-Plan, mit Trainings */
function homegymState() {
  const S = fresh();
  V1.applyProgram(S, uid, 1000);
  S.settings.cycle.start = '2026-11-30';
  V2.syncProgram(S, uid, 2000);
  workout(S, 'w1', 1, 3000, [{ exId: id(S, 'Seitheben Kabel einarmig'), sets: [{ t: 'n', kg: 10, reps: 12 }] }]);
  workout(S, 'w2', 2, 4000, [{ exId: id(S, 'Kurzhantelrudern auf Schrägbank'), sets: [{ t: 'n', kg: 30, reps: 10 }] }]);
  workout(S, 'w3', 3, 5000, [{ exId: id(S, 'Kabel Crunch'), sets: [{ t: 'n', kg: 25, reps: 12 }] }]);
  workout(S, 'w4', 6, 6000, [{ exId: id(S, 'Kabel Crunch'), sets: [{ t: 'n', kg: 35, reps: 10 }] }, { exId: id(S, 'Kniebeuge Fersen erhöht'), sets: [{ t: 'n', kg: 60, reps: 9 }] }, { exId: id(S, 'Dips an Ringen'), sets: [{ t: 'n', kg: 0, reps: 8 }] }]);
  return S;
}

test('Neueinrichtung: 6 Tage, alte Test-Pläne weg, nur einmal', () => {
  const S = fresh();
  assert.equal(P.syncProgram(S, uid, 1000), true);
  assert.deepEqual(S.plans.map(p => [p.day, p.name]), [[1, 'Push A'], [2, 'Pull A'], [3, 'Legs A'], [4, 'Push B'], [5, 'Pull B'], [6, 'Legs B']]);
  assert.ok(!S.exercises.some(e => e.id === 'old'));
  assert.equal(S.settings.cycle.start, null);
  assert.equal(P.syncProgram(S, uid, 2000), false);
});

test('Plan exakt: Übungen und Reihenfolge', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const names = d => planOf(S, d).items.map(i => exOf(S, i.exId).name);
  assert.deepEqual(names(1), ['Bankdrücken (Heavy)', 'Schrägbankdrücken Langhantel 30°', 'Dips mit Zusatzgewicht', 'Seitheben Maschine', 'Trizeps Überkopf Kabel', 'Nacken Curls (Scheibe)']);
  assert.deepEqual(names(2), ['Klimmzüge mit Zusatzgewicht', 'T-Bar Rudern brustgestützt', 'Lat Pullover Maschine', 'Reverse Butterfly Maschine', 'Scott Curls SZ-Stange', 'Kurzhantel Shrugs', 'Nacken Extension (Kopfgeschirr)']);
  assert.deepEqual(names(3), ['Kniebeuge (Heavy)', 'Rumänisches Kreuzheben', 'Beinbeuger sitzend', 'Beinstrecker', 'Wadenheben stehend', 'Kabel Crunch']);
  assert.deepEqual(names(4), ['Schulterdrücken Langhantel stehend', 'Schrägbankdrücken Multipresse 30°', 'Butterfly Maschine', 'Seitheben Maschine', 'Skull Crushers SZ-Stange', 'Nacken Curls (Scheibe)']);
  assert.deepEqual(names(5), ['Latzug neutraler Griff', 'Kabelrudern sitzend', 'Bayesian Curl beidarmig', 'Reverse Butterfly Maschine', 'Handgelenkcurls Kurzhantel', 'Handgelenk Extension Kurzhantel', 'Nacken Extension (Kopfgeschirr)']);
  assert.deepEqual(names(6), ['Kreuzheben (Heavy)', 'Hackenschmidt Kniebeuge', 'Hip Thrust', 'Ausfallschritte gehend Kurzhantel', 'Beinbeuger sitzend', 'Beinstrecker', 'Wadenheben stehend', 'Crunch Maschine']);
});

test('Sätze, Pausen, RIR, Alternativen', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const it = (d, i) => planOf(S, d).items[i];
  const alt = (d, i) => it(d, i).alts.map(a => exOf(S, a).name);
  const work = (d, i) => it(d, i).sets.filter(s => s.t !== 'w');
  assert.deepEqual(work(1, 3).map(s => s.rest), [60, 60, 60, 60]);
  assert.deepEqual(work(2, 3).map(s => s.rest), [60, 60, 60]);
  assert.deepEqual(work(5, 2).map(s => s.rest), [90, 90, 90]);
  assert.equal(work(4, 1).length, 3); assert.equal(work(4, 1)[0].rest, 120);
  assert.deepEqual(alt(1, 2), ['Brustpresse Maschine']);
  assert.deepEqual(alt(1, 3), ['Seitheben Kabel']);
  assert.deepEqual(alt(2, 1), ['Kurzhantelrudern auf Schrägbank']);
  assert.deepEqual(alt(2, 2), ['Kabel Pullover Seil']);
  assert.deepEqual(alt(3, 0), ['Multipresse Kniebeuge']);
  assert.deepEqual(alt(3, 5), ['Crunch Maschine']);
  assert.deepEqual(alt(5, 1), ['Rudermaschine']);
  assert.deepEqual(alt(6, 1), ['Pendel oder Multipresse Kniebeuge']);
  assert.deepEqual(alt(6, 7), ['Kabel Crunch']);
  assert.equal(it(3, 0).note, 'Sicherheitsstangen');
  assert.equal(it(2, 1).note, 'Ellbogen 45°');
  assert.equal(it(6, 3).rir, '1-2');
  assert.equal(it(5, 4).ss, true);
});

test('Wdh.: nur Top Sets Kraftbereich, alles andere 8-12, Back-off 0,80', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const work = S.plans.flatMap(p => p.items.flatMap(i => i.sets.filter(s => s.t !== 'w')));
  assert.deepEqual([...new Set(work.filter(s => s.t !== 'top').map(s => s.goal))], ['8-12']);
  assert.deepEqual(work.filter(s => s.t === 'top').map(s => s.goal), ['1-3', '3-5', '2-4']);
  assert.ok(work.filter(s => s.t === 'bo').every(s => s.factor === 0.8));
  const bench = planOf(S, 1).items[0];
  const r = GL.buildSession({ load: 'weight', step: 2.5, barbell: true }, bench.sets, [{ start: 1, sets: [{ t: 'top', kg: 100, reps: 2 }] }], { info: { phase: 'normal' }, lastStart: 1 });
  assert.deepEqual(r.sets.filter(s => s.t !== 'w').map(s => s.kg), [100, 80, 80]);
});

test('Pro Seite nur noch bei Ausfallschritten', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const ids = new Set(S.plans.flatMap(p => p.items.flatMap(i => [i.exId, ...i.alts])));
  const side = S.exercises.filter(e => ids.has(e.id) && e.perLeg).map(e => e.name);
  assert.deepEqual(side, ['Ausfallschritte gehend Kurzhantel']);
});

test('Umstellung von Homegym: Rückbenennung behält Historie, Kabel Crunch nur an Legs B wird Crunch Maschine', () => {
  const S = homegymState();
  const seit = id(S, 'Seitheben Kabel einarmig'), row = id(S, 'Kurzhantelrudern auf Schrägbank'), heel = id(S, 'Kniebeuge Fersen erhöht'), crunchC = id(S, 'Kabel Crunch');
  const planIds = S.plans.map(p => p.id);
  assert.equal(P.syncProgram(S, uid, 9000), true);
  assert.equal(S.workouts.length, 4);
  // gleiche ID, Gym-Name
  assert.equal(exOf(S, seit).name, 'Seitheben Maschine');
  assert.equal(exOf(S, row).name, 'T-Bar Rudern brustgestützt');
  assert.equal(exOf(S, heel).name, 'Hackenschmidt Kniebeuge');
  assert.equal(S.workouts[1].items[0].exId, row);
  // Kurzhantelrudern gibt es als Alternative neu (eigene, leere Historie)
  const krow = named(S, 'Kurzhantelrudern auf Schrägbank')[0];
  assert.notEqual(krow.id, row);
  // Kabel Crunch: Legs A bleibt, Legs B geht an Crunch Maschine
  const crunchM = named(S, 'Crunch Maschine')[0];
  assert.equal(S.workouts[2].items[0].exId, crunchC);
  assert.equal(exOf(S, crunchC).name, 'Kabel Crunch');
  assert.equal(S.workouts[3].items[0].exId, crunchM.id);
  // Dips an Ringen hat Historie: versteckt statt gelöscht
  assert.equal(named(S, 'Dips an Ringen')[0].archived, true);
  // Pläne, Programmstart, Startgewicht Bankdrücken bleiben
  assert.deepEqual(S.plans.map(p => p.id), planIds);
  assert.equal(S.settings.cycle.start, '2026-11-30');
  assert.equal(planOf(S, 1).items[0].sets.find(s => s.t === 'top').kg, 80);
  // keine doppelten aktiven Namen, alle Plan-Übungen aktiv
  const active = S.exercises.filter(e => !e.archived).map(e => e.name);
  assert.equal(new Set(active).size, active.length);
  const ids = S.plans.flatMap(p => p.items.flatMap(i => [i.exId, ...i.alts]));
  assert.ok(ids.every(x => exOf(S, x) && !exOf(S, x).archived));
});

test('Umstellung direkt vom ersten Plan: Kurzhantelrudern und T-Bar bleiben getrennt', () => {
  const S = fresh(); V1.applyProgram(S, uid, 1000);
  workout(S, 'w1', 2, 3000, [{ exId: id(S, 'T-Bar Rudern brustgestützt'), sets: [{ t: 'n', kg: 50, reps: 10 }] }, { exId: id(S, 'Kurzhantelrudern auf Schrägbank'), sets: [{ t: 'n', kg: 30, reps: 10 }] }]);
  const tbar = id(S, 'T-Bar Rudern brustgestützt'), krow = id(S, 'Kurzhantelrudern auf Schrägbank'), scott = id(S, 'Scott Curls Kurzhanteln');
  P.syncProgram(S, uid, 9000);
  assert.equal(exOf(S, tbar).name, 'T-Bar Rudern brustgestützt');
  assert.equal(exOf(S, krow).name, 'Kurzhantelrudern auf Schrägbank');
  assert.deepEqual(S.workouts[0].items.map(i => i.exId), [tbar, krow]);
  assert.equal(exOf(S, scott).name, 'Scott Curls Kurzhantel');
});

test('Sätze pro Muskel pro Woche (geplant)', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const byId = Object.fromEntries(S.exercises.map(e => [e.id, e]));
  const m = GL.muscleSets(S.plans.flatMap(p => p.items), byId);
  assert.equal(m.Brust, 14);
  assert.equal(m['Schulter seitlich'], 8);
  assert.equal(m['Rücken'], 15);
});
