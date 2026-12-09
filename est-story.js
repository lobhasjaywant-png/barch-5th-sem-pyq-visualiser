(function () {
  'use strict';

  var DECKS = {};
  var DECK_ORDER = ['deck-01', 'deck-02', 'deck-03', 'deck-04', 'deck-05', 'deck-06', 'deck-07', 'deck-08'];
  var loadedPromise = null;
  var bar = null;
  var currentDeckId = null;
  var currentSegIdx = -1;
  var lastDir = 'next';
  var isFullscreen = false;
  var isPlaying = false;
  var playbackRate = 1.0;
  var manualSeekUntil = 0;
  var audio = new Audio();
  audio.preload = 'auto';

  function loadDecks() {
    if (loadedPromise) return loadedPromise;
    loadedPromise = fetch('./assets/audio/est/est-stories.json?v=20261209b')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        Object.keys(data).forEach(function (id) {
          var d = data[id];
          d.audioUrl = './assets/audio/est/decks/' + id + '.mp3?v=20261209b';
          var totalChars = 0;
          d.segments.forEach(function (s) { totalChars += Math.max(20, s.text.length); });
          var acc = 0;
          d.segments.forEach(function (s) {
            s._startFrac = acc / totalChars;
            acc += Math.max(20, s.text.length);
            s._endFrac = acc / totalChars;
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
    bar.className = 'hoa-story-bar is-fullscreen';
    bar.setAttribute('aria-label', 'Estimating & Costing Visual Presentation');
    bar.style.display = 'none';
    bar.innerHTML =
      '<div class="hsb-top">' +
        '<div class="hsb-title-wrap">' +
          '<span class="hsb-kicker">E&amp;C VISUAL TUTOR · 8 MASTER DECKS</span>' +
          '<h3 class="hsb-title" id="estDeckTitle"></h3>' +
          '<div class="hsb-covers" id="estDeckCovers"></div>' +
        '</div>' +
        '<div class="hsb-top-actions">' +
          '<button type="button" class="btn btn-sm hsb-fs-btn" id="estFsBtn" title="Toggle compact / fullscreen (F)">Compact</button>' +
          '<button type="button" class="btn btn-sm hsb-close" id="estCloseBtn" title="Close (Esc)">✕ Exit</button>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-stage">' +
        '<div class="hsb-visual">' +
          '<div class="hsb-slide-count est-num" id="estSlideCount">Slide 1 / 4</div>' +
          '<div class="hsb-img-frame">' +
            '<button type="button" class="hsb-slide-nav hsb-slide-prev" id="estSlidePrev" aria-label="Previous slide">‹</button>' +
            '<div class="est-slide-stage" id="estSlideStage"></div>' +
            '<button type="button" class="hsb-slide-nav hsb-slide-next" id="estSlideNext" aria-label="Next slide">›</button>' +
          '</div>' +
          '<div class="hsb-img-cap" id="estSlideCap"></div>' +
          '<div class="hsb-thumbs" id="estDots"></div>' +
        '</div>' +
        '<div class="hsb-notes-col">' +
          '<div class="hsb-progress-row">' +
            '<input type="range" id="estSeek" class="hsb-seek" min="0" max="1000" value="0" aria-label="Audio progress">' +
            '<span class="hsb-time est-num" id="estTime">0:00 / 0:00</span>' +
          '</div>' +
          '<div class="hsb-script" id="estScript"></div>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-controls">' +
        '<div class="hsb-btn-group">' +
          '<button type="button" class="btn btn-sm" id="estPrevDeck">« Prev Deck</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="estPlayBtn">Play</button>' +
          '<button type="button" class="btn btn-sm" id="estStopBtn">Stop</button>' +
          '<button type="button" class="btn btn-sm" id="estReplayBtn" title="Replay slide animation">↻ Replay</button>' +
          '<button type="button" class="btn btn-sm" id="estNextDeck">Next Deck »</button>' +
        '</div>' +
        '<div class="hsb-opt-group">' +
          '<label class="hsb-label">Speed <select id="estSpeed" class="hsb-select"><option value="0.9">0.9×</option><option value="1" selected>1.0×</option><option value="1.15">1.15×</option></select></label>' +
          '<label class="hsb-label"><input type="checkbox" id="estAutoNext" checked> Auto-next</label>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bar);

    bar.querySelector('#estCloseBtn').addEventListener('click', closeDeck);
    bar.querySelector('#estFsBtn').addEventListener('click', toggleFullscreen);
    bar.querySelector('#estPlayBtn').addEventListener('click', togglePlay);
    bar.querySelector('#estStopBtn').addEventListener('click', stopAudio);
    bar.querySelector('#estReplayBtn').addEventListener('click', function () {
      var deck = DECKS[currentDeckId];
      if (deck && currentSegIdx >= 0) renderSlide(deck, currentSegIdx, 'next');
    });
    bar.querySelector('#estPrevDeck').addEventListener('click', function () { stepDeck(-1); });
    bar.querySelector('#estNextDeck').addEventListener('click', function () { stepDeck(1); });
    bar.querySelector('#estSlidePrev').addEventListener('click', function () { stepSlide(-1); });
    bar.querySelector('#estSlideNext').addEventListener('click', function () { stepSlide(1); });
    bar.querySelector('#estSpeed').addEventListener('change', function (e) {
      playbackRate = parseFloat(e.target.value) || 1.0;
      audio.playbackRate = playbackRate;
    });
    bar.querySelector('#estSeek').addEventListener('input', function (e) {
      if (isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (parseFloat(e.target.value) / 1000) * audio.duration;
      }
    });

    document.addEventListener('keydown', onKeyDown);
    return bar;
  }

  function onKeyDown(e) {
    if (!bar || bar.style.display === 'none') return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { closeDeck(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepSlide(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepSlide(-1); }
    else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
  }

  function toggleFullscreen() {
    isFullscreen = !isFullscreen;
    bar.classList.toggle('is-fullscreen', isFullscreen);
    document.body.classList.toggle('hoa-presenting', isFullscreen);
    bar.querySelector('#estFsBtn').textContent = isFullscreen ? 'Compact' : 'Fullscreen';
  }

  function renderSlide(deck, idx, dir) {
    if (idx < 0 || idx >= deck.segments.length) return;
    currentSegIdx = idx;
    var seg = deck.segments[idx];
    var stage = bar.querySelector('#estSlideStage');
    var enterCls = dir === 'prev' ? 'est-slide-enter-prev' : 'est-slide-enter-next';

    stage.classList.remove('est-slide-enter-next', 'est-slide-enter-prev');
    stage.classList.add(enterCls);
    stage.innerHTML = '';

    if (seg.svgId) {
      var wrap = document.createElement('div');
      wrap.className = 'hsb-svg-stage vis-stage';
      var srcStage = document.getElementById(seg.svgId);
      if (srcStage) {
        var srcSvg = srcStage.querySelector('svg');
        if (srcSvg) {
          var clone = srcSvg.cloneNode(true);
          clone.removeAttribute('aria-labelledby');
          clone.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
          var targetStep = seg.svgStep || 1;
          clone.querySelectorAll('[data-step]').forEach(function (g) {
            var st = parseInt(g.getAttribute('data-step'), 10);
            g.classList.remove('step-hidden', 'step-active', 'step-past', 'step-entering');
            if (st < targetStep) g.classList.add('step-past');
            else if (st === targetStep) g.classList.add('step-entering');
            else g.classList.add('step-hidden');
          });
          wrap.appendChild(clone);
        }
      }
      stage.appendChild(wrap);
      void stage.offsetWidth;
    } else if (seg.img) {
      var img = document.createElement('img');
      img.src = seg.img;
      img.alt = seg.caption || deck.title;
      stage.appendChild(img);
    }

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        stage.classList.remove('est-slide-enter-next', 'est-slide-enter-prev');
        stage.querySelectorAll('[data-step].step-entering').forEach(function (g) {
          g.classList.remove('step-entering');
          g.classList.add('step-active');
        });
      });
    });

    bar.querySelector('#estSlideCount').textContent = 'Slide ' + (idx + 1) + ' / ' + deck.segments.length;
    bar.querySelector('#estSlideCap').textContent = seg.caption || '';

    bar.querySelectorAll('#estScript .hsb-line').forEach(function (el, i) {
      el.classList.toggle('is-active', i === idx);
      if (i === idx) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    bar.querySelectorAll('#estDots .hsb-thumb').forEach(function (el, i) {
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
      document.body.classList.add('hoa-presenting');
      bar.querySelector('#estFsBtn').textContent = 'Compact';

      bar.querySelector('#estDeckTitle').textContent = deck.title;
      bar.querySelector('#estDeckCovers').textContent = deck.covers || '';

      var scriptEl = bar.querySelector('#estScript');
      scriptEl.innerHTML = '';
      var dotsEl = bar.querySelector('#estDots');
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
        dot.className = 'btn btn-sm hsb-thumb est-num';
        dot.textContent = String(i + 1);
        dot.title = seg.caption || ('Slide ' + (i + 1));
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
          bar.querySelector('#estPlayBtn').textContent = 'Pause';
        }).catch(function () {});
      } else {
        isPlaying = false;
        bar.querySelector('#estPlayBtn').textContent = 'Play';
      }
    });
  }

  function togglePlay() {
    if (!audio.src) return;
    if (audio.paused) {
      audio.play().then(function () {
        isPlaying = true;
        bar.querySelector('#estPlayBtn').textContent = 'Pause';
      }).catch(function () {});
    } else {
      audio.pause();
      isPlaying = false;
      bar.querySelector('#estPlayBtn').textContent = 'Play';
    }
  }

  function stopAudio() {
    audio.pause();
    audio.currentTime = 0;
    isPlaying = false;
    if (bar) bar.querySelector('#estPlayBtn').textContent = 'Play';
  }

  function closeDeck() {
    stopAudio();
    if (bar) bar.style.display = 'none';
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
    bar.querySelector('#estSeek').value = Math.round(frac * 1000);
    bar.querySelector('#estTime').textContent = fmtTime(audio.currentTime) + ' / ' + fmtTime(audio.duration);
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
    if (bar) bar.querySelector('#estPlayBtn').textContent = 'Play';
    if (bar && bar.querySelector('#estAutoNext').checked) {
      stepDeck(1);
    }
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-est-deck]');
    if (!btn) return;
    e.preventDefault();
    openDeck(btn.getAttribute('data-est-deck'), true);
  });
})();
