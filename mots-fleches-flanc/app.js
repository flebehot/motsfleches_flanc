// Mots fléchés – Edition spéciale Flanc et allié.e.s
// Aucune solution n'est stockée ici : la grille se remplit comme sur papier.
(function () {
  const G = window.GRILLE;
  const H = G.H, W = G.W, C = 100; // taille d'une case dans le plan de la grille (px)
  const STORE = 'mots-fleches-flanc-v1';
  const $ = id => document.getElementById(id);
  const board = $('board'), viewport = $('viewport');

  // ---------- état ----------
  let letters = Array.from({ length: H }, () => Array(W).fill(''));
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (s && s.length === H) letters = s;
  } catch (e) { /* stockage indisponible : on joue sans sauvegarde */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(letters)); } catch (e) {} };

  const isLetter = (r, c) => r >= 0 && c >= 0 && r < H && c < W && G.struct[r][c] !== '#';
  const words = G.words.map((w, i) => ({
    ...w, i,
    cells: Array.from({ length: w.n }, (_, k) => w.dir === 'H' ? [w.r, w.c + k] : [w.r + k, w.c])
  }));
  const wordsAt = {};
  words.forEach(w => w.cells.forEach(([r, c]) => (wordsAt[r + ',' + c] = wordsAt[r + ',' + c] || []).push(w)));

  // phrase mystère : index de case -> numéro dans la phrase
  const mystereAt = {};
  let num = 0;
  G.mystery.forEach(p => { if (p) mystereAt[p[0] + ',' + p[1]] = ++num; });

  let sel = null; // { r, c, w }

  // ---------- construction de la grille ----------
  board.style.width = W * C + 'px';
  board.style.height = H * C + 'px';
  const cellEl = {};
  const partEl = {}; // index de mot -> élément de définition
  const defs = {};
  words.forEach(w => (defs[w.def[0] + ',' + w.def[1]] = defs[w.def[0] + ',' + w.def[1]] || []).push(w));
  const ordre = { 'right': 0, 'right-down': 1, 'down': 2, 'down-right': 3 };
  const IMG = { 'right': 'fleche-right.png', 'down': 'fleche-down.png', 'right-down': 'fleche-rightdown.png', 'down-right': 'fleche-downright.png' };
  let html = '';
  const arrows = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = c * C, y = r * C, k = r + ',' + c;
    if (!isLetter(r, c)) {
      const list = (defs[k] || []).sort((a, b) => ordre[a.arrow] - ordre[b.arrow]);
      html += `<div class="cell def" style="left:${x}px;top:${y}px" data-k="${k}">` +
        list.map(w => `<div class="part f-${w.arrow}" data-w="${w.i}"><span></span></div>`).join('') + '</div>';
      list.forEach((w, j) => {
        const n = list.length, y0 = y + j * C / n, ym = y0 + C / (2 * n), a = 30;
        let lx, ly;
        if (w.arrow === 'right') { lx = x + C - a * 0.32; ly = ym - a / 2; }
        else if (w.arrow === 'down') { lx = x + C / 2 - a / 2; ly = y + C - a * 0.32; }
        else if (w.arrow === 'right-down') { lx = x + C - a * 0.42; ly = ym - a * 0.12; }
        else { lx = x + C / 2 - a * 0.12; ly = y + C - a * 0.42; }
        arrows.push(`<img class="fleche" src="assets/${IMG[w.arrow]}" alt="" style="left:${lx}px;top:${ly}px">`);
      });
    } else {
      const m = mystereAt[k];
      html += `<div class="cell lettre${m ? ' mystere' : ''}" style="left:${x}px;top:${y}px" data-k="${k}"><b></b></div>`;
    }
  }
  board.innerHTML = html + arrows.join('');
  board.querySelectorAll('.cell').forEach(el => (cellEl[el.dataset.k] = el));
  board.querySelectorAll('.part').forEach(el => {
    partEl[el.dataset.w] = el;
    el.firstChild.textContent = words[+el.dataset.w].clue;
  });

  // ajuste la taille du texte pour que chaque définition tienne dans sa case
  function fitText() {
    board.querySelectorAll('.part').forEach(p => {
      const span = p.firstChild;
      let lo = 7, hi = 30;
      while (hi - lo > 0.5) {
        const mid = (lo + hi) / 2;
        p.style.fontSize = mid + 'px';
        if (span.offsetHeight <= span.parentNode.clientHeight - parseFloat(getComputedStyle(p).paddingTop) - parseFloat(getComputedStyle(p).paddingBottom) && span.scrollWidth <= span.clientWidth + 0.5) lo = mid; else hi = mid;
      }
      p.style.fontSize = lo + 'px';
      if (lo <= 7.5) p.classList.add('coupe');
    });
  }
  board.querySelectorAll('.part span').forEach(s => (s.style.display = 'block'));
  fitText();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);

  // ---------- phrase mystère ----------
  const phraseBox = $('phrase');
  function buildPhrase() {
    let out = '', mot = '', n = 0;
    G.mystery.forEach(p => {
      if (!p) { out += `<div class="mot">${mot}</div>`; mot = ''; return; }
      n++;
      mot += `<div class="l" data-r="${p[0]}" data-c="${p[1]}"><span></span></div>`;
    });
    out += `<div class="mot">${mot}</div>`;
    phraseBox.innerHTML = out;
  }
  buildPhrase();

  // ---------- rendu ----------
  function render() {
    const inWord = new Set(sel ? sel.w.cells.map(x => x + '') : []);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!isLetter(r, c)) continue;
      const el = cellEl[r + ',' + c];
      el.firstChild.textContent = letters[r][c];
      el.classList.toggle('dans-mot', inWord.has(r + ',' + c));
      el.classList.toggle('active', !!sel && sel.r === r && sel.c === c);
    }
    board.querySelectorAll('.part.on').forEach(p => p.classList.remove('on'));
    if (sel) partEl[sel.w.i].classList.add('on');
    phraseBox.querySelectorAll('.l').forEach(b => (b.firstChild.textContent = letters[+b.dataset.r][+b.dataset.c]));
    $('clue').textContent = sel ? sel.w.clue : 'Touchez une case pour commencer.';
    const full = !!sel && sel.w.cells.every(([r, c]) => letters[r][c]);
    $('check').classList.toggle('off', !full);
    $('check').setAttribute('aria-disabled', String(!full));
  }

  function select(r, c, w) {
    sel = { r, c, w };
    render();
    keepVisible(r, c);
  }

  function tapCell(r, c) {
    const k = r + ',' + c;
    if (!isLetter(r, c)) return;
    const ws = wordsAt[k] || [];
    if (!ws.length) return;
    let w;
    if (sel && sel.r === r && sel.c === c && ws.length > 1) w = ws.find(x => x !== sel.w);
    else if (sel && ws.includes(sel.w)) w = sel.w;
    else w = ws.find(x => x.dir === 'H') || ws[0];
    select(r, c, w);
  }

  function tapDef(el, part) {
    const w = words[+part.dataset.w];
    const [r, c] = w.cells.find(([rr, cc]) => !letters[rr][cc]) || w.cells[0];
    select(r, c, w);
  }

  // ---------- saisie ----------
  function idxInWord() { return sel.w.cells.findIndex(([r, c]) => r === sel.r && c === sel.c); }
  function typeLetter(ch) {
    if (!sel) return;
    letters[sel.r][sel.c] = ch;
    const i = idxInWord();
    if (i < sel.w.cells.length - 1) { const [r, c] = sel.w.cells[i + 1]; sel.r = r; sel.c = c; }
    save(); render(); keepVisible(sel.r, sel.c);
  }
  function backspace() {
    if (!sel) return;
    if (letters[sel.r][sel.c]) letters[sel.r][sel.c] = '';
    else {
      const i = idxInWord();
      if (i > 0) { const [r, c] = sel.w.cells[i - 1]; sel.r = r; sel.c = c; letters[r][c] = ''; }
    }
    save(); render(); keepVisible(sel.r, sel.c);
  }
  // clavier à l'écran
  const rangs = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'];
  $('kbd').innerHTML = rangs.map((row, i) =>
    `<div class="rang">${row.split('').map(l => `<button type="button" data-l="${l}">${l}</button>`).join('')}${i === 2 ? '<button type="button" class="large" data-l="DEL" aria-label="Effacer la lettre">⌫</button>' : ''}</div>`
  ).join('');
  $('kbd').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l === 'DEL') backspace(); else typeLetter(b.dataset.l);
  });

  // clavier physique (ordinateur)
  document.addEventListener('keydown', e => {
    if (!$('modal').hidden) { if (e.key === 'Escape') closeModal(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    if (/^[A-Z]$/.test(k)) { typeLetter(k); e.preventDefault(); return; }
    if (e.key === 'Backspace' || e.key === 'Delete') { backspace(); e.preventDefault(); return; }
    if (!sel) return;
    const mv = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (mv) {
      e.preventDefault();
      let r = sel.r + mv[0], c = sel.c + mv[1];
      while (r >= 0 && c >= 0 && r < H && c < W && !isLetter(r, c)) { r += mv[0]; c += mv[1]; }
      if (isLetter(r, c)) {
        const dir = mv[0] ? 'V' : 'H';
        const ws = wordsAt[r + ',' + c] || [];
        select(r, c, ws.find(x => x.dir === dir) || ws[0]);
      }
    }
  });

  // ---------- vérification d'un mot ----------
  const modal = $('modal');
  const MSG = {
    faux: ['assets/personnage.png', "Pas du tout, t'es vraiment une merde"],
    juste: ['assets/personnage-bravo.png', "Bien joué ! Mais essaie de ne pas tricher comme une grosse merde en vérifiant chaque mot"]
  };
  let tipTimer;
  function closeModal() { modal.hidden = true; $('check').focus(); }
  $('check').addEventListener('click', () => {
    const full = !!sel && sel.w.cells.every(([r, c]) => letters[r][c]);
    if (!full) {
      $('check').classList.add('tell');
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => $('check').classList.remove('tell'), 1800);
      return;
    }
    const ok = sel.w.cells.every(([r, c]) => letters[r][c] === G.solution[r][c]);
    const [img, txt] = ok ? MSG.juste : MSG.faux;
    $('perso').src = img;
    $('perso').alt = ok ? 'Personnage qui lève le pouce' : 'Personnage moqueur';
    $('bulle').textContent = txt;
    modal.hidden = false; $('closeModal').focus();
  });
  $('closeModal').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  // ---------- zoom / déplacement ----------
  let scale = 1, tx = 0, ty = 0, fit = 1;
  const BW = W * C, BH = H * C;
  function apply() { board.style.transform = `translate(${tx}px,${ty}px) scale(${scale})`; }
  function clamp() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const bw = BW * scale, bh = BH * scale;
    tx = bw <= vw ? (vw - bw) / 2 : Math.min(0, Math.max(vw - bw, tx));
    ty = bh <= vh ? (vh - bh) / 2 : Math.min(0, Math.max(vh - bh, ty));
  }
  const minScale = () => Math.min(viewport.clientWidth / BW, viewport.clientHeight / BH);
  const maxScale = () => Math.max(fit * 7, 1.6);
  function zoomAt(newScale, cx, cy) {
    newScale = Math.min(maxScale(), Math.max(minScale(), newScale));
    const bx = (cx - tx) / scale, by = (cy - ty) / scale;
    scale = newScale; tx = cx - bx * scale; ty = cy - by * scale;
    clamp(); apply();
  }
  function resetView() {
    fit = Math.min(viewport.clientWidth / BW, 10);
    scale = fit; tx = 0; ty = 0; clamp(); apply();
  }
  function keepVisible(r, c) {
    const vw = viewport.clientWidth, vh = viewport.clientHeight, m = 12;
    const x0 = tx + c * C * scale, y0 = ty + r * C * scale, s = C * scale;
    if (x0 < m) tx += m - x0; else if (x0 + s > vw - m) tx -= x0 + s - (vw - m);
    if (y0 < m) ty += m - y0; else if (y0 + s > vh - m) ty -= y0 + s - (vh - m);
    clamp(); apply();
  }

  const pts = new Map();
  let start = null, pinch = null, moved = false;
  const local = e => { const b = viewport.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  viewport.addEventListener('pointerdown', e => {
    viewport.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, local(e));
    if (pts.size === 1) { start = { p: local(e), tx, ty }; moved = false; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), scale, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tx, ty };
      moved = true;
    }
  });
  viewport.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (pts.size >= 2 && pinch) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      // zoom autour du point de départ du pincement, puis suit le déplacement des doigts
      scale = pinch.scale; tx = pinch.tx; ty = pinch.ty;
      zoomAt(pinch.scale * d / pinch.d, pinch.mid[0], pinch.mid[1]);
      tx += mid[0] - pinch.mid[0]; ty += mid[1] - pinch.mid[1];
      clamp(); apply();
    } else if (start) {
      const p = local(e), dx = p[0] - start.p[0], dy = p[1] - start.p[1];
      if (!moved && Math.hypot(dx, dy) > 8) moved = true;
      if (moved) { tx = start.tx + dx; ty = start.ty + dy; clamp(); apply(); }
    }
  });
  function end(e) {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId);
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) { const q = [...pts.values()][0]; start = { p: q, tx, ty }; return; }
    if (pts.size === 0) {
      if (!moved && e.type === 'pointerup') {
        const bx = (p[0] - tx) / scale, by = (p[1] - ty) / scale;
        const r = Math.floor(by / C), c = Math.floor(bx / C);
        if (r >= 0 && c >= 0 && r < H && c < W) {
          if (isLetter(r, c)) tapCell(r, c);
          else {
            const el = cellEl[r + ',' + c];
            const parts = el.querySelectorAll('.part');
            if (parts.length) {
              const j = Math.min(parts.length - 1, Math.floor((by - r * C) / (C / parts.length)));
              tapDef(el, parts[j]);
            }
          }
        }
      }
      start = null;
    }
  }
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  viewport.addEventListener('wheel', e => {
    e.preventDefault();
    const [x, y] = local(e);
    zoomAt(scale * Math.exp(-e.deltaY * 0.0015), x, y);
  }, { passive: false });
  // bloque le zoom natif de Safari sur la grille
  ['gesturestart', 'gesturechange'].forEach(t => viewport.addEventListener(t, e => e.preventDefault()));

  let lastW = 0;
  new ResizeObserver(() => {
    const w = viewport.clientWidth;
    if (!lastW || Math.abs(w - lastW) > 1) { resetView(); lastW = w; } else { clamp(); apply(); }
  }).observe(viewport);

  render();
})();
