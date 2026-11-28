/* ===== Einstellungen für die Lehrkraft ===== */
// Robot Karol Online (Spielwiese = freies Programmieren). #CODE startet im Text-Modus „Karol Code“.
const KAROL = {
  code: 'https://karol.arrrg.de/spielwiese#CODE',
  bloecke: 'https://karol.arrrg.de/spielwiese'
};
// Reihenfolge der Seiten. Eine Seite wird erst freigeschaltet, wenn auf allen Seiten davor
// alle Häkchen gesetzt und alle Fragen richtig beantwortet sind.
const SEITEN = [
  { f: 'index.html', t: 'Start' },
  { f: '1-oberflaeche.html', t: '1 Oberfläche' },
  { f: '2-karol-steuern.html', t: '2 Karol steuern' },
  { f: '3-welt-speichern.html', t: '3 Welt & Speichern' },
  { f: '4-sequenz.html', t: '4 Sequenz' },
  { f: '5-wiederholung.html', t: '5 Wiederholung' },
  { f: '6-uebung-mauer.html', t: '6 Übung 4er-Mauer' },
  { f: '7-bis-zur-wand.html', t: '7 Bis zur Wand' },
  { f: '8-uebung-schwimmbad.html', t: '8 Übung Schwimmbad' },
  { f: '9-weitere-aufgaben.html', t: '★ Weitere Aufgaben' }
];
// true = Seiten der Reihe nach freischalten. false = alle Seiten sofort offen (z. B. für die Lehrkraft).
const SPERRE = true;
// Geheimwort für die Fortschrittscodes. Wird es geändert, gelten alle bisher ausgegebenen Codes nicht mehr.
const CODE_GEHEIM = 'RS-Marktoberdorf-Karol-1.2';
/* ========================================== */

