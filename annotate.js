(function () {
  'use strict';

  const DB_NAME = 'pyq_annotations_v1';
  const DB_STORE = 'cards';
  const PREFS_KEY = 'pyq_ann_prefs_v1';
  const SUBJECT_KEY_PREFIX = 'pyq_ann_v2_';
  const FALLBACK_PREFIX = 'pyq_ann_fb_';
  const MAX_CANVAS_PIXELS = 4000000;

  const PEN_COLORS = [
    { name: 'Ink Black', value: '#1c1917' },
    { name: 'Terracotta', value: '#c2410c' },
    { name: 'Cobalt Blue', value: '#1d4ed8' },
    { name: 'Forest Green', value: '#15803d' },
    { name: 'Violet', value: '#7c3aed' }
  ];

  const HIGHLIGHT_COLORS = [
    { name: 'Solar Yellow', value: '#facc15' },
    { name: 'Mint Green', value: '#4ade80' },
    { name: 'Sky Cyan', value: '#38bdf8' },
    { name: 'Rose Pink', value: '#fb7185' },
    { name: 'Amber', value: '#fb923c' }
  ];

  const SIZE_MAP = {
    pen: { S: 1.8, M: 3.0, L: 5.2 },
    highlighter: { S: 12, M: 20, L: 30 }
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = clamp(t, 0, 1);
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function round4(n) {
    return Math.round(n * 10000) / 10000;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function compactStrokes(strokes) {
    return (strokes || []).map((s) => ({
      id: s.id,
      tool: s.tool,
      color: s.color,
      size: s.size,
      alpha: s.alpha,
      points: (s.points || []).map((p) => [round4(p[0]), round4(p[1]), round2(p[2] != null ? p[2] : 0.5)])
    }));
  }

  function createStorage(slug) {
    let dbPromise = null;
    const subjectKey = SUBJECT_KEY_PREFIX + slug;

    function openDb() {
      if (dbPromise) return dbPromise;
      if (typeof indexedDB === 'undefined') {
        dbPromise = Promise.resolve(null);
        return dbPromise;
      }
      dbPromise = new Promise((resolve) => {
        let done = false;
        const finish = (val) => {
          if (!done) {
            done = true;
            resolve(val);
          }
        };
        const timer = setTimeout(() => finish(null), 1500);
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(DB_STORE)) {
              db.createObjectStore(DB_STORE);
            }
          };
          req.onsuccess = () => { clearTimeout(timer); finish(req.result); };
          req.onerror = () => { clearTimeout(timer); finish(null); };
          req.onblocked = () => { clearTimeout(timer); finish(null); };
        } catch (_) {
          clearTimeout(timer);
          finish(null);
        }
      });
      return dbPromise;
    }

    function fbKey(cardId) {
      return FALLBACK_PREFIX + slug + '::' + cardId;
    }

    function loadAllSync() {
      const map = {};
      try {
        const raw = localStorage.getItem(subjectKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.cards && typeof parsed.cards === 'object') {
            Object.assign(map, parsed.cards);
          }
        }
      } catch (_) {}
      // Merge any legacy per-card fallback entries
      try {
        const prefix = FALLBACK_PREFIX + slug + '::';
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(prefix)) {
            const cid = k.slice(prefix.length);
            if (!map[cid]) {
              const p = JSON.parse(localStorage.getItem(k) || 'null');
              if (p && Array.isArray(p.strokes) && p.strokes.length > 0) map[cid] = p.strokes;
            }
          }
        }
      } catch (_) {}
      return map;
    }

    function saveAllSync(cardStates) {
      const cards = {};
      let count = 0;
      cardStates.forEach((st, cid) => {
        if (st.strokes && st.strokes.length > 0) {
          cards[cid] = compactStrokes(st.strokes);
          count++;
        }
      });
      try {
        if (count === 0) {
          localStorage.removeItem(subjectKey);
        } else {
          localStorage.setItem(subjectKey, JSON.stringify({ version: 2, updatedAt: Date.now(), cards }));
        }
        return { ok: true, backend: 'local' };
      } catch (_) {
        return { ok: false, cards };
      }
    }

    async function loadCardFromIdb(cardId) {
      const key = slug + '::' + cardId;
      const db = await openDb();
      if (!db) return null;
      return new Promise((resolve) => {
        let done = false;
        const finish = (val) => { if (!done) { done = true; resolve(val); } };
        const timer = setTimeout(() => finish(null), 1500);
        try {
          const tx = db.transaction(DB_STORE, 'readonly');
          const req = tx.objectStore(DB_STORE).get(key);
          req.onsuccess = () => { clearTimeout(timer); finish(req.result || null); };
          req.onerror = () => { clearTimeout(timer); finish(null); };
          tx.onabort = () => { clearTimeout(timer); finish(null); };
        } catch (_) {
          clearTimeout(timer);
          finish(null);
        }
      });
    }

    async function saveCardToIdb(cardId, strokes) {
      const key = slug + '::' + cardId;
      const db = await openDb();
      if (!db) return false;
      const payload = { version: 1, updatedAt: Date.now(), strokes: compactStrokes(strokes) };
      return new Promise((resolve) => {
        let done = false;
        const finish = (val) => { if (!done) { done = true; resolve(val); } };
        const timer = setTimeout(() => finish(false), 1500);
        try {
          const tx = db.transaction(DB_STORE, 'readwrite');
          const store = tx.objectStore(DB_STORE);
          if (payload.strokes.length === 0) store.delete(key);
          else store.put(payload, key);
          tx.oncomplete = () => { clearTimeout(timer); finish(true); };
          tx.onerror = () => { clearTimeout(timer); finish(false); };
          tx.onabort = () => { clearTimeout(timer); finish(false); };
        } catch (_) {
          clearTimeout(timer);
          finish(false);
        }
      });
    }

    return { loadAllSync, saveAllSync, loadCardFromIdb, saveCardToIdb, fbKey };
  }

  function init(slug) {
    if (!slug || document.body.dataset.annInitialized) return;
    const cards = Array.from(document.querySelectorAll('article.chapter[id], article.q-card[id]'));
    if (cards.length === 0) return;
    document.body.dataset.annInitialized = '1';

    const storage = createStorage(slug);
    const cardStates = new Map(); // cardId -> { cardEl, canvas, ctx, width, height, dpr, strokes: [] }
    const saveTimers = new Map();
    const undoStack = [];
    const redoStack = [];

    let prefs = {
      tool: 'pen',
      penColor: PEN_COLORS[0].value,
      highlightColor: HIGHLIGHT_COLORS[0].value,
      sizeKey: 'M',
      stylusOnly: false,
      inkHidden: false
    };
    try {
      const savedPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (savedPrefs && typeof savedPrefs === 'object') {
        prefs = Object.assign(prefs, savedPrefs);
      }
    } catch (_) {}

    function savePrefs() {
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (_) {}
    }

    let isAnnotating = false;
    let activeStroke = null; // { cardId, pointerId, pointerType, startedAt, stroke, lastNorm }
    let activeEraser = null; // { cardId, pointerId, removed: [] }
    const activeTouches = new Map(); // pointerId -> { x, y }
    let lastTouchMidY = null;
    let isTwoFingerScrolling = false;
    let resizeRaf = 0;

    // UI Elements
    let toggleBtn = null;
    let dockEl = null;
    let statusEl = null;
    let menuEl = null;
    let fileInputEl = null;

    function setStatus(text) {
      if (statusEl) statusEl.textContent = text;
    }

    function scheduleSave(cardId) {
      const state = cardStates.get(cardId);
      if (!state) return;
      const res = storage.saveAllSync(cardStates);
      if (res.ok) {
        setStatus('Saved');
        return;
      }
      // Fallback to IndexedDB with timeout if localStorage quota is exceeded
      setStatus('Saving...');
      if (saveTimers.has(cardId)) clearTimeout(saveTimers.get(cardId));
      saveTimers.set(cardId, setTimeout(async () => {
        saveTimers.delete(cardId);
        const ok = await storage.saveCardToIdb(cardId, state.strokes);
        setStatus(ok ? 'Saved (IDB)' : 'Storage full');
      }, 100));
    }

    function isDarkTheme() {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    function drawSingleStroke(ctx, stroke, w, h, dark) {
      const pts = stroke.points;
      if (!pts || pts.length === 0) return;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.tool === 'highlighter') {
        ctx.globalCompositeOperation = dark ? 'source-over' : 'multiply';
        ctx.globalAlpha = dark ? 0.28 : (stroke.alpha || 0.34);
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
        ctx.lineWidth = stroke.size;

        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(pts[0][0] * w, pts[0][1] * h, stroke.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
          for (let i = 1; i < pts.length - 1; i++) {
            const x1 = pts[i][0] * w;
            const y1 = pts[i][1] * h;
            const x2 = pts[i + 1][0] * w;
            const y2 = pts[i + 1][1] * h;
            ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
          }
          const last = pts[pts.length - 1];
          ctx.lineTo(last[0] * w, last[1] * h);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // Pen tool with smooth quadratic curves & pressure-sensitive width
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = stroke.alpha || 1;
      let color = stroke.color;
      if (dark && color.toLowerCase() === '#1c1917') {
        color = '#f5f2eb';
      }
      ctx.strokeStyle = color;
      ctx.fillStyle = color;

      if (pts.length === 1) {
        const p = pts[0][2] != null ? pts[0][2] : 0.5;
        const r = (stroke.size * (0.65 + 0.7 * p)) / 2;
        ctx.beginPath();
        ctx.arc(pts[0][0] * w, pts[0][1] * h, Math.max(0.75, r), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const x0 = p0[0] * w;
        const y0 = p0[1] * h;
        const x1 = p1[0] * w;
        const y1 = p1[1] * h;
        const pr = ((p0[2] != null ? p0[2] : 0.5) + (p1[2] != null ? p1[2] : 0.5)) * 0.5;
        ctx.lineWidth = Math.max(0.8, stroke.size * (0.65 + 0.7 * pr));

        ctx.beginPath();
        if (i === 0) {
          ctx.moveTo(x0, y0);
          ctx.lineTo((x0 + x1) / 2, (y0 + y1) / 2);
        } else {
          const prev = pts[i - 1];
          const px = prev[0] * w;
          const py = prev[1] * h;
          ctx.moveTo((px + x0) / 2, (py + y0) / 2);
          ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
        }
        ctx.stroke();
      }
      // Final half-segment
      const n = pts.length;
      const a = pts[n - 2];
      const b = pts[n - 1];
      ctx.beginPath();
      ctx.moveTo(((a[0] + b[0]) * 0.5) * w, ((a[1] + b[1]) * 0.5) * h);
      ctx.lineTo(b[0] * w, b[1] * h);
      ctx.stroke();

      ctx.restore();
    }

    function redrawCard(cardId) {
      const state = cardStates.get(cardId);
      if (!state || !state.ctx || state.width <= 0 || state.height <= 0) return;
      const { ctx, width, height, dpr, strokes } = state;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const dark = isDarkTheme();
      for (let i = 0; i < strokes.length; i++) {
        drawSingleStroke(ctx, strokes[i], width, height, dark);
      }
      if (activeStroke && activeStroke.cardId === cardId) {
        drawSingleStroke(ctx, activeStroke.stroke, width, height, dark);
      }
    }

    function syncCanvasSize(cardId) {
      const state = cardStates.get(cardId);
      if (!state) return;
      const rect = state.cardEl.getBoundingClientRect();
      const w = Math.max(0, Math.round(rect.width));
      const h = Math.max(0, Math.round(rect.height));
      if (w === 0 || h === 0) return;
      const areaDpr = Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, w * h));
      const dpr = Math.max(0.5, Math.min(window.devicePixelRatio || 1, 2, areaDpr));
      if (state.width !== w || state.height !== h || Math.abs(state.dpr - dpr) > 0.01) {
        state.width = w;
        state.height = h;
        state.dpr = dpr;
        state.canvas.width = Math.round(w * dpr);
        state.canvas.height = Math.round(h * dpr);
      }
      redrawCard(cardId);
    }

    function syncAllCards() {
      cardStates.forEach((_, cardId) => syncCanvasSize(cardId));
    }

    function getTouchMidY() {
      let sum = 0;
      let count = 0;
      activeTouches.forEach((pt) => {
        sum += pt.y;
        count++;
      });
      return count > 0 ? sum / count : 0;
    }

    function abortActiveStrokeIfRecent() {
      if (!activeStroke) return;
      if (Date.now() - activeStroke.startedAt <= 220) {
        const cid = activeStroke.cardId;
        activeStroke = null;
        redrawCard(cid);
      }
    }

    function eraseAtPoint(cardId, px, py) {
      const state = cardStates.get(cardId);
      if (!state || state.strokes.length === 0) return;
      const w = state.width || 1;
      const h = state.height || 1;
      const hitRadius = 14;
      const kept = [];
      let changed = false;

      for (let i = 0; i < state.strokes.length; i++) {
        const st = state.strokes[i];
        const pts = st.points;
        const tol = hitRadius + (st.size || 3) * 0.5;
        const tolSq = tol * tol;
        let hit = false;
        if (pts.length === 1) {
          const dx = pts[0][0] * w - px;
          const dy = pts[0][1] * h - py;
          if (dx * dx + dy * dy <= tolSq) hit = true;
        } else {
          for (let j = 0; j < pts.length - 1; j++) {
            const x1 = pts[j][0] * w;
            const y1 = pts[j][1] * h;
            const x2 = pts[j + 1][0] * w;
            const y2 = pts[j + 1][1] * h;
            if (distToSegmentSq(px, py, x1, y1, x2, y2) <= tolSq) {
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          changed = true;
          if (activeEraser) activeEraser.removed.push(st);
        } else {
          kept.push(st);
        }
      }

      if (changed) {
        state.strokes = kept;
        redrawCard(cardId);
      }
    }

    function handlePointerDown(cardId, e) {
      if (!isAnnotating) return;
      const state = cardStates.get(cardId);
      if (!state) return;
      if (state.width <= 0 || state.height <= 0) syncCanvasSize(cardId);

      if (e.pointerType === 'touch') {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size >= 2) {
          isTwoFingerScrolling = true;
          lastTouchMidY = getTouchMidY();
          abortActiveStrokeIfRecent();
          activeEraser = null;
          e.preventDefault();
          return;
        }
        if (prefs.stylusOnly) {
          // Single-finger scroll mode when Pencil Only is active
          lastTouchMidY = e.clientY;
          e.preventDefault();
          return;
        }
      }

      if (e.pointerType === 'mouse' && e.button !== 0) return;

      try { state.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();

      const rect = state.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (prefs.tool === 'eraser') {
        activeEraser = { cardId, pointerId: e.pointerId, removed: [] };
        eraseAtPoint(cardId, x, y);
        return;
      }

      const nx = clamp(x / (rect.width || 1), 0, 1);
      const ny = clamp(y / (rect.height || 1), 0, 1);
      const pressure = e.pointerType === 'pen' ? clamp(e.pressure || 0.5, 0.1, 1) : 0.5;
      const tool = prefs.tool === 'highlighter' ? 'highlighter' : 'pen';
      const color = tool === 'highlighter' ? prefs.highlightColor : prefs.penColor;
      const size = SIZE_MAP[tool][prefs.sizeKey] || SIZE_MAP[tool].M;

      activeStroke = {
        cardId,
        pointerId: e.pointerId,
        pointerType: e.pointerType,
        startedAt: Date.now(),
        stroke: {
          id: uid(),
          tool,
          color,
          size,
          alpha: tool === 'highlighter' ? 0.34 : 1,
          points: [[nx, ny, pressure]]
        }
      };
      redrawCard(cardId);
    }

    function handlePointerMove(cardId, e) {
      if (!isAnnotating) return;

      if (e.pointerType === 'touch') {
        if (activeTouches.has(e.pointerId)) {
          activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }
        if (isTwoFingerScrolling || activeTouches.size >= 2) {
          const curMidY = getTouchMidY();
          if (lastTouchMidY != null) {
            const dy = lastTouchMidY - curMidY;
            if (Math.abs(dy) > 0.5 && typeof window.scrollBy === 'function') {
              window.scrollBy(0, dy);
            }
          }
          lastTouchMidY = curMidY;
          e.preventDefault();
          return;
        }
        if (prefs.stylusOnly) {
          if (lastTouchMidY != null) {
            const dy = lastTouchMidY - e.clientY;
            if (Math.abs(dy) > 0.5 && typeof window.scrollBy === 'function') {
              window.scrollBy(0, dy);
            }
          }
          lastTouchMidY = e.clientY;
          e.preventDefault();
          return;
        }
      }

      if (activeEraser && activeEraser.cardId === cardId && activeEraser.pointerId === e.pointerId) {
        const state = cardStates.get(cardId);
        if (!state) return;
        const rect = state.canvas.getBoundingClientRect();
        eraseAtPoint(cardId, e.clientX - rect.left, e.clientY - rect.top);
        e.preventDefault();
        return;
      }

      if (!activeStroke || activeStroke.cardId !== cardId || activeStroke.pointerId !== e.pointerId) return;
      const state = cardStates.get(cardId);
      if (!state) return;
      const rect = state.canvas.getBoundingClientRect();
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      const list = events && events.length ? events : [e];

      for (let i = 0; i < list.length; i++) {
        const pt = list[i];
        const nx = clamp((pt.clientX - rect.left) / (rect.width || 1), 0, 1);
        const ny = clamp((pt.clientY - rect.top) / (rect.height || 1), 0, 1);
        const pr = e.pointerType === 'pen' ? clamp(pt.pressure || 0.5, 0.1, 1) : 0.5;
        const pts = activeStroke.stroke.points;
        const last = pts[pts.length - 1];
        const dx = (nx - last[0]) * (rect.width || 1);
        const dy = (ny - last[1]) * (rect.height || 1);
        if (dx * dx + dy * dy >= 0.5) {
          pts.push([nx, ny, pr]);
        }
      }
      redrawCard(cardId);
      e.preventDefault();
    }

    function handlePointerUpOrCancel(cardId, e) {
      if (e.pointerType === 'touch') {
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) {
          isTwoFingerScrolling = false;
          lastTouchMidY = activeTouches.size === 1 ? getTouchMidY() : null;
        }
      }

      if (activeEraser && activeEraser.cardId === cardId && activeEraser.pointerId === e.pointerId) {
        if (activeEraser.removed.length > 0) {
          undoStack.push({ type: 'erase', cardId, strokes: activeEraser.removed });
          redoStack.length = 0;
          scheduleSave(cardId);
          updateUndoRedoUI();
        }
        activeEraser = null;
        return;
      }

      if (!activeStroke || activeStroke.cardId !== cardId || activeStroke.pointerId !== e.pointerId) return;
      const state = cardStates.get(cardId);
      const finished = activeStroke.stroke;
      activeStroke = null;

      if (e.type === 'pointercancel') {
        redrawCard(cardId);
        return;
      }

      if (state && finished.points.length > 0) {
        state.strokes.push(finished);
        undoStack.push({ type: 'add', cardId, stroke: finished });
        redoStack.length = 0;
        redrawCard(cardId);
        scheduleSave(cardId);
        updateUndoRedoUI();
      }
    }

    function undo() {
      const action = undoStack.pop();
      if (!action) return;
      const state = cardStates.get(action.cardId);
      if (!state) return;

      if (action.type === 'add') {
        state.strokes = state.strokes.filter((s) => s.id !== action.stroke.id);
      } else if (action.type === 'erase') {
        state.strokes.push(...action.strokes);
      } else if (action.type === 'clear') {
        action.prev.forEach(({ cardId, strokes }) => {
          const st = cardStates.get(cardId);
          if (st) {
            st.strokes = strokes.slice();
            redrawCard(cardId);
            scheduleSave(cardId);
          }
        });
        redoStack.push(action);
        updateUndoRedoUI();
        return;
      }
      redoStack.push(action);
      redrawCard(action.cardId);
      scheduleSave(action.cardId);
      updateUndoRedoUI();
    }

    function redo() {
      const action = redoStack.pop();
      if (!action) return;
      const state = cardStates.get(action.cardId);
      if (action.type === 'clear') {
        action.prev.forEach(({ cardId }) => {
          const st = cardStates.get(cardId);
          if (st) {
            st.strokes = [];
            redrawCard(cardId);
            scheduleSave(cardId);
          }
        });
        undoStack.push(action);
        updateUndoRedoUI();
        return;
      }
      if (!state) return;
      if (action.type === 'add') {
        state.strokes.push(action.stroke);
      } else if (action.type === 'erase') {
        const ids = new Set(action.strokes.map((s) => s.id));
        state.strokes = state.strokes.filter((s) => !ids.has(s.id));
      }
      undoStack.push(action);
      redrawCard(action.cardId);
      scheduleSave(action.cardId);
      updateUndoRedoUI();
    }

    function clearAllInk() {
      const prev = [];
      cardStates.forEach((st, cardId) => {
        if (st.strokes.length > 0) {
          prev.push({ cardId, strokes: st.strokes.slice() });
          st.strokes = [];
          redrawCard(cardId);
          scheduleSave(cardId);
        }
      });
      if (prev.length > 0) {
        undoStack.push({ type: 'clear', cardId: prev[0].cardId, prev });
        redoStack.length = 0;
        updateUndoRedoUI();
      }
    }

    function exportNotes() {
      const out = { version: 1, subject: slug, exportedAt: new Date().toISOString(), cards: {} };
      cardStates.forEach((st, cardId) => {
        if (st.strokes.length > 0) out.cards[cardId] = st.strokes;
      });
      return out;
    }

    async function importNotes(payload) {
      if (!payload || !payload.cards || typeof payload.cards !== 'object') return 0;
      let count = 0;
      for (const [cardId, strokes] of Object.entries(payload.cards)) {
        const st = cardStates.get(cardId);
        if (st && Array.isArray(strokes)) {
          st.strokes = strokes;
          redrawCard(cardId);
          count++;
        }
      }
      const res = storage.saveAllSync(cardStates);
      if (!res.ok) {
        for (const [cardId, strokes] of Object.entries(payload.cards)) {
          if (cardStates.has(cardId) && Array.isArray(strokes)) {
            await storage.saveCardToIdb(cardId, strokes);
          }
        }
      }
      setStatus('Imported');
      return count;
    }

    const syncSavedMap = storage.loadAllSync();

    // Attach canvases to all chapters & PYQ cards
    cards.forEach((cardEl) => {
      const cardId = cardEl.id;
      const canvas = document.createElement('canvas');
      canvas.className = 'ann-layer';
      canvas.setAttribute('aria-hidden', 'true');
      cardEl.appendChild(canvas);

      const ctx = canvas.getContext ? canvas.getContext('2d') : null;
      cardStates.set(cardId, { cardEl, canvas, ctx, width: 0, height: 0, dpr: 1, strokes: [] });

      canvas.addEventListener('touchstart', (e) => { if (isAnnotating) e.preventDefault(); }, { passive: false });
      canvas.addEventListener('touchmove', (e) => { if (isAnnotating) e.preventDefault(); }, { passive: false });
      canvas.addEventListener('pointerdown', (e) => handlePointerDown(cardId, e));
      canvas.addEventListener('pointermove', (e) => handlePointerMove(cardId, e));
      canvas.addEventListener('pointerup', (e) => handlePointerUpOrCancel(cardId, e));
      canvas.addEventListener('pointercancel', (e) => handlePointerUpOrCancel(cardId, e));

      if (Array.isArray(syncSavedMap[cardId]) && syncSavedMap[cardId].length > 0) {
        const st = cardStates.get(cardId);
        st.strokes = syncSavedMap[cardId];
        syncCanvasSize(cardId);
      } else {
        storage.loadCardFromIdb(cardId).then((data) => {
          const st = cardStates.get(cardId);
          if (st && data && Array.isArray(data.strokes) && data.strokes.length > 0 && st.strokes.length === 0) {
            st.strokes = data.strokes;
            syncCanvasSize(cardId);
          }
        });
      }
    });

    function clearPointerTracking(e) {
      if (e && e.pointerType === 'touch') {
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) {
          isTwoFingerScrolling = false;
          lastTouchMidY = activeTouches.size === 1 ? getTouchMidY() : null;
        }
      }
      if (activeStroke && (!e || activeStroke.pointerId === e.pointerId)) {
        handlePointerUpOrCancel(activeStroke.cardId, e || { type: 'pointercancel', pointerType: activeStroke.pointerType, pointerId: activeStroke.pointerId });
      }
      if (activeEraser && (!e || activeEraser.pointerId === e.pointerId)) {
        handlePointerUpOrCancel(activeEraser.cardId, e || { type: 'pointercancel', pointerType: 'mouse', pointerId: activeEraser.pointerId });
      }
    }

    window.addEventListener('pointerup', clearPointerTracking);
    window.addEventListener('pointercancel', clearPointerTracking);
    window.addEventListener('blur', () => {
      activeTouches.clear();
      isTwoFingerScrolling = false;
      lastTouchMidY = null;
      clearPointerTracking(null);
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(syncAllCards);
      });
      cards.forEach((c) => ro.observe(c));
    }
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(syncAllCards);
    });

    // Theme observer so ink/highlighter adapts live on Dark/Light toggle
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => {
        cardStates.forEach((_, cid) => redrawCard(cid));
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // Build Topbar Button & Floating Dock
    function updateUndoRedoUI() {
      if (!dockEl) return;
      const undoBtn = dockEl.querySelector('[data-ann-action="undo"]');
      const redoBtn = dockEl.querySelector('[data-ann-action="redo"]');
      if (undoBtn) undoBtn.disabled = undoStack.length === 0;
      if (redoBtn) redoBtn.disabled = redoStack.length === 0;
    }

    function renderDockState() {
      if (!dockEl) return;
      dockEl.querySelectorAll('[data-ann-tool]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.annTool === prefs.tool);
      });
      dockEl.querySelectorAll('[data-ann-size]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.annSize === prefs.sizeKey);
      });
      const stylusBtn = dockEl.querySelector('[data-ann-action="stylus"]');
      if (stylusBtn) stylusBtn.classList.toggle('is-active', prefs.stylusOnly);

      const hideBtn = dockEl.querySelector('[data-ann-action="hide"]');
      if (hideBtn) {
        hideBtn.classList.toggle('is-active', prefs.inkHidden);
        hideBtn.textContent = prefs.inkHidden ? 'Show Ink' : 'Hide Ink';
      }
      document.body.classList.toggle('ann-ink-hidden', prefs.inkHidden);

      const swatchWrap = dockEl.querySelector('.ann-swatches');
      if (swatchWrap) {
        const list = prefs.tool === 'highlighter' ? HIGHLIGHT_COLORS : PEN_COLORS;
        const activeColor = prefs.tool === 'highlighter' ? prefs.highlightColor : prefs.penColor;
        swatchWrap.innerHTML = list.map((c) =>
          `<button type="button" class="ann-swatch${c.value === activeColor ? ' is-active' : ''}" data-ann-color="${c.value}" title="${c.name}" aria-label="${c.name}" style="--swatch:${c.value}"></button>`
        ).join('');
        swatchWrap.style.display = prefs.tool === 'eraser' ? 'none' : '';
      }
      updateUndoRedoUI();
    }

    function setAnnotating(next) {
      isAnnotating = !!next;
      document.body.classList.toggle('is-annotating', isAnnotating);
      if (toggleBtn) toggleBtn.classList.toggle('is-active', isAnnotating);
      if (dockEl) dockEl.hidden = !isAnnotating;
      if (!isAnnotating) {
        if (menuEl) menuEl.hidden = true;
        activeTouches.clear();
        isTwoFingerScrolling = false;
        lastTouchMidY = null;
        activeStroke = null;
        activeEraser = null;
      } else {
        syncAllCards();
      }
    }

    function mountUI() {
      const topActions = document.querySelector('.topbar-actions');
      if (topActions && !document.getElementById('annotateToggleBtn')) {
        toggleBtn = document.createElement('button');
        toggleBtn.id = 'annotateToggleBtn';
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-sm';
        toggleBtn.textContent = 'Annotate (A)';
        toggleBtn.title = 'Toggle Pencil / Pen / Mouse Annotation (A)';
        toggleBtn.addEventListener('click', () => setAnnotating(!isAnnotating));
        topActions.prepend(toggleBtn);
      }

      dockEl = document.createElement('div');
      dockEl.id = 'annDock';
      dockEl.className = 'ann-dock';
      dockEl.hidden = true;
      dockEl.setAttribute('role', 'toolbar');
      dockEl.setAttribute('aria-label', 'Annotation tools');
      dockEl.innerHTML = `
        <div class="ann-dock-row">
          <div class="ann-group">
            <button type="button" class="ann-btn" data-ann-tool="pen" title="Pen (P)">Pen</button>
            <button type="button" class="ann-btn" data-ann-tool="highlighter" title="Highlighter (H)">Highlight</button>
            <button type="button" class="ann-btn" data-ann-tool="eraser" title="Stroke Eraser (E)">Eraser</button>
          </div>
          <span class="ann-divider" aria-hidden="true"></span>
          <div class="ann-group ann-swatches"></div>
          <div class="ann-group">
            <button type="button" class="ann-size-btn" data-ann-size="S" title="Small">S</button>
            <button type="button" class="ann-size-btn" data-ann-size="M" title="Medium">M</button>
            <button type="button" class="ann-size-btn" data-ann-size="L" title="Large">L</button>
          </div>
          <span class="ann-divider" aria-hidden="true"></span>
          <div class="ann-group">
            <button type="button" class="ann-btn" data-ann-action="undo" title="Undo (Ctrl+Z)">Undo</button>
            <button type="button" class="ann-btn" data-ann-action="redo" title="Redo (Ctrl+Y)">Redo</button>
            <button type="button" class="ann-btn" data-ann-action="stylus" title="Ignore 1-finger touch; draw only with Apple Pencil / S Pen / Mouse">Pencil Only</button>
            <button type="button" class="ann-btn" data-ann-action="hide">Hide Ink</button>
            <button type="button" class="ann-btn" data-ann-action="more" aria-expanded="false">Options &#9662;</button>
          </div>
          <span class="ann-status" id="annStatus">Saved</span>
          <button type="button" class="ann-btn ann-done-btn" data-ann-action="done">Done</button>
        </div>
        <div class="ann-hint">Mouse or 1-finger draws &middot; <strong>2-finger drag scrolls</strong> (or toggle <em>Pencil Only</em> for palm rejection)</div>
        <div class="ann-menu" id="annMenu" hidden>
          <button type="button" class="ann-menu-item" data-ann-menu="export">Export Notes (.json)</button>
          <button type="button" class="ann-menu-item" data-ann-menu="import">Import Notes (.json)</button>
          <button type="button" class="ann-menu-item is-danger" data-ann-menu="clear">Clear All Page Ink</button>
        </div>
        <input type="file" id="annImportInput" accept="application/json,.json" hidden>
      `;
      document.body.appendChild(dockEl);
      statusEl = dockEl.querySelector('#annStatus');
      menuEl = dockEl.querySelector('#annMenu');
      fileInputEl = dockEl.querySelector('#annImportInput');

      dockEl.addEventListener('click', (e) => {
        const toolBtn = e.target.closest('[data-ann-tool]');
        if (toolBtn) {
          prefs.tool = toolBtn.dataset.annTool;
          savePrefs();
          renderDockState();
          return;
        }
        const swatchBtn = e.target.closest('[data-ann-color]');
        if (swatchBtn) {
          if (prefs.tool === 'highlighter') prefs.highlightColor = swatchBtn.dataset.annColor;
          else prefs.penColor = swatchBtn.dataset.annColor;
          savePrefs();
          renderDockState();
          return;
        }
        const sizeBtn = e.target.closest('[data-ann-size]');
        if (sizeBtn) {
          prefs.sizeKey = sizeBtn.dataset.annSize;
          savePrefs();
          renderDockState();
          return;
        }
        const actBtn = e.target.closest('[data-ann-action]');
        if (actBtn) {
          const act = actBtn.dataset.annAction;
          if (act === 'undo') undo();
          else if (act === 'redo') redo();
          else if (act === 'stylus') {
            prefs.stylusOnly = !prefs.stylusOnly;
            savePrefs();
            renderDockState();
          } else if (act === 'hide') {
            prefs.inkHidden = !prefs.inkHidden;
            savePrefs();
            renderDockState();
          } else if (act === 'more' && menuEl) {
            menuEl.hidden = !menuEl.hidden;
            actBtn.setAttribute('aria-expanded', String(!menuEl.hidden));
          } else if (act === 'done') {
            setAnnotating(false);
          }
          return;
        }
        const menuItem = e.target.closest('[data-ann-menu]');
        if (menuItem && menuEl) {
          const mAct = menuItem.dataset.annMenu;
          menuEl.hidden = true;
          if (mAct === 'export') {
            const data = exportNotes();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `pyq-notes-${slug}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
          } else if (mAct === 'import' && fileInputEl) {
            fileInputEl.click();
          } else if (mAct === 'clear') {
            if (typeof window.confirm !== 'function' || window.confirm('Clear all handwritten annotations on this subject page?')) {
              clearAllInk();
            }
          }
        }
      });

      if (fileInputEl) {
        fileInputEl.addEventListener('change', async () => {
          const f = fileInputEl.files && fileInputEl.files[0];
          if (!f) return;
          try {
            const text = await f.text();
            await importNotes(JSON.parse(text));
          } catch (_) {
            setStatus('Invalid JSON');
          }
          fileInputEl.value = '';
        });
      }

      renderDockState();
    }

    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;

      if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setAnnotating(!isAnnotating);
        return;
      }
      if (!isAnnotating) return;

      if (e.key === 'Escape') {
        setAnnotating(false);
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        redo();
      } else if (!e.ctrlKey && !e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === 'p') { prefs.tool = 'pen'; savePrefs(); renderDockState(); }
        else if (k === 'h') { prefs.tool = 'highlighter'; savePrefs(); renderDockState(); }
        else if (k === 'e') { prefs.tool = 'eraser'; savePrefs(); renderDockState(); }
      }
    });

    mountUI();
    syncAllCards();

    return {
      setAnnotating,
      undo,
      redo,
      clearAllInk,
      exportNotes,
      importNotes,
      getCardState: (id) => cardStates.get(id),
      getPrefs: () => prefs
    };
  }

  window.PYQAnnotate = { init };
})();
