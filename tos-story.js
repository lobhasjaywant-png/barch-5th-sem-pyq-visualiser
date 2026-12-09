(function () {
  'use strict';

  var DECKS = {};
  var DECK_ORDER = [
    'tos-deck-01', 'tos-deck-02', 'tos-deck-03', 'tos-deck-04',
    'tos-deck-05', 'tos-deck-06', 'tos-deck-07', 'tos-deck-08',
    'tos-deck-09', 'tos-deck-10', 'tos-deck-11', 'tos-deck-12'
  ];
  var CACHE_VER = '20261209j';
  var loadedPromise = null;
  var bar = null;
  var currentDeckId = null;
  var currentSegIdx = -1;
  var lastDir = 'next';
  var isFullscreen = false;
  var isPlaying = false;
  var playbackRate = 1.0;
  var manualSeekUntil = 0;
  var viewMode = 'split';
  var activeTableSlot = 1;
  var audio = new Audio();
  audio.preload = 'auto';

  function loadDecks() {
    if (loadedPromise) return loadedPromise;
    loadedPromise = fetch('./assets/audio/tos/master-decks.json?v=' + CACHE_VER)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        Object.keys(data).forEach(function (id) {
          var d = data[id];
          d.audioUrl = './assets/audio/tos/decks/' + id + '.mp3?v=' + CACHE_VER;
          var totalWords = 0;
          d.segments.forEach(function (s) {
            totalWords += Math.max(8, (s.text || '').trim().split(/\s+/).length);
          });
          var acc = 0;
          d.segments.forEach(function (s) {
            var w = Math.max(8, (s.text || '').trim().split(/\s+/).length);
            s._startFrac = acc / totalWords;
            acc += w;
            s._endFrac = acc / totalWords;
          });
          DECKS[id] = d;
        });
        return DECKS;
      });
    return loadedPromise;
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('aside');
    bar.id = 'tosDeckModal';
    bar.className = 'hoa-story-bar is-fullscreen';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-modal', 'true');
    bar.setAttribute('aria-label', 'Theory of Structures Visual Presentation');
    bar.style.display = 'none';
    bar.innerHTML =
      '<div class="hsb-top">' +
        '<div class="hsb-title-wrap">' +
          '<span class="hsb-kicker" id="tosDeckKicker">TOS VISUAL TUTOR · 12 MASTER DECKS</span>' +
          '<h3 class="hsb-title" id="tosDeckTitle"></h3>' +
          '<div class="hsb-covers" id="tosDeckCovers"></div>' +
        '</div>' +
        '<div class="hsb-top-actions">' +
          '<button type="button" class="btn btn-sm hsb-fs-btn" id="tosFsBtn" title="Toggle compact / fullscreen (F)">Compact</button>' +
          '<button type="button" class="btn btn-sm hsb-close" id="tosCloseBtn" title="Close (Esc)">✕ Exit</button>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-stage">' +
        '<div class="hsb-visual">' +
          '<div class="est-visual-top">' +
            '<div class="hsb-slide-count est-num" id="tosSlideCount">Slide 1 / 10</div>' +
            '<div class="est-view-bar" id="tosViewBar" style="display:none;">' +
              '<button type="button" class="btn btn-sm est-view-btn is-active" data-tos-view="split">Split</button>' +
              '<button type="button" class="btn btn-sm est-view-btn" data-tos-view="diagram">Visual</button>' +
              '<button type="button" class="btn btn-sm est-view-btn" data-tos-view="table">Exam Table</button>' +
            '</div>' +
          '</div>' +
          '<div class="hsb-img-frame">' +
            '<button type="button" class="hsb-slide-nav hsb-slide-prev" id="tosSlidePrev" aria-label="Previous slide">‹</button>' +
            '<div class="est-slide-stage" id="tosSlideStage"></div>' +
            '<button type="button" class="hsb-slide-nav hsb-slide-next" id="tosSlideNext" aria-label="Next slide">›</button>' +
          '</div>' +
          '<div class="hsb-img-cap" id="tosSlideCap"></div>' +
          '<div class="hsb-exam-fact" id="tosDeckFact"></div>' +
          '<div class="hsb-thumbs" id="tosDeckDots"></div>' +
        '</div>' +
        '<div class="hsb-notes-col">' +
          '<div class="hsb-progress-row">' +
            '<input type="range" id="tosSeek" class="hsb-seek" min="0" max="1000" value="0" aria-label="Audio progress">' +
            '<span class="hsb-time est-num" id="tosTime">0:00 / 0:00</span>' +
          '</div>' +
          '<div class="hsb-script" id="tosScript"></div>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-controls">' +
        '<div class="hsb-btn-group">' +
          '<button type="button" class="btn btn-sm" id="tosPrevDeck">« Prev Deck</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="tosPlayBtn">Play</button>' +
          '<button type="button" class="btn btn-sm" id="tosStopBtn">Stop</button>' +
          '<button type="button" class="btn btn-sm" id="tosNextDeck">Next Deck »</button>' +
        '</div>' +
        '<div class="hsb-opt-group" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">' +
          '<label class="hsb-label">Speed <select id="tosSpeed" class="hsb-select"><option value="0.9">0.9×</option><option value="1" selected>1.0×</option><option value="1.15">1.15×</option></select></label>' +
          '<label class="hsb-label"><input type="checkbox" id="tosDeckAutoNext" checked> Auto-next deck</label>' +
          '<span class="hsb-covers">Keys: Space Play/Pause · ←/→ Slides · T Split/Table · Esc Exit</span>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bar);

    bar.querySelector('#tosCloseBtn').addEventListener('click', closeDeck);
    bar.querySelector('#tosFsBtn').addEventListener('click', toggleFullscreen);
    bar.querySelector('#tosPlayBtn').addEventListener('click', togglePlay);
    bar.querySelector('#tosStopBtn').addEventListener('click', stopAudio);
    bar.querySelector('#tosPrevDeck').addEventListener('click', function () { stepDeck(-1); });
    bar.querySelector('#tosNextDeck').addEventListener('click', function () { stepDeck(1); });
    bar.querySelector('#tosSlidePrev').addEventListener('click', function () { stepSlide(-1); });
    bar.querySelector('#tosSlideNext').addEventListener('click', function () { stepSlide(1); });
    bar.querySelector('#tosViewBar').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tos-view]');
      if (!btn) return;
      setViewMode(btn.getAttribute('data-tos-view'));
    });
    bar.querySelector('#tosSpeed').addEventListener('change', function (e) {
      playbackRate = parseFloat(e.target.value) || 1.0;
      audio.playbackRate = playbackRate;
    });
    bar.querySelector('#tosSeek').addEventListener('input', function (e) {
      if (isFinite(audio.duration) && audio.duration > 0) {
        manualSeekUntil = Date.now() + 400;
        audio.currentTime = (parseFloat(e.target.value) / 1000) * audio.duration;
      }
    });

    document.addEventListener('keydown', onKeyDown);
    return bar;
  }

  function onKeyDown(e) {
    if (!bar || bar.style.display === 'none') return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDeck(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepSlide(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepSlide(-1); }
    else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
    else if (e.key === 't' || e.key === 'T') {
      var deck = DECKS[currentDeckId];
      var seg = deck && deck.segments[currentSegIdx];
      if (seg && seg.tableId) {
        var order = ['split', 'table', 'diagram'];
        setViewMode(order[(order.indexOf(viewMode) + 1) % order.length]);
      }
    }
  }

  function toggleFullscreen() {
    isFullscreen = !isFullscreen;
    bar.classList.toggle('is-fullscreen', isFullscreen);
    document.body.classList.toggle('hoa-presenting', isFullscreen);
    bar.querySelector('#tosFsBtn').textContent = isFullscreen ? 'Compact' : 'Fullscreen';
  }

  function setViewMode(mode) {
    viewMode = (mode === 'diagram' || mode === 'table') ? mode : 'split';
    if (!bar) return;
    bar.querySelectorAll('#tosViewBar .est-view-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tos-view') === viewMode);
    });
    var stage = bar.querySelector('#tosSlideStage');
    if (stage && stage.classList.contains('has-table')) {
      stage.classList.remove('mode-split', 'mode-diagram', 'mode-table');
      stage.classList.add('mode-' + viewMode);
    }
  }

  function buildClonedTable(tableId, rowsHighlight) {
    var srcTable = document.getElementById(tableId);
    if (!srcTable) return null;
    var tbl = srcTable.cloneNode(true);
    tbl.removeAttribute('id');
    tbl.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
    if (Array.isArray(rowsHighlight) && rowsHighlight.length) {
      var dataRows = tbl.querySelector('tbody')
        ? Array.prototype.slice.call(tbl.querySelectorAll('tbody tr'))
        : Array.prototype.slice.call(tbl.querySelectorAll('tr')).slice(1);
      rowsHighlight.forEach(function (oneBased) {
        var r = dataRows[oneBased - 1];
        if (r) r.classList.add('est-row-focus');
      });
    }
    return tbl;
  }

  function renderSlide(deck, idx, dir, keepSlot) {
    if (idx < 0 || idx >= deck.segments.length) return;
    currentSegIdx = idx;
    if (!keepSlot) activeTableSlot = 1;
    var seg = deck.segments[idx];
    var stage = bar.querySelector('#tosSlideStage');
    var viewBar = bar.querySelector('#tosViewBar');
    var enterCls = dir === 'prev' ? 'est-slide-enter-prev' : 'est-slide-enter-next';

    stage.classList.remove('est-slide-enter-next', 'est-slide-enter-prev', 'has-table', 'mode-split', 'mode-diagram', 'mode-table');
    stage.classList.add(enterCls);
    stage.innerHTML = '';

    var diagramHolder = stage;
    if (seg.tableId) {
      viewBar.style.display = 'flex';
      setViewMode(viewMode);
      stage.classList.add('has-table', 'mode-' + viewMode);

      var diagPane = document.createElement('div');
      diagPane.className = 'est-stage-diagram';
      stage.appendChild(diagPane);
      diagramHolder = diagPane;

      var tblPane = document.createElement('div');
      tblPane.className = 'est-stage-table';

      var tblHead = document.createElement('div');
      tblHead.className = 'est-stage-table-head';

      var useSlot2 = (activeTableSlot === 2 && seg.tableId2);
      var activeTid = useSlot2 ? seg.tableId2 : seg.tableId;
      var activeRows = useSlot2 ? (seg.highlightRows2 || []) : (seg.highlightRows || []);

      if (seg.tableId2) {
        var tab1 = document.createElement('button');
        tab1.type = 'button';
        tab1.className = 'btn btn-sm est-tbl-tab' + (!useSlot2 ? ' is-active' : '');
        tab1.textContent = seg.tableLabel || 'Table 1';
        tab1.addEventListener('click', function () {
          if (activeTableSlot !== 1) {
            activeTableSlot = 1;
            renderSlide(deck, currentSegIdx, 'next', true);
          }
        });
        var tab2 = document.createElement('button');
        tab2.type = 'button';
        tab2.className = 'btn btn-sm est-tbl-tab' + (useSlot2 ? ' is-active' : '');
        tab2.textContent = seg.tableLabel2 || 'Table 2';
        tab2.addEventListener('click', function () {
          if (activeTableSlot !== 2) {
            activeTableSlot = 2;
            renderSlide(deck, currentSegIdx, 'next', true);
          }
        });
        tblHead.appendChild(tab1);
        tblHead.appendChild(tab2);
      } else {
        var lbl = document.createElement('span');
        lbl.className = 'est-tbl-title';
        lbl.textContent = seg.tableLabel || 'Worked Exam Table';
        tblHead.appendChild(lbl);
      }
      tblPane.appendChild(tblHead);

      var scroller = document.createElement('div');
      scroller.className = 'est-deck-table-scroll';
      var clonedTbl = buildClonedTable(activeTid, activeRows);
      if (clonedTbl) scroller.appendChild(clonedTbl);
      tblPane.appendChild(scroller);
      stage.appendChild(tblPane);

      var firstFocus = scroller.querySelector('.est-row-focus');
      if (firstFocus) {
        requestAnimationFrame(function () {
          scroller.scrollTop = Math.max(0, firstFocus.offsetTop - 36);
        });
      }
    } else {
      viewBar.style.display = 'none';
    }

    if (seg.img) {
      var img = document.createElement('img');
      img.src = seg.img;
      img.alt = seg.caption || deck.title;
      diagramHolder.appendChild(img);
    }

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        stage.classList.remove('est-slide-enter-next', 'est-slide-enter-prev');
      });
    });

    bar.querySelector('#tosSlideCount').textContent = 'Slide ' + (idx + 1) + ' / ' + deck.segments.length;
    bar.querySelector('#tosSlideCap').textContent = seg.caption || '';
    var factEl = bar.querySelector('#tosDeckFact');
    if (seg.examFact) {
      factEl.textContent = 'EXAM KEY: ' + seg.examFact;
      factEl.hidden = false;
    } else {
      factEl.textContent = '';
      factEl.hidden = true;
    }

    bar.querySelector('#tosSlidePrev').disabled = (idx === 0);
    bar.querySelector('#tosSlideNext').disabled = (idx === deck.segments.length - 1);

    bar.querySelectorAll('#tosScript .hsb-line').forEach(function (el, i) {
      el.classList.toggle('is-active', i === idx);
      if (i === idx) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    bar.querySelectorAll('#tosDeckDots .hsb-thumb').forEach(function (el, i) {
      el.classList.toggle('is-active', i === idx);
    });
  }

  function stepSlide(delta) {
    var deck = DECKS[currentDeckId];
    if (!deck) return;
    lastDir = delta >= 0 ? 'next' : 'prev';
    var nextIdx = Math.max(0, Math.min(deck.segments.length - 1, currentSegIdx + delta));
    var seg = deck.segments[nextIdx];
    manualSeekUntil = Date.now() + 400;
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = seg._startFrac * audio.duration + 0.05;
    }
    renderSlide(deck, nextIdx, lastDir);
  }

  function openDeck(deckId, autoplay) {
    loadDecks().then(function () {
      var deck = DECKS[deckId];
      if (!deck) return;
      ensureBar();
      currentDeckId = deckId;
      isFullscreen = true;
      bar.classList.add('is-fullscreen');
      bar.style.display = 'flex';
      bar.hidden = false;
      document.body.classList.add('hoa-presenting');
      bar.querySelector('#tosFsBtn').textContent = 'Compact';

      var idxInOrder = Math.max(0, DECK_ORDER.indexOf(deckId));
      bar.querySelector('#tosDeckKicker').textContent =
        'TOS VISUAL TUTOR · DECK ' + (idxInOrder + 1) + ' OF ' + DECK_ORDER.length;
      bar.querySelector('#tosDeckTitle').textContent = deck.title;
      bar.querySelector('#tosDeckCovers').textContent = deck.covers || '';

      var scriptEl = bar.querySelector('#tosScript');
      scriptEl.innerHTML = '';
      var dotsEl = bar.querySelector('#tosDeckDots');
      dotsEl.innerHTML = '';

      deck.segments.forEach(function (seg, i) {
        var p = document.createElement('p');
        p.className = 'hsb-line';
        p.textContent = seg.text;
        p.addEventListener('click', function () {
          lastDir = i >= currentSegIdx ? 'next' : 'prev';
          manualSeekUntil = Date.now() + 400;
          if (isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = seg._startFrac * audio.duration + 0.05;
          }
          renderSlide(deck, i, lastDir);
        });
        scriptEl.appendChild(p);

        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'hsb-thumb' + (seg.img ? ' hsb-thumb-img' : '');
        dot.title = seg.caption || ('Slide ' + (i + 1));
        dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + (seg.caption || ''));
        if (seg.img) {
          var thImg = document.createElement('img');
          thImg.src = seg.img;
          thImg.alt = '';
          thImg.loading = 'lazy';
          var numPill = document.createElement('span');
          numPill.className = 'hsb-thumb-num';
          numPill.textContent = String(i + 1);
          dot.appendChild(thImg);
          dot.appendChild(numPill);
        } else {
          dot.textContent = String(i + 1);
        }
        dot.addEventListener('click', function () {
          lastDir = i >= currentSegIdx ? 'next' : 'prev';
          manualSeekUntil = Date.now() + 400;
          if (isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = seg._startFrac * audio.duration + 0.05;
          }
          renderSlide(deck, i, lastDir);
        });
        dotsEl.appendChild(dot);
      });

      currentSegIdx = -1;
      renderSlide(deck, 0, 'next');

      audio.src = deck.audioUrl;
      audio.playbackRate = playbackRate;
      if (autoplay) {
        audio.play().then(function () {
          isPlaying = true;
          bar.querySelector('#tosPlayBtn').textContent = 'Pause';
        }).catch(function () {});
      } else {
        isPlaying = false;
        bar.querySelector('#tosPlayBtn').textContent = 'Play';
      }
    }).catch(function (err) {
      console.error('Failed to load TOS deck:', err);
    });
  }

  function togglePlay() {
    if (!audio.src) return;
    if (audio.paused) {
      audio.play().then(function () {
        isPlaying = true;
        bar.querySelector('#tosPlayBtn').textContent = 'Pause';
      }).catch(function () {});
    } else {
      audio.pause();
      isPlaying = false;
      bar.querySelector('#tosPlayBtn').textContent = 'Play';
    }
  }

  function stopAudio() {
    audio.pause();
    audio.currentTime = 0;
    isPlaying = false;
    if (bar) bar.querySelector('#tosPlayBtn').textContent = 'Play';
  }

  function closeDeck() {
    stopAudio();
    if (bar) {
      bar.style.display = 'none';
      bar.hidden = true;
    }
    document.body.classList.remove('hoa-presenting');
  }

  function stepDeck(delta) {
    var i = DECK_ORDER.indexOf(currentDeckId);
    if (i < 0) return;
    var next = (i + delta + DECK_ORDER.length) % DECK_ORDER.length;
    openDeck(DECK_ORDER[next], true);
  }

  audio.addEventListener('timeupdate', function () {
    if (!bar || !currentDeckId || !isFinite(audio.duration) || audio.duration <= 0) return;
    var frac = audio.currentTime / audio.duration;
    bar.querySelector('#tosSeek').value = Math.round(frac * 1000);
    bar.querySelector('#tosTime').textContent = fmtTime(audio.currentTime) + ' / ' + fmtTime(audio.duration);
    if (audio.paused || Date.now() < manualSeekUntil) return;
    var deck = DECKS[currentDeckId];
    if (!deck) return;
    for (var i = 0; i < deck.segments.length; i++) {
      var s = deck.segments[i];
      if (frac >= s._startFrac && frac <= s._endFrac + 0.001) {
        if (i !== currentSegIdx) renderSlide(deck, i, 'next');
        break;
      }
    }
  });

  audio.addEventListener('ended', function () {
    isPlaying = false;
    if (bar) bar.querySelector('#tosPlayBtn').textContent = 'Play';
    if (bar && bar.querySelector('#tosDeckAutoNext').checked) {
      stepDeck(1);
    }
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-tos-deck]');
    if (!btn) return;
    e.preventDefault();
    openDeck(btn.getAttribute('data-tos-deck'), true);
  });
})();