{
  const store = {
    get(k) { try { return localStorage.getItem('karolkurs:' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('karolkurs:' + k, v); } catch (e) {} },
    clear() { try { Object.keys(localStorage).filter(k => k.startsWith('karolkurs:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
  };
  const here = (location.pathname.split('/').pop() || 'index.html');
  const lokal = location.protocol === 'file:';
  const idx = SEITEN.findIndex(s => s.f === here);

  /* ----- Freischalten ----- */
  // Eine Seite gilt als erledigt, wenn sie fertig gemeldet wurde. Die Startseite ist immer erledigt.
  const erledigt = f => f === 'index.html' || store.get('fertig:' + f) === '1';
  const offen = i => !SPERRE || i <= 1 || SEITEN.slice(0, i).every(s => erledigt(s.f));
  const ersteOffene = i => SEITEN.slice(0, i).find(s => !erledigt(s.f));

  /* ----- Fortschrittscode: z. B. K4-7FQA = Seiten 1 bis 4 erledigt ----- */
  const ZEICHEN = 'ACDEFGHJKLMNPQRTUVWXYZ2345679';
  const pruefsumme = n => {
    let h = 2166136261;
    for (const c of CODE_GEHEIM + ':' + n) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h >>>= 0;
    let t = '';
    for (let i = 0; i < 4; i++) { t += ZEICHEN[h % ZEICHEN.length]; h = Math.floor(h / ZEICHEN.length); }
    return t;
  };
  const codeFuer = n => `K${n}-${pruefsumme(n)}`;
  // Bis zu welcher Seite ist ohne Lücke alles erledigt?
  const stand = () => { let n = 0; for (let i = 1; i < SEITEN.length && erledigt(SEITEN[i].f); i++) n = i; return n; };
  const leseCode = t => {
    const m = String(t).toUpperCase().replace(/[\s\-–—]/g, '').match(/^K?(\d)([A-Z0-9]{4})$/);
    if (!m) return 0;
    const n = +m[1];
    return n >= 1 && n < SEITEN.length && pruefsumme(n) === m[2] ? n : 0;
  };

  // Kopfzeile mit Kapiteln und Ansicht
  const top = document.querySelector('header.top');
  const work = document.querySelector('.work');
  const kopf = () => {
    if (!top) return;
    top.innerHTML = '<div class="brand">Robot Karol<small>Modul 1.2</small></div>' +
      (work ? '<div class="ansicht" role="group" aria-label="Ansicht"><button type="button" data-ansicht="beide" aria-pressed="true" title="Robot Karol und Anleitung nebeneinander">◧ Beides</button><button type="button" data-ansicht="karol" aria-pressed="false" title="Nur Robot Karol anzeigen">Nur Karol</button><button type="button" data-ansicht="anleitung" aria-pressed="false" title="Nur die Anleitung anzeigen">Nur Anleitung</button></div>' : '') +
      '<nav aria-label="Kapitel">' +
      SEITEN.map((s, i) => offen(i)
        ? `<a href="${s.f}"${s.f === here ? ' aria-current="page"' : ''}>${s.t}</a>`
        : `<a class="locked" aria-disabled="true" title="Erst die Seiten davor erledigen" data-sperre="${i}">🔒 ${s.t}</a>`).join('') + '</nav>';
    top.querySelectorAll('[data-ansicht]').forEach(b => b.addEventListener('click', () => ansicht(b.dataset.ansicht)));
    top.querySelectorAll('a.locked').forEach(a => a.addEventListener('click', e => { e.preventDefault(); hinweis(`Diese Seite ist noch gesperrt. Erledige zuerst alle Aufgaben auf „${ersteOffene(+a.dataset.sperre).t}“.`); }));
  };
  const ansicht = v => {
    document.body.classList.toggle('hide-tasks', v === 'karol');
    document.body.classList.toggle('hide-karol', v === 'anleitung');
    top.querySelectorAll('[data-ansicht]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ansicht === v));
  };
  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.hidden = true;
  document.body.appendChild(toast);
  let tt;
  const hinweis = text => { toast.textContent = text; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; }, 4500); };
  kopf();

  // Seite direkt aufgerufen, obwohl sie noch gesperrt ist
  const tp = document.querySelector('.task-pane');
  if (idx > 1 && !offen(idx) && tp) {
    const vor = ersteOffene(idx);
    tp.querySelector('.task-inner').insertAdjacentHTML('afterbegin',
      `<div class="sperre"><div><h2>🔒 Noch gesperrt</h2><p>Erledige zuerst alle Aufgaben auf der Seite <strong>${vor.t}</strong>.</p><p><a class="check" href="${vor.f}">Zu „${vor.t}“</a></p></div></div>`);
    document.body.classList.add('gesperrt');
  }

  // Startseite: Kacheln gesperrter Seiten
  document.querySelectorAll('.path a').forEach(a => {
    const i = SEITEN.findIndex(s => s.f === a.getAttribute('href'));
    if (i > 0 && !offen(i)) {
      a.classList.add('locked');
      a.setAttribute('aria-disabled', 'true');
      a.addEventListener('click', e => { e.preventDefault(); hinweis(`Diese Seite ist noch gesperrt. Erledige zuerst alle Aufgaben auf „${ersteOffene(i).t}“.`); });
    } else if (i > 0 && erledigt(a.getAttribute('href'))) {
      a.querySelector('.n').insertAdjacentHTML('afterend', ' <span class="erledigt">✓ erledigt</span>');
    }
  });

  // Startseite: Fortschrittscode anzeigen und eingeben
  const codeFeld = document.getElementById('code');
  if (codeFeld) {
    const mein = document.getElementById('meincode');
    const n0 = stand();
    if (mein) mein.innerHTML = n0 ? `Dein aktueller Code: <strong class="codewert">${codeFuer(n0)}</strong>` : '';
    const meldung = document.getElementById('codemeldung');
    const los = () => {
      const n = leseCode(codeFeld.value);
      if (!n) { meldung.className = 'fb bad'; meldung.textContent = 'Dieser Code stimmt nicht. Prüfe Buchstaben und Zahlen.'; codeFeld.classList.add('bad-field'); return; }
      for (let i = 1; i <= n; i++) store.set('fertig:' + SEITEN[i].f, '1');
      const ziel = SEITEN[Math.min(n + 1, SEITEN.length - 1)];
      meldung.className = 'fb ok'; meldung.textContent = `Richtig! Weiter geht’s mit „${ziel.t}“ …`;
      codeFeld.classList.remove('bad-field'); codeFeld.classList.add('ok-field');
      setTimeout(() => { location.href = ziel.f; }, 900);
    };
    document.getElementById('codeok').addEventListener('click', los);
    codeFeld.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); los(); } });
  }

  // Startseite: Fortschritt zurücksetzen
  document.querySelectorAll('.nur-lokal').forEach(el => { el.hidden = !lokal; });
  const reset = document.getElementById('reset');
  if (reset) reset.addEventListener('click', () => {
    if (confirm('Alle Häkchen, Antworten und Freischaltungen in diesem Browser löschen?')) { store.clear(); location.reload(); }
  });

  /* ----- Robot Karol links ----- */
  const pane = document.querySelector('.editor-pane');
  let frame = null;
  const MINW = 1150; // Robot Karol braucht etwa 1150 px Breite. Ist der Platz kleiner, wird es verkleinert dargestellt.
  const oeffnenFenster = url => {
    const w = Math.round(screen.availWidth * 0.62), h = screen.availHeight;
    const win = window.open(url, 'karol', `left=0,top=0,width=${w},height=${h}`);
    if (win) win.focus();
  };
  let aktuelleUrl = '';
  // Lädt eine Adresse in Robot Karol links (oder bei lokal geöffneten Dateien im eigenen Fenster)
  const ladeKarol = (url, zeigen) => {
    aktuelleUrl = url;
    const nt = pane && pane.querySelector('#newtab');
    if (nt) nt.href = url;
    if (lokal || !frame) { if (zeigen) oeffnenFenster(url); return; }
    frame.src = 'about:blank';
    setTimeout(() => { frame.src = url; }, 50);
    if (zeigen && document.body.classList.contains('hide-karol')) ansicht('beide');
  };
  if (pane) {
    const url = pane.dataset.url || KAROL[pane.dataset.modus === 'bloecke' ? 'bloecke' : 'code'];
    aktuelleUrl = url;
    const bar = '<div class="editor-bar"><span class="lbl">Robot Karol Online</span>' +
      (lokal ? '' : '<button type="button" id="reload" title="Robot Karol neu laden – ungespeicherte Arbeit geht verloren!">↻ Neu laden</button>') +
      `<a class="btn" id="newtab" href="${url}" target="karol" rel="noopener">Im eigenen Fenster öffnen ↗</a>` +
      '<span class="hint">Speichern: <span class="ui">☰ Menü</span> → <span class="ui">Programm speichern</span></span></div>';
    if (lokal) {
      // Robot Karol Online erlaubt das Einbetten nur in Webseiten (https), nicht in Dateien, die per Doppelklick geöffnet wurden.
      pane.innerHTML = bar + `<div class="fallback">
        <svg viewBox="0 0 120 120" width="96" height="96" aria-hidden="true"><rect x="8" y="8" width="104" height="80" rx="8" fill="#fff" stroke="#1f2440" stroke-width="4"/><rect x="8" y="8" width="104" height="16" rx="8" fill="#6b4fd8"/><path d="M40 104h40M60 88v16" stroke="#1f2440" stroke-width="4" stroke-linecap="round"/><path d="M50 46l20 20M70 46L50 66" stroke="#c2362b" stroke-width="6" stroke-linecap="round"/></svg>
        <h2>Robot Karol öffnet sich in einem eigenen Fenster</h2>
        <p>Diese Seite wurde direkt als Datei geöffnet. Robot Karol Online lässt sich dann nicht hier einbetten.</p>
        <p><button type="button" class="check big" id="openkarol">Robot Karol öffnen ↗</button></p>
        <p class="small">Lege die beiden Fenster nebeneinander: Klicke in ein Fenster und drücke <kbd>⊞ Win</kbd> + <kbd>←</kbd>, im anderen <kbd>⊞ Win</kbd> + <kbd>→</kbd>.</p>
      </div>`;
      pane.querySelector('#openkarol').addEventListener('click', () => oeffnenFenster(aktuelleUrl));
      pane.querySelector('#newtab').addEventListener('click', e => { e.preventDefault(); oeffnenFenster(aktuelleUrl); });
    } else {
      pane.innerHTML = bar + `<div class="frame-wrap"><iframe id="editor" title="Robot Karol Online" src="${url}" allow="fullscreen; clipboard-read; clipboard-write"></iframe></div>`;
      frame = pane.querySelector('#editor');
      const wrap = pane.querySelector('.frame-wrap');
      const fit = () => {
        const w = wrap.clientWidth, h = wrap.clientHeight;
        if (!w || !h) return;
        const k = Math.min(1, w / MINW);
        frame.style.width = (w / k) + 'px';
        frame.style.height = (h / k) + 'px';
        frame.style.transform = k < 1 ? `scale(${k})` : '';
      };
      new ResizeObserver(fit).observe(wrap);
      pane.querySelector('#reload').addEventListener('click', () => {
        if (confirm('Robot Karol wird neu geladen. Nicht gespeicherte Programme gehen verloren. Fortfahren?')) ladeKarol(aktuelleUrl);
      });
    }
  }
  // Knöpfe, die eine Aufgabe links in Robot Karol laden
  document.querySelectorAll('[data-karol]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-karol]').forEach(x => x.closest('.aufgabe') && x.closest('.aufgabe').classList.toggle('aktiv', x === b));
    ladeKarol(b.dataset.karol, true);
  }));

  // Verschiebbarer Trenner
  const div = document.querySelector('.divider');
  if (div && tp) {
    const w = store.get('taskw');
    if (w) document.documentElement.style.setProperty('--taskw', w);
    div.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      div.classList.add('drag');
      if (frame) frame.style.pointerEvents = 'none';
      const move = e => {
        const px = Math.min(Math.max(window.innerWidth - e.clientX, 300), window.innerWidth * 0.75);
        document.documentElement.style.setProperty('--taskw', px + 'px');
      };
      const up = () => {
        div.classList.remove('drag');
        if (frame) frame.style.pointerEvents = '';
        store.set('taskw', getComputedStyle(document.documentElement).getPropertyValue('--taskw'));
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  }

  /* ----- Häkchen, Antworten, Prüfen ----- */
  const boxes = [...document.querySelectorAll('.steps input[type=checkbox]')];
  const fragen = [...document.querySelectorAll('.q')].filter(q => q.querySelector('[data-answer]'));

  boxes.forEach((cb, i) => {
    const key = here + ':' + (cb.dataset.key || i);
    cb.checked = store.get(key) === '1';
    const li = cb.closest('li');
    const upd = () => { li && li.classList.toggle('done', cb.checked); };
    upd();
    cb.addEventListener('change', () => { store.set(key, cb.checked ? '1' : '0'); upd(); fortschritt(); });
  });

  // Häkchen bei den weiteren Aufgaben (freiwillig, zählen nicht für die Sperre)
  document.querySelectorAll('.aufgabe input[type=checkbox]').forEach(cb => {
    const key = here + ':' + cb.dataset.key;
    const karte = cb.closest('.aufgabe');
    cb.checked = store.get(key) === '1';
    karte.classList.toggle('done', cb.checked);
    cb.addEventListener('change', () => { store.set(key, cb.checked ? '1' : '0'); karte.classList.toggle('done', cb.checked); });
  });

  // Freie Textfelder und Struktogramm-Felder merken
  document.querySelectorAll('textarea[data-key], input[type=text][data-key]').forEach(ta => {
    const key = here + ':' + ta.dataset.key;
    ta.value = store.get(key) || '';
    ta.addEventListener('input', () => store.set(key, ta.value));
  });
  // Auswahl- und Zahlenfelder der Fragen merken
  document.querySelectorAll('[data-answer]:not([data-key])').forEach((f, i) => {
    const key = here + ':feld' + i;
    const v = store.get(key);
    if (v !== null) f.value = v;
    f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', () => store.set(key, f.value));
  });

  const norm = s => String(s).toLowerCase().replace(/\s+/g, '').replace(/\(1\)$/, '').replace(',', '.');
  const pruefe = (q, still) => {
    const fields = [...q.querySelectorAll('[data-answer]')];
    const gruppen = {};
    fields.forEach(f => {
      f._ok = f.dataset.answer.split('|').map(norm).includes(norm(f.value));
      if (f.dataset.same) (gruppen[f.dataset.same] = gruppen[f.dataset.same] || []).push(f);
    });
    // Felder mit gleichem data-same müssen denselben Wert haben (z. B. zweimal LinksDrehen)
    Object.values(gruppen).forEach(gr => { if (!gr.every(f => norm(f.value) === norm(gr[0].value))) gr.forEach(f => { f._ok = false; }); });
    const ok = fields.filter(f => f._ok).length;
    const alle = ok === fields.length;
    q.dataset.ok = alle ? '1' : '0';
    if (still && !alle) return alle;
    fields.forEach(f => { f.classList.toggle('ok-field', f._ok); f.classList.toggle('bad-field', !f._ok); });
    const fb = q.querySelector('.fb');
    if (fb) {
      fb.className = 'fb ' + (alle ? 'ok' : 'bad');
      fb.textContent = alle ? 'Richtig! ✓' : (fields.length > 1 ? `${ok} von ${fields.length} richtig – versuch es nochmal.` : 'Noch nicht – versuch es nochmal.');
    }
    return alle;
  };
  fragen.forEach(q => {
    const btn = q.querySelector('.check');
    if (btn) btn.addEventListener('click', () => { pruefe(q); fortschritt(); });
    // Schon richtig beantwortete Fragen wieder als richtig anzeigen
    if ([...q.querySelectorAll('[data-answer]')].every(f => f.value !== '')) pruefe(q, true);
  });

  /* ----- Fortschritt und Weiter-Knopf ----- */
  const pager = document.querySelector('.pager');
  const weiter = pager && pager.querySelector('a:not(.prev)');
  const anzeige = document.createElement('div');
  anzeige.className = 'fortschritt';
  anzeige.setAttribute('aria-live', 'polite');
  if (pager) pager.before(anzeige);
  const fortschritt = () => {
    if (idx < 1) return;
    const offeneBoxen = boxes.filter(b => !b.checked).length;
    const offeneFragen = fragen.filter(q => q.dataset.ok !== '1').length;
    const jetztFertig = offeneBoxen === 0 && offeneFragen === 0;
    // Einmal erledigt bleibt erledigt (auch wenn die Seite über einen Fortschrittscode freigeschaltet wurde)
    if (jetztFertig) store.set('fertig:' + here, '1');
    const fertig = jetztFertig || erledigt(here);
    if (!pager) return;
    const teile = [];
    if (offeneBoxen) teile.push(`${offeneBoxen} ${offeneBoxen === 1 ? 'Schritt' : 'Schritte'} abhaken`);
    if (offeneFragen) teile.push(`${offeneFragen} ${offeneFragen === 1 ? 'Frage' : 'Fragen'} richtig beantworten`);
    const n = stand();
    const code = n ? `<span class="codezeile">Dein Fortschrittscode: <strong class="codewert">${codeFuer(n)}</strong> – schreib ihn in dein Heft. Damit machst du nächstes Mal hier weiter.</span>` : '';
    anzeige.className = 'fortschritt ' + (fertig ? 'ok' : '');
    anzeige.innerHTML = fertig
      ? (jetztFertig ? '✓ Alles erledigt – weiter geht’s!' : '✓ Diese Seite hast du schon erledigt.') + code
      : `<strong>Noch offen:</strong> ${teile.join(' und ')}.`;
    if (weiter && SPERRE && idx < SEITEN.length - 1) {
      weiter.classList.toggle('locked', !fertig);
      weiter.setAttribute('aria-disabled', !fertig);
    }
    kopf();
    const gewaehlt = document.body.classList.contains('hide-tasks') ? 'karol' : document.body.classList.contains('hide-karol') ? 'anleitung' : 'beide';
    ansicht(gewaehlt);
  };
  if (weiter) weiter.addEventListener('click', e => {
    if (weiter.classList.contains('locked')) { e.preventDefault(); hinweis('Erledige zuerst alle Aufgaben auf dieser Seite: Hake alle Schritte ab und beantworte alle Fragen richtig.'); anzeige.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  });
  fortschritt();

  /* ===== Karol-Welten zeichnen =====
     <svg class="welt" data-welt="5x4" data-ziegel="0,0,4;1,0,1" data-karol="0,1,N" data-pfad="0,0;0,3;3,3"></svg>
     Breite x Länge, Ziegel: x,y,Anzahl  ·  Karol: x,y,Blickrichtung (N/O/S/W)  ·  Pfad: Punkte (Zellmitten)
     Koordinaten: x nach Osten (rechts), y nach Süden (nach vorne), 0,0 = hinten links (Startfeld von Karol). */
  document.querySelectorAll('svg.welt').forEach(svg => {
    const [B, L] = svg.dataset.welt.split('x').map(Number);
    const H = +(svg.dataset.hoehe || 3);
    const s = 34, dx = s * 0.55, dy = s * 0.42, hz = s * 0.62;
    const P = (x, y, z) => [x * s - y * dx, y * dy - z * hz];
    const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
    const out = [];
    // Boden
    for (let y = 0; y <= L; y++) { const a = P(0, y, 0), b = P(B, y, 0); out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="g"/>`); }
    for (let x = 0; x <= B; x++) { const a = P(x, 0, 0), b = P(x, L, 0); out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="g"/>`); }
    // Wände hinten und links (gestrichelt)
    for (let x = 0; x <= B; x++) { const a = P(x, 0, 0), b = P(x, 0, H); out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="w"/>`); }
    for (let y = 1; y <= L; y++) { const a = P(0, y, 0), b = P(0, y, H); out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="w"/>`); }
    { const a = P(0, 0, H), b = P(B, 0, H), c = P(0, L, H); out.push(`<polyline points="${pts([c, a, b])}" class="w"/>`); }
    // Pfad
    if (svg.dataset.pfad) {
      const pp = svg.dataset.pfad.split(';').map(t => t.split(',').map(Number)).map(([x, y]) => P(x + .5, y + .5, 0));
      out.push(`<polyline points="${pts(pp)}" class="pfad" marker-end="url(#pf)"/><circle cx="${pp[0][0].toFixed(1)}" cy="${pp[0][1].toFixed(1)}" r="4" class="pstart"/>`);
    }
    // Ziegel und Karol (von hinten nach vorne, von links nach rechts)
    const hoehe = {};
    (svg.dataset.ziegel || '').split(';').filter(Boolean).forEach(t => { const [x, y, n] = t.split(',').map(Number); hoehe[x + ',' + y] = n; });
    const k = svg.dataset.karol ? svg.dataset.karol.split(',') : null;
    for (let y = 0; y < L; y++) for (let x = 0; x < B; x++) {
      const n = hoehe[x + ',' + y] || 0;
      for (let z = 0; z < n; z++) {
        const top = [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)];
        const front = [P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)];
        const east = [P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)];
        out.push(`<polygon points="${pts(east)}" class="z3"/><polygon points="${pts(front)}" class="z2"/><polygon points="${pts(top)}" class="z1"/>`);
      }
      if (k && +k[0] === x && +k[1] === y) {
        const [cx, cy] = P(x + .5, y + .5, n);
        const r = { N: [0, -1], O: [1, 0], S: [0, 1], W: [-1, 0] }[k[2]] || [0, 1];
        const t = P(x + .5 + r[0] * .42, y + .5 + r[1] * .42, n), u = P(x + .5 - r[1] * .2, y + .5 + r[0] * .2, n), v = P(x + .5 + r[1] * .2, y + .5 - r[0] * .2, n);
        out.push(`<polygon points="${pts([t, u, v])}" class="blick"/>`,
          `<g class="karol" transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})"><rect x="-6" y="-14" width="5" height="14" rx="2" class="bein"/><rect x="1" y="-14" width="5" height="14" rx="2" class="bein"/><rect x="-8" y="-31" width="16" height="18" rx="4" class="koerper"/><circle cx="0" cy="-38" r="7" class="kopf"/><path d="M-8 -40a8 8 0 0 1 16 0z" class="kappe"/></g>`);
      }
    }
    // Rahmen: Platz für Wände, gestapelte Ziegel und Karols Kopf
    const kz = k ? (hoehe[k[0] + ',' + k[1]] || 0) * hz + 48 : 0;
    const maxStack = Math.max(0, ...Object.values(hoehe)) * hz;
    const minX = -L * dx - 4, maxX = B * s + 34, minY = -Math.max(H * hz, kz, maxStack) - 12, maxY = L * dy + 6;
    // Nordpfeil oben rechts
    out.push(`<g class="nord" transform="translate(${(maxX - 30).toFixed(1)},${(minY + 26).toFixed(1)})"><line x1="0" y1="0" x2="${(dx * .9).toFixed(1)}" y2="${(-dy * .9).toFixed(1)}" marker-end="url(#pn)"/><text x="${(dx * .9 - 2).toFixed(1)}" y="${(-dy * .9 - 4).toFixed(1)}">N</text></g>`);
    svg.setAttribute('viewBox', `${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}`);
    svg.setAttribute('role', 'img');
    svg.innerHTML = '<defs><marker id="pf" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d0342c"/></marker><marker id="pn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#3d4fd6"/></marker></defs>' + out.join('');
  });

  // Warnung beim Verlassen (Programm nicht gespeichert)
  if (document.body.dataset.warn !== undefined && !lokal) {
    window.addEventListener('beforeunload', e => { e.preventDefault(); e.returnValue = ''; });
  }
}
