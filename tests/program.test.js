'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../app/src/main/assets/program.js');
const V1 = require('./fixtures/program-v1.js');
const GL = require('../app/src/main/assets/logic.js');

let n = 0; const uid = () => 'id' + (n++);
const fresh = () => ({ weights: [{ d: '2026-11-20', kg: 82 }], workouts: [], exercises: [{ id: 'old', name: 'Test' }], plans: [{ id: 'p', name: 'Alt', items: [] }], settings: { cycle: { start: '2026-11-27' }, deload: {}, deloadOn: true } });
const exOf = (S, id) => S.exercises.find(e => e.id === id);
const named = (S, name) => S.exercises.filter(e => e.name === name);

/** Zustand wie auf dem Handy nach dem ersten Plan, mit Trainings */
function oldState() {
  const S = fresh();
  V1.applyProgram(S, uid, 1000);
  S.settings.cycle.start = '2026-11-30';
  const id = name => named(S, name)[0].id;
  S.workouts.push({ id: 'w1', planId: S.plans[1].id, name: 'Pull A', start: 2000, end: 3000, items: [
    { exId: id('T-Bar Rudern brustgestützt'), sets: [{ t: 'n', kg: 40, reps: 10 }] },
    { exId: id('Seitheben Maschine'), sets: [{ t: 'n', kg: 20, reps: 15 }] }] });
  S.workouts.push({ id: 'w2', planId: S.plans[2].id, name: 'Legs A', start: 4000, end: 5000, items: [
    { exId: id('Crunch Maschine'), sets: [{ t: 'n', kg: 30, reps: 12 }] },
    { exId: id('Kabel Crunch'), sets: [{ t: 'n', kg: 25, reps: 12 }] },
    { exId: id('Brustpresse Maschine'), sets: [{ t: 'n', kg: 50, reps: 10 }] }] });
  return S;
}

test('Neueinrichtung: 6 Tage, alte Test-Pläne und Übungen weg, nur einmal', () => {
  const S = fresh();
  assert.equal(P.syncProgram(S, uid, 1000), true);
  assert.deepEqual(S.plans.map(p => [p.day, p.name]), [[1, 'Push A'], [2, 'Pull A'], [3, 'Legs A'], [4, 'Push B'], [5, 'Pull B'], [6, 'Legs B']]);
  assert.ok(!S.exercises.some(e => e.id === 'old'));
  assert.equal(S.weights.length, 1);
  assert.equal(S.settings.cycle.start, null);
  assert.equal(P.syncProgram(S, uid, 2000), false);
});

test('Plan exakt: Übungen, Reihenfolge, Sätze', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const names = d => S.plans[d].items.map(i => exOf(S, i.exId).name);
  assert.deepEqual(names(0), ['Bankdrücken (Heavy)', 'Schrägbankdrücken Langhantel 30°', 'Dips mit Zusatzgewicht', 'Seitheben Kabel einarmig', 'Trizeps Überkopf Kabel', 'Nacken Curls (Scheibe)']);
  assert.deepEqual(names(1), ['Klimmzüge mit Zusatzgewicht', 'Kurzhantelrudern auf Schrägbank', 'Kabel Pullover gestreckte Arme', 'Reverse Fly Kabel einarmig', 'Scott Curls SZ-Stange', 'Kurzhantel Shrugs', 'Nacken Extension (Kopfgeschirr)']);
  assert.deepEqual(names(2), ['Kniebeuge (Heavy)', 'Rumänisches Kreuzheben', 'Beinbeuger sitzend', 'Beinstrecker', 'Wadenheben stehend', 'Kabel Crunch']);
  assert.deepEqual(names(3), ['Schulterdrücken Langhantel stehend', 'Schrägbankdrücken Kurzhantel 30°', 'Kurzhantel Fly', 'Seitheben Kabel einarmig', 'Skull Crushers SZ-Stange', 'Nacken Curls (Scheibe)']);
  assert.deepEqual(names(4), ['Latzug neutraler Griff', 'Kabelrudern sitzend', 'Bayesian Curl einarmig', 'Reverse Fly Kabel einarmig', 'Handgelenkcurls Kurzhantel', 'Handgelenk Extension Kurzhantel', 'Nacken Extension (Kopfgeschirr)']);
  assert.deepEqual(names(5), ['Kreuzheben (Heavy)', 'Kniebeuge Fersen erhöht', 'Hip Thrust', 'Ausfallschritte gehend Kurzhantel', 'Beinbeuger sitzend', 'Beinstrecker', 'Wadenheben stehend', 'Kabel Crunch']);
});

test('Wdh.: nur Top Sets Kraftbereich, alles andere 8-12', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const work = S.plans.flatMap(p => p.items.flatMap(i => i.sets.filter(s => s.t !== 'w')));
  assert.deepEqual([...new Set(work.filter(s => s.t !== 'top').map(s => s.goal))], ['8-12']);
  assert.deepEqual(work.filter(s => s.t === 'top').map(s => s.goal), ['1-3', '3-5', '2-4']);
  assert.ok(work.filter(s => s.t === 'bo').every(s => s.factor === 0.8));
});

