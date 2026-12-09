(function () {
  'use strict';

  var EXTRA_STORIES = {
    'QB-04': {
      id: 'QB-04',
      cardId: 'qb-4',
      title: 'Four Unasked Essay Wildcards: Reforms, Continuum & Master Late Works',
      audioUrl: './assets/audio/hoa/QB-04.mp3?v=20261209c',
      segments: [
        {
          text: 'Question Bank Four collects four sneaky wildcard essays that SPA loves to spring as fresh questions — so let us walk through each one calmly while looking at its visual plate.',
          img: './assets/img/hoa/qb/hoa-lec-02-colonialism.jpg',
          caption: 'Industrial Reform & Colonial Urban Context'
        },
        {
          text: 'Wildcard A: how did reformers fight industrial misery? William Morris launched the Arts and Crafts Movement, championing honest handcraft and truth to materials starting with Philip Webb’s Red House in 1859. Meanwhile, Ebenezer Howard’s 1898 Garden City diagram solved urban overcrowding by ringing compact towns of 32,000 people with green agricultural belts and rail links.',
          img: './assets/img/hoa/plans/lutyens-bungalow-delhi.jpg',
          caption: 'Garden City Green Avenues & Low-Density Planning'
        },
        {
          text: 'Wildcard B: why is Rashtrapati Bhavan called a historical continuum of Indian architecture? Look at the H-plan and section plate: Lutyens fused a Classical symmetrical palace with a Buddhist Sanchi Stupa dome, Delhi Order capitals carved with Indian temple bells, Dholpur sandstone chhajjas, jaalis, and rooftop chhatris.',
          img: './assets/img/hoa/plans/hoa-plan-vanna-portland-rashtrapati.jpg',
          caption: 'Rashtrapati Bhavan — Sanchi Dome & Delhi Order Section'
        },
        {
          text: 'Wildcard C: Le Corbusier’s post-war plot twist into raw concrete, béton brut — lifting 1,600 residents into Unité d’Habitation in Marseille, 1947 to 1952, on his Modulor grid, and sculpting the floating crab-shell roof and stained-glass light cannons of Ronchamp, 1950 to 1955.',
          img: './assets/img/hoa/qb/ronchamp-chapel.jpg',
          caption: 'Notre Dame du Haut, Ronchamp (1950–55)'
        },
        {
          text: 'And Wildcard D: Frank Lloyd Wright’s two early breakthroughs — the horizontal Prairie Style Darwin D. Martin House in Buffalo, 1903, and the monolithic poured-concrete sanctuary of Unity Temple in Oak Park, 1905.',
          img: './assets/img/hoa/qb/unity-temple.jpg',
          caption: 'Unity Temple, Oak Park (1905–08) — Frank Lloyd Wright'
        }
      ]
    },
    'CH-09': {
      id: 'CH-09',
      cardId: 'ch-9',
      title: 'Lecture 9: Futurism (Sant’Elia), De Stijl & Chicago Skyscrapers',
      audioUrl: './assets/audio/hoa/CH-09.mp3?v=20261209f',
      segments: [
        {
          text: 'Lecture Nine is where early twentieth-century architects stopped looking backward at Greece and Rome and fell in love with speed, electricity, and vertical cities.',
          img: './assets/img/hoa/qb/hoa-lec-12a-futurism-chicago.jpg',
          caption: 'Lecture 9 Study Plate: Futurism, De Stijl & Chicago School'
        },
        {
          text: 'Look first at Italian Futurism and Antonio Sant’Elia’s 1914 visionary drawings for La Città Nuova — The New City. Although never built, his ink perspectives of stepped skyscraper towers, multi-level traffic arteries, power stations, and external diagonal glass elevator shafts proclaimed that every generation must build its own dynamic city.',
          img: './assets/img/hoa/buildings/la-citta-nuova-santelia.jpg',
          caption: 'La Città Nuova (1914) — Antonio Sant’Elia (Unbuilt Visionary)'
        },
        {
          text: 'Next, look at 1917 Holland: Theo van Doesburg, Piet Mondrian, and Gerrit Rietveld boiled architecture down to floating primary-colored planes and pure horizontal-vertical balance at the 1924 Schröder House and Oud’s Café de Unie.',
          img: './assets/img/hoa/t3/schroder-house.jpg',
          caption: 'Rietveld Schröder House (1924) — De Stijl'
        },
        {
          text: 'And across the Atlantic in Chicago after the 1871 Great Fire, William Le Baron Jenney’s steel skeleton, Elisha Otis’s elevator, terracotta fireproofing, and Louis Sullivan’s Wainwright and Carson Pirie Scott buildings launched the modern skyscraper.',
          img: './assets/img/hoa/qb/wainwright-building.jpg',
          caption: 'Wainwright Building (1891) — Adler & Sullivan'
        }
      ]
    },
    'CH-10': {
      id: 'CH-10',
      cardId: 'ch-10',
      title: 'Lecture 10: Deutscher Werkbund, Fagus Factory & The Bauhaus',
      audioUrl: './assets/audio/hoa/CH-10.mp3?v=20261209f',
      segments: [
        {
          text: 'Lecture Ten traces Germany’s journey from Victorian craft nostalgia straight to the world’s most influential design school: the Bauhaus.',
          img: './assets/img/hoa/buildings/aeg-turbine-factory.jpg',
          caption: 'AEG Turbine Factory, Berlin (1909) — Peter Behrens'
        },
        {
          text: 'In 1907, Hermann Muthesius founded the Deutscher Werkbund to unite artists with industrialists — seen in Peter Behrens’s 1909 AEG Turbine Factory in Berlin. Then in 1911 to 1913, Walter Gropius and Adolf Meyer pulled structural columns inside at the Fagus Factory in Alfeld, wrapping a three-storey steel-and-glass curtain wall around completely transparent, column-free corners.',
          img: './assets/img/hoa/t3/fagus-factory.jpg',
          caption: 'Fagus Factory, Alfeld (1911–13) — Gropius & Meyer'
        },
        {
          text: 'In 1919 Weimar, Gropius’s Bauhaus Manifesto originally united arts and crafts through the hands-on Vorkurs course, before pivoting in 1923 to industrial production with the slogan: Art and Technology, a New Unity.',
          img: './assets/img/hoa/drawings/hoa-draw-destijl-bauhaus.png',
          caption: 'Bauhaus Dessau Pinwheel Z-Plan Study Plate'
        },
        {
          text: 'By 1925–26 in Dessau, Gropius built the famous Z-shaped pinwheel campus separating the Prellerhaus dorms, hovering Bridge offices, and glazed Workshop Wing — before Hannes Meyer and Mies van der Rohe led the school until its 1933 closure.',
          img: './assets/img/hoa/t3/bauhaus-dessau.jpg',
          caption: 'Bauhaus Dessau Workshop Wing (1925–26)'
        }
      ]
    }
  };

  var ORDER = [
    '1-a', '1-b',
    '2-a', '2-b', '2-c', '2-d',
    '3-a', '3-b', '3-c',
    '4-a', '4-b',
    '5-a', '5-b',
    '6-a', '6-b', '6-c', '6-d',
    '7-a',
    '8-a', '8-b', '8-c',
    '9-a', '9-b', '9-c',
    '10-a', '10-b',
    '11-a',
    '12-a', '12-b', '12-c',
    '13-a', '13-b',
    '14-a', '14-b', '14-c',
    '15-a',
    'QB-04', 'CH-09', 'CH-10'
  ];

  var CARD_FIRST_MAP = {
    'HOA-Q01': '1-a', 'HOA-Q02': '2-a', 'HOA-Q03': '3-a', 'HOA-Q04': '4-a',
    'HOA-Q05': '5-a', 'HOA-Q06': '6-a', 'HOA-Q07': '7-a', 'HOA-Q08': '8-a',
    'HOA-Q09': '9-a', 'HOA-Q10': '10-a', 'HOA-Q11': '11-a', 'HOA-Q12': '12-a',
    'qb-1': '13-a', 'qb-2': '14-a', 'qb-3': '15-a', 'qb-4': 'QB-04'
  };

  var CHAPTER_MAP = {
    'ch-1':  { sid: '2-a',   label: 'Explain with Visuals' },
    'ch-2':  { sid: '3-a',   label: 'Explain with Visuals' },
    'ch-3':  { sid: '3-b',   label: 'Bungalow Visual Guide' },
    'ch-4':  { sid: '13-a',  label: 'Explain with Visuals' },
    'ch-5':  { sid: '4-a',   label: 'Explain with Visuals' },
    'ch-6':  { sid: '3-c',   label: 'Hill Stations Guide' },
    'ch-7':  { sid: '5-a',   label: 'Explain with Visuals' },
    'ch-8':  { sid: '6-a',   label: 'Explain with Visuals' },
    'ch-9':  { sid: 'CH-09', label: 'Explain with Visuals' },
    'ch-10': { sid: 'CH-10', label: 'Explain with Visuals' },
    'ch-11': { sid: '10-a',  label: 'Explain with Visuals' },
    'ch-12': { sid: '14-b',  label: 'Explain with Visuals' },
    'ch-13': { sid: '12-a',  label: 'Explain with Visuals' }
  };

  var STORIES = {};
  var FRACS = {};
  var loadedPromise = null;

  var state = {
    sid: null,
    segIdx: 0,
    rate: 1.0,
    autoNext: true,
    showScript: true
  };

  var bar = null;
  var audio = null;

  function getSegments(s) {
    if (s && s.segments && s.segments.length) return s.segments;
    if (s && s.paras && s.paras.length) {
      return s.paras.map(function (t) { return { text: t, img: '', caption: '' }; });
    }
    return [];
  }

  function computeFracs(sid, s) {
    var segs = getSegments(s);
    var lengths = segs.map(function (seg) { return Math.max(20, (seg.text || '').length + 22); });
    var total = lengths.reduce(function (a, b) { return a + b; }, 0) || 1;
    var acc = 0;
    FRACS[sid] = lengths.map(function (len) {
      var start = acc / total;
      acc += len;
      return start;
    });
  }

  Object.keys(EXTRA_STORIES).forEach(function (k) {
    STORIES[k] = EXTRA_STORIES[k];
    computeFracs(k, EXTRA_STORIES[k]);
  });

  function loadAllStories() {
    if (loadedPromise) return loadedPromise;
    loadedPromise = fetch('./assets/audio/hoa/sub-stories.json?v=20261209f')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        Object.keys(data).forEach(function (sid) {
          var item = data[sid];
          item.audioUrl = './assets/audio/hoa/sub/' + sid + '.mp3?v=20261209f';
          STORIES[sid] = item;
          computeFracs(sid, item);
        });
        return STORIES;
      })
      .catch(function () {
        return STORIES;
      });
    return loadedPromise;
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = document.createElement('audio');
    audio.id = 'hoaStoryAudio';
    audio.preload = 'metadata';
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onTimeUpdate);
    audio.addEventListener('play', updateButtons);
    audio.addEventListener('pause', updateButtons);
    audio.addEventListener('ended', function () {
      updateButtons();
      if (state.autoNext && state.sid) {
        var cur = ORDER.indexOf(state.sid);
        if (cur >= 0 && cur + 1 < ORDER.length) {
          playStory(ORDER[cur + 1], true);
          return;
        }
      }
      state.segIdx = 0;
      setActiveSegment(0);
    });
    document.body.appendChild(audio);
    return audio;
  }

  function setPresent(on, fromNative) {
    if (!bar) return;
    bar.classList.toggle('is-fullscreen', !!on);
    document.body.classList.toggle('hoa-presenting', !!on);
    var btn = bar.querySelector('#hsbFullscreen');
    if (btn) btn.innerHTML = on ? '&#x2715; Exit' : '&#x26F6; Present';
    if (on) {
      state.showScript = true;
      bar.querySelector('#hsbScript').hidden = false;
      if (bar.requestFullscreen) {
        bar.requestFullscreen().catch(function () {});
      }
    } else if (!fromNative && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
    var active = bar.querySelector('.hsb-line.is-active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function ensureBar() {
    if (bar) return bar;
    ensureAudio();
    bar = document.createElement('aside');
    bar.id = 'hoaStoryBar';
    bar.className = 'hoa-story-bar';
    bar.setAttribute('aria-label', 'HOA Visual Tutor Player');
    bar.hidden = true;
    bar.innerHTML =
      '<div class="hsb-head">' +
        '<div class="hsb-title-wrap">' +
          '<span class="hsb-kicker">HOA Visual Tutor &middot; Calm Mentor Voice</span>' +
          '<strong id="hsbTitle" class="hsb-title">Loading Guide...</strong>' +
          '<span id="hsbCovers" class="hsb-covers"></span>' +
        '</div>' +
        '<div class="hsb-head-btns">' +
          '<button type="button" class="btn btn-sm" id="hsbFullscreen" title="Full-screen presentation (F)">&#x26F6; Present</button>' +
          '<button type="button" class="btn btn-sm" id="hsbToggleScript" title="Show/Hide Notes">Notes</button>' +
          '<button type="button" class="btn btn-sm" id="hsbClose" aria-label="Close Player">&times;</button>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-stage">' +
        '<div id="hsbVisual" class="hsb-visual" hidden>' +
          '<div class="hsb-img-frame">' +
            '<span id="hsbSlideBadge" class="hsb-slide-badge">Slide 1 / 1</span>' +
            '<button type="button" class="hsb-slide-nav hsb-slide-prev" id="hsbSlidePrev" aria-label="Previous slide">&lsaquo;</button>' +
            '<img id="hsbImg" src="" alt="">' +
            '<button type="button" class="hsb-slide-nav hsb-slide-next" id="hsbSlideNext" aria-label="Next slide">&rsaquo;</button>' +
          '</div>' +
          '<span id="hsbImgCap" class="hsb-img-cap"></span>' +
          '<div id="hsbThumbs" class="hsb-thumbs"></div>' +
        '</div>' +
        '<div class="hsb-notes-col">' +
          '<div class="hsb-progress-wrap">' +
            '<input type="range" id="hsbSeek" class="hsb-seek" min="0" max="1000" value="0" aria-label="Seek audio">' +
            '<span id="hsbTime" class="hsb-time">0:00 / 0:00</span>' +
          '</div>' +
          '<div id="hsbScript" class="hsb-script"></div>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-controls">' +
        '<div class="hsb-btns">' +
          '<button type="button" class="btn btn-sm" id="hsbPrev" title="Previous Sub-Question">&laquo; Prev</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="hsbPlayPause">Play</button>' +
          '<button type="button" class="btn btn-sm" id="hsbStop">Stop</button>' +
          '<button type="button" class="btn btn-sm" id="hsbNext" title="Next Sub-Question">Next &raquo;</button>' +
        '</div>' +
        '<div class="hsb-opts">' +
          '<label class="hsb-label">Speed <select id="hsbSpeed" class="hsb-select">' +
            '<option value="0.85">0.85&times;</option>' +
            '<option value="0.95">0.95&times;</option>' +
            '<option value="1" selected>1.0&times;</option>' +
            '<option value="1.15">1.15&times;</option>' +
            '<option value="1.25">1.25&times;</option>' +
          '</select></label>' +
          '<label class="hsb-label"><input type="checkbox" id="hsbAuto" checked> Auto-next</label>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    bar.querySelector('#hsbImg').addEventListener('click', function () {
      var imgEl = bar.querySelector('#hsbImg');
      var capEl = bar.querySelector('#hsbImgCap');
      var lb = document.getElementById('pyqLightbox');
      var lbImg = lb && lb.querySelector('img');
      var lbCap = lb && lb.querySelector('figcaption');
      if (lb && lbImg && imgEl.src) {
        lbImg.src = imgEl.src;
        lbImg.alt = imgEl.alt || '';
        if (lbCap) lbCap.textContent = capEl ? capEl.textContent : '';
        lb.classList.add('is-open');
      }
    });

    bar.querySelector('#hsbFullscreen').addEventListener('click', function () {
      setPresent(!bar.classList.contains('is-fullscreen'));
    });
    function jumpToSegment(idx) {
      if (!audio || !state.sid) return;
      var segs = getSegments(STORIES[state.sid]);
      if (!segs.length) return;
      var target = Math.max(0, Math.min(segs.length - 1, idx));
      state.segIdx = target;
      setActiveSegment(target);
      if (isFinite(audio.duration) && audio.duration > 0 && FRACS[state.sid]) {
        audio.currentTime = FRACS[state.sid][target] * audio.duration;
      }
      audio.playbackRate = state.rate;
      audio.play().catch(function () {});
    }
    bar.querySelector('#hsbSlidePrev').addEventListener('click', function (e) {
      e.stopPropagation();
      jumpToSegment(state.segIdx - 1);
    });
    bar.querySelector('#hsbSlideNext').addEventListener('click', function (e) {
      e.stopPropagation();
      jumpToSegment(state.segIdx + 1);
    });
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && bar.classList.contains('is-fullscreen')) {
        setPresent(false, true);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!bar || bar.hidden || !bar.classList.contains('is-fullscreen')) return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'select') return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        bar.querySelector('#hsbPlayPause').click();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        bar.querySelector('#hsbNext').click();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        bar.querySelector('#hsbPrev').click();
      } else if (e.key === 'Escape' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setPresent(false);
      }
    });
    bar.querySelector('#hsbClose').addEventListener('click', function () {
      setPresent(false);
      stopAudio();
      bar.hidden = true;
    });
    bar.querySelector('#hsbStop').addEventListener('click', function () {
      stopAudio();
    });
    bar.querySelector('#hsbPlayPause').addEventListener('click', function () {
      if (!state.sid) {
        playStory('1-a');
        return;
      }
      if (audio.paused) {
        audio.playbackRate = state.rate;
        audio.play().catch(function () {});
      } else {
        audio.pause();
      }
    });
    bar.querySelector('#hsbPrev').addEventListener('click', function () {
      var idx = ORDER.indexOf(state.sid);
      var prevId = ORDER[(idx - 1 + ORDER.length) % ORDER.length];
      playStory(prevId, true);
    });
    bar.querySelector('#hsbNext').addEventListener('click', function () {
      var idx = ORDER.indexOf(state.sid);
      var nextId = ORDER[(idx + 1) % ORDER.length];
      playStory(nextId, true);
    });
    bar.querySelector('#hsbSpeed').addEventListener('change', function (e) {
      state.rate = parseFloat(e.target.value) || 1.0;
      if (audio) audio.playbackRate = state.rate;
    });
    bar.querySelector('#hsbAuto').addEventListener('change', function (e) {
      state.autoNext = !!e.target.checked;
    });
    bar.querySelector('#hsbToggleScript').addEventListener('click', function () {
      state.showScript = !state.showScript;
      bar.querySelector('#hsbScript').hidden = !state.showScript;
    });
    bar.querySelector('#hsbSeek').addEventListener('input', function (e) {
      if (!audio || !isFinite(audio.duration) || audio.duration <= 0) return;
      var frac = (parseFloat(e.target.value) || 0) / 1000;
      audio.currentTime = frac * audio.duration;
      onTimeUpdate();
    });

    return bar;
  }

  function updateVisual(idx) {
    if (!bar || !state.sid || !STORIES[state.sid]) return;
    var segs = getSegments(STORIES[state.sid]);
    var seg = segs[idx] || segs[0];
    var vis = bar.querySelector('#hsbVisual');
    var img = bar.querySelector('#hsbImg');
    var cap = bar.querySelector('#hsbImgCap');
    var badge = bar.querySelector('#hsbSlideBadge');
    var thumbs = bar.querySelector('#hsbThumbs');
    if (!vis || !img) return;
    if (badge) badge.textContent = 'Slide ' + (idx + 1) + ' / ' + Math.max(1, segs.length);
    if (thumbs) {
      thumbs.querySelectorAll('.hsb-thumb').forEach(function (t, i) {
        t.classList.toggle('is-active', i === idx);
      });
      var activeT = thumbs.querySelector('.hsb-thumb.is-active');
      if (activeT) activeT.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
    }
    if (seg && seg.img) {
      vis.hidden = false;
      if (img.getAttribute('data-cur-src') !== seg.img) {
        img.setAttribute('data-cur-src', seg.img);
        img.classList.add('is-swapping');
        img.src = seg.img;
        setTimeout(function () { img.classList.remove('is-swapping'); }, 180);
      }
      img.alt = seg.caption || '';
      if (cap) cap.textContent = seg.caption || '';
    } else {
      vis.hidden = true;
    }
  }

  function setActiveSegment(idx) {
    if (!bar) return;
    updateVisual(idx);
    var lines = bar.querySelectorAll('.hsb-line');
    lines.forEach(function (el, i) {
      el.classList.toggle('is-active', i === idx);
    });
    var active = bar.querySelector('.hsb-line.is-active');
    if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function onTimeUpdate() {
    if (!bar || !audio || !state.sid) return;
    var dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    var cur = audio.currentTime || 0;
    var seek = bar.querySelector('#hsbSeek');
    var timeEl = bar.querySelector('#hsbTime');
    if (seek && dur > 0) seek.value = Math.round((cur / dur) * 1000);
    if (timeEl) timeEl.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);

    if (dur > 0 && FRACS[state.sid]) {
      var frac = cur / dur;
      var fracs = FRACS[state.sid];
      var activeIdx = 0;
      for (var i = 0; i < fracs.length; i++) {
        if (frac >= fracs[i]) activeIdx = i;
      }
      if (activeIdx !== state.segIdx) {
        state.segIdx = activeIdx;
        setActiveSegment(activeIdx);
      }
    }
  }

  function renderScript() {
    if (!bar || !state.sid || !STORIES[state.sid]) return;
    var s = STORIES[state.sid];
    var segs = getSegments(s);
    bar.querySelector('#hsbTitle').textContent = state.sid + ' · ' + s.title;
    var cov = bar.querySelector('#hsbCovers');
    var trackIdx = ORDER.indexOf(state.sid);
    var trackStr = trackIdx >= 0 ? ('Track ' + (trackIdx + 1) + ' / ' + ORDER.length + ' · ') : '';
    if (cov) cov.textContent = trackStr + (s.cardId ? s.cardId.toUpperCase() + ' · ' : '') + segs.length + ' visual steps';
    var box = bar.querySelector('#hsbScript');
    box.hidden = !state.showScript;
    box.innerHTML = segs.map(function (seg, i) {
      var cls = i === state.segIdx ? 'hsb-line is-active' : 'hsb-line';
      return '<p class="' + cls + '" data-seg="' + i + '">' + seg.text + '</p>';
    }).join('');
    box.querySelectorAll('.hsb-line').forEach(function (el) {
      el.addEventListener('click', function () {
        var idx = parseInt(el.getAttribute('data-seg'), 10);
        if (!audio || !state.sid) return;
        state.segIdx = idx;
        setActiveSegment(idx);
        if (isFinite(audio.duration) && audio.duration > 0 && FRACS[state.sid]) {
          audio.currentTime = FRACS[state.sid][idx] * audio.duration;
        }
        audio.playbackRate = state.rate;
        audio.play().catch(function () {});
      });
    });
    var thumbs = bar.querySelector('#hsbThumbs');
    if (thumbs) {
      thumbs.innerHTML = segs.map(function (seg, i) {
        if (!seg.img) return '';
        var cls = i === state.segIdx ? 'hsb-thumb is-active' : 'hsb-thumb';
        return '<button type="button" class="' + cls + '" data-seg="' + i + '" title="' + (seg.caption || ('Slide ' + (i + 1))).replace(/"/g, '&quot;') + '">' +
          '<img src="' + seg.img + '" alt="" loading="lazy">' +
        '</button>';
      }).join('');
      thumbs.querySelectorAll('.hsb-thumb').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-seg'), 10);
          if (!audio || !state.sid) return;
          state.segIdx = idx;
          setActiveSegment(idx);
          if (isFinite(audio.duration) && audio.duration > 0 && FRACS[state.sid]) {
            audio.currentTime = FRACS[state.sid][idx] * audio.duration;
          }
          audio.playbackRate = state.rate;
          audio.play().catch(function () {});
        });
      });
    }
    updateVisual(state.segIdx);
  }

  function updateButtons() {
    var isPlaying = !!(audio && !audio.paused && !audio.ended && state.sid);
    if (bar) {
      var pp = bar.querySelector('#hsbPlayPause');
      pp.textContent = isPlaying ? 'Pause' : 'Play';
    }
    document.querySelectorAll('.hoa-story-btn').forEach(function (btn) {
      var sid = btn.getAttribute('data-story-sid');
      var baseLabel = btn.getAttribute('data-base-label') || 'Explain Visuals';
      var isThis = isPlaying && state.sid === sid;
      btn.classList.toggle('is-speaking', isThis);
      btn.innerHTML = isThis ? '&#128266; Playing' : '&#128214; ' + baseLabel;
    });
  }

  function stopAudio() {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    state.segIdx = 0;
    onTimeUpdate();
    setActiveSegment(0);
    updateButtons();
  }

  function scrollToStory(sid, s) {
    var target = document.querySelector('.sub-story-btn[data-story-sid="' + sid + '"]') || (s && s.cardId && document.getElementById(s.cardId));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function playStory(sid, shouldScroll) {
    ensureBar();
    bar.hidden = false;
    loadAllStories().then(function () {
      var s = STORIES[sid];
      if (!s) return;
      var changed = state.sid !== sid;
      state.sid = sid;
      if (changed) {
        state.segIdx = 0;
        renderScript();
        audio.src = s.audioUrl;
        audio.load();
        if (shouldScroll) scrollToStory(sid, s);
      }
      audio.playbackRate = state.rate;
      audio.play().catch(function () {});
      updateButtons();
    });
  }

  function makeStoryBtn(sid, baseLabel, titleText, extraClass) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm hoa-story-btn' + (extraClass ? ' ' + extraClass : '');
    btn.setAttribute('data-story-sid', sid);
    btn.setAttribute('data-base-label', baseLabel);
    btn.innerHTML = '&#128214; ' + baseLabel;
    btn.title = titleText || ('Visual explanation for ' + sid);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      ensureAudio();
      ensureBar();
      bar.hidden = false;
      if (state.sid === sid && !audio.paused) {
        audio.pause();
      } else if (state.sid === sid && audio.paused && audio.src) {
        audio.playbackRate = state.rate;
        audio.play().catch(function () {});
      } else {
        playStory(sid);
      }
    });
    return btn;
  }

  function initHoaStories() {
    if (!document.getElementById('HOA-Q01')) return;
    loadAllStories();

    document.querySelectorAll('#pyqBank h4, #questionBankPart h4').forEach(function (h4) {
      var txt = (h4.textContent || '').trim();
      var m = txt.match(/^(\d+-[a-z])\s*[—–-]/);
      if (!m) return;
      var sid = m[1];
      if (h4.querySelector('.sub-story-btn')) return;
      h4.appendChild(makeStoryBtn(sid, 'Explain (' + sid + ')', 'Visual mentor explanation for ' + sid, 'sub-story-btn'));
    });

    Object.keys(CARD_FIRST_MAP).forEach(function (cid) {
      var card = document.getElementById(cid);
      if (!card) return;
      var sid = CARD_FIRST_MAP[cid];
      var actions = card.querySelector('.q-actions');
      if (actions && !actions.querySelector('.hoa-story-btn')) {
        actions.insertBefore(
          makeStoryBtn(sid, 'Explain (' + sid + ')', 'Start visual explanation from ' + sid, ''),
          actions.firstChild
        );
      } else if (!actions) {
        var head = card.querySelector('.q-head');
        if (head && !head.querySelector('.hoa-story-btn')) {
          head.appendChild(makeStoryBtn(sid, 'Explain (' + sid + ')', 'Visual explanation for ' + sid, 'qb-story-btn'));
        }
      }
    });

    Object.keys(CHAPTER_MAP).forEach(function (cid) {
      var ch = document.getElementById(cid);
      if (!ch) return;
      var head = ch.querySelector('.chapter-head');
      if (!head || head.querySelector('.hoa-story-btn')) return;
      var cfg = CHAPTER_MAP[cid];
      head.appendChild(makeStoryBtn(cfg.sid, cfg.label, 'Listen to calm visual explanation', 'ch-story-btn'));
    });

    var topActions = document.querySelector('.topbar-actions');
    if (topActions && !document.getElementById('hoaStoryAllBtn')) {
      var topBtn = document.createElement('button');
      topBtn.id = 'hoaStoryAllBtn';
      topBtn.type = 'button';
      topBtn.className = 'btn btn-sm';
      topBtn.innerHTML = '&#127911; Visual Tutor (39)';
      topBtn.title = 'Calm, visual-guided explanations for all 39 HOA topics';
      topBtn.addEventListener('click', function () {
        ensureBar();
        if (bar.hidden) {
          playStory(state.sid || '1-a');
        } else {
          stopAudio();
          bar.hidden = true;
        }
      });
      topActions.insertBefore(topBtn, topActions.firstChild);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHoaStories);
  } else {
    initHoaStories();
  }
})();
