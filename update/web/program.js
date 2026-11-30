'use strict';
/* Trainingsplan PPL Homegym (6 Tage) als Vorlage.
   syncProgram gleicht den App-Zustand einmalig mit diesem Plan ab: Übungen werden über den Namen
   gefunden (ID und damit die Historie bleiben), Umbenennungen übernehmen die Historie,
   Trainings und Körpergewicht bleiben unberührt. */
(function (root) {
  const SEED_ID = 'ppl-homegym-2026-11';
  const chest = { Brust: 1, Trizeps: 0.5 }, back = { 'Rücken': 1, Bizeps: 0.5 };
  const side = { 'Schulter seitlich': 1 }, rear = { 'Schulter hinten': 1 };
  // Übungen: Typ, Schrittweite, Langhantel, pro Seite, Muskeln
  const EX = {
    bench: { name: 'Bankdrücken (Heavy)', step: 2.5, barbell: true, muscles: chest },
    inclineBB: { name: 'Schrägbankdrücken Langhantel 30°', step: 2.5, barbell: true, muscles: chest },
    inclineDBalt: { name: 'Schrägbank Kurzhantel', step: 2, muscles: chest },
    dips: { name: 'Dips mit Zusatzgewicht', load: 'bwplus', step: 2.5, muscles: chest },
    ringDips: { name: 'Dips an Ringen', load: 'bwplus', step: 2.5, muscles: chest },
    latRaiseC: { name: 'Seitheben Kabel einarmig', step: 1.25, perLeg: true, muscles: side },
    latRaiseDB: { name: 'Seitheben Kurzhantel', step: 1, muscles: side },
    ohTriC: { name: 'Trizeps Überkopf Kabel', step: 1.25, muscles: { Trizeps: 1 } },
    ohTriDB: { name: 'Überkopf Kurzhantel', step: 2, muscles: { Trizeps: 1 } },
    neckCurl: { name: 'Nacken Curls (Scheibe)', step: 1.25, muscles: { Nacken: 1 } },
    neckCurlC: { name: 'Nacken Curls Kabel mit Kopfgeschirr', step: 1.25, muscles: { Nacken: 1 } },
    pullup: { name: 'Klimmzüge mit Zusatzgewicht', load: 'bwplus', step: 2.5, muscles: back },
    latPull: { name: 'Latzug', step: 2.5, muscles: back },
    dbRowIncl: { name: 'Kurzhantelrudern auf Schrägbank', step: 2, muscles: back },
    cableRow: { name: 'Kabelrudern sitzend', step: 2.5, muscles: back },
    pulloverC: { name: 'Kabel Pullover gestreckte Arme', step: 1.25, muscles: { 'Rücken': 1 } },
    revFlyC: { name: 'Reverse Fly Kabel einarmig', step: 1.25, perLeg: true, muscles: rear },
    facePull: { name: 'Face Pulls', step: 1.25, muscles: rear },
    scottSZ: { name: 'Scott Curls SZ-Stange', step: 1.25, muscles: { Bizeps: 1 } },
    scottDB: { name: 'Scott Curls Kurzhantel', step: 1, muscles: { Bizeps: 1 } },
    shrugs: { name: 'Kurzhantel Shrugs', step: 2, muscles: { Trapez: 1 } },
    neckExt: { name: 'Nacken Extension (Kopfgeschirr)', step: 1.25, muscles: { Nacken: 1 } },
    squat: { name: 'Kniebeuge (Heavy)', step: 5, barbell: true, muscles: { Quads: 1, Po: 0.5 } },
    rdl: { name: 'Rumänisches Kreuzheben', step: 2.5, barbell: true, muscles: { Beinbeuger: 1, Po: 0.5 } },
    dbRdl: { name: 'Kurzhantel RDL', step: 2, muscles: { Beinbeuger: 1, Po: 0.5 } },
    legCurlS: { name: 'Beinbeuger sitzend', step: 1.25, muscles: { Beinbeuger: 1 } },
    legCurlL: { name: 'Beinbeuger liegend', step: 1.25, muscles: { Beinbeuger: 1 } },
    legExt: { name: 'Beinstrecker', step: 1.25, muscles: { Quads: 1 } },
    calfSt: { name: 'Wadenheben stehend', step: 2.5, barbell: true, muscles: { Waden: 1 } },
    cableCrunch: { name: 'Kabel Crunch', step: 1.25, muscles: { Bauch: 1 } },
    ohp: { name: 'Schulterdrücken Langhantel stehend', step: 2.5, barbell: true, muscles: { 'Schulter vorne': 1, Trizeps: 0.5 } },
    dbOhp: { name: 'Kurzhantel Schulterdrücken', step: 2, muscles: { 'Schulter vorne': 1, Trizeps: 0.5 } },
    inclineDB: { name: 'Schrägbankdrücken Kurzhantel 30°', step: 2, muscles: chest },
    dbFly: { name: 'Kurzhantel Fly', step: 1, muscles: { Brust: 1 } },
    skull: { name: 'Skull Crushers SZ-Stange', step: 1.25, muscles: { Trizeps: 1 } },
    ropePush: { name: 'Trizepsdrücken Seil', step: 1.25, muscles: { Trizeps: 1 } },
    latPullN: { name: 'Latzug neutraler Griff', step: 2.5, muscles: back },
    bayesian: { name: 'Bayesian Curl einarmig', step: 1.25, perLeg: true, muscles: { Bizeps: 1 } },
    inclCurl: { name: 'Schrägbankcurls Kurzhantel', step: 1, muscles: { Bizeps: 1 } },
    wristCurl: { name: 'Handgelenkcurls Kurzhantel', step: 1, muscles: { Unterarme: 1 } },
    wristExt: { name: 'Handgelenk Extension Kurzhantel', step: 1, muscles: { Unterarme: 1 } },
    deadlift: { name: 'Kreuzheben (Heavy)', step: 5, barbell: true, muscles: { Beinbeuger: 0.5, Po: 0.5, 'Rücken': 0.5 } },
    sumo: { name: 'Sumo Kreuzheben', step: 5, barbell: true, muscles: { Beinbeuger: 0.5, Po: 0.5, 'Rücken': 0.5 } },
    heelSquat: { name: 'Kniebeuge Fersen erhöht', step: 2.5, barbell: true, muscles: { Quads: 1, Po: 0.5 } },
    squatN: { name: 'Kniebeuge normal', step: 2.5, barbell: true, muscles: { Quads: 1, Po: 0.5 } },
    hipThrust: { name: 'Hip Thrust', step: 2.5, barbell: true, muscles: { Po: 1 } },
    lunges: { name: 'Ausfallschritte gehend Kurzhantel', step: 2, perLeg: true, muscles: { Po: 1, Quads: 0.5 } }
  };
  /** Alt -> Neu: Historie geht mit */
  const RENAMES = [
    ['Seitheben Maschine', 'Seitheben Kabel einarmig'],
    ['T-Bar Rudern brustgestützt', 'Kurzhantelrudern auf Schrägbank'],
    ['Lat Pullover Maschine', 'Kabel Pullover gestreckte Arme'],
    ['Reverse Butterfly Maschine', 'Reverse Fly Kabel einarmig'],
    ['Schrägbankdrücken Multipresse 30°', 'Schrägbankdrücken Kurzhantel 30°'],
    ['Butterfly Maschine', 'Kurzhantel Fly'],
    ['Bayesian Curl beidarmig', 'Bayesian Curl einarmig'],
    ['Hackenschmidt Kniebeuge', 'Kniebeuge Fersen erhöht'],
    ['Crunch Maschine', 'Kabel Crunch'],
    ['Scott Curls Kurzhanteln', 'Scott Curls Kurzhantel']
  ];
  /** Übungen aus dem vorigen Plan, die nicht mehr vorkommen (ohne Historie weg, mit Historie versteckt) */
  const RETIRED = ['Brustpresse Maschine', 'Seitheben Kabel beidarmig', 'Kabel Pullover Seil', 'Multipresse Kniebeuge', 'Wadenheben Beinpresse',
    'Kabel überkreuz', 'Rudermaschine', 'Pendel oder Multipresse Kniebeuge', 'Glute Drive Maschine', 'Beinpresse'];

  // Satz-Bausteine: Aufwärmen (kg fest oder "x%"), Normal, Top Set, Back-off (Faktor)
  const R = s => { if (s === 'Aus' || s == null) return 0; const [m, x] = String(s).split(':'); return +m * 60 + +x; };
  const W = (goal, rest, kg) => { const s = { t: 'w', goal: String(goal), rest: R(rest) }; if (typeof kg === 'string' && kg.endsWith('%')) s.pct = parseFloat(kg); else if (kg != null) s.kg = kg; return s; };
  const N = (n, rest, goal = '8-12') => Array.from({ length: n }, () => ({ t: 'n', goal, rest: R(rest) }));
  const T = (goal, rest) => ({ t: 'top', goal, rest: R(rest) });
  const B = (n, rest, factor = 0.8) => Array.from({ length: n }, () => ({ t: 'bo', goal: '8-12', rest: R(rest), factor }));
  const I = (ex, sets, rir, note, alt, extra) => Object.assign({ ex, sets: sets.flat(), rir, note: note || '', alts: alt ? [alt] : [] }, extra || {});

  const DAYS = [
    { day: 1, name: 'Push A', items: [
      // Bankdrücken: 20 kg Stange fest, 40/55/70 als Prozent vom Top Set (bei 80 kg genau 40/55/70)
      I('bench', [W(10, 'Aus', 20), W(5, 'Aus', '50%'), W(3, '1:00', '68.75%'), W(1, '2:30', '87.5%'), T('1-3', '3:30'), B(2, '2:30')], '1', 'Sicherheitsablagen'),
      I('inclineBB', [W(5, '0:30', '55%'), N(3, '2:00')], '1', 'Winkel immer gleich', 'inclineDBalt'),
      I('dips', [W(5, '1:00', 0), N(2, '2:00')], '1', 'Leicht vorlehnen', 'ringDips'),
      I('latRaiseC', [W(10, 'Aus'), N(4, '1:00')], '0-1', 'Untere Rolle, letzter Satz plus Partials', 'latRaiseDB'),
      I('ohTriC', [W(10, 'Aus'), N(3, '1:30')], '0-1', 'Seil, volle Dehnung hinter dem Kopf', 'ohTriDB'),
      I('neckCurl', [N(2, '1:00')], '2', 'Kinn zur Brust, langsam, erste 4 Wochen leicht', 'neckCurlC')
    ] },
    { day: 2, name: 'Pull A', items: [
      I('pullup', [W(5, '1:30', 0), W(2, '2:00', '50%'), N(3, '2:30')], '1', 'Ab 12 sauberen Wdh mehr Zusatzgewicht', 'latPull'),
      I('dbRowIncl', [W(6, '1:00', '50%'), N(3, '2:00')], '1', 'Brust auf der Bank, Ellbogen 45°', 'cableRow'),
      I('pulloverC', [W(8, '0:30'), N(2, '1:30')], '0-1', 'Obere Rolle, Seil oder Stange'),
      I('revFlyC', [N(3, '1:00')], '0-1', 'Kniend an der oberen Rolle, über Kreuz', 'facePull'),
      I('scottSZ', [W(8, '0:30'), N(3, '1:30')], '0-1', 'Curlbank', 'scottDB'),
      I('shrugs', [N(2, '1:30')], '1', 'Oben 1 s halten'),
      I('neckExt', [N(2, '1:00')], '2', 'Langsam, erste 4 Wochen leicht')
    ] },
    { day: 3, name: 'Legs A', items: [
      I('squat', [W(10, 'Aus', 20), W(5, 'Aus', '50%'), W(3, '1:00', '70%'), W(1, '2:30', '85%'), T('3-5', '4:00'), B(2, '3:00')], '1', 'Sicherheitsablagen im Rack'),
      I('rdl', [W(5, '1:00', '50%'), N(3, '2:30')], '2', 'Nie bis zum Versagen', 'dbRdl'),
      I('legCurlS', [W(8, '0:30'), N(3, '1:30')], '0-1', '', 'legCurlL'),
      I('legExt', [W(10, '0:30'), N(3, '1:30')], '0-1', 'Lehne nach hinten'),
      I('calfSt', [N(4, '1:30')], '0-1', 'Langhantel im Rack, Vorfuss auf Scheibe, unten 2 s halten'),
      I('cableCrunch', [N(3, '1:00')], '0-1', 'Kniend an der oberen Rolle, oben aus der Dehnung starten')
    ] },
    { day: 4, name: 'Push B', items: [
      I('ohp', [W(8, 'Aus', 20), W(5, '1:00', '50%'), W(2, '2:00', '75%'), N(3, '2:30')], '1', '', 'dbOhp'),
      I('inclineDB', [W(5, '0:30', '55%'), N(3, '2:00')], '1', '', 'inclineBB'),
      I('dbFly', [W(10, '0:30'), N(3, '1:30')], '0-1', 'Volle Dehnung, oben bei Schulterbreite stoppen'),
      I('latRaiseC', [N(4, '1:00')], '0-1', 'Untere Rolle, letzter Satz plus Partials', 'latRaiseDB'),
      I('skull', [W(10, '0:30'), N(3, '1:30')], '0-1', 'Hinter den Kopf ablassen', 'ropePush'),
      I('neckCurl', [N(2, '1:00')], '2', '', 'neckCurlC')
    ] },
    { day: 5, name: 'Pull B', items: [
      I('latPullN', [W(8, 'Aus', '50%'), W(4, '1:00', '75%'), N(3, '2:00')], '0-1', 'Beine unter dem Polster fixieren', 'pullup'),
      I('cableRow', [W(6, '0:30', '50%'), N(3, '2:00')], '1', 'Untere Rolle', 'dbRowIncl'),
      I('bayesian', [W(8, '0:30'), N(3, '1:00')], '0-1', 'Untere Rolle, Rücken zur Station', 'inclCurl'),
      I('revFlyC', [N(2, '1:00')], '0-1', 'Kniend an der oberen Rolle', 'facePull'),
      I('wristCurl', [N(3, 'Aus')], '0-1', 'Supersatz mit nächster Übung', null, { ss: true }),
      I('wristExt', [N(3, '1:00')], '0-1', ''),
      I('neckExt', [N(2, '1:00')], '2', '')
    ] },
    { day: 6, name: 'Legs B', items: [
      I('deadlift', [W(5, 'Aus', 60), W(3, '1:00', '60%'), W(1, '2:00', '80%'), W(1, '3:00', '90%'), T('2-4', '4:00'), B(1, '4:00')], '2', 'Nie bis zum Versagen', 'sumo'),
      I('heelSquat', [W(6, '1:00', '50%'), N(3, '2:30')], '1', 'Scheibe unter den Fersen, aufrecht, tief, leichter als Mittwoch', 'squatN'),
      I('hipThrust', [W(6, '1:00', '50%'), N(2, '2:00')], '1', 'Oben 1 s halten, Handtuch oder Polster um die Stange'),
      I('lunges', [N(2, '2:00')], '1-2', ''),
      I('legCurlS', [W(8, '0:30'), N(3, '1:30')], '0-1', '', 'legCurlL'),
      I('legExt', [N(3, '1:30')], '0-1', 'Letzter Satz plus Partials'),
      I('calfSt', [N(4, '1:30')], '0-1', 'Langhantel im Rack, Vorfuss auf Scheibe'),
      I('cableCrunch', [N(3, '1:00')], '0-1', 'Kniend an der oberen Rolle')
    ] }
  ];

  const low = s => String(s || '').trim().toLowerCase();
  const usedIds = S => new Set(S.workouts.flatMap(w => w.items.map(i => i.exId)));
  /** Alle Verweise von einer Übung auf eine andere umhängen (Trainings, Pläne, laufendes Training) */
  function reassign(S, from, to) {
    for (const w of S.workouts) for (const i of w.items) if (i.exId === from) i.exId = to;
    for (const p of S.plans) for (const i of p.items) { if (i.exId === from) i.exId = to; if (i.alts) i.alts = [...new Set(i.alts.map(a => a === from ? to : a))].filter(a => a !== i.exId); }
    if (S.active) for (const i of S.active.items) { if (i.exId === from) i.exId = to; if (i.alts) i.alts = i.alts.map(a => a === from ? to : a); }
  }

  /** Gleicht den Zustand einmalig mit dem Plan ab. Gibt true zurück, wenn etwas geändert wurde. */
  function syncProgram(S, uid, now) {
    if (S.settings.seed === SEED_ID) return false;
    const fresh = !S.settings.seed;
    if (fresh) {
      // Erste Einrichtung: Test-Pläne weg, Test-Übungen ohne Historie weg
      const used = usedIds(S);
      S.exercises = S.exercises.filter(e => used.has(e.id)).map(e => Object.assign(e, { archived: true }));
      S.plans = [];
    }
    const byName = n => S.exercises.find(e => low(e.name) === low(n) && !e.archived) || S.exercises.find(e => low(e.name) === low(n));
    // 1. Umbenennungen: ID bleibt, also bleibt die Historie. Gibt es den neuen Namen schon, zusammenführen.
    for (const [oldN, newN] of RENAMES) {
      const o = byName(oldN); if (!o) continue;
      const n = S.exercises.find(e => e !== o && low(e.name) === low(newN));
      if (n) { reassign(S, o.id, n.id); delete n.archived; S.exercises = S.exercises.filter(e => e !== o); }
      else { o.name = newN; delete o.archived; }
    }
    // 2. Übungen des Plans sicherstellen und Einstellungen übernehmen (Notiz der Übung bleibt)
    const ids = {};
    for (const k in EX) {
      const d = EX[k]; let e = byName(d.name);
      if (!e) { e = { id: uid(), name: d.name, note: '' }; S.exercises.push(e); }
      Object.assign(e, { mode: 'reps', load: d.load || 'weight', step: d.step, barbell: !!d.barbell, perLeg: !!d.perLeg, muscles: Object.assign({}, d.muscles) });
      delete e.archived;
      ids[k] = e.id;
    }
    // 3. Nicht mehr verwendete Übungen des alten Plans: ohne Historie entfernen, mit Historie verstecken
    const used = usedIds(S), keepIds = new Set(Object.values(ids));
    const customRefs = new Set(S.plans.filter(p => !p.day).flatMap(p => p.items.flatMap(i => [i.exId, ...(i.alts || [])])));
    S.exercises = S.exercises.filter(e => {
      if (keepIds.has(e.id) || !RETIRED.some(n => low(n) === low(e.name)) || customRefs.has(e.id)) return true;
      if (used.has(e.id)) { e.archived = true; return true; }
      return false;
    });
    // 4. Pläne Mo bis Sa ersetzen (Plan-ID bleibt, damit „zuletzt trainiert“ stimmt). Eigene Pläne ohne Tag bleiben.
    for (const day of DAYS) {
      const old = S.plans.find(p => p.day === day.day) || S.plans.find(p => low(p.name) === low(day.name));
      const items = day.items.map(it => ({
        id: uid(), exId: ids[it.ex], rir: it.rir, note: it.note, alts: it.alts.map(a => ids[a]), ss: !!it.ss,
        sets: it.sets.map(s => Object.assign({}, s, s.kg != null ? { kgAt: now } : {}))
      }));
      // Startgewicht des Top Sets aus dem alten Plan übernehmen (gilt nur, wenn neuer als dein letztes Training)
      if (old) for (const it of items) {
        const oi = old.items.find(x => x.exId === it.exId); if (!oi) continue;
        const ot = (oi.sets || []).find(s => s.t === 'top' && s.kg != null), nt = it.sets.find(s => s.t === 'top');
        if (ot && nt) { nt.kg = ot.kg; nt.kgAt = ot.kgAt; }
      }
      if (old) Object.assign(old, { name: day.name, day: day.day, items });
      else S.plans.push({ id: uid(), name: day.name, day: day.day, items });
    }
    if (fresh) {
      Object.assign(S.settings.cycle, { start: null, reentry: 4, block: 7, firstBlock: 10, deloadStart: null });
      S.settings.deloadOn = false;
    }
    S.settings.deload = Object.assign({ weightPct: 10, repsPct: 0, setsPct: 50 }, S.settings.deload || {}, { repsPct: 0, setsPct: 50 });
    S.settings.seed = SEED_ID;
    return true;
  }

  const P = { SEED_ID, EX, DAYS, RENAMES, RETIRED, syncProgram, applyProgram: syncProgram };
  if (typeof module !== 'undefined' && module.exports) module.exports = P; else root.GL_PROGRAM = P;
})(typeof window !== 'undefined' ? window : globalThis);