test('Top Set + Back-off: Faktor 0,80 und Pausen', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const bench = S.plans[0].items[0], squat = S.plans[2].items[0], dl = S.plans[5].items[0];
  assert.deepEqual(bench.sets.map(s => [s.t, s.rest]), [['w', 0], ['w', 0], ['w', 60], ['w', 150], ['top', 210], ['bo', 150], ['bo', 150]]);
  assert.deepEqual(squat.sets.filter(s => s.t !== 'w').map(s => [s.t, s.rest]), [['top', 240], ['bo', 180], ['bo', 180]]);
  assert.deepEqual(dl.sets.filter(s => s.t !== 'w').map(s => [s.t, s.rest]), [['top', 240], ['bo', 240]]);
  const r = GL.buildSession({ load: 'weight', step: 2.5, barbell: true }, bench.sets, [{ start: 1, sets: [{ t: 'top', kg: 100, reps: 2 }] }], { info: { phase: 'normal' }, lastStart: 1 });
  assert.deepEqual(r.sets.filter(s => s.t !== 'w').map(s => s.kg), [100, 80, 80]);
  assert.deepEqual(r.sets.filter(s => s.t === 'w').map(s => s.kg), [20, 50, 70, 87.5]);
});

test('Pro Seite, Supersatz, Alternativen', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  for (const n of ['Seitheben Kabel einarmig', 'Reverse Fly Kabel einarmig', 'Bayesian Curl einarmig', 'Ausfallschritte gehend Kurzhantel']) assert.equal(named(S, n)[0].perLeg, true, n);
  assert.equal(S.plans[4].items[4].ss, true);
  const alt = (d, i) => S.plans[d].items[i].alts.map(a => exOf(S, a).name);
  assert.deepEqual(alt(0, 2), ['Dips an Ringen']);
  assert.deepEqual(alt(0, 5), ['Nacken Curls Kabel mit Kopfgeschirr']);
  assert.deepEqual(alt(1, 1), ['Kabelrudern sitzend']);
  assert.deepEqual(alt(5, 1), ['Kniebeuge normal']);
  assert.deepEqual(alt(1, 2), []);
  assert.equal(named(S, 'Dips an Ringen')[0].load, 'bwplus');
});

test('Umstellung vom alten Plan: Historie bleibt, Umbenennungen übernehmen sie', () => {
  const S = oldState();
  const tbar = named(S, 'T-Bar Rudern brustgestützt')[0].id, seit = named(S, 'Seitheben Maschine')[0].id;
  const oldPlanIds = S.plans.map(p => p.id);
  assert.equal(P.syncProgram(S, uid, 9000), true);
  // Trainings unverändert vorhanden
  assert.equal(S.workouts.length, 2);
  // Seitheben Maschine -> Seitheben Kabel einarmig: gleiche ID, neuer Name
  assert.equal(exOf(S, seit).name, 'Seitheben Kabel einarmig');
  // T-Bar -> Kurzhantelrudern auf Schrägbank (gab es schon als Alternative): zusammengeführt
  const row = named(S, 'Kurzhantelrudern auf Schrägbank');
  assert.equal(row.length, 1);
  assert.equal(S.workouts[0].items[0].exId, row[0].id);
  assert.ok(!S.exercises.some(e => e.id === tbar));
  // Crunch Maschine + Kabel Crunch zusammengeführt, beide Einträge gehören jetzt zu Kabel Crunch
  const crunch = named(S, 'Kabel Crunch');
  assert.equal(crunch.length, 1);
  assert.deepEqual(S.workouts[1].items.slice(0, 2).map(i => i.exId), [crunch[0].id, crunch[0].id]);
  assert.equal(named(S, 'Crunch Maschine').length, 0);
  // Brustpresse kommt nicht mehr vor: mit Historie nur versteckt
  assert.equal(named(S, 'Brustpresse Maschine')[0].archived, true);
  // Nicht mehr verwendet und ohne Historie: entfernt
  assert.equal(named(S, 'Rudermaschine').length, 0);
  // Pläne behalten ihre ID, Programmstart bleibt
  assert.deepEqual(S.plans.map(p => p.id), oldPlanIds);
  assert.equal(S.settings.cycle.start, '2026-11-30');
  // Startgewicht 80 kg vom alten Bankdrücken-Plan bleibt
  assert.equal(S.plans[0].items[0].sets.find(s => s.t === 'top').kg, 80);
  // Keine doppelten Namen unter den aktiven Übungen
  const active = S.exercises.filter(e => !e.archived).map(e => e.name);
  assert.equal(new Set(active).size, active.length);
  // Vorschlag für Kurzhantelrudern nutzt die alte T-Bar-Historie
  const h = S.workouts.filter(w => w.items.some(i => i.exId === row[0].id)).map(w => ({ start: w.start, sets: w.items.filter(i => i.exId === row[0].id).flatMap(i => i.sets) }));
  const r = GL.buildSession(row[0], S.plans[1].items[1].sets, h, { info: { phase: 'normal' }, lastStart: 2000 });
  assert.equal(r.sets.filter(s => s.t === 'n')[0].kg, 40);
});

test('Sätze pro Muskel pro Woche (geplant)', () => {
  const S = fresh(); P.syncProgram(S, uid, 1);
  const byId = Object.fromEntries(S.exercises.map(e => [e.id, e]));
  const m = GL.muscleSets(S.plans.flatMap(p => p.items), byId);
  // Brust: Bank 3 + Schrägbank LH 3 + Dips 2 + Schrägbank KH 3 + Fly 3 = 14
  assert.equal(m.Brust, 14);
  assert.equal(m['Schulter seitlich'], 8);
});
