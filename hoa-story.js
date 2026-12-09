(function () {
  'use strict';

  var STORIES = {
    'HOA-Q01': {
      title: '1. Ten Landmarks That Rewired Architecture (1874–1989)',
      text: [
        'Picture this question as a world tour across a single century of architectural revolution, jumping from Victorian Bombay and Madras straight to Dutch modernism and Japanese minimalism.',
        'Our first stop is 1874 Bombay. George Gilbert Scott designs the University Convocation Hall in crisp Porbandar limestone, bringing thirteenth-century French Gothic apses and rose windows to the Arabian Sea.',
        'That very same year in Madras, Robert Fellowes Chisholm is building the Senate House, fusing a grand Byzantine hall with Mughal onion domes and polychrome stone bands, launching the Indo-Saracenic wave.',
        'Move north to Jaipur in 1876, where Samuel Swinton Jacob crowns the Albert Hall Museum with Rajput chhatris and bangaldar roofs in local sandstone. Then travel south to Mysore in 1897, where Henry Irwin rebuilds Amba Vilas Palace with Hoysala and Mughal cusped arches alongside a cast-iron Durbar colonnade.',
        'In 1906 Calcutta, William Emerson designs the white Makrana marble Victoria Memorial: an Italian Renaissance composition crowned with graceful Mughal chhatris.',
        'Now leap to Europe! In 1911 Germany, Walter Gropius and Adolf Meyer strip away corner masonry piers at the Fagus Factory, wrapping a steel-and-glass curtain wall right around the building corners.',
        'In 1924 Utrecht, Gerrit Rietveld turns a Mondrian painting into a living house, the Schröder House, complete with sliding upper partitions and primary-colored planes.',
        'In 1935 Pennsylvania, Frank Lloyd Wright cantilevers reinforced-concrete floor slabs directly over a roaring Bear Run waterfall at Fallingwater.',
        'Fast-forward to 1982 Oregon, where Michael Graves rebels against cold modernism with the Portland Building, slapping an oversized terracotta keystone and polychrome pilasters onto a civic block.',
        'And finally, 1989 Japan. Tadao Ando pours silk-smooth, board-formed concrete for the Church of the Light, slicing a razor-sharp cross of daylight straight through the altar wall. Ten landmarks, one unforgettable arc from empire to modernism to poetry.'
      ]
    },
    'HOA-Q02': {
      title: '2. Iron, Glass & Concrete: How Factories Changed Space',
      text: [
        'Before the Industrial Revolution, architecture obeyed gravity through thick stone and brick walls. Then coal, steam, and iron tore the rulebook in half.',
        'First came cast iron, strong in compression and cast into slender columns inside textile mills. Next came wrought and puddled iron, tough in tension and able to bridge huge spans without a forest of columns. Finally came Bessemer steel and reinforced concrete.',
        'Why did this matter? Because the nineteenth century needed brand-new building types that had never existed before: smoky railway train sheds, tropical botanical conservatories, and colossal world exhibition halls.',
        'Watch what happened at St. Pancras Station in London in 1868. Engineer William Henry Barlow spanned seventy-three meters in a single pointed wrought-iron arch, with tie-rods hidden beneath the tracks, while George Gilbert Scott wrapped the street front in a Neo-Gothic hotel. Pure engineering at the back, dramatic theatre at the front!',
        'Meanwhile, in 1844 Kew Gardens, Decimus Burton and Richard Turner bent wrought-iron ship-deck beams into the luminous Kew Palm House. And Joseph Paxton, building on his earlier Great Conservatory at Chatsworth, shocked the world in 1851 with the Crystal Palace: a kit-of-parts glass-and-iron palace assembled in just nine months in Hyde Park.',
        'In 1889 Paris, two titans stunned the world. Gustave Eiffel stacked eighteen thousand prefabricated pieces of puddled iron three hundred meters into the sky, while Dutert and Contamin’s Galerie des Machines spanned one hundred and fifteen meters on three-hinged iron arches.',
        'And by 1903 in Paris, Auguste Perret exposed a structural reinforced-concrete frame at 25 bis Rue Franklin, proving concrete wasn’t just a hidden filler, but a proud architectural language of its own.'
      ]
    },
    'HOA-Q03': {
      title: '3. How the British Spatially Divided Colonial India',
      text: [
        'To understand colonial Indian cities, don’t just look at pretty facades. Look at a map of power, climate, and fear.',
        'After the 1857 uprising, the British redesigned urban India around spatial separation. Every major town split into two worlds: the dense, organic Native Town, and the spacious, geometric British enclaves known as the Cantonment and the Civil Lines.',
        'The Cantonment was the military city, laid out with straight parade grounds, barracks, and wide open buffers, creating a sanitary and defensive cordon separating troops from the old town.',
        'Next door sat the Civil Lines for judges, collectors, and administrators, defined by broad tree-lined avenues and sprawling walled compounds.',
        'Inside each compound sat the Indian Bungalow. Born from the rural Bengali bangla hut with its bent thatch roof and shaded porch, the British hybridized it into a raised-plinth pavilion wrapped in deep verandahs, high ceilings, clerestory vents, and detached rear servant quarters, turning domestic space into both a climate machine and a social hierarchy.',
        'And when the North Indian plains baked at forty-five degrees every summer, the Raj packed up its files and climbed into the Himalayas and Nilgiris, creating Hill Stations like Shimla, Ooty, and Darjeeling.',
        'Look at Shimla’s vertical social ladder. Up on the sunlit Ridge and Upper Mall sat Viceregal Lodge, Christ Church, and Tudor-style cottages. Tucked down the steeper slopes sat the crowded Lower Bazaar serving the hill capital. Topography itself became colonial architecture.'
      ]
    },
    'HOA-Q04': {
      title: '4. Bombay: "Urbs Prima in Indis" & Victorian Gothic',
      text: [
        'Imagine seven marshy fishing islands on India’s west coast, stitched together by reclamation causeways like Hornby Vellard, suddenly catapulted into global wealth.',
        'Two events changed Bombay forever. The American Civil War of 1861 cut off Southern cotton to Lancashire, sending cotton fortunes flooding into Bombay. Then the Suez Canal opened in 1869, making Bombay India’s front door to Europe.',
        'Governor Sir Bartle Frere tore down the cramped Fort walls in the 1860s and lined the open Oval Maidan with a breathtaking skyline of High Victorian Gothic civic buildings, proudly reflected in Bombay’s 1877 motto, Urbs Prima in Indis, meaning First City in India, inscribed on F. W. Stevens’s Municipal Corporation building.',
        'Why Gothic in tropical Bombay? Because Venetian Gothic brought deep shaded arcades, lancet windows for sea breezes, steep pitched roofs for the heavy monsoon, and polychrome local basalt and Porbandar stone.',
        'Look at the Rajabai Clock Tower, designed by Sir George Gilbert Scott and built between 1869 and 1878. Rising eighty-five meters tall, it blends Venetian Gothic spires with twenty-four carved statues of Indian communities, funded by broker Premchand Roychand.',
        'And crowning the ensemble is Victoria Terminus, now CSMT, designed by Frederick William Stevens between 1878 and 1888. Behind its grand central masonry dome and pointed arches, students from the Sir J. J. School of Art carved peacocks, monkeys, lions, and tropical foliage, turning a British railway palace into a masterpiece of Bombay craftsmanship.'
      ]
    },
    'HOA-Q05': {
      title: '5. Indo-Saracenic Architecture & The Senate House, Madras',
      text: [
        'In the late nineteenth century, British architects in India faced an identity crisis. Should imperial buildings look purely European, Classical or Gothic, or should the Raj wear an Indian architectural crown to look like the rightful heir to the Mughals?',
        'Out of that political debate came Indo-Saracenic architecture, roughly between 1870 and 1915. Think of it as an architectural marriage of convenience: modern British structural engineering, steel trusses, and institutional plans for courthouses, colleges, and museums, clothed in a curated vocabulary of Mughal bulbous domes, cusped arches, chhatris, and Rajput jharokhas.',
        'It wasn’t one rigid recipe; it changed by region and architect. Robert Fellowes Chisholm in Madras leaned toward Byzantine massing and Travancore timber roofs. Samuel Swinton Jacob in Jaipur documented Rajput stone craft in his Jeypore Portfolio. And Henry Irwin blended Mughal and Hoysala details at Mysore Palace.',
        'The purest early manifesto is Chisholm’s Senate House at the University of Madras, built in the 1870s. Imagine a grand Byzantine-proportioned Convocation Hall raised on a high plinth, wrapped in deep shaded verandahs to block the Chennai glare, and topped at its four corners by polychrome onion-domed towers with stained-glass clerestories.',
        'For the British, Indo-Saracenic architecture projected benevolent imperial continuity. For Indian craftsmen, it kept traditional stone-carving guilds alive inside modern public monuments.'
      ]
    },
    'HOA-Q06': {
      title: '6. Imperial New Delhi (1911): Lutyens, Baker & Raisina Hill',
      text: [
        'December 1911. King George V shocks the empire at the Delhi Durbar by announcing that India’s capital will move from revolutionary Calcutta to historic Delhi, a city of seven ancient empires.',
        'Edwin Lutyens and Herbert Baker were handed a clear mandate: build an imperial city for eternity. Lutyens laid out a sweeping Garden City geometric web across Raisina Hill, structured around a grand three-kilometer ceremonial axis, Kingsway, today’s Kartavya Path, linking the Viceroy’s House all the way to the War Memorial Arch, India Gate.',
        'Notice the spatial hierarchy. Lutyens placed the Viceroy’s House, now Rashtrapati Bhavan, atop Raisina Hill, while Baker designed the twin Secretariat blocks flanking the approach. Famous drama followed: Baker’s steeper incline meant the Viceroy’s dome partially disappeared from view as you walked up Kingsway, a visual betrayal Lutyens bitterly called his "Bakerloo"!',
        'Inside Rashtrapati Bhavan, Lutyens refused to copy superficial Mughal arches. Instead, he merged Classical monumental symmetry with deep Indian climatic intelligence: red and cream Dholpur sandstone, wide stone chhajjas for monsoon shade, rooftop chhatris, and a massive copper-clad central dome inspired directly by the Great Stupa at Sanchi.',
        'Even his columns invented the Delhi Order, replacing Greek acanthus leaves with carved Indian temple bells, because, as Lutyens joked, stone bells never ring to announce the fall of an empire.'
      ]
    },
    'HOA-Q07': {
      title: '7. De Stijl: Turning Painting into Living Architecture',
      text: [
        'World War One is raging across Europe in 1917. Neutral Holland becomes a sanctuary for artists disgusted by nationalism and nostalgic ornament. In Leiden, Theo van Doesburg launches a tiny journal called De Stijl, meaning The Style, joined by theorist-painter Piet Mondrian and architect Gerrit Rietveld.',
        'Mondrian’s philosophy, Neoplasticism, asked a radical question: what if you stripped art down to pure universal truth? Only straight horizontal and vertical lines, asymmetrical balance, and the three primary colors, red, blue, and yellow, anchored by white, grey, and black.',
        'Now, how do you turn a flat Mondrian canvas into a three-dimensional house? Enter Gerrit Rietveld in 1924 with the Schröder House in Utrecht.',
        'Instead of a traditional brick box with punched windows, Rietveld exploded the house into floating stucco planes, thin steel lines, and bold primary-colored railings. When you open the famous corner window, the corner pillar literally vanishes, letting inside and outside flow together!',
        'Even better, the entire upper floor has no fixed walls. With sliding wooden partitions, Mrs. Schröder could transform one huge open daytime loft into separate bedrooms at night.',
        'Along with J. J. P. Oud’s graphic Café de Unie facade in Rotterdam, De Stijl proved that modern space didn’t have to be a heavy box. It could be dynamic, weightless, and transformable.'
      ]
    },
    'HOA-Q08': {
      title: '8. Bauhaus (1919–1933) & "Form Follows Function"',
      text: [
        'Picture Germany right after World War One, defeated, bankrupt, searching for a new democratic future. In 1919, Walter Gropius merges Weimar’s art academy and craft school into one bold experiment: the Bauhaus.',
        'Be careful with the exam trap here! In 1919, Gropius’s first manifesto didn’t worship factories yet. It called for a medieval-style guild uniting all arts and crafts under architecture. Only around 1923 did the Bauhaus pivot toward industry with the famous slogan: Art and Technology, a New Unity.',
        'Every student started in the Vorkurs, the preliminary course taught by Itten, Moholy-Nagy, and Albers, unlearning academic copying to master raw wood, metal, glass, and color, before pairing an artist-master with a craft-master in workshops.',
        'When conservative politics forced the school out of Weimar in 1925, Gropius designed the iconic Bauhaus Dessau building: an asymmetrical pinwheel of three wings, classrooms, studios, and the famous three-storey glass curtain-wall workshop wing suspended across an iron-and-concrete frame.',
        'Under Hannes Meyer, the school turned fiercely social and scientific. Under Mies van der Rohe in Berlin, it refined steel-and-glass discipline until the Nazis shut it down in 1933.',
        'And remember Louis Sullivan’s 1896 Chicago School maxim, Form Follows Function. While Sullivan meant a skyscraper’s facade should express its internal steel frame and human purpose, the Bauhaus turned that idea into a global design revolution for everything from tubular steel chairs to mass housing.'
      ]
    },
    'HOA-Q09': {
      title: '9. Le Corbusier: From Maison Dom-Ino to Villa Savoye',
      text: [
        'If one diagram unlocked twentieth-century architecture, it was Le Corbusier’s 1914 Maison Dom-Ino sketch, drawn during wartime devastation as a fast housing prototype.',
        'Imagine three flat reinforced-concrete slabs stacked on six slender columns, connected by a single staircase, with zero load-bearing walls. That single skeleton set architecture free from stone masonry.',
        'Twelve years later, Corbusier turned that skeleton into a manifesto: his Five Points of Architecture, perfected between 1928 and 1931 in the Villa Savoye at Poissy, outside Paris.',
        'Walk through the Five Points like a story. First, Pilotis lift the white living box off the damp meadow, giving the ground back to cars turning in a wide curve matching the Savoye family’s automobile.',
        'Second, because columns carry the weight, interior walls can curve wherever you want: the Free Plan. Third, exterior walls hang like a skin: the Free Facade. Fourth, continuous horizontal Ribbon Windows bathe every room in even daylight.',
        'Fifth, instead of a pitched attic roof, Corbusier places a sunlit Roof Garden on top.',
        'Connecting all three levels is a gentle central ramp, the architectural promenade, turning a simple weekend house into what Corbusier called a machine for living in.'
      ]
    },
    'HOA-Q10': {
      title: '10. Frank Lloyd Wright: Fallingwater & Organic Architecture',
      text: [
        'When Edgar Kaufmann asked Frank Lloyd Wright for a weekend cabin overlooking a waterfall in rural Pennsylvania, he expected to sit on the opposite bank looking at the falls. Wright had a much bolder idea. "I want you to live with the waterfall," he said, "not just look at it."',
        'Built between 1935 and 1939, Fallingwater is the supreme triumph of Organic Architecture, not because it looks like a leaf, but because building, material, site, and human experience grow together as one living organism.',
        'Look at how it works structurally. Wright anchored a rugged vertical hearth and core of local Pottsville sandstone straight into the rocky cliffside. From that stone anchor, he thrust dramatic, ochre-toned reinforced-concrete floor slabs forward as bold horizontal cantilevers directly over the roaring Bear Run stream.',
        'Inside, natural rock boulders actually poke through the waxed stone floor around the fireplace, corner-less glass frames dissolve the boundary between living room and forest, and a suspended stairway drops straight down to touch the water.',
        'Even its later structural strengthening, with post-tensioning cables added in 2002 to halt cantilever sag, proves how audacious Wright’s engineering vision was back in 1936.'
      ]
    },
    'HOA-Q11': {
      title: '11. Louis I. Kahn: Silence, Light & Served vs. Servant Spaces',
      text: [
        'By the 1950s, glass-and-steel boxes were starting to feel weightless and anonymous. Enter Louis I. Kahn, an architect who asked a timeless question: "What does a brick want to be?"',
        'Kahn believed architecture begins in silence and becomes real only when light touches structure. To protect the serene dignity of major rooms, he invented one of modern architecture’s clearest spatial rules: Served versus Servant spaces.',
        'Think of Served spaces as the main rooms where people think, read, worship, or experiment: classrooms, reading halls, and laboratories. Servant spaces are the mechanical shafts, staircases, restrooms, ducts, and structural piers that keep those rooms alive without cluttering them.',
        'Look at the Richards Medical Research Laboratories in Philadelphia, 1957. Kahn pushed all exhaust ducts and stairs out into tall brick service towers, leaving the glass laboratory studios pure and column-free.',
        'Then look at India: IIM Ahmedabad, built from 1962 to 1974! Here Kahn fused monumental red hand-made brick arches and concrete ties with deep shaded corridors, diagonal light courts, and circular cutouts that tame Gujarat’s fierce summer sun. Pure geometry, deep shadow, and unforgettable permanence.'
      ]
    },
    'HOA-Q12': {
      title: '12. The Crisis of Modernism, Post-Modernism & Critical Regionalism',
      text: [
        'At 3:32 PM on July 15, 1972, dynamite brought down the Pruitt-Igoe housing towers in St. Louis, a moment critic Charles Jencks famously declared the day Modern Architecture died.',
        'Wait, be sharp in your exam! Architectural historian Katharine Bristol later showed in The Pruitt-Igoe Myth that the demolition wasn’t proof that flat roofs failed on their own. It was a tragedy of underfunded public housing, maintenance collapse, poverty, and segregation. Still, Pruitt-Igoe became the powerful symbol of Modernism’s crisis: sterile mega-blocks, placelessness, and top-down arrogance.',
        'Two very different rebellions answered that crisis. First came Post-Modernism. In 1966, Robert Venturi published Complexity and Contradiction in Architecture, arguing for ambiguity and the both-and richness of history, famously quipping "Less is a bore" against Mies’s "Less is more." In 1972, Venturi, Denise Scott Brown, and Steven Izenour wrote Learning from Las Vegas. Soon Philip Johnson crowned the AT&T Building with a Chippendale pediment, and Michael Graves painted classical keystones onto the Portland Building.',
        'Second came a deeper alternative defined by Kenneth Frampton in 1983: Critical Regionalism. Instead of slapping fake historical domes on glass towers, Critical Regionalism uses modern technology while grounding architecture in local climate, topography, light, and craft, never nostalgic pastiche.',
        'Think of Charles Correa’s Jawahar Kala Kendra in Jaipur, reimagining the nine-square Navagraha mandala in red sandstone; B. V. Doshi’s Sangath studio in Ahmedabad with its vaulted earth-bermed roofs; and Tadao Ando’s Church of the Light. Universal modernism, rooted back into place.'
      ]
    }
  };

  var ORDER = [
    'HOA-Q01', 'HOA-Q02', 'HOA-Q03', 'HOA-Q04', 'HOA-Q05', 'HOA-Q06',
    'HOA-Q07', 'HOA-Q08', 'HOA-Q09', 'HOA-Q10', 'HOA-Q11', 'HOA-Q12'
  ];

  // Precompute normalized cumulative paragraph boundaries (0..1) for smooth script sync
  var FRACS = {};
  ORDER.forEach(function (qid) {
    var paras = STORIES[qid].text;
    var lengths = paras.map(function (p) { return Math.max(20, p.length + 18); });
    var total = lengths.reduce(function (a, b) { return a + b; }, 0);
    var acc = 0;
    FRACS[qid] = lengths.map(function (len) {
      var start = acc / total;
      acc += len;
      return start;
    });
  });

  var state = {
    qid: null,
    segIdx: 0,
    rate: 1.0,
    autoNext: true,
    showScript: true
  };

  var bar = null;
  var audio = null;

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
      if (state.autoNext && state.qid) {
        var cur = ORDER.indexOf(state.qid);
        if (cur >= 0 && cur + 1 < ORDER.length) {
          scrollAndPlay(ORDER[cur + 1]);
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
    bar.setAttribute('aria-label', 'HOA Story Narrator');
    bar.hidden = true;
    bar.innerHTML =
      '<div class="hsb-head">' +
        '<div class="hsb-title-wrap">' +
          '<span class="hsb-kicker">HOA Story Narrator &middot; Studio Neural Voice</span>' +
          '<strong id="hsbTitle" class="hsb-title">Select a PYQ Story</strong>' +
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
          '<button type="button" class="btn btn-sm" id="hsbPrev" title="Previous Story">&laquo; Prev</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="hsbPlayPause">Play</button>' +
          '<button type="button" class="btn btn-sm" id="hsbStop">Stop</button>' +
          '<button type="button" class="btn btn-sm" id="hsbNext" title="Next Story">Next &raquo;</button>' +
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
      if (!state.qid) {
        playStory('HOA-Q01');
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
      var idx = ORDER.indexOf(state.qid);
      var prevId = ORDER[(idx - 1 + ORDER.length) % ORDER.length];
      scrollAndPlay(prevId);
    });
    bar.querySelector('#hsbNext').addEventListener('click', function () {
      var idx = ORDER.indexOf(state.qid);
      var nextId = ORDER[(idx + 1) % ORDER.length];
      scrollAndPlay(nextId);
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
    if (!bar || !audio || !state.qid) return;
    var dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    var cur = audio.currentTime || 0;
    var seek = bar.querySelector('#hsbSeek');
    var timeEl = bar.querySelector('#hsbTime');
    if (seek && dur > 0) seek.value = Math.round((cur / dur) * 1000);
    if (timeEl) timeEl.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);

    if (dur > 0 && FRACS[state.qid]) {
      var frac = cur / dur;
      var fracs = FRACS[state.qid];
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
    if (!bar || !state.qid || !STORIES[state.qid]) return;
    var s = STORIES[state.qid];
    bar.querySelector('#hsbTitle').textContent = state.qid + ' · ' + s.title;
    var box = bar.querySelector('#hsbScript');
    box.hidden = !state.showScript;
    box.innerHTML = s.text.map(function (para, i) {
      var cls = i === state.segIdx ? 'hsb-line is-active' : 'hsb-line';
      return '<p class="' + cls + '" data-seg="' + i + '">' + para + '</p>';
    }).join('');
    box.querySelectorAll('.hsb-line').forEach(function (el) {
      el.addEventListener('click', function () {
        var idx = parseInt(el.getAttribute('data-seg'), 10);
        if (!audio || !state.qid) return;
        state.segIdx = idx;
        highlightLine(idx);
        if (isFinite(audio.duration) && audio.duration > 0 && FRACS[state.qid]) {
          audio.currentTime = FRACS[state.qid][idx] * audio.duration;
        }
        audio.playbackRate = state.rate;
        audio.play().catch(function () {});
      });
    });
  }

  function updateButtons() {
    var isPlaying = !!(audio && !audio.paused && !audio.ended && state.qid);
    if (bar) {
      var pp = bar.querySelector('#hsbPlayPause');
      pp.textContent = isPlaying ? 'Pause' : 'Play';
    }
    document.querySelectorAll('.hoa-story-btn').forEach(function (btn) {
      var qid = btn.getAttribute('data-story-qid');
      var isThis = isPlaying && state.qid === qid;
      btn.classList.toggle('is-speaking', isThis);
      btn.innerHTML = isThis ? '&#128266; Playing Story' : '&#128214; Story Voice';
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

  function playStory(qid) {
    if (!STORIES[qid]) return;
    ensureBar();
    bar.hidden = false;
    var changed = state.qid !== qid;
    state.qid = qid;
    if (changed) {
      state.segIdx = 0;
      renderScript();
      audio.src = './assets/audio/hoa/' + qid + '.mp3';
      audio.load();
    }
    audio.playbackRate = state.rate;
    audio.play().catch(function () {});
    updateButtons();
  }

  function scrollAndPlay(qid) {
    var card = document.getElementById(qid);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    playStory(qid);
  }

  function initHoaStories() {
    if (!document.getElementById('HOA-Q01')) return;

    ORDER.forEach(function (qid) {
      var card = document.getElementById(qid);
      if (!card) return;
      var actions = card.querySelector('.q-actions');
      if (!actions || actions.querySelector('.hoa-story-btn')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm hoa-story-btn';
      btn.setAttribute('data-story-qid', qid);
      btn.innerHTML = '&#128214; Story Voice';
      btn.title = 'Listen to this answer narrated as a story';
      btn.addEventListener('click', function () {
        ensureAudio();
        if (state.qid === qid && !audio.paused) {
          audio.pause();
        } else if (state.qid === qid && audio.paused && audio.src) {
          audio.playbackRate = state.rate;
          audio.play().catch(function () {});
        } else {
          playStory(qid);
        }
      });
      actions.insertBefore(btn, actions.firstChild);
    });

    var topActions = document.querySelector('.topbar-actions');
    if (topActions && !document.getElementById('hoaStoryAllBtn')) {
      var topBtn = document.createElement('button');
      topBtn.id = 'hoaStoryAllBtn';
      topBtn.type = 'button';
      topBtn.className = 'btn btn-sm';
      topBtn.innerHTML = '&#127911; Story Mode';
      topBtn.title = 'Listen to HOA PYQ answers explained like stories';
      topBtn.addEventListener('click', function () {
        ensureBar();
        if (bar.hidden) {
          playStory(state.qid || 'HOA-Q01');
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
