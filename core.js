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
    const reduce = prefersReducedMotion();

    const searchInput = document.getElementById('searchInput');
    const topicSelect = document.getElementById('topicFilter');
    const typeSelect = document.getElementById('typeFilter');
    const repeatCheck = document.getElementById('repeatOnly');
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
      const repOnly = repeatCheck ? repeatCheck.checked : false;
      let visibleCount = 0;

      cards.forEach((card) => {
        const sessions = (card.dataset.session || '').toLowerCase();
        const cTopic = card.dataset.topic || '';
        const cType = card.dataset.type || '';
        const cRep = card.dataset.repeated === 'true';
        const text = card.textContent.toLowerCase();

        const okSession = activeSession === 'all' || sessions.includes(activeSession.toLowerCase());
        const okTopic = topic === 'all' || cTopic === topic;
        const okType = qtype === 'all' || cType === qtype;
        const okRep = !repOnly || cRep;
        const okSearch = !q || text.includes(q);

        const show = okSession && okTopic && okType && okRep && okSearch;
        card.classList.toggle('is-hidden', !show);
        const qid = card.dataset.qid;
        const j = jumpList && jumpList.querySelector(`[data-jump-for="${qid}"]`);
        if (j) j.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });

      if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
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

    // Photo Lightbox
    const photoImgs = Array.from(document.querySelectorAll('.plate img, .photo-card img'));
    if (photoImgs.length > 0) {
      let lb = document.getElementById('pyqLightbox');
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
              <button type="button" class="btn btn-sm" id="pyqLbClose">Close</button>
            </div>
          </div>`;
        document.body.appendChild(lb);
        const closeLb = () => lb.classList.remove('is-open');
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        lb.querySelector('#pyqLbClose').addEventListener('click', closeLb);
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb();
        });
      }
      photoImgs.forEach((img) => {
        img.addEventListener('click', () => {
          const lbImg = document.getElementById('pyqLbImg');
          const lbCap = document.getElementById('pyqLbCap');
          const fig = img.closest('figure');
          const cap = fig ? fig.querySelector('figcaption') : null;
          if (lbImg) { lbImg.src = img.dataset.full || img.src; lbImg.alt = img.alt || ''; }
          if (lbCap) lbCap.innerHTML = cap ? cap.innerHTML : (img.alt || '');
          lb.classList.add('is-open');
        });
      });
    }

    updateProgressUI();
    applyFilters();
  }

  window.PYQEngine = {
    initTheme,
    initSubjectPage,
    getSubjectProgress,
    showToast
  };
})();
