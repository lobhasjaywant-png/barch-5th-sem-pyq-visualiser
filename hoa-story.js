(function () {
  'use strict';

  var EXTRA_STORIES = {
    'QB-04': {
      id: 'QB-04',
      cardId: 'qb-4',
      title: 'Four Unasked Essay Wildcards: Reforms, Continuum & Master Late Works',
      audioUrl: './assets/audio/hoa/QB-04.mp3?v=2',
      paras: [
        'Question Bank Four collects four sneaky wildcard essays that SPA loves to spring as fresh questions — so let’s lock all four in sixty seconds flat!',
        'Wildcard A: How did reformers fight industrial misery? William Morris launched the Arts and Crafts Movement — famously hating smoky mass factories and championing honest handcraft, medieval guilds, and truth to wood and brick, starting with Philip Webb’s Red House in 1859. Meanwhile, Ebenezer Howard’s 1898 Garden City diagram — realized at Letchworth and Welwyn — solved overcrowding by surrounding compact, green-belted towns of thirty-two thousand people with farms and clean rail links!',
        'Wildcard B: Why is Rashtrapati Bhavan called a historical continuum of Indian architecture? Because Edwin Lutyens refused to paste fake arches onto a British palace; instead, he distilled two thousand years of Indian spatial wisdom — a Buddhist Sanchi Stupa profile for the copper dome, carved Indian temple bells on the Delhi Order capitals, overhanging stone chhajjas, pierced jaalis, rooftop chhatris, and red Dholpur sandstone!',
        'Wildcard C: Le Corbusier’s dramatic post-war plot twist! After World War Two, he traded smooth white stucco for muscular raw concrete, Béton Brut: lifting sixteen hundred residents into his vertical village, Unité d’Habitation in Marseille, 1947 to 1952, on his Modulor human grid — and sculpting the floating crab-shell roof and stained-glass light cannons of Notre Dame du Haut at Ronchamp, 1950 to 1955!',
        'Wildcard D: Frank Lloyd Wright’s two early Prairie and Concrete breakthroughs! At the 1903 Darwin D. Martin House in Buffalo, sweeping horizontal eaves, Roman brick, and art-glass pergolas erased cramped Victorian rooms. And at the 1905 Unity Temple in Oak Park, Illinois, Wright poured monolithic reinforced concrete right on site to carve an inward-looking sanctuary flooded with golden skylight. Four wildcards, completely tamed!'
      ]
    },
    'CH-09': {
      id: 'CH-09',
      cardId: 'ch-9',
      title: 'Lecture 9: Futurism (Sant’Elia), De Stijl & Chicago Skyscrapers',
      audioUrl: './assets/audio/hoa/CH-09.mp3?v=2',
      paras: [
        'Lecture Nine is where early twentieth-century architects stopped looking backward at Greece and Rome and fell madly in love with speed, electricity, and machines!',
        'First up — the wildest visionary of 1914: Italian Futurism and Antonio Sant’Elia! Even though Sant’Elia died young in World War One and never saw his megastructures built, his 1914 Manifesto of Futurist Architecture and ink drawings for La Città Nuova — The New City — shook every architect in Europe. Picture stepped skyscraper towers linked by multi-level highways, roaring hydroelectric power stations, and dramatic external diagonal glass elevator shafts racing up buildings like rockets! His battle cry? "Every generation must build its own city" — zero nostalgia, pure dynamic motion!',
        'Second up — 1917 Holland: De Stijl! While Sant’Elia dreamed of roaring futuristic cities, Theo van Doesburg, Piet Mondrian, and Gerrit Rietveld boiled space down to floating primary-colored planes and pure horizontal-vertical balance. At the 1924 Schröder House in Utrecht, Rietveld turned a Mondrian canvas into sliding upstairs walls and a corner window with zero corner pillar — while J. J. P. Oud gave Rotterdam the graphic Café de Unie facade.',
        'Third up — across the ocean in Chicago after the 1871 Great Fire! William Le Baron Jenney’s 1885 Home Insurance Building swapped thick masonry piers for a fireproofed steel skeleton, Elisha Otis’s elevator unlocked vertical height, and Louis Sullivan’s 1891 Wainwright Building and 1899 Carson Pirie Scott gave skyscrapers honest vertical proportions and wide Chicago Windows. Futurist dreams, De Stijl planes, and Chicago steel — three rebellions that built the modern skyline!'
      ]
    },
    'CH-10': {
      id: 'CH-10',
      cardId: 'ch-10',
      title: 'Lecture 10: Deutscher Werkbund, Fagus Factory & The Bauhaus',
      audioUrl: './assets/audio/hoa/CH-10.mp3?v=2',
      paras: [
        'Lecture Ten traces Germany’s journey from Victorian craft nostalgia straight to the world’s most famous design school: the Bauhaus!',
        'Act One starts in 1907 with the Deutscher Werkbund — founded by Hermann Muthesius — uniting artists and industrialists to raise the quality of German mass-produced goods! Watch Peter Behrens design the 1909 AEG Turbine Factory in Berlin like a sleek steel-and-glass temple for industry.',
        'Act Two brings in a young Walter Gropius collaborating with Adolf Meyer on the 1911 to 1913 Fagus Factory in Alfeld — a shoe-last factory with a jaw-dropping trick! Instead of heavy brick corners holding up the roof, Gropius pulled the structural columns back inside and wrapped a continuous three-storey steel-and-glass curtain wall right around completely dematerialized, transparent glass corners!',
        'Act Three: 1919 to 1933 — the Bauhaus itself! Nail the exact chronology so you never trip in an exam: in 1919 Weimar, Gropius’s manifesto originally called for uniting arts and crafts under architecture like a cathedral guild, launching the hands-on Vorkurs preliminary course with Itten, Moholy-Nagy, and Albers. Then in 1923, the school pivoted to mass production with the famous motto: "Art and Technology: A New Unity!"',
        'In 1925 to 1926, Gropius built the iconic Bauhaus Dessau campus on an asymmetrical Z-shaped pinwheel plan — separating the Prellerhaus student studios, the hovering Bridge admin wing, and the three-storey glass curtain-wall Workshop wing. Under Hannes Meyer in 1928 it turned fiercely social; under Mies van der Rohe in 1930 it refined minimalist steel-and-glass discipline until the Nazis forced its closure in 1933. Werkbund, Fagus, Bauhaus — one crystal-clear German evolution!'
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
    'ch-1':  { sid: '2-a',   label: 'Story Voice' },
    'ch-2':  { sid: '3-a',   label: 'Story Voice' },
    'ch-3':  { sid: '3-b',   label: 'Bungalow Full Story' },
    'ch-4':  { sid: '13-a',  label: 'Story Voice' },
    'ch-5':  { sid: '4-a',   label: 'Story Voice' },
    'ch-6':  { sid: '3-c',   label: 'Hill Stations Story' },
    'ch-7':  { sid: '5-a',   label: 'Story Voice' },
    'ch-8':  { sid: '6-a',   label: 'Story Voice' },
    'ch-9':  { sid: 'CH-09', label: 'Story Voice' },
    'ch-10': { sid: 'CH-10', label: 'Story Voice' },
    'ch-11': { sid: '10-a',  label: 'Story Voice' },
    'ch-12': { sid: '14-b',  label: 'Story Voice' },
    'ch-13': { sid: '12-a',  label: 'Story Voice' }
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

  function computeFracs(sid, paras) {
    var lengths = paras.map(function (p) { return Math.max(20, p.length + 22); });
    var total = lengths.reduce(function (a, b) { return a + b; }, 0);
    var acc = 0;
    FRACS[sid] = lengths.map(function (len) {
      var start = acc / total;
      acc += len;
      return start;
    });
  }

  Object.keys(EXTRA_STORIES).forEach(function (k) {
    STORIES[k] = EXTRA_STORIES[k];
    computeFracs(k, EXTRA_STORIES[k].paras);
  });

  function loadAllStories() {
    if (loadedPromise) return loadedPromise;
    loadedPromise = fetch('./assets/audio/hoa/sub-stories.json?v=20261209b')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        Object.keys(data).forEach(function (sid) {
          var item = data[sid];
          item.audioUrl = './assets/audio/hoa/sub/' + sid + '.mp3?v=20261209b';
          STORIES[sid] = item;
          computeFracs(sid, item.paras);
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
      highlightLine(0);
    });
    document.body.appendChild(audio);
    return audio;
  }

  function ensureBar() {
    if (bar) return bar;
    ensureAudio();
    bar = document.createElement('aside');
    bar.id = 'hoaStoryBar';
    bar.className = 'hoa-story-bar';
    bar.setAttribute('aria-label', 'HOA Full-Depth Story Narrator');
    bar.hidden = true;
    bar.innerHTML =
      '<div class="hsb-head">' +
        '<div class="hsb-title-wrap">' +
          '<span class="hsb-kicker">HOA Full-Depth Story Mode &middot; Zero Omissions</span>' +
          '<strong id="hsbTitle" class="hsb-title">Loading Story...</strong>' +
          '<span id="hsbCovers" class="hsb-covers"></span>' +
        '</div>' +
        '<div class="hsb-head-btns">' +
          '<button type="button" class="btn btn-sm" id="hsbToggleScript" title="Show/Hide Story Script">Script</button>' +
          '<button type="button" class="btn btn-sm" id="hsbClose" aria-label="Close Story Player">&times;</button>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-progress-wrap">' +
        '<input type="range" id="hsbSeek" class="hsb-seek" min="0" max="1000" value="0" aria-label="Seek story audio">' +
        '<span id="hsbTime" class="hsb-time">0:00 / 0:00</span>' +
      '</div>' +
      '<div id="hsbScript" class="hsb-script"></div>' +
      '<div class="hsb-controls">' +
        '<div class="hsb-btns">' +
          '<button type="button" class="btn btn-sm" id="hsbPrev" title="Previous Sub-Question Story">&laquo; Prev</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="hsbPlayPause">Play</button>' +
          '<button type="button" class="btn btn-sm" id="hsbStop">Stop</button>' +
          '<button type="button" class="btn btn-sm" id="hsbNext" title="Next Sub-Question Story">Next &raquo;</button>' +
        '</div>' +
        '<div class="hsb-opts">' +
          '<label class="hsb-label">Speed <select id="hsbSpeed" class="hsb-select">' +
            '<option value="0.9">0.9&times;</option>' +
            '<option value="1" selected>1.0&times;</option>' +
            '<option value="1.15">1.15&times;</option>' +
            '<option value="1.35">1.35&times;</option>' +
          '</select></label>' +
          '<label class="hsb-label"><input type="checkbox" id="hsbAuto" checked> Auto-next</label>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    bar.querySelector('#hsbClose').addEventListener('click', function () {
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

  function highlightLine(idx) {
    if (!bar) return;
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
        highlightLine(activeIdx);
      }
    }
  }

  function renderScript() {
    if (!bar || !state.sid || !STORIES[state.sid]) return;
    var s = STORIES[state.sid];
    bar.querySelector('#hsbTitle').textContent = state.sid + ' · ' + s.title;
    var cov = bar.querySelector('#hsbCovers');
    var trackIdx = ORDER.indexOf(state.sid);
    var trackStr = trackIdx >= 0 ? ('Track ' + (trackIdx + 1) + ' / ' + ORDER.length + ' · ') : '';
    if (cov) cov.textContent = trackStr + (s.cardId ? s.cardId.toUpperCase() + ' · ' : '') + s.paras.length + ' segments';
    var box = bar.querySelector('#hsbScript');
    box.hidden = !state.showScript;
    box.innerHTML = s.paras.map(function (para, i) {
      var cls = i === state.segIdx ? 'hsb-line is-active' : 'hsb-line';
      return '<p class="' + cls + '" data-seg="' + i + '">' + para + '</p>';
    }).join('');
    box.querySelectorAll('.hsb-line').forEach(function (el) {
      el.addEventListener('click', function () {
        var idx = parseInt(el.getAttribute('data-seg'), 10);
        if (!audio || !state.sid) return;
        state.segIdx = idx;
        highlightLine(idx);
        if (isFinite(audio.duration) && audio.duration > 0 && FRACS[state.sid]) {
          audio.currentTime = FRACS[state.sid][idx] * audio.duration;
        }
        audio.playbackRate = state.rate;
        audio.play().catch(function () {});
      });
    });
  }

  function updateButtons() {
    var isPlaying = !!(audio && !audio.paused && !audio.ended && state.sid);
    if (bar) {
      var pp = bar.querySelector('#hsbPlayPause');
      pp.textContent = isPlaying ? 'Pause' : 'Play';
    }
    document.querySelectorAll('.hoa-story-btn').forEach(function (btn) {
      var sid = btn.getAttribute('data-story-sid');
      var baseLabel = btn.getAttribute('data-base-label') || 'Story Voice';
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
    highlightLine(0);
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
    btn.title = titleText || ('Listen to ' + sid + ' full story');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      ensureAudio();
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

    // Preload sub-stories.json silently in background
    loadAllStories();

    // 1. Inject Story Voice button right inside every sub-question <h4> (1-a .. 14-c)
    document.querySelectorAll('#pyqBank h4, #questionBankPart h4').forEach(function (h4) {
      var txt = (h4.textContent || '').trim();
      var m = txt.match(/^(\d+-[a-z])\s*[—–-]/);
      if (!m) return;
      var sid = m[1];
      if (h4.querySelector('.sub-story-btn')) return;
      h4.appendChild(makeStoryBtn(sid, 'Story (' + sid + ')', 'Listen to full-depth story for ' + sid, 'sub-story-btn'));
    });

    // 2. Inject Story Voice button on Part II PYQ cards (.q-actions) & Part III QB cards (.q-head)
    Object.keys(CARD_FIRST_MAP).forEach(function (cid) {
      var card = document.getElementById(cid);
      if (!card) return;
      var sid = CARD_FIRST_MAP[cid];
      var actions = card.querySelector('.q-actions');
      if (actions && !actions.querySelector('.hoa-story-btn')) {
        actions.insertBefore(
          makeStoryBtn(sid, 'Story Voice (' + sid + ')', 'Start full-depth story from ' + sid, ''),
          actions.firstChild
        );
      } else if (!actions) {
        var head = card.querySelector('.q-head');
        if (head && !head.querySelector('.hoa-story-btn')) {
          head.appendChild(makeStoryBtn(sid, 'Story Voice (' + sid + ')', 'Listen to full-depth story for ' + sid, 'qb-story-btn'));
        }
      }
    });

    // 3. Inject Story Voice button on Part I Syllabus Chapters (ch-1 .. ch-13)
    Object.keys(CHAPTER_MAP).forEach(function (cid) {
      var ch = document.getElementById(cid);
      if (!ch) return;
      var head = ch.querySelector('.chapter-head');
      if (!head || head.querySelector('.hoa-story-btn')) return;
      var cfg = CHAPTER_MAP[cid];
      head.appendChild(makeStoryBtn(cfg.sid, cfg.label, 'Listen to full-depth lecture story', 'ch-story-btn'));
    });

    // 4. Topbar global Story Mode button
    var topActions = document.querySelector('.topbar-actions');
    if (topActions && !document.getElementById('hoaStoryAllBtn')) {
      var topBtn = document.createElement('button');
      topBtn.id = 'hoaStoryAllBtn';
      topBtn.type = 'button';
      topBtn.className = 'btn btn-sm';
      topBtn.innerHTML = '&#127911; Full Stories (39)';
      topBtn.title = 'Listen to all 39 full-depth HOA sub-question & lecture stories';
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
