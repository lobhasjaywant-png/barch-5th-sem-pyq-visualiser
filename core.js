(function () {
  'use strict';

  const THEME_KEY = 'pyq_theme';
  const VIEW_KEY = 'pyq_view_mode';
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escHtml = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  function initTheme() {
    registerServiceWorker();
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (_) {}
    applyTheme(saved);
    const btn = document.getElementById('themeToggle');
    if (btn && !btn.dataset.themeBound) {
      btn.dataset.themeBound = '1';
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

  function getWeakSet(slug) {
    try {
      const raw = localStorage.getItem('pyq_weak_' + slug);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveWeakSet(slug, set) {
    try {
      localStorage.setItem('pyq_weak_' + slug, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  function getSrsMap(slug) {
    try {
      const raw = localStorage.getItem('pyq_srs_' + slug);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveSrsMap(slug, map) {
    try {
      localStorage.setItem('pyq_srs_' + slug, JSON.stringify(map));
    } catch (_) {}
  }

  function scheduleSrs(srsMap, qid, mode) {
    const DAY = 86400000;
    const prev = srsMap[qid] || { interval: 0 };
    let nextInt = 1;
    if (mode === 'revise') {
      if (prev.interval >= 7) nextInt = 14;
      else if (prev.interval >= 3) nextInt = 7;
      else if (prev.interval >= 1) nextInt = 3;
      else nextInt = 1;
    }
    srsMap[qid] = { interval: nextInt, nextDue: Date.now() + nextInt * DAY };
    return nextInt;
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
    const weakSet = getWeakSet(slug);
    const srsMap = getSrsMap(slug);
    const reduce = prefersReducedMotion();
    let weakOnly = false;
    let dueOnly = false;
    let highYieldOnly = false;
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
      lbl.innerHTML = '<input type="checkbox" id="weakOnly"><span>Weak Only</span>';
      repeatCheck.parentNode.insertAdjacentElement('afterend', lbl);
      weakCheck = lbl.querySelector('#weakOnly');
    }
    let dueCheck = document.getElementById('dueOnly');
    let highYieldCheck = document.getElementById('highYieldOnly');
    if (weakCheck && weakCheck.parentNode) {
      const dLbl = document.createElement('label');
      dLbl.className = 'toggle-row';
      dLbl.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ink-muted);cursor:pointer;';
      dLbl.innerHTML = '<input type="checkbox" id="dueOnly"><span>Due Today</span>';
      weakCheck.parentNode.insertAdjacentElement('afterend', dLbl);
      dueCheck = dLbl.querySelector('#dueOnly');

      const hLbl = document.createElement('label');
      hLbl.className = 'toggle-row';
      hLbl.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ink-muted);cursor:pointer;';
      hLbl.innerHTML = '<input type="checkbox" id="highYieldOnly"><span>Likely High</span>';
      dLbl.insertAdjacentElement('afterend', hLbl);
      highYieldCheck = hLbl.querySelector('#highYieldOnly');
    }
    const sessionChips = Array.from(document.querySelectorAll('[data-filter-session]'));
    const guideToc = document.getElementById('guideToc');
    const jumpList = document.getElementById('jumpList');
    const emptyState = document.getElementById('emptyState');
    const toggleAllRecallBtn = document.getElementById('toggleAllRecall');

    // Sync --topbar-h for sticky sidebar, focus-bar & scroll-margin-top
    const topbarEl = document.querySelector('.topbar');
    const syncTopbarHeight = () => {
      if (!topbarEl) return;
      const h = Math.round(topbarEl.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--topbar-h', h + 'px');
    };
    syncTopbarHeight();
    if (topbarEl && typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(syncTopbarHeight).observe(topbarEl);
    } else {
      window.addEventListener('resize', syncTopbarHeight, { passive: true });
    }

    // Wrap wide reference/exam tables for horizontal scroll on mobile
    document.querySelectorAll('.ref-table, .exam-table').forEach((tbl) => {
      if (tbl.closest('.table-scroll')) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-scroll';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    // Slide-out Contents drawer for tablets & mobile (<= 1023px)
    const sidebarEl = document.querySelector('.sidebar');
    if (sidebarEl && topbarEl) {
      if (!sidebarEl.id) sidebarEl.id = 'subjectSidebar';
      const backLink = topbarEl.querySelector('.back-link');
      const tocBtn = document.createElement('button');
      tocBtn.type = 'button';
      tocBtn.id = 'tocDrawerBtn';
      tocBtn.className = 'btn btn-sm toc-drawer-btn';
      tocBtn.setAttribute('aria-expanded', 'false');
      tocBtn.setAttribute('aria-controls', sidebarEl.id);
      tocBtn.textContent = 'Contents';
      if (backLink && backLink.parentNode === topbarEl) {
        backLink.insertAdjacentElement('afterend', tocBtn);
      } else {
        topbarEl.prepend(tocBtn);
      }

      if (!sidebarEl.querySelector('.sidebar-drawer-head')) {
        const dHead = document.createElement('div');
        dHead.className = 'sidebar-drawer-head';
        dHead.innerHTML = '<span>Contents</span><button type="button" class="btn btn-sm" id="closeTocDrawer">Close</button>';
        sidebarEl.prepend(dHead);
      }

      const tocBackdrop = document.createElement('div');
      tocBackdrop.className = 'toc-drawer-backdrop';
      document.body.appendChild(tocBackdrop);

      const floatTocBtn = document.createElement('button');
      floatTocBtn.type = 'button';
      floatTocBtn.id = 'floatingTocBtn';
      floatTocBtn.className = 'floating-toc-btn';
      floatTocBtn.setAttribute('aria-label', 'Open Contents');
      floatTocBtn.textContent = 'Contents';
      document.body.appendChild(floatTocBtn);

      const toggleTocDrawer = (force) => {
        const open = typeof force === 'boolean' ? force : !sidebarEl.classList.contains('is-open');
        sidebarEl.classList.toggle('is-open', open);
        tocBackdrop.classList.toggle('is-open', open);
        document.body.classList.toggle('is-drawer-open', open);
        tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };

      tocBtn.addEventListener('click', () => toggleTocDrawer());
      floatTocBtn.addEventListener('click', () => toggleTocDrawer(true));
      tocBackdrop.addEventListener('click', () => toggleTocDrawer(false));
      const closeTocBtn = sidebarEl.querySelector('#closeTocDrawer');
      if (closeTocBtn) closeTocBtn.addEventListener('click', () => toggleTocDrawer(false));
      sidebarEl.addEventListener('click', (e) => {
        if (e.target.closest('.jump-item')) toggleTocDrawer(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebarEl.classList.contains('is-open')) toggleTocDrawer(false);
      });
    }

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
        a.innerHTML = `<span class="jump-qid">Ch.${idx + 1}</span><span class="jump-title">${escHtml(label)}</span>`;
        a.addEventListener('click', () => {
          if (document.body.getAttribute('data-view-mode') === 'qa') setViewMode('all');
        });
        guideToc.appendChild(a);
      });
    }

    // Active Sidebar Scroll-Spy + Lazy-Image Anchor Re-Alignment
    if (sidebarEl) {
      const allJumpItems = Array.from(sidebarEl.querySelectorAll('.jump-item[href^="#"]'));
      const jumpByTarget = new Map();
      allJumpItems.forEach((a) => {
        const tid = (a.getAttribute('href') || '').slice(1);
        if (tid) jumpByTarget.set(tid, a);
      });

      const setCurrentJump = (tid) => {
        allJumpItems.forEach((a) => a.classList.remove('is-current'));
        const active = jumpByTarget.get(tid);
        if (active) {
          active.classList.add('is-current');
          if (window.innerWidth >= 1024) {
            const sRect = sidebarEl.getBoundingClientRect();
            const aRect = active.getBoundingClientRect();
            if (aRect.top < sRect.top + 20 || aRect.bottom > sRect.bottom - 20) {
              active.scrollIntoView({ block: 'nearest' });
            }
          }
        }
      };

      const targets = [...chapters, ...cards].filter((el) => el.id && jumpByTarget.has(el.id));
      if (typeof IntersectionObserver !== 'undefined' && targets.length > 0) {
        const io = new IntersectionObserver((entries) => {
          const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) setCurrentJump(visible[0].target.id);
        }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });
        targets.forEach((t) => io.observe(t));
      }

      sidebarEl.addEventListener('click', (e) => {
        const link = e.target.closest('.jump-item[href^="#"]');
        if (!link) return;
        const tid = (link.getAttribute('href') || '').slice(1);
        const target = document.getElementById(tid);
        if (!target) return;
        setCurrentJump(tid);
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
          if (target.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_PRECEDING) {
            img.loading = 'eager';
          }
        });
        [180, 450].forEach((delay) => {
          setTimeout(() => {
            const topH = topbarEl ? Math.round(topbarEl.getBoundingClientRect().height) : 56;
            const y = target.getBoundingClientRect().top;
            if (Math.abs(y - (topH + 16)) > 48) {
              window.scrollTo({ top: window.scrollY + y - topH - 16, behavior: 'auto' });
            }
          }, delay);
        });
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

        // Detect stacked sub-questions (1-a, 1-b, ...)
        const subParts = [];
        const boxes = card.querySelectorAll('.q-prompt .q-data-box');
        const h4s = Array.from(card.querySelectorAll('.answer-panel h4'));
        boxes.forEach((box, idx) => {
          const strong = box.querySelector('strong');
          if (!strong) return;
          const m = strong.textContent.trim().match(/^(\d+-[a-z])\b/i);
          if (!m) return;
          const code = m[1].toLowerCase();
          const subId = `${card.id}-part-${idx + 1}`;
          if (!box.id) box.id = subId;

          // Prefer matching <h4> heading in answer panel for a concise label
          let shortTitle = '';
          const matchH4 = h4s.find((h) => h.textContent.trim().toLowerCase().startsWith(code));
          if (matchH4) {
            shortTitle = matchH4.textContent.trim().replace(/^\d+-[a-z]\s*[—\-:]\s*/i, '').trim();
          } else {
            const fullText = box.textContent.replace(strong.textContent, '').trim();
            shortTitle = fullText.replace(/\s+/g, ' ').slice(0, 68);
          }
          subParts.push({ code, subId: box.id, shortTitle: shortTitle || code });
        });

        if (subParts.length >= 2) {
          a.classList.add('has-parts');
          a.innerHTML = `<span class="jump-qid">${escHtml(qid)}</span><span class="jump-title">${escHtml(title)}</span><span class="jump-caret" aria-hidden="true">${subParts.length} &#9662;</span>`;
          a.addEventListener('click', () => {
            if (document.body.getAttribute('data-view-mode') === 'guide') setViewMode('all');
          });

          const group = document.createElement('div');
          group.className = 'jump-group';
          group.appendChild(a);

          const subList = document.createElement('div');
          subList.className = 'jump-sublist';
          const inner = document.createElement('div');
          inner.className = 'jump-sublist-inner';
          subParts.forEach((sp) => {
            const sa = document.createElement('a');
            sa.href = '#' + sp.subId;
            sa.className = 'jump-subitem';
            sa.innerHTML = `<span class="jump-subcode">${escHtml(sp.code)}</span><span class="jump-subtitle">${escHtml(sp.shortTitle)}</span>`;
            sa.addEventListener('click', () => {
              if (document.body.getAttribute('data-view-mode') === 'guide') setViewMode('all');
            });
            inner.appendChild(sa);
          });
          subList.appendChild(inner);
          group.appendChild(subList);
          jumpList.appendChild(group);
        } else {
          a.innerHTML = `<span class="jump-qid">${escHtml(qid)}</span><span class="jump-title">${escHtml(title)}</span>`;
          a.addEventListener('click', () => {
            if (document.body.getAttribute('data-view-mode') === 'guide') setViewMode('all');
          });
          jumpList.appendChild(a);
        }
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
      dueOnly = dueCheck ? dueCheck.checked : false;
      highYieldOnly = highYieldCheck ? highYieldCheck.checked : false;
      const now = Date.now();
      let visibleCount = 0;

      cards.forEach((card) => {
        const sessions = (card.dataset.session || '').toLowerCase();
        const cTopic = card.dataset.topic || '';
        const cType = card.dataset.type || '';
        const cRep = card.dataset.repeated === 'true';
        const qid = card.dataset.qid;
        const isWeak = weakSet.has(qid);
        const srsEntry = srsMap[qid];
        const isDue = isWeak || (srsEntry && srsEntry.nextDue <= now);
        const isHigh = card.dataset.likelihood === 'high' || cRep || sessions.includes('dec 2025');
        const text = card.textContent.toLowerCase();

        const okSession = activeSession === 'all' || sessions.includes(activeSession.toLowerCase());
        const okTopic = topic === 'all' || cTopic === topic;
        const okType = qtype === 'all' || cType === qtype;
        const okRep = !repOnly || cRep || sessions.includes('dec 2025');
        const okWeak = !weakOnly || isWeak;
        const okDue = !dueOnly || isDue;
        const okHigh = !highYieldOnly || isHigh;
        const okSearch = !q || text.includes(q);

        const show = okSession && okTopic && okType && okRep && okWeak && okDue && okHigh && okSearch;
        card.classList.toggle('is-hidden', !show);
        const j = jumpList && jumpList.querySelector(`[data-jump-for="${qid}"]`);
        if (j) (j.closest('.jump-group') || j).classList.toggle('is-hidden', !show);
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
    if (dueCheck) dueCheck.addEventListener('change', applyFilters);
    if (highYieldCheck) highYieldCheck.addEventListener('change', applyFilters);

    // Chapter Self-Test Check reveal toggles
    const guideEl = document.getElementById('studyGuide');
    if (guideEl) {
      guideEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.chapter-check-toggle');
        if (!btn) return;
        const item = btn.closest('.chapter-check-item');
        if (!item) return;
        const rev = item.classList.toggle('is-revealed');
        btn.textContent = rev ? 'Hide' : 'Reveal';
      });
    }

    // Load Repeat Probability badges from exam_intel.json
    fetch('./data/exam_intel.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((intel) => {
        if (!intel || !intel.subjects) return;
        const sub = Object.values(intel.subjects).find((s) => (s.storageSlug || s.slug) === slug);
        if (!sub || !sub.likelihoodMap) return;
        cards.forEach((card) => {
          const qid = card.dataset.qid;
          const lvl = sub.likelihoodMap[qid];
          if (!lvl) return;
          card.dataset.likelihood = lvl;
          if (lvl === 'low') return;
          const badges = card.querySelector('.q-badges');
          if (badges && !badges.querySelector('.badge-likely')) {
            const sp = document.createElement('span');
            sp.className = `badge badge-likely badge-likely-${lvl}`;
            sp.textContent = lvl === 'high' ? 'Likely: High' : 'Likely: Med';
            badges.appendChild(sp);
          }
        });
      })
      .catch(() => {});

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.study-modal.is-open, .study-modal-backdrop.is-open').forEach((el) => el.classList.remove('is-open'));
        if (sidebarEl && sidebarEl.classList.contains('is-open')) toggleTocDrawer(false);
      }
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
          if (revisedSet.has(qid)) {
            revisedSet.delete(qid);
          } else {
            revisedSet.add(qid);
            const days = scheduleSrs(srsMap, qid, 'revise');
            saveSrsMap(slug, srsMap);
            showToast(`${qid} scheduled for review in ${days}d`);
          }
          saveRevisedSet(slug, revisedSet);
          updateProgressUI();
          if (dueOnly) applyFilters();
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

      // Single Quiet Weak Flag Toggle
      if (actions && !actions.querySelector('.btn-weak')) {
        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = 'btn btn-sm btn-weak';
        const syncWeakUI = () => {
          const isW = weakSet.has(qid);
          wBtn.classList.toggle('is-weak', isW);
          wBtn.textContent = isW ? 'Weak ✓' : 'Flag Weak';
        };
        wBtn.addEventListener('click', () => {
          if (weakSet.has(qid)) {
            weakSet.delete(qid);
          } else {
            weakSet.add(qid);
            scheduleSrs(srsMap, qid, 'weak');
            saveSrsMap(slug, srsMap);
            showToast(`${qid} flagged Weak · due tomorrow`);
          }
          saveWeakSet(slug, weakSet);
          syncWeakUI();
          if (weakOnly || dueOnly) applyFilters();
        });
        syncWeakUI();
        actions.appendChild(wBtn);
      }

      // Short Exam-Hall View Toggle for long answers (> 160 words)
      const ansEl = card.querySelector('.exam-answer');
      if (actions && panel && ansEl && !actions.querySelector('.btn-short')) {
        const wordCount = (ansEl.textContent || '').trim().split(/\s+/).length;
        if (wordCount > 160) {
          const sBtn = document.createElement('button');
          sBtn.type = 'button';
          sBtn.className = 'btn btn-sm btn-short';
          sBtn.textContent = 'Short View';
          sBtn.addEventListener('click', () => {
            let box = panel.querySelector('.short-answer-box');
            if (!box) {
              box = document.createElement('div');
              box.className = 'short-answer-box';
              const parts = [];
              const headings = Array.from(ansEl.querySelectorAll('h3, h4')).slice(0, 5);
              headings.forEach((hd) => {
                let snippet = '';
                let sib = hd.nextElementSibling;
                while (sib && !/^H[234]$/.test(sib.tagName)) {
                  if (sib.tagName === 'P') {
                    snippet = sib.textContent.trim();
                    break;
                  }
                  if (sib.tagName === 'UL' || sib.tagName === 'OL') {
                    const li = sib.querySelector('li');
                    if (li) snippet = li.textContent.trim();
                    break;
                  }
                  if (sib.tagName === 'TABLE' || sib.classList.contains('table-scroll')) {
                    snippet = 'Include comparison/calculation table.';
                    break;
                  }
                  sib = sib.nextElementSibling;
                }
                if (snippet.length > 180) snippet = snippet.slice(0, 177).trim() + '...';
                parts.push(`<li><strong>${escHtml(hd.textContent.replace(/\s+/g, ' ').trim())}:</strong> ${escHtml(snippet)}</li>`);
              });
              if (parts.length === 0) {
                const ps = Array.from(ansEl.querySelectorAll('p, li')).slice(0, 4);
                ps.forEach((el) => {
                  let t = el.textContent.trim();
                  if (t.length > 180) t = t.slice(0, 177).trim() + '...';
                  parts.push(`<li>${escHtml(t)}</li>`);
                });
              }
              box.innerHTML = `<div class="short-answer-head">Exam-Hall Short Structure (${wordCount}w &rarr; condensed)</div><ul>${parts.join('')}</ul>`;
              ansEl.insertAdjacentElement('beforebegin', box);
            }
            const on = card.classList.toggle('is-short-mode');
            sBtn.classList.toggle('active', on);
            sBtn.textContent = on ? 'Full Answer' : 'Short View';
          });
          actions.appendChild(sBtn);
        }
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
          if (infoBox) infoBox.innerHTML = `<strong>${escHtml(title)}:</strong> ${escHtml(desc)}`;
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
          narrationBox.innerHTML = `<strong>${escHtml(tag)}</strong> ${escHtml(note)}`;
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
          if (lbCap) lbCap.innerHTML = (cap ? cap.innerHTML : escHtml(img.alt || '')) + (lbImgs.length > 1 ? ` <span style="opacity:.65;">(${lbIdx + 1}/${lbImgs.length})</span>` : '');
        };
        const closeLb = () => { lb.classList.remove('is-open'); lbImg.classList.remove('is-zoomed'); };
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        lb.querySelector('#pyqLbClose').addEventListener('click', closeLb);
        lb.querySelector('#pyqLbPrev').addEventListener('click', () => showLbAt(lbIdx - 1));
        lb.querySelector('#pyqLbNext').addEventListener('click', () => showLbAt(lbIdx + 1));
        lbImg.addEventListener('click', () => lbImg.classList.toggle('is-zoomed'));
        let lbTouchX = 0;
        let lbTouchY = 0;
        lb.addEventListener('touchstart', (e) => {
          if (e.touches && e.touches.length === 1) {
            lbTouchX = e.touches[0].clientX;
            lbTouchY = e.touches[0].clientY;
          }
        }, { passive: true });
        lb.addEventListener('touchend', (e) => {
          if (!lb.classList.contains('is-open') || lbImg.classList.contains('is-zoomed')) return;
          if (!e.changedTouches || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - lbTouchX;
          const dy = e.changedTouches[0].clientY - lbTouchY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            showLbAt(lbIdx + (dx < 0 ? 1 : -1));
          }
        }, { passive: true });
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
          <span class="intel-title">Topic Breakdown (${cards.length} PYQs)</span>
          <span class="intel-sub">Select a topic to filter</span>
        </div>
        <div class="intel-bars"></div>`;
      const barsWrap = panel.querySelector('.intel-bars');

      sortedTopics.forEach(([key, cnt]) => {
        const pct = Math.round((cnt / cards.length) * 100);
        const rel = Math.max(0.12, cnt / maxC);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'intel-bar-row';
        btn.dataset.intelTopic = key;
        const label = topicLabels[key] || key;
        btn.innerHTML = `
          <div class="intel-bar-meta">
            <span>${escHtml(label)}</span>
            <span class="intel-bar-count">${cnt} Qs · ${pct}%</span>
          </div>
          <div class="intel-bar-track"><span class="intel-bar-fill" style="transform:scaleX(${rel.toFixed(3)})"></span></div>`;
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

    // ==================== STRUCTURED FORMULA FORMATTER ====================
    function splitTopLevelPipes(str) {
      const parts = [];
      let cur = '';
      let pDepth = 0;
      let bDepth = 0;
      let inTag = false;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === '<') inTag = true;
        else if (ch === '>') inTag = false;
        if (!inTag) {
          if (ch === '(') pDepth++;
          else if (ch === ')') pDepth = Math.max(0, pDepth - 1);
          else if (ch === '[') bDepth++;
          else if (ch === ']') bDepth = Math.max(0, bDepth - 1);
          if (ch === '|' && pDepth === 0 && bDepth === 0) {
            const prevSp = i > 0 && /[\s\u00A0]/.test(str[i - 1]);
            const nextSp = i + 1 < str.length && /[\s\u00A0]/.test(str[i + 1]);
            if (prevSp && nextSp) {
              if (cur.trim()) parts.push(cur.trim());
              cur = '';
              continue;
            }
          }
        }
        cur += ch;
      }
      if (cur.trim()) parts.push(cur.trim());
      return parts;
    }

    function formatMathText(htmlStr) {
      // Transform only text segments outside HTML tags so <strong>/<sub>/<sup> stay intact
      return htmlStr.split(/(<[^>]+>)/g).map((tok) => {
        if (!tok || tok.startsWith('<')) return tok;
        let s = tok;
        // Real subscripts: R_total, R_si, T_op, α_winter_noon, C_p,max
        s = s.replace(/([A-Za-z\u0370-\u03FF])_([A-Za-z0-9,.\-']+(?:_[A-Za-z0-9,.\-']+)*)/g, (_, base, sub) => {
          return `${base}<sub>${sub.replace(/_/g, ' ')}</sub>`;
        });
        // Real superscripts: ^αn, ^2, ^1.85
        s = s.replace(/\^([A-Za-z0-9.\-+\u0370-\u03FF]+)/g, '<sup>$1</sup>');
        // Unit badges like [W/m²·K], [kPa], [kN], [Pa], [lux = lm/m²], [Wh/day]
        s = s.replace(/\[([^\[\]]{1,24})\]/g, (full, inner) => {
          const t = inner.trim();
          const looksLikeUnit = /^(?:[A-Za-z°%₹µΩ]+(?:[²³\d\/·\-\s=]+)?|lux\s*=.*|under-reinforced.*)$/.test(t)
            && !/[+−]|^A[₁1]|^\(1/.test(t);
          if (looksLikeUnit && t.length <= 22) {
            return `<span class="formula-unit">${t}</span>`;
          }
          return full;
        });
        // Accentuate primary math comparison / implication operators softly
        s = s.replace(/(\s)(⇒|→)(\s)/g, '$1<span class="f-op">$2</span>$3');
        return s;
      }).join('');
    }

    function extractTrailingNote(expr) {
      const m = expr.match(/^(.*?)\s+\(([^()]{16,})\)\s*$/);
      if (!m) return { expr, note: '' };
      const before = m[1].trim();
      const note = m[2].trim();
      // Do not extract if preceded by a math function name or operator
      if (/(?:tan|sin|cos|arctan|log|ln|min|max|Σ|√|[+\-×·\/=])\s*$/i.test(before)) {
        return { expr, note: '' };
      }
      if (!/\s/.test(note)) return { expr, note: '' };
      return { expr: before, note };
    }

    function splitLabelExpr(line) {
      // Strip leading bullet or numbering cleanly? Keep numbering if present
      const plain = line.replace(/<[^>]+>/g, '').trim();
      // 1. Check for "Label: Expression" (skipping ratios like 1:10 or 1:2:4)
      let pDepth = 0;
      let bDepth = 0;
      let inTag = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '<') inTag = true;
        else if (ch === '>') inTag = false;
        if (inTag) continue;
        if (ch === '(') pDepth++;
        else if (ch === ')') pDepth = Math.max(0, pDepth - 1);
        else if (ch === '[') bDepth++;
        else if (ch === ']') bDepth = Math.max(0, bDepth - 1);
        if (ch === ':' && pDepth === 0 && bDepth === 0) {
          const nextCh = line[i + 1] || '';
          const prevCh = line[i - 1] || '';
          if (/\s/.test(nextCh) && !/\d/.test(prevCh)) {
            const labelRaw = line.slice(0, i).replace(/^[•–\-]\s*/, '').trim();
            const rest = line.slice(i + 1).trim();
            const labelPlain = labelRaw.replace(/<[^>]+>/g, '').trim();
            if (labelPlain.length >= 2 && labelPlain.length <= 58 && rest.length > 0) {
              return { label: labelRaw, expr: rest };
            }
          }
          break;
        }
      }
      // 2. Check for "Descriptive Name (SYM) = Expression" (e.g. Energy Performance Index (EPI) = ...)
      const eqIdx = line.indexOf(' = ');
      if (eqIdx > 0) {
        const lhs = line.slice(0, eqIdx).replace(/^[•–\-]\s*/, '').trim();
        const rhs = line.slice(eqIdx + 3).trim();
        const lhsPlain = lhs.replace(/<[^>]+>/g, '').trim();
        const symMatch = lhsPlain.match(/^([A-Za-z0-9\s\-\/&.,']+?)\s+\(([A-Za-z0-9_%°α-ωΑ-ΩΔΦΘΓγρμνηστωλ\-]{1,8})\)$/);
        if (symMatch && symMatch[1].trim().split(/\s+/).length >= 2 && !/[+\/×·]/.test(symMatch[1])) {
          return { label: symMatch[1].trim(), expr: `${symMatch[2]} = ${rhs}` };
        }
        if (lhsPlain.split(/\s+/).length >= 3 && lhsPlain.length <= 56 && !/[+\/×·]/.test(lhsPlain)) {
          return { label: lhs, expr: `= ${rhs}` };
        }
      }
      return { label: '', expr: plain ? line.replace(/^[•–\-]\s*/, '').trim() : line };
    }

    function formatFormulaBox(fb) {
      if (!fb || fb.dataset.formatted === '1') return;
      const raw = fb.innerHTML
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/&nbsp;/g, ' ');
      const rawLines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!rawLines.length) return;

      const items = [];
      rawLines.forEach((rawLine) => {
        const plain = rawLine.replace(/<[^>]+>/g, '').trim();
        // Standalone subheading ending with ":"
        if (/^<strong>[^<]+:<\/strong>$/i.test(rawLine) || (/^For\s+[^:=]+:$/.test(plain))) {
          items.push({ kind: 'subhead', html: rawLine.replace(/<\/?strong>/gi, '') });
          return;
        }
        // Standalone footnote line (starts with "(" and ends with ")", or small muted span)
        if (/^\([^()]+\)\.?$/.test(plain) || /^<span\b[^>]*font-size:11/i.test(rawLine)) {
          items.push({ kind: 'footnote', html: formatMathText(rawLine.replace(/^\((.*)\)\.?$/, '$1')) });
          return;
        }
        const chunks = splitTopLevelPipes(rawLine);
        chunks.forEach((chunk) => {
          const { label, expr } = splitLabelExpr(chunk);
          const { expr: cleanExpr, note } = extractTrailingNote(expr);
          items.push({
            kind: 'row',
            label: label ? formatMathText(label) : '',
            expr: formatMathText(cleanExpr),
            note: note ? formatMathText(note) : '',
          });
        });
      });

      const outHtml = items.map((it) => {
        if (it.kind === 'subhead') return `<div class="formula-subhead">${it.html}</div>`;
        if (it.kind === 'footnote') return `<div class="formula-footnote">${it.html}</div>`;
        return `<div class="formula-row">`
          + (it.label ? `<div class="formula-name">${it.label}</div>` : '')
          + `<div class="formula-expr">${it.expr}</div>`
          + (it.note ? `<div class="formula-note">${it.note}</div>` : '')
          + `</div>`;
      }).join('');

      fb.innerHTML = outHtml;
      fb.classList.add('is-formatted');
      fb.dataset.formatted = '1';
    }

    document.querySelectorAll('.formula-box').forEach(formatFormulaBox);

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
        <div class="formula-drawer-search">
          <input type="search" id="formulaDrawerFilter" class="search-input" placeholder="Filter formulas, symbols, IS codes..." autocomplete="off">
        </div>
        <div class="formula-drawer-body"></div>`;
      const body = dr.querySelector('.formula-drawer-body');
      const drawerItems = [];
      formulaBoxes.forEach((fb, i) => {
        const ch = fb.closest('.chapter');
        const chTitle = ch ? (ch.querySelector('h3, h2') || {}).textContent : '';
        const item = document.createElement('div');
        item.className = 'formula-drawer-item';
        item.innerHTML = `<h4>${escHtml(chTitle || ('Formula ' + (i + 1)))}</h4><div class="formula-box is-formatted">${fb.innerHTML}</div>`;
        body.appendChild(item);
        drawerItems.push(item);
      });
      document.body.appendChild(bd);
      document.body.appendChild(dr);

      const filterInput = dr.querySelector('#formulaDrawerFilter');
      filterInput.addEventListener('input', () => {
        const q = filterInput.value.trim().toLowerCase();
        drawerItems.forEach((item) => {
          const rows = Array.from(item.querySelectorAll('.formula-row, .formula-footnote'));
          const titleHit = (item.querySelector('h4')?.textContent || '').toLowerCase().includes(q);
          let anyRow = false;
          rows.forEach((r) => {
            const hit = !q || titleHit || r.textContent.toLowerCase().includes(q);
            r.hidden = !hit;
            if (hit) anyRow = true;
          });
          item.hidden = !anyRow && !titleHit;
        });
      });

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
      focusBtn.textContent = 'Focus';
      topActions.prepend(focusBtn);

      const fbar = document.createElement('div');
      fbar.className = 'focus-bar';
      fbar.innerHTML = `
        <div class="focus-story-track"><span class="focus-story-fill" id="focusStoryFill"></span></div>
        <div class="focus-bar-row">
          <div class="focus-bar-left">
            <button type="button" class="btn btn-sm" id="focusPrev">&larr; Prev</button>
            <span class="focus-counter" id="focusCounter">1 / ${cards.length}</span>
            <button type="button" class="btn btn-sm" id="focusNext">Next &rarr;</button>
          </div>
          <button type="button" class="btn btn-sm" id="focusFlip">Flip Answer</button>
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
        if (cntEl) cntEl.textContent = `${focusIndex + 1} / ${vis.length} · ${qid}`;
        if (fillEl) fillEl.style.transform = `scaleX(${((focusIndex + 1) / vis.length).toFixed(4)})`;
      };

      const setFocusMode = (on) => {
        document.body.classList.toggle('is-focus-mode', on);
        focusBtn.classList.toggle('active', on);
        focusBtn.textContent = on ? 'Exit Focus' : 'Focus';
        if (on) {
          setViewMode('qa');
          focusIndex = 0;
          syncFocusDeck();
          window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        } else {
          cards.forEach((c) => c.classList.remove('is-focus-active'));
          setViewMode('all');
        }
      };

      focusBtn.addEventListener('click', () => setFocusMode(!document.body.classList.contains('is-focus-mode')));
      fbar.querySelector('#focusPrev').addEventListener('click', () => { focusIndex--; syncFocusDeck(); });
      fbar.querySelector('#focusNext').addEventListener('click', () => { focusIndex++; syncFocusDeck(); });
      fbar.querySelector('#focusFlip').addEventListener('click', () => {
        const vis = getVisibleCards();
        const active = vis[focusIndex];
        const rec = active && active.querySelector('.btn-recall');
        if (rec) rec.click();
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

    // ==================== LAST-NIGHT REVISION PRINT MENU ====================
    if (topActions) {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = 'btn btn-sm';
      pBtn.id = 'printMenuBtn';
      pBtn.textContent = 'Print';
      topActions.appendChild(pBtn);

      const pBd = document.createElement('div');
      pBd.className = 'study-modal-backdrop';
      const pModal = document.createElement('div');
      pModal.className = 'study-modal';
      pModal.id = 'printModal';
      pModal.setAttribute('role', 'dialog');
      pModal.setAttribute('aria-modal', 'true');
      pModal.setAttribute('aria-label', 'Print Study Sheet Options');
      pModal.innerHTML = `
        <div class="study-modal-head">
          <h3>Print / Export PDF</h3>
          <button type="button" class="btn btn-sm" id="closePrintModal">Close</button>
        </div>
        <div class="study-modal-body">
          <p class="study-modal-sub">Choose what to include in your printed packet or Save-as-PDF export:</p>
          <div class="study-modal-stack">
            <button type="button" class="btn" id="printFullBtn">Full Monograph &amp; All PYQs</button>
            <button type="button" class="btn" id="printWeakBtn">Weak-Flagged PYQs Only (<span id="printWeakCount">${weakSet.size}</span>)</button>
            <button type="button" class="btn" id="printCheatBtn">Last-Night Cheat Sheet (Formulas, Mental Models &amp; Sketch Guides)</button>
          </div>
        </div>`;
      document.body.appendChild(pBd);
      document.body.appendChild(pModal);

      const togglePrintModal = (on) => {
        const cnt = pModal.querySelector('#printWeakCount');
        if (cnt) cnt.textContent = weakSet.size;
        pBd.classList.toggle('is-open', on);
        pModal.classList.toggle('is-open', on);
      };
      const clearPrintModes = () => {
        document.body.classList.remove('print-weak-only', 'print-cheat-sheet');
      };
      window.addEventListener('afterprint', clearPrintModes);

      pBtn.addEventListener('click', () => togglePrintModal(true));
      pBd.addEventListener('click', () => togglePrintModal(false));
      pModal.querySelector('#closePrintModal').addEventListener('click', () => togglePrintModal(false));
      pModal.querySelector('#printFullBtn').addEventListener('click', () => {
        clearPrintModes();
        togglePrintModal(false);
        setTimeout(() => window.print(), 80);
      });
      pModal.querySelector('#printWeakBtn').addEventListener('click', () => {
        if (weakSet.size === 0) {
          showToast('Flag at least one Weak question first');
          return;
        }
        clearPrintModes();
        document.body.classList.add('print-weak-only');
        togglePrintModal(false);
        setTimeout(() => window.print(), 80);
      });
      pModal.querySelector('#printCheatBtn').addEventListener('click', () => {
        clearPrintModes();
        document.body.classList.add('print-cheat-sheet');
        togglePrintModal(false);
        setTimeout(() => window.print(), 80);
      });
    }

    // ==================== TIMED MOCK-EXAM SIMULATOR ====================
    if (topActions && pyqBank && cards.length >= 4) {
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'btn btn-sm';
      mBtn.id = 'mockExamBtn';
      mBtn.textContent = 'Mock';
      topActions.prepend(mBtn);

      const mBd = document.createElement('div');
      mBd.className = 'study-modal-backdrop';
      const mModal = document.createElement('div');
      mModal.className = 'study-modal';
      mModal.id = 'mockExamModal';
      mModal.setAttribute('role', 'dialog');
      mModal.setAttribute('aria-modal', 'true');
      mModal.setAttribute('aria-label', 'Timed Mock Exam Simulator');
      mModal.innerHTML = `
        <div class="study-modal-head">
          <h3>Timed Mock Exam</h3>
          <button type="button" class="btn btn-sm" id="closeMockModal">Close</button>
        </div>
        <div class="study-modal-body">
          <p class="study-modal-sub">Answers stay hidden until you submit. Self-graded Weak answers auto-save to your Weak filter.</p>
          <label class="toggle-row" style="margin-bottom:12px;">
            <input type="checkbox" id="mockPrioritize" checked>
            <span>Prioritize Weak &amp; Repeated high-yield PYQs</span>
          </label>
          <div class="study-modal-stack">
            <button type="button" class="btn" data-mock-preset="30:5">Quick Drill &mdash; 30 min &middot; 5 Questions</button>
            <button type="button" class="btn" data-mock-preset="60:8">Half Paper &mdash; 60 min &middot; 8 Questions</button>
            <button type="button" class="btn btn-primary" data-mock-preset="120:12">Full SPA Paper &mdash; 120 min &middot; 12 Questions</button>
          </div>
        </div>`;
      document.body.appendChild(mBd);
      document.body.appendChild(mModal);

      const examHud = document.createElement('div');
      examHud.className = 'exam-hud';
      examHud.id = 'examHudBar';
      examHud.innerHTML = `
        <div class="exam-hud-row">
          <div class="exam-hud-left">
            <span class="exam-timer" id="examTimer">30:00</span>
            <button type="button" class="btn btn-sm" id="examPrev">&larr; Prev</button>
            <span class="focus-counter" id="examCounter">Q 1 / 5</span>
            <button type="button" class="btn btn-sm" id="examNext">Next &rarr;</button>
          </div>
          <div class="exam-hud-right">
            <div class="exam-grade-row" id="examGradeRow" hidden>
              <button type="button" class="btn btn-sm" data-grade="got">Got It</button>
              <button type="button" class="btn btn-sm" data-grade="review">Review</button>
              <button type="button" class="btn btn-sm" data-grade="weak">Weak</button>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="examSubmit">Submit &amp; Grade</button>
            <button type="button" class="btn btn-sm" id="examExit">Exit</button>
          </div>
        </div>
        <div class="exam-summary" id="examSummary" hidden></div>`;
      pyqBank.insertAdjacentElement('afterbegin', examHud);

      let examDeck = [];
      let examIdx = 0;
      let examSec = 0;
      let examTimerId = null;
      let examSubmitted = false;
      const examGrades = new Map();

      const fmtTime = (s) => {
        const m = Math.floor(Math.max(0, s) / 60);
        const r = Math.max(0, s) % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
      };

      const renderExamCard = () => {
        cards.forEach((c) => c.classList.remove('is-exam-active'));
        if (!examDeck.length) return;
        if (examIdx < 0) examIdx = examDeck.length - 1;
        if (examIdx >= examDeck.length) examIdx = 0;
        const active = examDeck[examIdx];
        active.classList.add('is-exam-active');
        const qid = active.dataset.qid || '';
        const cntEl = document.getElementById('examCounter');
        if (cntEl) cntEl.textContent = `Q ${examIdx + 1} / ${examDeck.length} · ${qid}`;
        const gradeRow = document.getElementById('examGradeRow');
        if (gradeRow) {
          gradeRow.hidden = !examSubmitted;
          const curG = examGrades.get(qid) || '';
          gradeRow.querySelectorAll('[data-grade]').forEach((b) => {
            b.classList.toggle('active', b.dataset.grade === curG);
          });
        }
      };

      const updateExamSummary = () => {
        const sumEl = document.getElementById('examSummary');
        if (!sumEl) return;
        let got = 0, rev = 0, wk = 0;
        examGrades.forEach((v) => {
          if (v === 'got') got++;
          else if (v === 'review') rev++;
          else if (v === 'weak') wk++;
        });
        sumEl.hidden = false;
        sumEl.textContent = `Submitted (${examDeck.length} Qs) · Got It: ${got} · Review: ${rev} · Weak: ${wk} · Ungraded: ${examDeck.length - got - rev - wk}`;
      };

      const exitExam = () => {
        if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
        document.body.classList.remove('is-exam-mode');
        cards.forEach((c) => {
          c.classList.remove('is-exam-active');
          const p = c.querySelector('.answer-panel');
          const b = c.querySelector('.btn-recall');
          if (p) p.classList.remove('is-recall-hidden');
          if (b) b.textContent = 'Hide Answer';
        });
        mBtn.classList.remove('active');
        setViewMode('all');
      };

      const startExam = (mins, count) => {
        const prio = mModal.querySelector('#mockPrioritize')?.checked;
        let pool = cards.slice();
        if (prio) {
          pool.sort((a, b) => {
            const sa = (weakSet.has(a.dataset.qid) ? 2 : 0) + (a.dataset.repeated === 'true' ? 1 : 0);
            const sb = (weakSet.has(b.dataset.qid) ? 2 : 0) + (b.dataset.repeated === 'true' ? 1 : 0);
            return sb - sa || (Math.random() - 0.5);
          });
        } else {
          pool.sort(() => Math.random() - 0.5);
        }
        examDeck = pool.slice(0, Math.min(count, pool.length));
        examIdx = 0;
        examSubmitted = false;
        examGrades.clear();
        examSec = mins * 60;

        if (document.body.classList.contains('is-focus-mode')) {
          document.body.classList.remove('is-focus-mode');
        }
        document.body.classList.add('is-exam-mode');
        mBtn.classList.add('active');
        setViewMode('qa');

        examDeck.forEach((c) => {
          const p = c.querySelector('.answer-panel');
          const b = c.querySelector('.btn-recall');
          if (p) p.classList.add('is-recall-hidden');
          if (b) b.textContent = 'Reveal Answer';
        });

        const tEl = document.getElementById('examTimer');
        const subBtn = document.getElementById('examSubmit');
        const sumEl = document.getElementById('examSummary');
        if (sumEl) sumEl.hidden = true;
        if (subBtn) subBtn.hidden = false;
        if (tEl) { tEl.textContent = fmtTime(examSec); tEl.classList.remove('is-low'); }

        if (examTimerId) clearInterval(examTimerId);
        examTimerId = setInterval(() => {
          examSec--;
          if (tEl) {
            tEl.textContent = fmtTime(examSec);
            tEl.classList.toggle('is-low', examSec <= 300);
          }
          if (examSec <= 0) {
            clearInterval(examTimerId);
            examTimerId = null;
            document.getElementById('examSubmit').click();
            showToast('Time up — answers unlocked for self-grading');
          }
        }, 1000);

        mBd.classList.remove('is-open');
        mModal.classList.remove('is-open');
        renderExamCard();
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      };

      mBtn.addEventListener('click', () => {
        if (document.body.classList.contains('is-exam-mode')) {
          exitExam();
        } else {
          mBd.classList.add('is-open');
          mModal.classList.add('is-open');
        }
      });
      mBd.addEventListener('click', () => { mBd.classList.remove('is-open'); mModal.classList.remove('is-open'); });
      mModal.querySelector('#closeMockModal').addEventListener('click', () => { mBd.classList.remove('is-open'); mModal.classList.remove('is-open'); });
      mModal.querySelectorAll('[data-mock-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [mins, cnt] = btn.dataset.mockPreset.split(':').map(Number);
          startExam(mins, cnt);
        });
      });
      examHud.querySelector('#examPrev').addEventListener('click', () => { examIdx--; renderExamCard(); });
      examHud.querySelector('#examNext').addEventListener('click', () => { examIdx++; renderExamCard(); });
      examHud.querySelector('#examExit').addEventListener('click', exitExam);
      examHud.querySelector('#examSubmit').addEventListener('click', () => {
        if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
        examSubmitted = true;
        examDeck.forEach((c) => {
          const p = c.querySelector('.answer-panel');
          const b = c.querySelector('.btn-recall');
          if (p) p.classList.remove('is-recall-hidden');
          if (b) b.textContent = 'Hide Answer';
        });
        examHud.querySelector('#examSubmit').hidden = true;
        renderExamCard();
        updateExamSummary();
      });
      examHud.querySelectorAll('[data-grade]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const active = examDeck[examIdx];
          if (!active) return;
          const qid = active.dataset.qid;
          const g = btn.dataset.grade;
          examGrades.set(qid, g);
          if (g === 'weak') {
            weakSet.add(qid);
            revisedSet.delete(qid);
            scheduleSrs(srsMap, qid, 'weak');
            saveSrsMap(slug, srsMap);
          } else if (g === 'got') {
            revisedSet.add(qid);
            weakSet.delete(qid);
            scheduleSrs(srsMap, qid, 'revise');
            saveSrsMap(slug, srsMap);
          }
          saveWeakSet(slug, weakSet);
          saveRevisedSet(slug, revisedSet);
          const wBtn = active.querySelector('.btn-weak');
          if (wBtn) {
            const isW = weakSet.has(qid);
            wBtn.classList.toggle('is-weak', isW);
            wBtn.textContent = isW ? 'Weak ✓' : 'Flag Weak';
          }
          updateProgressUI();
          renderExamCard();
          updateExamSummary();
        });
      });
    }

    updateProgressUI();
    applyFilters();
    if (window.PYQAnnotate && typeof window.PYQAnnotate.init === 'function') {
      window.PYQAnnotate.init(slug);
    }
  }

  function initHub() {
    initTheme();
    const grid = document.getElementById('subjectGrid');
    if (!grid) return;

    const refreshHubStats = (intel) => {
      if (!intel || !intel.subjects) return;
      let totalQ = 0;
      let totalRev = 0;
      let totalWeak = 0;

      Object.values(intel.subjects).forEach((sub) => {
        const keySlug = sub.storageSlug || sub.slug;
        totalQ += sub.totalQuestions;
        const rev = getRevisedSet(keySlug).size;
        const wk = getWeakSet(keySlug).size;
        totalRev += rev;
        totalWeak += wk;

        const card = grid.querySelector(`[data-subject-slug="${sub.slug}"]`);
        if (!card) return;

        const progWrap = card.querySelector('.flash-progress');
        if (progWrap) {
          const ratio = sub.totalQuestions ? rev / sub.totalQuestions : 0;
          const pct = Math.round(ratio * 100);
          progWrap.innerHTML = `
            <div class="flash-progress-meta"><span>Revised ${rev}/${sub.totalQuestions}${wk ? ` · ${wk} weak` : ''}</span><span>${pct}%</span></div>
            <div class="flash-progress-track"><span class="flash-progress-fill" style="transform:scaleX(${ratio.toFixed(4)})"></span></div>`;
        }
      });

      const line = document.getElementById('hubProgressLine');
      if (line) {
        line.textContent = `${totalQ} solved questions · ${totalRev} revised${totalWeak ? ` · ${totalWeak} weak` : ''}`;
      }

      const dueEl = document.getElementById('hubDueQueue');
      if (dueEl) {
        const now = Date.now();
        const dueItems = [];
        Object.values(intel.subjects).forEach((sub) => {
          const keySlug = sub.storageSlug || sub.slug;
          const wkSet = getWeakSet(keySlug);
          const srs = getSrsMap(keySlug);
          const seen = new Set();
          wkSet.forEach((qid) => {
            seen.add(qid);
            dueItems.push({ code: sub.code, file: sub.file, qid, tag: 'Weak' });
          });
          Object.entries(srs).forEach(([qid, info]) => {
            if (!seen.has(qid) && info && info.nextDue <= now) {
              dueItems.push({ code: sub.code, file: sub.file, qid, tag: 'Due' });
            }
          });
        });
        if (dueItems.length > 0) {
          dueEl.hidden = false;
          dueEl.innerHTML = '<span class="hub-due-label">Review Queue:</span>' +
            dueItems.slice(0, 8).map((d) => `<a class="hub-due-pill" href="./${escHtml(d.file)}#${escHtml(d.qid)}">${escHtml(d.code)} · ${escHtml(d.qid)} (${escHtml(d.tag)})</a>`).join('');
        } else {
          dueEl.hidden = true;
          dueEl.innerHTML = '';
        }
      }
    };

    const exportProgressPayload = () => {
      const data = { v: 1, keys: {} };
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('pyq_')) data.keys[k] = localStorage.getItem(k);
      }
      return data;
    };

    const encodeSyncCode = (obj) => {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      let bin = '';
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      return btoa(bin);
    };

    const decodeSyncCode = (str) => {
      const bin = atob(str.trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    };

    let cachedIntel = null;

    // Cross-Device Progress Backup / Sync Modal
    const syncBtn = document.getElementById('syncProgressBtn');
    if (syncBtn) {
      const sBd = document.createElement('div');
      sBd.className = 'study-modal-backdrop';
      const sModal = document.createElement('div');
      sModal.className = 'study-modal';
      sModal.id = 'syncModal';
      sModal.setAttribute('role', 'dialog');
      sModal.setAttribute('aria-modal', 'true');
      sModal.setAttribute('aria-label', 'Backup and Sync Study Progress');
      sModal.innerHTML = `
        <div class="study-modal-head">
          <h3>Backup &amp; Cross-Device Sync</h3>
          <button type="button" class="btn btn-sm" id="closeSyncModal">Close</button>
        </div>
        <div class="study-modal-body">
          <p class="study-modal-sub">Copy this code or download JSON to move your Revised &amp; Weak flags between laptop and phone.</p>
          <textarea id="syncCodeBox" class="sync-textarea" rows="3" spellcheck="false" aria-label="Sync code"></textarea>
          <div class="study-modal-actions">
            <button type="button" class="btn btn-sm btn-primary" id="copySyncBtn">Copy Code</button>
            <button type="button" class="btn btn-sm" id="downloadSyncBtn">Download JSON</button>
            <button type="button" class="btn btn-sm" id="importSyncBtn">Restore from Box</button>
          </div>
        </div>`;
      document.body.appendChild(sBd);
      document.body.appendChild(sModal);

      const box = sModal.querySelector('#syncCodeBox');
      const openSync = (on) => {
        if (on && box) box.value = encodeSyncCode(exportProgressPayload());
        sBd.classList.toggle('is-open', on);
        sModal.classList.toggle('is-open', on);
      };
      syncBtn.addEventListener('click', () => openSync(true));
      sBd.addEventListener('click', () => openSync(false));
      sModal.querySelector('#closeSyncModal').addEventListener('click', () => openSync(false));
      sModal.querySelector('#copySyncBtn').addEventListener('click', () => {
        if (!box) return;
        const fallback = () => {
          try { box.select(); document.execCommand('copy'); } catch (_) {}
          showToast('Sync code copied');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(box.value).then(() => showToast('Sync code copied'), fallback);
        } else {
          fallback();
        }
      });
      sModal.querySelector('#downloadSyncBtn').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(exportProgressPayload(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'pyq-progress-backup.json';
        a.click();
        URL.revokeObjectURL(a.href);
      });
      sModal.querySelector('#importSyncBtn').addEventListener('click', () => {
        try {
          const raw = (box ? box.value : '').trim();
          if (!raw || raw.length > 200000) return;
          const parsed = raw.startsWith('{') ? JSON.parse(raw) : decodeSyncCode(raw);
          if (!parsed || typeof parsed.keys !== 'object' || Array.isArray(parsed.keys)) throw new Error('Invalid');
          const QID_RE = /^[A-Z]+-Q\d+$/;
          let restoredCount = 0;
          Object.entries(parsed.keys).forEach(([k, v]) => {
            if (typeof v !== 'string') return;
            if (k === THEME_KEY && (v === 'light' || v === 'dark')) {
              applyTheme(v);
              restoredCount++;
            } else if (/^pyq_(?:revised|weak)_[a-z0-9-]+$/.test(k)) {
              const arr = JSON.parse(v);
              if (Array.isArray(arr)) {
                const clean = arr.filter((id) => typeof id === 'string' && QID_RE.test(id));
                localStorage.setItem(k, JSON.stringify(clean));
                restoredCount++;
              }
            } else if (/^pyq_srs_[a-z0-9-]+$/.test(k)) {
              const obj = JSON.parse(v);
              if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
                const cleanSrs = {};
                Object.entries(obj).forEach(([qid, info]) => {
                  if (QID_RE.test(qid) && info && typeof info === 'object' &&
                      Number.isFinite(info.interval) && Number.isFinite(info.nextDue)) {
                    cleanSrs[qid] = { interval: info.interval, nextDue: info.nextDue };
                  }
                });
                localStorage.setItem(k, JSON.stringify(cleanSrs));
                restoredCount++;
              }
            }
          });
          if (restoredCount === 0) throw new Error('No valid keys');
          if (cachedIntel) refreshHubStats(cachedIntel);
          openSync(false);
          showToast('Progress restored');
        } catch (_) {
          showToast('Invalid sync code or JSON');
        }
      });
    }

    // Global Cross-Subject Search
    const hubSearch = document.getElementById('hubSearchInput');
    const hubResults = document.getElementById('hubSearchResults');

    fetch('./data/exam_intel.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((intel) => {
        if (!intel || !intel.subjects) return;
        cachedIntel = intel;
        refreshHubStats(intel);

        if (hubSearch && hubResults && Array.isArray(intel.searchIndex)) {
          const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const runHubSearch = () => {
            const q = hubSearch.value.trim().toLowerCase();
            if (q.length < 2) {
              hubResults.hidden = true;
              hubResults.innerHTML = '';
              return;
            }
            const tokens = q.split(/\s+/).filter(Boolean);
            const hits = intel.searchIndex.filter((item) => {
              const hay = `${item.code} ${item.subject} ${item.id} ${item.title} ${item.topic} ${item.session} ${(item.keywords || []).join(' ')}`.toLowerCase();
              return tokens.every((tk) => hay.includes(tk));
            }).slice(0, 14);

            if (hits.length === 0) {
              hubResults.innerHTML = '<div class="hub-search-empty">No matching chapters or PYQs found.</div>';
            } else {
              hubResults.innerHTML = hits.map((item) => {
                const badge = item.type === 'chapter' ? `${esc(item.code)} · ${esc(item.id.toUpperCase())}` : `${esc(item.code)} · ${esc(item.id)}`;
                const meta = item.type === 'chapter' ? 'Study Guide' : `${esc(item.session)} · ${esc(item.topic)}`;
                return `<a class="hub-search-item" href="./${esc(item.file)}#${esc(item.id)}"><span class="hub-search-code">${badge}</span><span class="hub-search-title">${esc(item.title)}</span><span class="hub-search-meta">${meta}</span></a>`;
              }).join('');
            }
            hubResults.hidden = false;
          };

          hubSearch.addEventListener('input', runHubSearch);
          hubSearch.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { hubResults.hidden = true; hubSearch.blur(); }
          });
          document.addEventListener('keydown', (e) => {
            if (e.key === '/' && document.activeElement !== hubSearch &&
                !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
              e.preventDefault();
              hubSearch.focus();
            } else if (e.key === 'Escape') {
              document.querySelectorAll('.study-modal.is-open, .study-modal-backdrop.is-open').forEach((el) => el.classList.remove('is-open'));
            }
          });
          document.addEventListener('click', (e) => {
            if (!e.target.closest('.hub-search-wrap')) hubResults.hidden = true;
          });
        }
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
