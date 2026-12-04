(function () {
  'use strict';

  const THEME_KEY = 'pyq_theme';
  const VIEW_KEY = 'pyq_view_mode';
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
  }

  function initTheme() {
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (_) {}
    applyTheme(saved);
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(cur === 'dark' ? 'light' : 'dark');
      });
    }
  }

  function getToastEl() {
    let el = document.getElementById('pyqToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pyqToast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = getToastEl();
    el.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove('is-visible'); }, 2200);
  }

  function getRevisedSet(slug) {
    try {
      const raw = localStorage.getItem('pyq_revised_' + slug);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveRevisedSet(slug, set) {
    try {
      localStorage.setItem('pyq_revised_' + slug, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  function getConfMap(slug) {
    try {
      const raw = localStorage.getItem('pyq_conf_' + slug);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveConfMap(slug, map) {
    try {
      localStorage.setItem('pyq_conf_' + slug, JSON.stringify(map));
    } catch (_) {}
  }

  function playChime(freq, dur) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 587.33;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.14));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (dur || 0.14));
    } catch (_) {}
  }

  function animateCounter(el, target, suffix) {
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = String(target) + (suffix || '');
      return;
    }
    const start = performance.now();
    const dur = 520;
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased)) + (suffix || '');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function getSubjectProgress(slug, total) {
    const set = getRevisedSet(slug);
    const count = set.size;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { count, total, pct };
  }

  function extractStepNote(stage, stepNum, totalSteps) {
    if (stepNum === 0) {
      return 'Full diagram view — click any element to inspect details.';
    }
    const group = stage.querySelector(`[data-step="${stepNum}"]`);
    if (!group) return `Step ${stepNum} of ${totalSteps}`;
    const explicit = group.getAttribute('data-step-note');
    if (explicit && explicit.trim()) return explicit.trim();

    const hotspots = Array.from(group.querySelectorAll('[data-hotspot]'));
    if (hotspots.length > 0) {
      const parts = hotspots.slice(0, 2).map((h) => {
        const t = h.getAttribute('data-title') || '';
        const d = h.getAttribute('data-desc') || '';
        return t && d ? `${t}: ${d}` : (t || d);
      }).filter(Boolean);
      if (parts.length > 0) return parts.join(' | ');
    }

    const texts = Array.from(group.querySelectorAll('text'))
      .map((t) => t.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (texts.length > 0) return texts.slice(0, 4).join(' — ');
    return `Step ${stepNum} of ${totalSteps}`;
  }

  function initViewMode() {
    try { localStorage.removeItem(VIEW_KEY); } catch (_) {}
    const tabs = Array.from(document.querySelectorAll('[data-set-view]'));
    function setMode(m) {
      document.body.setAttribute('data-view-mode', m);
      tabs.forEach((t) => t.classList.toggle('active', t.dataset.setView === m));
    }
    if (tabs.length > 0) {
      setMode('all');
      tabs.forEach((t) => t.addEventListener('click', () => setMode(t.dataset.setView)));
    }
    return setMode;
  }

  function initSubjectPage(cfg) {
    initTheme();
    const setViewMode = initViewMode();
    const slug = (cfg && cfg.subjectSlug) || document.body.dataset.subject || 'subject';
    const cards = Array.from(document.querySelectorAll('.q-card[data-qid]'));
    const chapters = Array.from(document.querySelectorAll('.chapter[id]'));
    const revisedSet = getRevisedSet(slug);
    const confMap = getConfMap(slug);
    const reduce = prefersReducedMotion();
    let sfxEnabled = false;
    let weakOnly = false;
    let focusIndex = 0;

    const searchInput = document.getElementById('searchInput');
    const topicSelect = document.getElementById('topicFilter');
    const typeSelect = document.getElementById('typeFilter');
    const repeatCheck = document.getElementById('repeatOnly');
    let weakCheck = document.getElementById('weakOnly');
    if (!weakCheck && repeatCheck && repeatCheck.parentNode && repeatCheck.parentNode.parentNode) {
      const lbl = document.createElement('label');
      lbl.className = 'toggle-row';
      lbl.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ink-muted);cursor:pointer;';
      lbl.innerHTML = '<input type="checkbox" id="weakOnly"><span>Weak / Review</span>';
      repeatCheck.parentNode.insertAdjacentElement('afterend', lbl);
      weakCheck = lbl.querySelector('#weakOnly');
    }
    const sessionChips = Array.from(document.querySelectorAll('[data-filter-session]'));
    const guideToc = document.getElementById('guideToc');
    const jumpList = document.getElementById('jumpList');
    const emptyState = document.getElementById('emptyState');
    const toggleAllRecallBtn = document.getElementById('toggleAllRecall');

    let activeSession = 'all';
    let allRecallHidden = false;

    // Populate Study Guide TOC if #guideToc exists
    if (guideToc && guideToc.children.length === 0 && chapters.length > 0) {
      chapters.forEach((ch, idx) => {
        const h = ch.querySelector('h3, h2');
        const label = h ? h.textContent.trim() : ch.id;
        const a = document.createElement('a');
        a.href = '#' + ch.id;
        a.className = 'jump-item';
        a.innerHTML = `<span class="jump-qid">Ch.${idx + 1}</span><span class="jump-title">${label}</span>`;
        a.addEventListener('click', () => {
          if (document.body.getAttribute('data-view-mode') === 'qa') setViewMode('all');
        });
        guideToc.appendChild(a);
      });
    }

    // Populate PYQ TOC
    if (jumpList && jumpList.children.length === 0) {
      cards.forEach((card) => {
        const qid = card.dataset.qid || card.id;
        const h2 = card.querySelector('.q-prompt h2');
        const title = h2 ? h2.textContent.trim() : qid;
        const a = document.createElement('a');
        a.href = '#' + card.id;
        a.className = 'jump-item';
        a.dataset.jumpFor = qid;
        a.innerHTML = `<span class="jump-qid">${qid}</span><span class="jump-title">${title}</span>`;
        a.addEventListener('click', () => {
          if (document.body.getAttribute('data-view-mode') === 'guide') setViewMode('all');
        });
        jumpList.appendChild(a);
      });
    }

    function updateProgressUI() {
      const total = cards.length;
      let done = 0;
      cards.forEach((card) => {
        const qid = card.dataset.qid;
        const isRev = revisedSet.has(qid);
        if (isRev) done++;
        card.classList.toggle('is-revised', isRev);
        const btn = card.querySelector('.btn-revise');
        if (btn) {
          btn.classList.toggle('is-revised', isRev);
          btn.textContent = isRev ? 'Revised ✓' : 'Mark Revised';
        }
        const j = jumpList && jumpList.querySelector(`[data-jump-for="${qid}"]`);
        if (j) j.classList.toggle('is-revised', isRev);
      });
      const pText = document.getElementById('progressText');
      const pBar = document.getElementById('progressBar');
      const ratio = total ? done / total : 0;
      if (pText) pText.textContent = `${done}/${total}`;
      if (pBar) pBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    function applyFilters() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const topic = topicSelect ? topicSelect.value : 'all';
      const qtype = typeSelect ? typeSelect.value : 'all';
      const repeatCheckVal = repeatCheck ? repeatCheck.checked : false;
      const repOnly = repeatCheckVal;
      weakOnly = weakCheck ? weakCheck.checked : false;
      let visibleCount = 0;

      cards.forEach((card) => {
        const sessions = (card.dataset.session || '').toLowerCase();
        const cTopic = card.dataset.topic || '';
        const cType = card.dataset.type || '';
        const cRep = card.dataset.repeated === 'true';
        const qid = card.dataset.qid;
        const cConf = confMap[qid] || '';
        const text = card.textContent.toLowerCase();

        const okSession = activeSession === 'all' || sessions.includes(activeSession.toLowerCase());
        const okTopic = topic === 'all' || cTopic === topic;
        const okType = qtype === 'all' || cType === qtype;
        const okRep = !repOnly || cRep || sessions.includes('dec 2025');
        const okWeak = !weakOnly || (cConf === 'weak' || cConf === 'review');
        const okSearch = !q || text.includes(q);

        const show = okSession && okTopic && okType && okRep && okWeak && okSearch;
        card.classList.toggle('is-hidden', !show);
        const j = jumpList && jumpList.querySelector(`[data-jump-for="${qid}"]`);
        if (j) j.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });

      if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      if (typeof syncFocusDeck === 'function') syncFocusDeck();
      if (typeof syncIntelBars === 'function') syncIntelBars();
    }

    sessionChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        sessionChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        activeSession = chip.dataset.filterSession || 'all';
        applyFilters();
      });
    });
    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (topicSelect) topicSelect.addEventListener('change', applyFilters);
    if (typeSelect) typeSelect.addEventListener('change', applyFilters);
    if (repeatCheck) repeatCheck.addEventListener('change', applyFilters);
    if (weakCheck) weakCheck.addEventListener('change', applyFilters);

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput &&
          !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
        if (searchInput) { e.preventDefault(); searchInput.focus(); }
      } else if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        searchInput.blur();
        applyFilters();
      }
    });

    if (toggleAllRecallBtn) {
      toggleAllRecallBtn.addEventListener('click', () => {
        allRecallHidden = !allRecallHidden;
        toggleAllRecallBtn.classList.toggle('active', allRecallHidden);
        toggleAllRecallBtn.textContent = allRecallHidden ? 'Show Answers' : 'Test Yourself';
        cards.forEach((card) => {
          const panel = card.querySelector('.answer-panel');
          const btn = card.querySelector('.btn-recall');
          if (panel) panel.classList.toggle('is-recall-hidden', allRecallHidden);
          if (btn) btn.textContent = allRecallHidden ? 'Reveal' : 'Hide Answer';
        });
      });
    }

    cards.forEach((card) => {
      const qid = card.dataset.qid || card.id;
      const actions = card.querySelector('.q-actions');
      if (actions && !actions.querySelector('.btn-share')) {
        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'btn btn-sm btn-share';
        shareBtn.textContent = 'Copy Link';
        shareBtn.addEventListener('click', () => {
          const base = window.location.href.split('#')[0];
          const url = base + '#' + qid;
          const finish = () => {
            showToast(`Copied link to ${qid}`);
            shareBtn.textContent = 'Copied ✓';
            setTimeout(() => { shareBtn.textContent = 'Copy Link'; }, 1600);
          };
          const fallbackCopy = () => {
            try {
              const ta = document.createElement('textarea');
              ta.value = url;
              ta.setAttribute('readonly', '');
              ta.style.position = 'fixed';
              ta.style.opacity = '0';
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              document.body.removeChild(ta);
            } catch (_) {}
            finish();
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(finish, fallbackCopy);
          } else {
            fallbackCopy();
          }
        });
        actions.prepend(shareBtn);
      }

      const revBtn = card.querySelector('.btn-revise');
      if (revBtn) {
        revBtn.addEventListener('click', () => {
          if (revisedSet.has(qid)) revisedSet.delete(qid);
          else revisedSet.add(qid);
          saveRevisedSet(slug, revisedSet);
          updateProgressUI();
        });
      }

      const recBtn = card.querySelector('.btn-recall');
      const panel = card.querySelector('.answer-panel');
      if (recBtn && panel) {
        recBtn.textContent = 'Hide Answer';
        recBtn.addEventListener('click', () => {
          const hidden = panel.classList.toggle('is-recall-hidden');
          recBtn.textContent = hidden ? 'Reveal' : 'Hide Answer';
        });
      }

      // Confidence Mastery Pills (Weak / Review / Got It)
      if (actions && !actions.querySelector('.conf-group')) {
        const cg = document.createElement('div');
        cg.className = 'conf-group';
        cg.innerHTML = `
          <button type="button" class="conf-btn conf-weak" data-conf="weak" title="Needs study (1)">Weak</button>
          <button type="button" class="conf-btn conf-review" data-conf="review" title="Review again (2)">Review</button>
          <button type="button" class="conf-btn conf-gotit" data-conf="gotit" title="Mastered (3)">Got It</button>`;
        const syncConfUI = () => {
          const cur = confMap[qid] || '';
          cg.querySelectorAll('.conf-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.conf === cur);
          });
        };
        cg.querySelectorAll('.conf-btn').forEach((b) => {
          b.addEventListener('click', () => {
            const val = b.dataset.conf;
            if (confMap[qid] === val) {
              delete confMap[qid];
            } else {
              confMap[qid] = val;
              if (val === 'gotit') {
                revisedSet.add(qid);
                saveRevisedSet(slug, revisedSet);
                if (sfxEnabled) playChime(659.25, 0.14);
              } else if (val === 'weak' || val === 'review') {
                revisedSet.delete(qid);
                saveRevisedSet(slug, revisedSet);
              }
            }
            saveConfMap(slug, confMap);
            syncConfUI();
            updateProgressUI();
            if (weakOnly) applyFilters();
          });
        });
        syncConfUI();
        actions.appendChild(cg);
      }
    });

    // Interactive hotspots
    document.querySelectorAll('.vis-stage').forEach((stage) => {
      const infoBox = stage.querySelector('.vis-hotspot-info');
      const hotspots = stage.querySelectorAll('[data-hotspot]');
      hotspots.forEach((hs) => {
        hs.setAttribute('tabindex', '0');
        hs.setAttribute('role', 'button');
        const activate = () => {
          const title = hs.dataset.title || hs.dataset.hotspot || 'Component';
          const desc = hs.dataset.desc || '';
          if (infoBox) infoBox.innerHTML = `<strong>${title}:</strong> ${desc}`;
          hotspots.forEach((h) => h.classList.remove('hotspot-selected'));
          hs.classList.add('hotspot-selected');
        };
        hs.addEventListener('click', activate);
        hs.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
      });
    });

    // Quiet step-diagram player
    const stageControllers = [];
    document.querySelectorAll('.vis-stage').forEach((stage) => {
      const totalSteps = parseInt(stage.dataset.steps || '0', 10);
      const playBtn = stage.querySelector('[data-vis-play]');
      const resetBtn = stage.querySelector('[data-vis-reset]');
      const prevBtn = stage.querySelector('[data-vis-prev]');
      const nextBtn = stage.querySelector('[data-vis-next]');
      const label = stage.querySelector('[data-vis-step-label]');
      const canvasWrap = stage.querySelector('.vis-canvas-wrap');
      const stepEls = Array.from(stage.querySelectorAll('[data-step]'));
      const baseMs = parseInt(stage.dataset.stepMs || '2600', 10);

      let currentStep = reduce ? 0 : (totalSteps > 0 ? 1 : 0);
      let playing = !reduce && totalSteps > 1;
      let inView = true;
      let speed = 1;
      let timer = null;

      let pillsWrap = null;
      let trackFill = null;
      let narrationBox = null;

      if (totalSteps > 0 && canvasWrap) {
        pillsWrap = document.createElement('div');
        pillsWrap.className = 'step-pills';
        for (let s = 1; s <= totalSteps; s++) {
          const p = document.createElement('button');
          p.type = 'button';
          p.className = 'step-pill';
          p.dataset.stepTarget = String(s);
          p.textContent = `Step ${s}`;
          pillsWrap.appendChild(p);
        }
        const allPill = document.createElement('button');
        allPill.type = 'button';
        allPill.className = 'step-pill';
        allPill.dataset.stepTarget = '0';
        allPill.textContent = 'All';
        pillsWrap.appendChild(allPill);

        const speedBtn = document.createElement('button');
        speedBtn.type = 'button';
        speedBtn.className = 'vis-speed';
        speedBtn.textContent = '1×';
        speedBtn.addEventListener('click', () => {
          speed = speed === 1 ? 1.5 : (speed === 1.5 ? 0.65 : 1);
          speedBtn.textContent = speed === 1 ? '1×' : (speed > 1 ? '1.5×' : '0.65×');
          if (playing) startTimer();
        });
        pillsWrap.appendChild(speedBtn);

        const track = document.createElement('div');
        track.className = 'vis-step-track';
        trackFill = document.createElement('span');
        track.appendChild(trackFill);

        canvasWrap.parentNode.insertBefore(pillsWrap, canvasWrap);
        canvasWrap.parentNode.insertBefore(track, canvasWrap);

        narrationBox = document.createElement('div');
        narrationBox.className = 'vis-step-narration';
        canvasWrap.insertAdjacentElement('afterend', narrationBox);

        pillsWrap.querySelectorAll('.step-pill').forEach((pill) => {
          pill.addEventListener('click', () => {
            playing = false;
            stage.classList.add('vis-paused');
            if (playBtn) playBtn.textContent = 'Play';
            currentStep = parseInt(pill.dataset.stepTarget, 10);
            renderStep();
          });
        });
      }

      function renderStep() {
        if (totalSteps <= 0) return;
        const showAll = currentStep === 0;
        stage.classList.toggle('vis-show-all', showAll);

        stepEls.forEach((el) => {
          const s = parseInt(el.dataset.step, 10);
          el.classList.remove('step-hidden', 'step-active', 'step-past');
          if (showAll) el.classList.add('step-active');
          else if (s < currentStep) el.classList.add('step-past');
          else if (s === currentStep) {
            el.classList.add('step-active');
            if (!reduce) {
              Array.from(el.children).forEach((ch, idx) => {
                if (idx < 8) ch.style.transitionDelay = `${idx * 35}ms`;
              });
            }
          } else el.classList.add('step-hidden');
        });

        if (label) label.textContent = showAll ? `All ${totalSteps}` : `${currentStep}/${totalSteps}`;
        if (pillsWrap) {
          pillsWrap.querySelectorAll('.step-pill').forEach((p) => {
            p.classList.toggle('active', parseInt(p.dataset.stepTarget, 10) === currentStep);
          });
        }
        if (trackFill) {
          const ratio = showAll ? 1 : currentStep / totalSteps;
          trackFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (narrationBox) {
          const note = extractStepNote(stage, currentStep, totalSteps);
          const tag = showAll ? 'FULL' : `STEP ${currentStep}/${totalSteps}`;
          narrationBox.innerHTML = `<strong>${tag}</strong> ${note}`;
        }
        stage.dispatchEvent(new CustomEvent('vis:step', { detail: { step: currentStep, total: totalSteps } }));
      }

      function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
      function startTimer() {
        if (totalSteps <= 1 || reduce) return;
        stopTimer();
        timer = setInterval(() => {
          if (!playing || !inView) return;
          currentStep = (currentStep === 0 || currentStep >= totalSteps) ? 1 : currentStep + 1;
          renderStep();
        }, Math.round(baseMs / speed));
      }

      if (playBtn) {
        playBtn.textContent = playing ? 'Pause' : 'Play';
        stage.classList.toggle('vis-paused', !playing);
        playBtn.addEventListener('click', () => {
          playing = !playing;
          if (playing && currentStep === 0) currentStep = 1;
          stage.classList.toggle('vis-paused', !playing);
          playBtn.textContent = playing ? 'Pause' : 'Play';
          renderStep();
          if (playing) startTimer();
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentStep = totalSteps > 0 ? 1 : 0;
          renderStep();
        });
      }
      if (prevBtn && totalSteps > 0) {
        prevBtn.addEventListener('click', () => {
          playing = false;
          stage.classList.add('vis-paused');
          if (playBtn) playBtn.textContent = 'Play';
          currentStep = currentStep <= 1 ? totalSteps : currentStep - 1;
          renderStep();
        });
      }
      if (nextBtn && totalSteps > 0) {
        nextBtn.addEventListener('click', () => {
          playing = false;
          stage.classList.add('vis-paused');
          if (playBtn) playBtn.textContent = 'Play';
          currentStep = currentStep >= totalSteps ? 1 : currentStep + 1;
          renderStep();
        });
      }

      if (totalSteps > 0) {
        renderStep();
        startTimer();
        stageControllers.push({ stage, setInView: (v) => { inView = v; } });
      }
    });

    if ('IntersectionObserver' in window && stageControllers.length > 0) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const ctrl = stageControllers.find((c) => c.stage === entry.target);
          if (ctrl) ctrl.setInView(entry.isIntersecting);
        });
      }, { threshold: 0.1 });
      stageControllers.forEach((c) => io.observe(c.stage));
    }

    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        if (target.classList.contains('q-card')) target.classList.add('is-highlighted');
        setTimeout(() => target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 80);
      }
    }

    // Photo Lightbox (with Prev/Next + Click-to-Zoom)
    const photoImgs = Array.from(document.querySelectorAll('.plate img, .photo-card img'));
    if (photoImgs.length > 0) {
      let lb = document.getElementById('pyqLightbox');
      let lbImgs = photoImgs;
      let lbIdx = 0;
      if (!lb) {
        lb = document.createElement('div');
        lb.id = 'pyqLightbox';
        lb.className = 'photo-lightbox';
        lb.setAttribute('role', 'dialog');
        lb.setAttribute('aria-modal', 'true');
        lb.innerHTML = `
          <div class="photo-lightbox-inner">
            <img id="pyqLbImg" alt="">
            <div class="photo-lightbox-bar">
              <div id="pyqLbCap"></div>
              <div class="photo-lightbox-nav">
                <button type="button" class="btn btn-sm" id="pyqLbPrev">&larr; Prev</button>
                <button type="button" class="btn btn-sm" id="pyqLbNext">Next &rarr;</button>
                <button type="button" class="btn btn-sm" id="pyqLbClose">Close</button>
              </div>
            </div>
          </div>`;
        document.body.appendChild(lb);
        const lbImg = lb.querySelector('#pyqLbImg');
        const lbCap = lb.querySelector('#pyqLbCap');
        const showLbAt = (idx) => {
          if (!lbImgs.length) return;
          lbIdx = (idx + lbImgs.length) % lbImgs.length;
          const img = lbImgs[lbIdx];
          const fig = img.closest('figure');
          const cap = fig ? fig.querySelector('figcaption') : null;
          lbImg.classList.remove('is-zoomed');
          lbImg.src = img.dataset.full || img.src;
          lbImg.alt = img.alt || '';
          if (lbCap) lbCap.innerHTML = (cap ? cap.innerHTML : (img.alt || '')) + (lbImgs.length > 1 ? ` <span style="opacity:.65;">(${lbIdx + 1}/${lbImgs.length})</span>` : '');
        };
        const closeLb = () => { lb.classList.remove('is-open'); lbImg.classList.remove('is-zoomed'); };
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        lb.querySelector('#pyqLbClose').addEventListener('click', closeLb);
        lb.querySelector('#pyqLbPrev').addEventListener('click', () => showLbAt(lbIdx - 1));
        lb.querySelector('#pyqLbNext').addEventListener('click', () => showLbAt(lbIdx + 1));
        lbImg.addEventListener('click', () => lbImg.classList.toggle('is-zoomed'));
        document.addEventListener('keydown', (e) => {
          if (!lb.classList.contains('is-open')) return;
          if (e.key === 'Escape') closeLb();
          else if (e.key === 'ArrowLeft') showLbAt(lbIdx - 1);
          else if (e.key === 'ArrowRight') showLbAt(lbIdx + 1);
        });
        lb._showAt = showLbAt;
      }
      photoImgs.forEach((img) => {
        img.addEventListener('click', () => {
          const scope = img.closest('.q-card, .chapter') || document;
          lbImgs = Array.from(scope.querySelectorAll('.plate img, .photo-card img'));
          const idx = Math.max(0, lbImgs.indexOf(img));
          lb.classList.add('is-open');
          if (lb._showAt) lb._showAt(idx);
        });
      });
    }

    // ==================== TOPIC WEIGHTAGE BARS ====================
    let syncIntelBars = null;
    const pyqBank = document.getElementById('pyqBank');
    const pyqControls = pyqBank ? pyqBank.querySelector('.pyq-controls') : null;
    if (pyqBank && pyqControls && cards.length > 0) {
      const topicCounts = {};
      const topicLabels = {};
      if (topicSelect) {
        Array.from(topicSelect.options).forEach((o) => {
          if (o.value && o.value !== 'all') topicLabels[o.value] = o.textContent.trim();
        });
      }
      cards.forEach((c) => {
        const t = c.dataset.topic || 'General';
        topicCounts[t] = (topicCounts[t] || 0) + 1;
      });
      const sortedTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]);
      const maxC = sortedTopics.length ? sortedTopics[0][1] : 1;

      const panel = document.createElement('section');
      panel.className = 'intel-panel';
      panel.innerHTML = `
        <div class="intel-head">
          <span class="intel-title">Exam Topic Weightage (${cards.length} PYQs)</span>
          <span class="intel-sub">Click any topic bar to filter questions &amp; Focus Deck</span>
        </div>
        <div class="intel-bars"></div>`;
      const barsWrap = panel.querySelector('.intel-bars');

      sortedTopics.forEach(([key, cnt]) => {
        const pct = Math.round((cnt / cards.length) * 100);
        const rel = Math.max(12, Math.round((cnt / maxC) * 100));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'intel-bar-row';
        btn.dataset.intelTopic = key;
        const label = topicLabels[key] || key;
        btn.innerHTML = `
          <div class="intel-bar-meta">
            <span>${label}</span>
            <span class="intel-bar-count">${cnt} Qs · ${pct}%</span>
          </div>
          <div class="intel-bar-track"><span class="intel-bar-fill" style="width:${rel}%"></span></div>`;
        btn.addEventListener('click', () => {
          if (!topicSelect) return;
          topicSelect.value = topicSelect.value === key ? 'all' : key;
          applyFilters();
        });
        barsWrap.appendChild(btn);
      });
      pyqControls.insertAdjacentElement('beforebegin', panel);

      syncIntelBars = () => {
        const cur = topicSelect ? topicSelect.value : 'all';
        barsWrap.querySelectorAll('.intel-bar-row').forEach((r) => {
          r.classList.toggle('is-active', r.dataset.intelTopic === cur);
        });
      };
    }

    // ==================== FORMULA & CODE CHEAT-SHEET DRAWER ====================
    const topActions = document.querySelector('.topbar-actions');
    const formulaBoxes = Array.from(document.querySelectorAll('#studyGuide .formula-box'));
    let toggleFormulaDrawer = null;
    if (topActions && formulaBoxes.length > 0) {
      const fBtn = document.createElement('button');
      fBtn.type = 'button';
      fBtn.className = 'btn btn-sm';
      fBtn.id = 'formulaDrawerBtn';
      fBtn.textContent = 'Formulas (F)';
      topActions.prepend(fBtn);

      const bd = document.createElement('div');
      bd.className = 'formula-drawer-backdrop';
      const dr = document.createElement('aside');
      dr.className = 'formula-drawer';
      dr.setAttribute('aria-label', 'Quick Formula & Code Sheet');
      dr.innerHTML = `
        <div class="formula-drawer-head">
          <h3>Quick Formula &amp; Code Sheet</h3>
          <button type="button" class="btn btn-sm" id="closeFormulaDrawer">Close</button>
        </div>
        <div class="formula-drawer-body"></div>`;
      const body = dr.querySelector('.formula-drawer-body');
      formulaBoxes.forEach((fb, i) => {
        const ch = fb.closest('.chapter');
        const chTitle = ch ? (ch.querySelector('h3, h2') || {}).textContent : '';
        const item = document.createElement('div');
        item.className = 'formula-drawer-item';
        item.innerHTML = `<h4>${chTitle || ('Formula ' + (i + 1))}</h4><div class="formula-box">${fb.innerHTML}</div>`;
        body.appendChild(item);
      });
      document.body.appendChild(bd);
      document.body.appendChild(dr);

      toggleFormulaDrawer = (force) => {
        const open = typeof force === 'boolean' ? force : !dr.classList.contains('is-open');
        dr.classList.toggle('is-open', open);
        bd.classList.toggle('is-open', open);
      };
      fBtn.addEventListener('click', () => toggleFormulaDrawer());
      bd.addEventListener('click', () => toggleFormulaDrawer(false));
      dr.querySelector('#closeFormulaDrawer').addEventListener('click', () => toggleFormulaDrawer(false));
    }

    // ==================== FOCUS DECK MODE (STORY/REEL STYLE) ====================
    let syncFocusDeck = null;
    if (topActions && pyqBank && cards.length > 0) {
      const focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.className = 'btn btn-sm';
      focusBtn.id = 'focusModeBtn';
      focusBtn.textContent = 'Focus Deck';
      topActions.prepend(focusBtn);

      const fbar = document.createElement('div');
      fbar.className = 'focus-bar';
      fbar.innerHTML = `
        <div class="focus-story-track"><span class="focus-story-fill" id="focusStoryFill"></span></div>
        <div class="focus-bar-row">
          <span class="focus-counter" id="focusCounter">Card 1 of ${cards.length}</span>
          <div class="focus-nav">
            <button type="button" class="btn btn-sm" id="focusPrev">&larr; Prev</button>
            <button type="button" class="btn btn-sm" id="focusFlip">Flip Answer</button>
            <button type="button" class="btn btn-sm" id="focusNext">Next &rarr;</button>
            <button type="button" class="btn btn-sm" id="focusSfx">SFX: Off</button>
            <button type="button" class="btn btn-sm" id="focusExit">Exit Focus</button>
          </div>
          <span class="focus-kbd-hint">Keys: &larr;/&rarr; nav · Space flip · 1/2/3 mastery · F formulas · Esc exit</span>
        </div>`;
      pyqBank.insertAdjacentElement('afterbegin', fbar);

      const getVisibleCards = () => cards.filter((c) => !c.classList.contains('is-hidden'));

      syncFocusDeck = () => {
        const vis = getVisibleCards();
        cards.forEach((c) => c.classList.remove('is-focus-active'));
        if (!document.body.classList.contains('is-focus-mode') || vis.length === 0) return;
        if (focusIndex >= vis.length) focusIndex = 0;
        if (focusIndex < 0) focusIndex = vis.length - 1;
        const active = vis[focusIndex];
        active.classList.add('is-focus-active');
        const cntEl = document.getElementById('focusCounter');
        const fillEl = document.getElementById('focusStoryFill');
        const qid = active.dataset.qid || '';
        if (cntEl) cntEl.textContent = `Card ${focusIndex + 1} of ${vis.length} (${qid})`;
        if (fillEl) fillEl.style.transform = `scaleX(${((focusIndex + 1) / vis.length).toFixed(4)})`;
      };

      const setFocusMode = (on) => {
        document.body.classList.toggle('is-focus-mode', on);
        focusBtn.classList.toggle('active', on);
        focusBtn.textContent = on ? 'Exit Focus' : 'Focus Deck';
        if (on) {
          setViewMode('qa');
          focusIndex = 0;
          syncFocusDeck();
          window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        } else {
          cards.forEach((c) => c.classList.remove('is-focus-active'));
        }
      };

      focusBtn.addEventListener('click', () => setFocusMode(!document.body.classList.contains('is-focus-mode')));
      fbar.querySelector('#focusExit').addEventListener('click', () => setFocusMode(false));
      fbar.querySelector('#focusPrev').addEventListener('click', () => { focusIndex--; syncFocusDeck(); });
      fbar.querySelector('#focusNext').addEventListener('click', () => {
        const vis = getVisibleCards();
        if (focusIndex >= vis.length - 1 && sfxEnabled) playChime(783.99, 0.22);
        focusIndex++;
        syncFocusDeck();
      });
      fbar.querySelector('#focusFlip').addEventListener('click', () => {
        const vis = getVisibleCards();
        const active = vis[focusIndex];
        const rec = active && active.querySelector('.btn-recall');
        if (rec) rec.click();
      });
      const sfxBtn = fbar.querySelector('#focusSfx');
      sfxBtn.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        sfxBtn.textContent = sfxEnabled ? 'SFX: On' : 'SFX: Off';
        if (sfxEnabled) playChime(523.25, 0.12);
      });

      document.addEventListener('keydown', (e) => {
        if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
        const lbOpen = document.getElementById('pyqLightbox')?.classList.contains('is-open');
        if (lbOpen) return;
        if ((e.key === 'f' || e.key === 'F') && toggleFormulaDrawer) {
          e.preventDefault();
          toggleFormulaDrawer();
          return;
        }
        if (!document.body.classList.contains('is-focus-mode')) return;
        if (e.key === 'Escape') {
          if (document.querySelector('.formula-drawer.is-open') && toggleFormulaDrawer) toggleFormulaDrawer(false);
          else setFocusMode(false);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          fbar.querySelector('#focusNext').click();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          fbar.querySelector('#focusPrev').click();
        } else if (e.key === ' ') {
          e.preventDefault();
          fbar.querySelector('#focusFlip').click();
        } else if (e.key === '1' || e.key === '2' || e.key === '3') {
          const vis = getVisibleCards();
          const active = vis[focusIndex];
          const map = { '1': 'weak', '2': 'review', '3': 'gotit' };
          const btn = active && active.querySelector(`.conf-btn[data-conf="${map[e.key]}"]`);
          if (btn) btn.click();
        }
      });

      // URL Deep-Links (?mode=focus | ?mode=predicted | ?mode=weak)
      const params = new URLSearchParams(window.location.search);
      const urlMode = params.get('mode');
      if (urlMode === 'predicted' && repeatCheck) {
        repeatCheck.checked = true;
        applyFilters();
        setFocusMode(true);
      } else if (urlMode === 'weak' && weakCheck) {
        weakCheck.checked = true;
        applyFilters();
        setFocusMode(true);
      } else if (urlMode === 'focus') {
        setFocusMode(true);
      }
    }

    updateProgressUI();
    applyFilters();
  }

  function initHub() {
    initTheme();
    const grid = document.getElementById('subjectGrid');
    if (!grid) return;

    fetch('./data/exam_intel.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((intel) => {
        if (!intel || !intel.subjects) return;
        let totalQ = 0;
        let totalRev = 0;
        let totalWeak = 0;

        Object.values(intel.subjects).forEach((sub) => {
          totalQ += sub.totalQuestions;
          const rev = getRevisedSet(sub.slug).size;
          const conf = getConfMap(sub.slug);
          const weak = Object.values(conf).filter((v) => v === 'weak' || v === 'review').length;
          totalRev += rev;
          totalWeak += weak;

          const card = grid.querySelector(`[data-subject-slug="${sub.slug}"]`);
          if (!card) return;

          const progWrap = card.querySelector('.flash-progress');
          if (progWrap) {
            const pct = sub.totalQuestions ? Math.round((rev / sub.totalQuestions) * 100) : 0;
            progWrap.innerHTML = `
              <div class="flash-progress-meta"><span>Mastery: ${rev}/${sub.totalQuestions}</span><span>${pct}%</span></div>
              <div class="flash-progress-track"><span class="flash-progress-fill" style="width:${pct}%"></span></div>`;
          }
          const topWrap = card.querySelector('.flash-topics');
          if (topWrap && Array.isArray(sub.topTopics)) {
            topWrap.innerHTML = sub.topTopics
              .map((t) => `<span class="flash-topic-chip">${t}</span>`)
              .join('');
          }
        });

        animateCounter(document.getElementById('hubTotalQs'), totalQ, '');
        animateCounter(document.getElementById('hubMastered'), totalRev, '');
        animateCounter(document.getElementById('hubReadiness'), totalQ ? Math.round((totalRev / totalQ) * 100) : 0, '%');
        animateCounter(document.getElementById('hubWeak'), totalWeak, '');
      })
      .catch(() => {});
  }

  window.PYQEngine = {
    initTheme,
    initHub,
    initSubjectPage,
    getSubjectProgress,
    showToast
  };
})();
