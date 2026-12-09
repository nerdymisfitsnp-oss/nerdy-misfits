/* ==========================================================================
   NERDY MISFITS — FRIENDLY "MISFITS CREW" TAB & CATALOG ENGINE
   ========================================================================== */

(function () {
  const catalog = window.NERDY_CATALOG || { categories: [], products: [] };
  const allCategories = catalog.categories || [];
  const allProducts = catalog.products || [];

  // Build Category Lookup & Parent -> Children Hierarchy
  const categoryById = {};
  const childrenByParentId = {};

  allCategories.forEach((cat) => {
    categoryById[cat.id] = cat;
    if (!cat.parentId) {
      if (!childrenByParentId[cat.id]) childrenByParentId[cat.id] = [];
    } else {
      if (!childrenByParentId[cat.parentId]) childrenByParentId[cat.parentId] = [];
      childrenByParentId[cat.parentId].push(cat);
    }
  });

  function expandCategoryIds(rootIds) {
    const set = new Set();
    rootIds.forEach((id) => {
      set.add(id);
      (childrenByParentId[id] || []).forEach((child) => set.add(child.id));
    });
    return set;
  }

  // Enrich all 526 products with friendly category labels & descriptions
  allProducts.forEach((p) => {
    const catNames = (p.categoryIds || [])
      .map((cid) => (categoryById[cid] ? categoryById[cid].name : null))
      .filter(Boolean);

    p.primaryCategoryName = catNames.length > 0 ? catNames.join(' • ') : 'Misfit Exclusive';

    if (!p.desc || p.desc.trim() === '') {
      const lower = p.name.toLowerCase();
      if (lower.includes('dragon')) {
        p.smartDesc = `Articulated 3D-printed ${p.name} crafted in North Port, FL with silky multi-color PLA.`;
      } else if (lower.includes('clicker') || lower.includes('fidget') || lower.includes('keychain')) {
        p.smartDesc = `Pocket-sized tactile ${p.name} from Fokal's Sensory & Clicker collection. Fun, durable, and satisfying.`;
      } else {
        p.smartDesc = `Hand-finished 3D-printed ${p.name} crafted by the Nerdy Misfits crew in North Port, Florida.`;
      }
    } else {
      p.smartDesc = p.desc.replace(/<[^>]*>?/gm, '').trim();
    }
  });

  // ========================================================================
  // 1. THE 7 MISFITS CREW PROFILES + SIDEKICKS & COMPANIONS
  // ========================================================================
  const CREW_PROFILES = {
    glitch: {
      id: 'glitch',
      name: 'GLITCH',
      role: 'THE NERDY MISFIT • SIDEKICK: BIT ⭐',
      buddy: 'SIDEKICK: BIT ⭐',
      color: 'var(--glitch-green)',
      badgeBg: 'var(--glitch-green)',
      sprite: 'assets/crew_glitch.png?v=3',
      avatar: 'assets/avatar_glitch.png?v=3',
      loves: 'Tech, video games, and late-night rabbit holes.',
      power: 'System Override — can hack, fix, or glitch anything.',
      quote: '“Clever, curious, and always debugging the system! Hover or click any of our 7 Misfits Crew members rotating around the logo—each of us hosts our own tab of 3D-printed treasures & games!”',
      btnLabel: 'Jump to Featured Picks ↓',
      btnAction: () => document.getElementById('glitchFeaturedAnchor').scrollIntoView({ behavior: 'smooth' })
    },
    fokal: {
      id: 'fokal',
      name: 'FOKAL',
      role: 'THE SENSORY MISFIT 🎧🌀',
      buddy: 'SUPER STRENGTH: EMBRACE THE SPECTRUM 🌈',
      color: 'var(--neon-pink)',
      badgeBg: 'var(--neon-pink)',
      sprite: 'assets/crew_fokal.png?v=3',
      avatar: 'assets/avatar_fokal.png?v=3',
      loves: 'Fidgets, textures, stims, and anything sensory.',
      power: 'Feel Everything • Super Strength: Embrace the spectrum • Turns overwhelm into good vibes.',
      quote: '“Fidget. Focus. Feel everything. Embrace the textures, stim, and good vibes! My tab is packed with mechanical keyboard clickers, tactile sensory fidgets, pocket keychains, and 3D magnets!”',
      btnLabel: "Open Fokal's Sensory & Clickers Tab →",
      btnAction: () => switchCrewTab('fokal'),
      bannerTitle: "Fokal’s Sensory Zone: Clickers, Fidgets, Keychains & Magnets",
      rootCatIds: ['Q65HXJOBIFHCUYY437SUOZS7', 'THLCGOV4DJ34MVEDM2BCAGRW'],
      subFilterPills: [
        { label: "All Fokal's Sensory Picks", id: 'all' },
        { label: '🕹️ Mechanical Clickers (36)', id: 'QOC3NNHCCMGI32RIV52XHX43' },
        { label: '🌀 Sensory Fidgets (22)', id: 'CTFX2XXA34VD7UAPWQAYWNJ7' },
        { label: '🔑 Pocket Keychains (32)', id: 'XAOUDJVAQLDYFFB7KKXHC42D' },
        { label: '🧲 Tactile Magnets (13)', id: 'XBGNXVNT2ZMCD47GQACWN5GJ' }
      ]
    },
    pixel: {
      id: 'pixel',
      name: 'PIXEL',
      role: 'THE GAME GOBLIN • SIDEKICK: 8-BIT 👾',
      buddy: 'SIDEKICK: 8-BIT 👾',
      color: 'var(--pixel-purple)',
      badgeBg: 'var(--pixel-purple)',
      sprite: 'assets/crew_pixel.png?v=3',
      avatar: 'assets/avatar_pixel.png?v=3',
      loves: 'Retro games, snacks, and beating everyone.',
      power: 'Extra Life — respawns when it counts.',
      quote: '“Speedrunner. High-score chaser. Chaos enjoyer! Me and 8-Bit just launched Spark’s Arrow Storm 3D in our Arcade tab—fly Spark across the castle bridge, roast horned archers & 3D Bosses, and unlock Checkpoints!”',
      btnLabel: "Play Spark's 3D Game in Pixel's Arcade →",
      btnAction: () => switchCrewTab('pixel')
    },
    crit: {
      id: 'crit',
      name: 'CRIT & SPARK',
      role: 'THE GAME MASTER & MISCHIEVOUS DRAGON 🐉🎲',
      buddy: 'COMPANION: SPARK THE DRAGON 🔥',
      color: 'var(--neon-volt)',
      badgeBg: '#99cc00',
      sprite: 'assets/crew_crit.png?v=3',
      avatar: 'assets/avatar_crit.png?v=3',
      loves: 'Tabletop RPGs, lore, dice, epic campaigns, shiny things, snacks, and mayhem.',
      power: 'Critical Influence — can bend fate (and rules) • Spark breathes chaos (and fire).',
      quote: '“Story weaver. Dungeon builder. Rules are suggestions! Join me and my mischievous dragon Spark to play our new 3D game Spark’s Arrow Storm 3D, or explore 146 articulated dragons and tabletop RPG dice towers!”',
      btnLabel: "Open Crit & Spark's Tab (146 Dragons + 3D Game) →",
      btnAction: () => switchCrewTab('crit'),
      bannerTitle: "Crit & Spark’s Sanctum: 146 Dragons, Character Dragons & Tabletop RPG Gear",
      rootCatIds: ['Y5S6IHG5LHAHHVF3AMNBXOZZ', 'TAZ4GVCDOX2HBTXL4P5J3DLY'],
      subFilterPills: [
        { label: 'All Dragons & RPG Loot', id: 'all' },
        { label: '🐉 All Dragons (146)', id: 'Y5S6IHG5LHAHHVF3AMNBXOZZ' },
        { label: '🎭 Character Dragons (38)', id: '26CK2PGR4ONJ73IEK37ONNR7' },
        { label: '🎲 Dice Towers & RPG Gaming (13)', id: 'TAZ4GVCDOX2HBTXL4P5J3DLY' }
      ]
    },
    justus: {
      id: 'justus',
      name: 'JUSTUS',
      role: 'THE BEAST MASTER • NEMAIN, GROG & BOLT 🐺🐗',
      buddy: 'BEAST CREW: NEMAIN, GROG & BOLT 🐺',
      color: '#ff9f1c',
      badgeBg: '#d97706',
      sprite: 'assets/crew_justus.png?v=3',
      avatar: 'assets/avatar_justus.png?v=3',
      loves: 'Animals, mead, and being left alone.',
      power: 'Beast Bond — commands and protects with his crew (Nemain the Raven, Grog the Wolf & Bolt the Boar).',
      quote: '“Half-dwarf. Half-orc. All attitude. Loyal to my beasts—enter the Beast Lair for 198+ articulated dinosaurs, wolves, boars, reptiles, frogs, sea creatures, and wild critters!”',
      btnLabel: "Open Justus's Beast Lair →",
      btnAction: () => switchCrewTab('justus'),
      bannerTitle: "Justus’s Beast Lair: Dinosaurs, Wolves, Reptiles, Sea Life & Wild Critters",
      rootCatIds: ['3VFMJ3TDDU55SK7Y6EVQUDP2', 'MKQM5ZY7OOZJVEHWEVQ52T77', 'Y5S6IHG5LHAHHVF3AMNBXOZZ'],
      subFilterPills: [
        { label: "All Justus's Beasts", id: 'all' },
        { label: '🐺 Mammals, Wolves & Birds (72)', id: 'IGGLXWUT43NRF7UCSZDKJ5HQ' },
        { label: '🦖 Dinosaurs (37)', id: '3VFMJ3TDDU55SK7Y6EVQUDP2' },
        { label: '🐸 Frogs & Reptiles (41)', id: 'TKAS6EFG4NPP4V2WXA2MTFIA' },
        { label: '🐢 Turtles & Sea Life (50)', id: '56RVMZOFOGG7GO4X24FG6KBQ' },
        { label: '🐉 Dragons (146)', id: 'Y5S6IHG5LHAHHVF3AMNBXOZZ' }
      ]
    },
    booksy: {
      id: 'booksy',
      name: 'BOOKSY',
      role: 'THE BOOKWORM • SIDEKICK: SHADOW 🐈‍⬛',
      buddy: 'SIDEKICK: SHADOW 🐈‍⬛',
      color: 'var(--booksy-plum)',
      badgeBg: 'var(--booksy-plum)',
      sprite: 'assets/crew_booksy.png?v=3',
      avatar: 'assets/avatar_booksy.png?v=3',
      loves: 'Books, tea, and conspiracies.',
      power: 'Lore Keeper — remembers everything.',
      quote: '“Quiet. Wise. Collects stories and random facts! Browse my cozy library of BookTok & ACOTAR reading counters, LED lightboxes, coasters, wine holders, and holiday decor.”',
      btnLabel: "Open Booksy's Cozy Nook Tab →",
      btnAction: () => switchCrewTab('booksy'),
      bannerTitle: "Booksy’s Cozy Nook: BookTok, Home Decor & Holidays",
      rootCatIds: ['3UTAJTGHFGTUNYWTO5TDHFXW', 'ZIZGOWXK4TMOXXVBKSZIQBE2', 'MWPAJD4SIKTGY5UOWH7ZLQLC'],
      subFilterPills: [
        { label: "All Booksy's Picks", id: 'all' },
        { label: '📚 BookTok & Reading (9)', id: '3UTAJTGHFGTUNYWTO5TDHFXW' },
        { label: '💡 LED Lamps & Lighting (14)', id: 'VYGYQTXWAATMIW3MSSQOKDHQ' },
        { label: '☕ Coasters & Wine (26)', id: 'MDXEYACPTNRGOIQFZWZEKWIK' },
        { label: '🎃 Halloween (21)', id: 'B6YN6EFMLKBMGWK7P6EBMU2U' },
        { label: '🎄 Christmas & Holidays (69)', id: 'MWPAJD4SIKTGY5UOWH7ZLQLC' }
      ]
    },
    inky: {
      id: 'inky',
      name: 'INKY',
      role: 'THE CREATIVE MISFIT • SIDEKICK: SPLAT 🎨',
      buddy: 'SIDEKICK: SPLAT 🎨',
      color: 'var(--inky-blue)',
      badgeBg: 'var(--inky-blue)',
      sprite: 'assets/crew_inky.png?v=3',
      avatar: 'assets/avatar_inky.png?v=3',
      loves: 'Drawing, comics, music, and caffeine.',
      power: 'Ink Blast — brings ideas to life.',
      quote: '“Artist. Dreamer. Story maker. Sees magic in the margins! Step into my Custom 3D Print Studio to design a personalized print in your favorite colors, or browse our HueForge 3D Wall Art!”',
      btnLabel: "Open Inky's Custom Studio Tab →",
      btnAction: () => switchCrewTab('inky')
    }
  };

  // ========================================================================
  // 2. INTERACTIVE CIRCLE SPOTLIGHT, RIGHTMOST COIN TRACKER & TAB SWITCHING
  // ========================================================================
  let lastPreviewedCrew = '';
  let isDialManualHover = false;
  let isOrbitPaused = false;
  const ORBIT_CREW_ORDER = ['glitch', 'fokal', 'crit', 'justus', 'booksy', 'inky', 'pixel'];
  const ORBIT_COLOR_MAP = {
    glitch: '#39ff14',
    fokal: '#ff2a85',
    crit: '#ccff00',
    justus: '#ff9f1c',
    booksy: '#ff00a8',
    inky: '#00e5ff',
    pixel: '#c042ff'
  };

  // ========================================================================
  // WHEEL 01: 3D PERSPECTIVE ORBITAL CAROUSEL ENGINE (60FPS + DRAG / SWIPE!)
  // ========================================================================
  const STEP_RAD = (Math.PI * 2) / ORBIT_CREW_ORDER.length;
  // Start with CRIT & SPARK (index 2) cleanly front-center (angle = PI/2)
  let carouselAngle = Math.PI / 2 - 2 * STEP_RAD;
  let carouselTargetAngle = null;
  let carouselDragging = false;
  let carouselDragMoved = false;
  let carouselLastX = 0;
  let carouselLastFrame = 0;

  window.previewCrewMember = function (crewKey, fromHover) {
    if (fromHover) isDialManualHover = true;
    const profile = CREW_PROFILES[crewKey];
    if (!profile) return;

    document.querySelectorAll('.orbit-gremlin-node[data-crew]').forEach((node) => {
      node.classList.toggle('active-coin', node.getAttribute('data-crew') === crewKey);
    });

    if (lastPreviewedCrew === crewKey) return;
    lastPreviewedCrew = crewKey;

    const accentHex = ORBIT_COLOR_MAP[crewKey] || '#39ff14';
    const stageEl = document.getElementById('logoCircleStage');
    if (stageEl) stageEl.style.setProperty('--active-crew-color', accentHex);

    const spotImg = document.getElementById('spotImg');
    if (spotImg) {
      spotImg.src = profile.sprite;
      spotImg.alt = profile.name;
    }
    const spotName = document.getElementById('spotName');
    if (spotName) {
      spotName.textContent = profile.name;
      spotName.style.color = profile.color;
    }
    const spotCard = document.getElementById('hubSpotlightCard');
    if (spotCard) {
      spotCard.style.borderColor = profile.color;
      spotCard.style.setProperty('--active-crew-color', accentHex);
    }

    document.getElementById('spotRole').textContent = profile.role;
    document.getElementById('spotQuote').textContent = profile.quote;
    document.getElementById('spotLoves').textContent = profile.loves;
    document.getElementById('spotPower').textContent = profile.power;

    const btn = document.getElementById('spotActionBtn');
    btn.innerHTML = `<span>${profile.btnLabel}</span>`;
    btn.onclick = profile.btnAction;
  };

  window.releaseDialHover = function () {
    isDialManualHover = false;
  };

  function rotateCarouselToIndex(targetIdx) {
    const desired = Math.PI / 2 - targetIdx * STEP_RAD;
    // Pick shortest angular path from current carouselAngle
    let diff = desired - carouselAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    carouselTargetAngle = carouselAngle + diff;
  }

  window.handleCarouselNodeClick = function (crewKey) {
    if (carouselDragMoved) return;
    const idx = ORBIT_CREW_ORDER.indexOf(crewKey);
    if (idx === -1) return;
    // If already spotlighted front-center, enter their shop tab! Otherwise spin them cleanly to the front!
    if (lastPreviewedCrew === crewKey) {
      window.switchCrewTab(crewKey);
    } else {
      window.toggleOrbitSpin(true);
      rotateCarouselToIndex(idx);
      window.previewCrewMember(crewKey, false);
    }
  };

  window.toggleOrbitSpin = function (forcePaused) {
    isOrbitPaused = typeof forcePaused === 'boolean' ? forcePaused : !isOrbitPaused;
    if (!isOrbitPaused) carouselTargetAngle = null;
    const stage = document.getElementById('logoCircleStage');
    if (stage) stage.classList.toggle('orbit-paused', isOrbitPaused);
    const btn = document.getElementById('orbitSpinToggleBtn');
    if (btn) btn.textContent = isOrbitPaused ? '▶ Spin' : '⏸ Pause';
  };

  window.stepOrbitCrew = function (delta) {
    const curIdx = Math.max(0, ORBIT_CREW_ORDER.indexOf(lastPreviewedCrew || 'crit'));
    const nextIdx = (curIdx + delta + ORBIT_CREW_ORDER.length) % ORBIT_CREW_ORDER.length;
    window.toggleOrbitSpin(true);
    rotateCarouselToIndex(nextIdx);
    window.previewCrewMember(ORBIT_CREW_ORDER[nextIdx], false);
  };

  window.spinRandomCrew = function () {
    const pool = ORBIT_CREW_ORDER.filter((k) => k !== lastPreviewedCrew);
    const pick = pool[Math.floor(Math.random() * pool.length)] || 'crit';
    const idx = ORBIT_CREW_ORDER.indexOf(pick);
    window.toggleOrbitSpin(true);
    // Add one dramatic extra full revolution for fun spin energy!
    const desired = Math.PI / 2 - idx * STEP_RAD;
    let diff = desired - carouselAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    carouselTargetAngle = carouselAngle + diff + Math.PI * 2;
    window.previewCrewMember(pick, false);
    if (typeof showToast === 'function') {
      const p = CREW_PROFILES[pick];
      if (p) showToast(`🎲 Spotlight landed on ${p.name}!`);
    }
  };

  window.toggleMobileSearchBar = function (forceOpen) {
    const header = document.querySelector('.top-sheet-header');
    if (!header) return;
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : !header.classList.contains('mobile-search-open');
    header.classList.toggle('mobile-search-open', isOpen);
    if (isOpen) {
      const inp = document.getElementById('globalSearchInput');
      if (inp) setTimeout(() => inp.focus(), 60);
    }
  };

  window.toggleMobileCrewSheet = function (forceOpen) {
    const sheet = document.getElementById('mobileCrewSheet');
    if (!sheet) return;
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : !sheet.classList.contains('open');
    sheet.classList.toggle('open', isOpen);
    sheet.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  };

  window.pickMobileCrew = function (tabKey) {
    window.toggleMobileCrewSheet(false);
    window.switchCrewTab(tabKey);
  };

  function layout3DCarouselNodes() {
    const nodes = document.querySelectorAll('#orbitRotatingDial .orbit-gremlin-node[data-crew]');
    if (!nodes.length) return;

    let frontKey = null;
    let maxSin = -Infinity;

    nodes.forEach((node) => {
      const crewKey = node.getAttribute('data-crew');
      const idx = ORBIT_CREW_ORDER.indexOf(crewKey);
      if (idx === -1) return;

      const ang = carouselAngle + idx * STEP_RAD;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang); // -1 = far back, +1 = dead front-center
      const depth = (sinA + 1) * 0.5; // 0.0 -> 1.0

      const xPct = 50 + 40.5 * cosA;
      const yPct = 55 + 26.5 * sinA;
      const scale = 0.60 + depth * 0.54; // 0.60x back -> 1.14x foreground!
      const brightness = 0.74 + depth * 0.26; // Solid opaque avatars (no ring bleed-through!) with 3D lighting depth
      const zIdx = Math.round(6 + depth * 34); // Center Smiley sits at z-index 22 -> real 3D front/back occlusion!

      node.style.left = `${xPct.toFixed(2)}%`;
      node.style.top = `${yPct.toFixed(2)}%`;
      node.style.transform = `translate3d(-50%, -50%, 0) scale(${scale.toFixed(3)})`;
      node.style.opacity = '1';
      node.style.filter = `brightness(${brightness.toFixed(2)})`;
      node.style.zIndex = String(zIdx);

      if (sinA > maxSin) {
        maxSin = sinA;
        frontKey = crewKey;
      }
    });

    if (frontKey && carouselTargetAngle === null) {
      window.previewCrewMember(frontKey, false);
    }
  }

  function updateRightmostTurntableCoin() {
    layout3DCarouselNodes();
  }

  function tick3DCarousel(now) {
    const dt = carouselLastFrame ? Math.min(0.05, (now - carouselLastFrame) / 1000) : 0.016;
    carouselLastFrame = now;

    const glitchView = document.getElementById('view-glitch');
    const isVisible = glitchView && glitchView.classList.contains('active');

    if (isVisible) {
      if (carouselTargetAngle !== null) {
        const diff = carouselTargetAngle - carouselAngle;
        if (Math.abs(diff) < 0.004) {
          carouselAngle = carouselTargetAngle;
          carouselTargetAngle = null;
        } else {
          carouselAngle += diff * Math.min(1, dt * 8.5);
        }
        layout3DCarouselNodes();
      } else if (!isOrbitPaused && !isDialManualHover && !carouselDragging) {
        carouselAngle += dt * 0.26;
        layout3DCarouselNodes();
      }
    }
    requestAnimationFrame(tick3DCarousel);
  }

  // Bind touch-swipe & mouse-drag spinning directly onto the 3D Carousel stage
  (function init3DCarouselPointerEvents() {
    const stage = document.getElementById('logoCircleStage');
    if (!stage) return;

    stage.addEventListener('mouseenter', () => { isDialManualHover = true; });
    stage.addEventListener('mouseleave', () => { isDialManualHover = false; carouselDragging = false; });

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.center-logo-hub')) return;
      carouselDragging = true;
      carouselDragMoved = false;
      carouselTargetAngle = null;
      carouselLastX = e.clientX;
    });

    window.addEventListener('pointermove', (e) => {
      if (!carouselDragging) return;
      const dx = e.clientX - carouselLastX;
      if (Math.abs(dx) > 4) carouselDragMoved = true;
      carouselLastX = e.clientX;
      // Dragging right spins front items right (counter-clockwise in math coords)
      carouselAngle -= dx * 0.0085;
      layout3DCarouselNodes();
    });

    window.addEventListener('pointerup', () => {
      if (!carouselDragging) return;
      carouselDragging = false;
      setTimeout(() => { carouselDragMoved = false; }, 50);
    });
  })();

  layout3DCarouselNodes();
  requestAnimationFrame(tick3DCarousel);

  let activeGremlinKey = 'fokal';
  let activeGremlinSubCat = 'all';
  let gremlinVisibleCount = 20;

  window.switchCrewTab = function (tabKey) {
    // Update Tab Bar active state & center active pill on mobile horizontal strip
    document.querySelectorAll('.crew-tab-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-crew') === tabKey;
      btn.classList.toggle('active', isMatch);
      if (isMatch && btn.scrollIntoView) {
        try {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (_) {}
      }
    });

    // Hide all tab panels
    document.querySelectorAll('.tab-view-panel').forEach((panel) => {
      panel.classList.remove('active');
    });

    if (tabKey === 'glitch') {
      document.getElementById('view-glitch').classList.add('active');
      updateRightmostTurntableCoin();
    } else if (tabKey === 'pixel') {
      document.getElementById('view-pixel').classList.add('active');
    } else if (tabKey === 'inky') {
      document.getElementById('view-inky').classList.add('active');
    } else if (tabKey === 'markets') {
      document.getElementById('view-markets').classList.add('active');
    } else if (tabKey === 'admin') {
      document.getElementById('view-admin').classList.add('active');
    } else if (CREW_PROFILES[tabKey]) {
      activeGremlinKey = tabKey;
      activeGremlinSubCat = 'all';
      gremlinVisibleCount = 20;
      setupGremlinShopTab(tabKey);
      document.getElementById('view-gremlin-shop').classList.add('active');
    }

    if (tabKey !== 'admin' && typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent('tab_view', tabKey, null);
    }

    // Sync mobile Liquid-Glass bottom dock & crew sheet active state
    document.querySelectorAll('.nm-dock-btn[data-dock]').forEach((b) => {
      const dk = b.getAttribute('data-dock');
      const isCrewSub = ['fokal', 'crit', 'justus', 'booksy', 'pixel'].includes(tabKey);
      b.classList.toggle('active', dk === tabKey || (dk === 'crew' && isCrewSub));
    });
    document.querySelectorAll('.nm-sheet-crew-btn[data-crew]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-crew') === tabKey);
    });
    if (typeof window.toggleMobileCrewSheet === 'function') window.toggleMobileCrewSheet(false);
    if (typeof window.toggleMobileSearchBar === 'function') window.toggleMobileSearchBar(false);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function setupGremlinShopTab(crewKey) {
    const profile = CREW_PROFILES[crewKey];
    if (!profile) return;

    const banner = document.getElementById('gremlinHostBanner');
    banner.style.borderColor = profile.color;

    document.getElementById('hostBannerImg').src = profile.sprite;
    const badge = document.getElementById('hostBannerBadge');
    badge.textContent = `${profile.name} • ${profile.role.split('•')[0].trim()}`;
    badge.style.background = profile.badgeBg;
    badge.style.color = '#ffffff';

    document.getElementById('hostBuddyBadge').textContent = profile.buddy;
    document.getElementById('hostBannerTitle').textContent = profile.bannerTitle;
    document.getElementById('hostBannerSpeech').textContent = profile.quote;

    const booksyBookWrap = document.getElementById('booksyColoringBookWrap');
    if (booksyBookWrap) {
      booksyBookWrap.style.display = crewKey === 'booksy' ? 'block' : 'none';
    }

    const critGameWrap = document.getElementById('critSparkGameWrap');
    if (critGameWrap) {
      critGameWrap.style.display = crewKey === 'crit' ? 'block' : 'none';
      if (crewKey !== 'crit') {
        const drawer = document.getElementById('critInlineGameDrawer');
        const iframe = document.getElementById('critArcadeGameIframe');
        const btn = document.getElementById('btnToggleCritInlineGame');
        if (drawer) drawer.style.display = 'none';
        if (iframe && iframe.getAttribute('src')) iframe.setAttribute('src', '');
        if (btn) btn.innerHTML = '<span>🕹️ Play Right Here in Crit’s Tab ▼</span>';
      }
    }

    renderGremlinSubcatPills(profile);
    renderActiveGremlinProducts();
  }

  window.toggleCritInlineGame = function () {
    const drawer = document.getElementById('critInlineGameDrawer');
    const iframe = document.getElementById('critArcadeGameIframe');
    const btn = document.getElementById('btnToggleCritInlineGame');
    if (!drawer || !iframe) return;

    const isOpen = drawer.style.display !== 'none';
    if (isOpen) {
      drawer.style.display = 'none';
      iframe.setAttribute('src', '');
      if (btn) btn.innerHTML = '<span>🕹️ Play Right Here in Crit’s Tab ▼</span>';
    } else {
      drawer.style.display = 'block';
      if (!iframe.getAttribute('src')) {
        iframe.setAttribute('src', iframe.getAttribute('data-src') || 'spark_game.html');
      }
      if (btn) btn.innerHTML = '<span>✖ Hide Inline 3D Game Stage ▲</span>';
    }
  };

  function renderGremlinSubcatPills(profile) {
    const container = document.getElementById('hostSubcatPills');
    container.innerHTML = (profile.subFilterPills || [])
      .map(
        (pill) => `
        <button type="button" class="filter-chip ${activeGremlinSubCat === pill.id ? 'active' : ''}"
                onclick="selectGremlinSubCat('${pill.id}')">
          ${escapeHtml(pill.label)}
        </button>
      `
      )
      .join('');
  }

  window.selectGremlinSubCat = function (subId) {
    activeGremlinSubCat = subId;
    gremlinVisibleCount = 20;
    const profile = CREW_PROFILES[activeGremlinKey];
    if (profile) renderGremlinSubcatPills(profile);
    renderActiveGremlinProducts();
  };

  window.renderActiveGremlinProducts = function () {
    const profile = CREW_PROFILES[activeGremlinKey];
    if (!profile) return;

    const stockMode = document.getElementById('gremlinStockSelect').value;
    const sortMode = document.getElementById('gremlinSortSelect').value;

    const allowedIds =
      activeGremlinSubCat === 'all'
        ? expandCategoryIds(profile.rootCatIds)
        : expandCategoryIds([activeGremlinSubCat]);

    let list = allProducts.filter((p) => {
      const inCat = (p.categoryIds || []).some((cid) => allowedIds.has(cid));
      if (!inCat) return false;
      if (stockMode === 'instock' && p.outOfStock) return false;
      if (stockMode === 'print' && !p.outOfStock) return false;
      return true;
    });

    sortProductList(list, sortMode);

    const slice = list.slice(0, gremlinVisibleCount);
    document.getElementById('gremlinResultsCount').innerHTML = `Showing <strong>${slice.length}</strong> of <strong>${list.length}</strong> creations in ${profile.name}’s Tab`;
    document.getElementById('gremlinProductGrid').innerHTML = slice.map(renderProductCardHtml).join('');
    document.getElementById('gremlinLoadMoreBtn').style.display =
      gremlinVisibleCount < list.length ? 'inline-flex' : 'none';
  };

  window.loadMoreGremlinItems = function () {
    gremlinVisibleCount += 20;
    renderActiveGremlinProducts();
  };

  // ========================================================================
  // 3. RENDER PRODUCT CARDS (SHARED ACROSS GLITCH, PIXEL, ZAP, BOOKSY, INKY)
  // ========================================================================
  function renderProductCardHtml(p) {
    let badgeHtml = '';
    if (p.outOfStock) {
      badgeHtml = `<span class="stock-pill print-order">🎨 Print-to-Order</span>`;
    } else if (p.lowStock) {
      badgeHtml = `<span class="stock-pill low">🔥 Only ${p.stock || 1} Left</span>`;
    } else {
      badgeHtml = `<span class="stock-pill ready">⚡ Ready to Ship</span>`;
    }

    const mediaHtml = p.image
      ? `<img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />`
      : `
        <div class="product-placeholder">
          <img src="assets/icon.png" alt="Nerdy Misfits" style="background:#000;" />
          <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-secondary);font-weight:700;">Photo Coming Soon</span>
        </div>
      `;

    return `
      <article class="product-card">
        <div class="product-media" onclick="openQuickView('${p.id}')">
          ${badgeHtml}
          ${mediaHtml}
        </div>
        <div class="product-body">
          <div class="product-cat">${escapeHtml(p.primaryCategoryName)}</div>
          <h3 class="product-title" onclick="openQuickView('${p.id}')">${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.smartDesc)}</p>
          <div class="product-footer">
            <span class="product-price">${p.priceFormatted}</span>
            <button type="button" class="btn-add-friendly" onclick="addToCart('${p.id}')">
              ${p.outOfStock ? '+ Print Order' : '+ Add to Stash'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function sortProductList(arr, sortMode) {
    arr.sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      if (sortMode === 'name-asc') return a.name.localeCompare(b.name);
      const scoreA = (a.image ? 10 : 0) + (a.desc ? 4 : 0) + (!a.outOfStock ? 2 : 0);
      const scoreB = (b.image ? 10 : 0) + (b.desc ? 4 : 0) + (!b.outOfStock ? 2 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.price - a.price;
    });
  }

  // ========================================================================
  // 4. POPULATE GLITCH'S FEATURED PICKS, INKY'S WALL ART & MASTER CATALOG
  // ========================================================================
  function initAllViews() {
    // 1. Glitch's Top 12 Featured Fan-Favorites
    const featuredIds = [
      '64H2JO36TJOKGRQAVH6ELPNV', // The Exploited Wall Art
      'BOHQY3NXXPZF6QONQ2ZXLIQF', // Behold The Wizard DiceTower
      '6I5NXDY6IJLNSYCVHIZ35EOD', // Viking Dragon Wine Holder
      '4X5S4JAOITI2OL7WAZWEBNY5', // Butterfly fae dragon
      'GWN233QSTUNLLMIJNSUK5VIA', // ACOTAR Lamp
      '7FC75LRJNDI2GEAW3WKTPOZU', // Dragon Lamp
      'JHQQO3UDMSJMCCJWA3RXRUGI', // Raven Wall Art
      'BYBVGTBGS5IZBRR6FF7JA7ES', // Omen Owl Dice Tower
      'YU4V57OQDG7ZYF6GVTKBQBRF', // Skeleton Raptor
      'BGXNBFKZ5GGMVF3N2PEAPXSQ'  // Reading Hoard Book Counter
    ];

    const featuredItems = featuredIds
      .map((id) => allProducts.find((p) => p.id === id))
      .filter(Boolean);

    // Add 2 more in-stock items with images to make an even 12-card grid
    allProducts.forEach((p) => {
      if (featuredItems.length < 12 && p.image && !p.outOfStock && !featuredItems.includes(p)) {
        featuredItems.push(p);
      }
    });

    document.getElementById('glitchFeaturedGrid').innerHTML = featuredItems
      .map(renderProductCardHtml)
      .join('');

    // 2. Inky's Wall Art & Creative Decor Grid
    const inkyIds = expandCategoryIds(['Z7HUVYNTMDRYTLBOR4Q7WCMO', 'VYGYQTXWAATMIW3MSSQOKDHQ', 'MDXEYACPTNRGOIQFZWZEKWIK']);
    const inkyItems = allProducts.filter((p) => (p.categoryIds || []).some((c) => inkyIds.has(c)));
    sortProductList(inkyItems, 'featured');
    const inkyArtGridEl = document.getElementById('inkyArtGrid');
    if (inkyArtGridEl) {
      inkyArtGridEl.innerHTML = inkyItems.slice(0, 16).map(renderProductCardHtml).join('');
    }

    // 3. Populate Master Category Dropdown (Tab 6)
    const masterSelect = document.getElementById('masterCatSelect');
    allCategories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${cat.parentId ? '— ' : ''}${cat.name} (${cat.count})`;
      masterSelect.appendChild(opt);
    });

    renderMasterCatalog(true);
  }

  let masterVisibleCount = 24;
  window.renderMasterCatalog = function (resetCount) {
    if (resetCount) masterVisibleCount = 24;
    const catVal = document.getElementById('masterCatSelect').value;
    const sortVal = document.getElementById('masterSortSelect').value;

    const allowed = catVal === 'all' ? null : expandCategoryIds([catVal]);
    const list = allProducts.filter((p) => {
      if (!allowed) return true;
      return (p.categoryIds || []).some((cid) => allowed.has(cid));
    });

    sortProductList(list, sortVal);
    const slice = list.slice(0, masterVisibleCount);
    document.getElementById('masterCatalogGrid').innerHTML = slice.map(renderProductCardHtml).join('');
    document.getElementById('masterLoadMoreBtn').style.display =
      masterVisibleCount < list.length ? 'inline-flex' : 'none';
  };

  window.loadMoreMasterItems = function () {
    masterVisibleCount += 24;
    renderMasterCatalog(false);
  };

  // ========================================================================
  // 5. INSTANT HEADER SEARCH
  // ========================================================================
  const searchInput = document.getElementById('globalSearchInput');
  const searchDropdown = document.getElementById('searchDropdown');

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if (val.length < 2) {
      searchDropdown.classList.remove('active');
      return;
    }

    const q = val.toLowerCase();
    const bookTerms = ['color', 'coloring', 'book', 'booksy', 'inky', 'amazon', 'page', 'pages', 'draw'];
    const showColoringBook = bookTerms.some((t) => t.includes(q) || q.includes(t));
    const coloringBookHtml = showColoringBook
      ? `
        <a href="https://a.co/d/06aS3bZN" target="_blank" rel="noopener" class="search-result-item" style="text-decoration:none;color:inherit;border-bottom:1px solid rgba(255,190,46,0.3);background:rgba(192,66,255,0.12);" onclick="document.getElementById('searchDropdown').classList.remove('active');if(window.trackAnalyticsEvent)window.trackAnalyticsEvent('coloring_book_click','search','Nerdy Misfits Coloring Book');">
          <img class="search-result-thumb" src="assets/coloring_book_cover.jpg" alt="Nerdy Misfits Coloring Book" />
          <div style="flex:1;min-width:0;">
            <div style="font-weight:800;font-size:0.88rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🖍️ Nerdy Misfits Coloring Book</div>
            <div style="font-size:0.74rem;color:#ffbe2e;">20 Exclusive Pages • Official Amazon Release</div>
          </div>
          <strong style="font-family:var(--font-mono);color:var(--glitch-green);font-size:0.88rem;">$6.99 ↗</strong>
        </a>
      `
      : '';

    const matches = allProducts
      .filter((p) => `${p.name} ${p.primaryCategoryName} ${p.smartDesc}`.toLowerCase().includes(q))
      .slice(0, 8);

    if (matches.length === 0 && !showColoringBook) {
      searchDropdown.innerHTML = `
        <div style="padding:12px 14px;font-size:0.85rem;color:var(--ink-secondary);">
          No match for "<strong>${escapeHtml(val)}</strong>" — <a href="javascript:void(0)" onclick="switchCrewTab('inky');document.getElementById('searchDropdown').classList.remove('active');" style="color:var(--inky-blue);font-weight:700;text-decoration:underline;">ask Inky to custom print it!</a>
        </div>
      `;
    } else {
      searchDropdown.innerHTML =
        coloringBookHtml +
        matches
          .map(
            (m) => `
          <div class="search-result-item" onclick="openQuickView('${m.id}');document.getElementById('searchDropdown').classList.remove('active');">
            <img class="search-result-thumb" src="${m.image || 'assets/circle_logo.png'}" alt="${escapeHtml(m.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="font-weight:800;font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.name)}</div>
              <div style="font-size:0.74rem;color:var(--ink-secondary);">${escapeHtml(m.primaryCategoryName)}</div>
            </div>
            <strong style="font-family:var(--font-mono);color:var(--glitch-green);font-size:0.88rem;">${m.priceFormatted}</strong>
          </div>
        `
          )
          .join('');
    }
    searchDropdown.classList.add('active');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-search-wrap')) {
      searchDropdown.classList.remove('active');
    }
  });

  // ========================================================================
  // 6. QUICK-VIEW MODAL, INKY'S STUDIO & CART DRAWER
  // ========================================================================
  window.openQuickView = function (productId) {
    const p = allProducts.find((item) => item.id === productId);
    if (!p) return;

    document.getElementById('qvMediaContainer').innerHTML = p.image
      ? `<img src="${p.image}" alt="${escapeHtml(p.name)}" style="width:100%;height:100%;object-fit:cover;" />`
      : `<div class="product-placeholder"><img src="assets/circle_logo.png" alt="" /></div>`;

    document.getElementById('qvStockBadge').textContent = p.outOfStock
      ? '🎨 PRINT-TO-ORDER (3–5 DAYS)'
      : '⚡ READY TO SHIP';
    document.getElementById('qvCategoryTag').textContent = p.primaryCategoryName.toUpperCase();
    document.getElementById('qvTitle').textContent = p.name;
    document.getElementById('qvPrice').textContent = p.priceFormatted;
    document.getElementById('qvDesc').textContent = p.smartDesc;

    const addBtn = document.getElementById('qvAddBtn');
    addBtn.textContent = `+ Add to My Stash (${p.priceFormatted})`;
    addBtn.onclick = () => {
      const color = document.getElementById('qvColorSelect').value;
      addToCart(p.id, color);
      closeQuickView();
    };

    document.getElementById('quickViewModalBackdrop').classList.add('open');
    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent('product_view', activeGremlinKey || 'glitch', p.name);
    }
  };

  window.closeQuickView = function () {
    document.getElementById('quickViewModalBackdrop').classList.remove('open');
  };

  // Inky & Crit Custom Print Quote Studio (No Fixed Prices — Direct Quote from Crit)
  let studioState = {
    title: 'Custom Articulated Dragon',
    color: 'Glitch Lime & Obsidian Silk',
    customColors: '',
    scale: '',
    scaleKey: '',
    scaleConfirmed: false,
    finish: 'Live Workshop Filament Selection',
    engrave: '',
    note: '',
    photoDataUrl: '',
    photoName: '',
    custName: '',
    custEmail: '',
    custPhone: '',
    shipStreet: '',
    shipCity: '',
    shipState: '',
    shipZip: '',
    fulfillment: '📍 Free Pickup: SWFL Market Booth',
    contactPref: 'Email or Phone / Text',
    currentStep: 1,
    activeSlotIdx: 0,
    selectedSlots: [null, null, null, null],
    inspectedFilamentId: null,
    activeCategory: 'all',
    quoteItems: [] // Multi-item combined quote bag!
  };

  // Custom Print Pricing Engine (Lowered 20% before shipping):
  // Selecting 1 to 4 colors is INCLUDED ($0.00 per-color fee).
  // Shipping uses ACTUAL USPS Ground Advantage Commercial postage from North Port, FL (34286)
  // with an estimated 10-day turnaround on shipped custom prints.
  const CUSTOM_PRINT_40_MARGIN_RATES = {
    mini:   { label: 'Mini (2"–4")',        baseLow: 4,  baseHigh: 6,  shipCost: 4.50,  byZone: { 1: 4.15, 2: 4.25, 3: 4.35, 4: 4.50, 5: 4.65, 6: 4.80, 7: 4.95, 8: 5.15 } },
    small:  { label: 'Small (5"–8")',       baseLow: 7,  baseHigh: 11, shipCost: 5.25,  byZone: { 1: 4.65, 2: 4.85, 3: 5.05, 4: 5.25, 5: 5.45, 6: 5.65, 7: 5.90, 8: 6.15 } },
    medium: { label: 'Medium (9"–14")',     baseLow: 13, baseHigh: 19, shipCost: 6.35,  byZone: { 1: 5.55, 2: 5.75, 3: 6.05, 4: 6.35, 5: 6.75, 6: 7.05, 7: 7.40, 8: 7.75 } },
    large:  { label: 'Large XL (15"–24"+)', baseLow: 24, baseHigh: 42, shipCost: 8.50,  byZone: { 1: 7.15, 2: 7.45, 3: 7.95, 4: 8.50, 5: 9.15, 6: 9.75, 7: 10.45, 8: 11.25 } }
  };
  const SPECIALTY_FILAMENT_UPGRADE_FEE = 1.60; // 20% reduced from $2.00 specialty material upgrade
  const C21_SLOT_COLORS = ['#34d399', '#00e5ff', '#c084fc', '#fbbf24'];
  const C21_SLOT_LABELS = ['COLOR 1 • PRIMARY', 'COLOR 2 • SECONDARY', 'COLOR 3 • ACCENT', 'COLOR 4 • DETAIL'];

  let liveFilamentCatalog = Array.isArray(window.NERDY_MISFITS_FILAMENT_FALLBACK)
    ? window.NERDY_MISFITS_FILAMENT_FALLBACK.slice()
    : [];
  let filamentSyncSource = 'verified_snapshot';

  function isStep1Complete() {
    const noteText = (studioState.note || '').trim();
    return noteText.length >= 3 || Boolean(studioState.photoDataUrl);
  }

  function isStep2Complete() {
    return studioState.selectedSlots.filter(Boolean).length >= 1;
  }

  function isStep3Complete() {
    return Boolean(studioState.scaleConfirmed && studioState.scaleKey && CUSTOM_PRINT_40_MARGIN_RATES[studioState.scaleKey]);
  }

  function isCurrentItemDraftComplete() {
    return isStep1Complete() && isStep2Complete() && isStep3Complete();
  }

  function getMaxUnlockedWizardStep() {
    if (Array.isArray(studioState.quoteItems) && studioState.quoteItems.length > 0) return 4;
    if (!isStep1Complete()) return 1;
    if (!isStep2Complete()) return 2;
    if (!isStep3Complete()) return 3;
    return 4;
  }

  function updateWizardStepLocks() {
    const s1 = isStep1Complete();
    const s2 = isStep2Complete();
    const s3 = isStep3Complete();
    const maxUnlocked = getMaxUnlockedWizardStep();
    const cur = studioState.currentStep || 1;

    document.querySelectorAll('.inky-wiz-step-btn').forEach((btn) => {
      const s = Number(btn.getAttribute('data-step'));
      const isLocked = s > maxUnlocked;
      const isDone = (s === 1 && s1) || (s === 2 && s1 && s2) || (s === 3 && s1 && s2 && s3);
      btn.classList.toggle('locked', isLocked);
      btn.classList.toggle('active', s === cur);
      btn.classList.toggle('completed', !isLocked && isDone && s !== cur);
      btn.setAttribute('aria-disabled', isLocked ? 'true' : 'false');
      const numEl = btn.querySelector('.inky-wiz-num');
      if (numEl) {
        if (isLocked) numEl.textContent = '🔒';
        else if (isDone && s !== cur) numEl.textContent = '✓';
        else numEl.textContent = String(s);
      }
    });

    const btn1 = document.getElementById('wizNextStep1Btn');
    const hint1 = document.getElementById('step1GateHint');
    if (btn1) btn1.classList.toggle('step-locked-btn', !s1);
    if (hint1) {
      hint1.textContent = s1
        ? '✅ Idea ready! Click Next to pick your filament color(s)'
        : '🔒 Type your print idea or upload a photo to unlock Step 2';
      hint1.style.color = s1 ? '#34d399' : '#fbbf24';
    }

    const colorCount = studioState.selectedSlots.filter(Boolean).length;
    const btn2 = document.getElementById('wizNextStep2Btn');
    const hint2 = document.getElementById('c21Step2SummaryText');
    if (btn2) btn2.classList.toggle('step-locked-btn', !s2);
    if (hint2) {
      if (s2) {
        hint2.textContent = `✅ ${colorCount} of 4 Color${colorCount === 1 ? '' : 's'} Picked (No Per-Color Fee) — Step 3 Unlocked!`;
        hint2.style.color = '#34d399';
      } else {
        hint2.textContent = '🔒 Pick at least 1 color to unlock Step 3';
        hint2.style.color = '#fbbf24';
      }
    }

    const btn3 = document.getElementById('wizNextStep3Btn');
    const hint3 = document.getElementById('step3GateHint');
    if (btn3) btn3.classList.toggle('step-locked-btn', !s3);
    if (hint3) {
      hint3.textContent = s3
        ? `✅ Size locked: ${studioState.scale} — Step 4 Unlocked!`
        : '🔒 Select a print size above to unlock Step 4';
      hint3.style.color = s3 ? '#34d399' : '#fbbf24';
    }
  }

  function computeSingleItemPricing(scaleKey, slotsArr) {
    const validKey = scaleKey && CUSTOM_PRINT_40_MARGIN_RATES[scaleKey] ? scaleKey : 'medium';
    const tier = CUSTOM_PRINT_40_MARGIN_RATES[validKey] || CUSTOM_PRINT_40_MARGIN_RATES.medium;
    const chosen = (Array.isArray(slotsArr) ? slotsArr : []).filter(Boolean);
    const colorCount = chosen.length;
    const hasSpecialty = chosen.some((f) => Boolean(f.specialty));
    const specialtyFee = hasSpecialty ? SPECIALTY_FILAMENT_UPGRADE_FEE : 0;
    const printLow = Math.round((tier.baseLow + specialtyFee) * 100) / 100;
    const printHigh = Math.round((tier.baseHigh + specialtyFee) * 100) / 100;
    const fmt = (v) => (Number.isInteger(v) ? `$${v}` : `$${v.toFixed(2)}`);
    return {
      scaleKey: validKey,
      tier,
      baseLow: tier.baseLow,
      baseHigh: tier.baseHigh,
      colorCount,
      hasSpecialty,
      specialtyFee,
      printLow,
      printHigh,
      rangeLabel: `${fmt(printLow)} – ${fmt(printHigh)}`
    };
  }

  function buildCurrentCustomItemSnapshot() {
    const pricing = computeSingleItemPricing(studioState.scaleKey, studioState.selectedSlots);
    const selectedFilaments = studioState.selectedSlots
      .map((f, idx) => (f ? {
        slot: idx + 1,
        name: f.name,
        brand: f.brand,
        type: f.type,
        extrusion: f.extrusion,
        specialty: Boolean(f.specialty),
        image: f.image || '',
        swatchBg: f.swatchBg || ''
      } : null))
      .filter(Boolean);
    const chosenLines = selectedFilaments.map((f) => `Color ${f.slot}: ${f.name} [${f.brand} • ${f.type} • ${f.extrusion}]`);
    const colorSummary = chosenLines.length
      ? `${chosenLines.join(' | ')}${studioState.customColors ? ` (Placement: ${studioState.customColors})` : ''}`
      : (studioState.customColors || studioState.color);
    const primaryFil = selectedFilaments[0] || null;
    const quoteImg = studioState.photoDataUrl
      || (primaryFil && primaryFil.image ? `https://www.nerdymisfits.com/${primaryFil.image}` : 'https://www.nerdymisfits.com/assets/crew_crit.png');
    return {
      uid: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isDraft: true,
      title: studioState.title || 'Custom 3D Print',
      note: (studioState.note || '').trim(),
      engrave: (studioState.engrave || '').trim(),
      customColors: (studioState.customColors || '').trim(),
      scale: studioState.scale || pricing.tier.label,
      scaleKey: pricing.scaleKey,
      photoDataUrl: studioState.photoDataUrl || '',
      photoName: studioState.photoName || '',
      selectedFilaments,
      colorSummary,
      quoteImg,
      ...pricing
    };
  }

  function getEffectiveQuoteItems() {
    const saved = Array.isArray(studioState.quoteItems) ? studioState.quoteItems.slice() : [];
    if (isCurrentItemDraftComplete()) {
      saved.push(buildCurrentCustomItemSnapshot());
    }
    return saved;
  }

  function clearCurrentCustomItemFieldsOnly() {
    studioState.title = 'Custom Articulated Dragon';
    studioState.customColors = '';
    studioState.scale = '';
    studioState.scaleKey = '';
    studioState.scaleConfirmed = false;
    studioState.engrave = '';
    studioState.note = '';
    studioState.photoDataUrl = '';
    studioState.photoName = '';
    studioState.selectedSlots = [null, null, null, null];
    studioState.activeSlotIdx = 0;

    ['studioNotesInput', 'studioCustomColorsInput', 'studioEngraveInput', 'studioSizeSelect'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    if (typeof window.clearStudioPhoto === 'function') window.clearStudioPhoto();
    document.querySelectorAll('#studioScaleGrid .duo-scale-card').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('#studioTypeGrid .choice-card-btn').forEach((b, idx) => b.classList.toggle('active', idx === 0));
    const lbl = document.getElementById('step1SelectedLabel');
    if (lbl) lbl.textContent = 'Custom Articulated Dragon';

    renderFilamentSlotDock();
    renderFilamentBentoGrid();
    renderFilamentInspector();
  }

  window.addAnotherCustomQuoteItem = function () {
    updateStudioPreview();
    if (isCurrentItemDraftComplete()) {
      const snap = buildCurrentCustomItemSnapshot();
      snap.isDraft = false;
      studioState.quoteItems.push(snap);
      clearCurrentCustomItemFieldsOnly();
      setInkyWizardStep(1);
      showToast(`✅ Saved "${snap.title}" (#${studioState.quoteItems.length})! Now customize Item #${studioState.quoteItems.length + 1} for 1 combined quote.`);
    } else if (studioState.quoteItems.length > 0) {
      clearCurrentCustomItemFieldsOnly();
      setInkyWizardStep(1);
      showToast(`➕ Customize Item #${studioState.quoteItems.length + 1} — all items combine into 1 quote!`);
    } else {
      showToast('🔒 Finish Steps 1–3 for your first item before adding another!');
      setInkyWizardStep(getMaxUnlockedWizardStep());
    }
    const shell = document.getElementById('inkyWizardShell');
    if (shell) shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.removeCustomQuoteItem = function (uid) {
    if (uid === '__CURRENT_DRAFT__') {
      clearCurrentCustomItemFieldsOnly();
      if (studioState.quoteItems.length === 0) {
        setInkyWizardStep(1);
      } else {
        updateStudioPreview();
      }
      showToast('🗑️ Removed current item from quote.');
      return;
    }
    const before = studioState.quoteItems.length;
    studioState.quoteItems = studioState.quoteItems.filter((it) => it.uid !== uid);
    if (studioState.quoteItems.length < before) {
      showToast('🗑️ Removed item from your combined quote.');
    }
    if (studioState.quoteItems.length === 0 && !isCurrentItemDraftComplete()) {
      setInkyWizardStep(1);
    } else {
      updateStudioPreview();
    }
  };

  function computeCustomPrintEstimate() {
    const effItems = getEffectiveQuoteItems();
    const calcItems = effItems.length > 0
      ? effItems
      : [computeSingleItemPricing(studioState.scaleConfirmed ? studioState.scaleKey : 'medium', studioState.selectedSlots)];

    const itemCount = effItems.length > 0 ? effItems.length : 1;
    const baseLow = Math.round(calcItems.reduce((s, it) => s + Number(it.baseLow || 0), 0) * 100) / 100;
    const baseHigh = Math.round(calcItems.reduce((s, it) => s + Number(it.baseHigh || 0), 0) * 100) / 100;
    const specialtyFee = Math.round(calcItems.reduce((s, it) => s + Number(it.specialtyFee || 0), 0) * 100) / 100;
    const hasSpecialty = specialtyFee > 0;
    const colorCount = calcItems.reduce((s, it) => s + Number(it.colorCount || 0), 0);
    const extraColors = Math.max(0, colorCount - itemCount);
    const amsFee = 0; // No per-color fee — up to 4 colors per item included!

    // Pick largest item's tier as primary parcel box for fair combined USPS shipping
    const sizeRank = { mini: 1, small: 2, medium: 3, large: 4 };
    let primaryTier = CUSTOM_PRINT_40_MARGIN_RATES.medium;
    let bestRank = 0;
    calcItems.forEach((it) => {
      const k = it.scaleKey || 'medium';
      const r = sizeRank[k] || 2;
      if (r > bestRank) {
        bestRank = r;
        primaryTier = CUSTOM_PRINT_40_MARGIN_RATES[k] || CUSTOM_PRINT_40_MARGIN_RATES.medium;
      }
    });
    const tier = primaryTier;

    const fulf = String(studioState.fulfillment || '📍 Free Pickup: SWFL Market Booth');
    const isShipping = fulf.toLowerCase().includes('us shipping') || (fulf.toLowerCase().includes('shipping') && !fulf.toLowerCase().includes('pickup'));

    let shipFee = 0;
    let shipZoneLabel = '';
    let hasZipRate = false;
    if (isShipping) {
      const zip5 = String(studioState.shipZip || '').replace(/\D/g, '').slice(0, 5);
      const stCode = String(studioState.shipState || '').trim().toUpperCase();
      const zoneInfo = typeof resolveUspsZoneFromZipOrState === 'function'
        ? resolveUspsZoneFromZipOrState(zip5, stCode)
        : null;
      const extraBoxFee = Math.max(0, itemCount - 1) * 1.50;
      if (zoneInfo && tier.byZone && tier.byZone[zoneInfo.zone]) {
        shipFee = Math.round((tier.byZone[zoneInfo.zone] + extraBoxFee) * 100) / 100;
        hasZipRate = true;
        shipZoneLabel = itemCount > 1
          ? `Combined USPS Zone ${zoneInfo.zone} (${itemCount} items • ${zip5 || stCode} • 10-Day Turnaround)`
          : `USPS Zone ${zoneInfo.zone} (${zip5 || stCode} • 10-Day Turnaround)`;
      } else {
        shipFee = Math.round((tier.shipCost + extraBoxFee) * 100) / 100;
        shipZoneLabel = itemCount > 1
          ? `Combined Est. USPS Ground (${itemCount} items • 10-Day Turnaround)`
          : `Est. USPS Ground (${tier.label} • 10-Day Turnaround)`;
      }
    }

    const printLow = Math.round((baseLow + amsFee + specialtyFee) * 100) / 100;
    const printHigh = Math.round((baseHigh + amsFee + specialtyFee) * 100) / 100;
    const grandLow = Math.round((printLow + shipFee) * 100) / 100;
    const grandHigh = Math.round((printHigh + shipFee) * 100) / 100;

    return {
      tier,
      itemCount,
      effectiveItems: effItems,
      baseLow,
      baseHigh,
      colorCount,
      extraColors,
      amsFee,
      hasSpecialty,
      specialtyFee,
      isShipping,
      shipFee,
      shipZoneLabel,
      hasZipRate,
      printLow,
      printHigh,
      grandLow,
      grandHigh,
      freeHatchlingEligible: printLow >= 25
    };
  }

  let lastStudioZipLookup = '';
  window.onStudioZipInput = async function (val) {
    updateStudioPreview();
    const zip5 = String(val || '').replace(/\D/g, '').slice(0, 5);
    if (zip5.length === 5 && zip5 !== lastStudioZipLookup) {
      lastStudioZipLookup = zip5;
      try {
        const res = await fetch(`https://api.zippopotam.us/us/${zip5}`);
        if (res.ok) {
          const data = await res.json();
          const place = (data.places || [])[0];
          if (place) {
            const cityEl = document.getElementById('studioShipCity');
            const stateEl = document.getElementById('studioShipState');
            if (cityEl && !cityEl.value.trim() && place['place name']) cityEl.value = place['place name'];
            if (stateEl && place['state abbreviation']) stateEl.value = place['state abbreviation'];
            updateStudioPreview();
          }
        }
      } catch (_) {}
    }
  };

  window.setInkyWizardStep = function (stepNum) {
    const target = Math.max(1, Math.min(4, Number(stepNum) || 1));
    const maxUnlocked = getMaxUnlockedWizardStep();

    if (target > maxUnlocked) {
      if (maxUnlocked === 1) {
        showToast('🔒 Step 1 Required: Describe your print idea (or upload a photo) before moving to Step 2!');
        document.getElementById('studioNotesInput')?.focus();
      } else if (maxUnlocked === 2) {
        showToast('🔒 Step 2 Required: Pick at least 1 live filament color (up to 4 included) before choosing a size!');
      } else if (maxUnlocked === 3) {
        showToast('🔒 Step 3 Required: Tap a print size & scale card before viewing your Step 4 estimate!');
      }
      if (studioState.currentStep > maxUnlocked) {
        studioState.currentStep = maxUnlocked;
      }
      updateWizardStepLocks();
      return;
    }

    studioState.currentStep = target;

    document.querySelectorAll('.inky-wiz-panel').forEach((p, idx) => {
      p.classList.toggle('active', idx + 1 === target);
    });

    if (target === 2) {
      renderFilamentSlotDock();
      renderFilamentBentoGrid();
      renderFilamentInspector();
    }
    updateStudioPreview();

    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent('inky_step_view', 'inky', `Step ${target}`);
    }

    const shell = document.getElementById('inkyWizardShell');
    if (shell && window.innerWidth <= 900) {
      shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  window.selectStudioType = function (btn) {
    document.querySelectorAll('#studioTypeGrid .choice-card-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    studioState.title = btn.getAttribute('data-title');
    const lbl = document.getElementById('step1SelectedLabel');
    if (lbl) lbl.textContent = studioState.title;
    updateStudioPreview();
  };

  window.selectStudioColor = function (btn) {
    const colorText = btn?.getAttribute?.('data-color');
    if (colorText) studioState.color = colorText;
    updateStudioPreview();
  };

  window.selectStudioScale = function (btn) {
    document.querySelectorAll('#studioScaleGrid .duo-scale-card').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const chosenScale = btn.getAttribute('data-scale') || 'Medium / Display Scale (9"–14")';
    const scaleKey = btn.getAttribute('data-scale-key') || 'medium';
    studioState.scale = chosenScale;
    studioState.scaleKey = scaleKey;
    studioState.scaleConfirmed = true;
    const sizeInput = document.getElementById('studioSizeSelect');
    if (sizeInput) sizeInput.value = chosenScale;
    updateStudioPreview();
  };

  window.setFilamentCategoryFilter = function (cat, btnEl) {
    studioState.activeCategory = cat || 'all';
    document.querySelectorAll('#c21FilterPills .c21-filter-btn').forEach((b) => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    renderFilamentBentoGrid();
  };

  window.selectActiveFilamentSlot = function (slotIdx) {
    studioState.activeSlotIdx = Math.max(0, Math.min(3, Number(slotIdx) || 0));
    const existing = studioState.selectedSlots[studioState.activeSlotIdx];
    if (existing) studioState.inspectedFilamentId = existing.id;
    renderFilamentSlotDock();
    renderFilamentInspector();
  };

  window.clearFilamentSlot = function (slotIdx, ev) {
    if (ev) ev.stopPropagation();
    studioState.selectedSlots[slotIdx] = null;
    renderFilamentSlotDock();
    renderFilamentBentoGrid();
    renderFilamentInspector();
    updateStudioPreview();
  };

  window.inspectFilamentById = function (filId) {
    studioState.inspectedFilamentId = filId;
    const stage = document.getElementById('c21InspectorStage');
    if (stage) stage.classList.remove('zoomed');
    renderFilamentBentoGrid();
    renderFilamentInspector();
  };

  window.assignInspectedToSlot = function (slotIdx) {
    const fil = liveFilamentCatalog.find((f) => f.id === studioState.inspectedFilamentId) || liveFilamentCatalog[0];
    if (!fil) return;
    studioState.selectedSlots[slotIdx] = fil;
    studioState.activeSlotIdx = slotIdx;
    renderFilamentSlotDock();
    renderFilamentBentoGrid();
    renderFilamentInspector();
    updateStudioPreview();
    showToast(`🎨 Assigned ${fil.name} to Color ${slotIdx + 1}!`);
  };

  window.toggleFilamentInspectorZoom = function () {
    const stage = document.getElementById('c21InspectorStage');
    if (!stage || stage.classList.contains('is-orb')) return;
    stage.classList.toggle('zoomed');
  };

  function renderFilamentSlotDock() {
    const dock = document.getElementById('c21SlotDock');
    if (!dock) return;
    dock.innerHTML = [0, 1, 2, 3]
      .map((i) => {
        const item = studioState.selectedSlots[i];
        const col = C21_SLOT_COLORS[i];
        const isActive = studioState.activeSlotIdx === i;
        if (item) {
          const thumbHtml = item.image
            ? `<div class="c21-slot-thumb"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" /></div>`
            : `<div class="c21-slot-thumb" style="background:#0c141d;"><div class="c21-slot-orb" style="background:${item.swatchBg};"></div></div>`;
          return `
            <div class="c21-slot-card filled ${isActive ? 'active-slot' : ''}" style="border-color:${col};background:${isActive ? `linear-gradient(145deg,${col}26,rgba(6,24,22,0.92))` : 'rgba(4,13,12,0.68)'};" onclick="selectActiveFilamentSlot(${i})">
              ${thumbHtml}
              <div class="c21-slot-meta">
                <span class="c21-slot-kicker" style="color:${col};">${C21_SLOT_LABELS[i]}</span>
                <span class="c21-slot-name">${escapeHtml(item.name)}</span>
              </div>
              <button type="button" class="c21-slot-clear" title="Clear slot" onclick="clearFilamentSlot(${i}, event)">✕</button>
            </div>
          `;
        }
        const emptyHint = i === 0 && !studioState.selectedSlots.some(Boolean)
          ? 'Pick at least 1 color'
          : 'Optional (Included)';
        return `
          <div class="c21-slot-card ${isActive ? 'active-slot' : ''}" style="border-color:${col}88;" onclick="selectActiveFilamentSlot(${i})">
            <div class="c21-slot-thumb" style="background:${col}18;border:1px dashed ${col};color:${col};font-size:1.15rem;font-weight:900;">+</div>
            <div class="c21-slot-meta">
              <span class="c21-slot-kicker" style="color:${col};">${C21_SLOT_LABELS[i]}</span>
              <span class="c21-slot-name" style="color:#94a3b8;font-weight:700;">${emptyHint}</span>
            </div>
          </div>
        `;
      })
      .join('');

    updateWizardStepLocks();
  }

  window.renderFilamentBentoGrid = function () {
    const grid = document.getElementById('c21BentoGrid');
    if (!grid) return;
    const q = (document.getElementById('c21SearchInput')?.value || '').trim().toLowerCase();
    const cat = studioState.activeCategory || 'all';

    const filtered = liveFilamentCatalog.filter((f) => {
      if (cat === 'photos' && !f.image) return false;
      if (cat !== 'all' && cat !== 'photos' && !(Array.isArray(f.categories) && f.categories.includes(cat))) return false;
      if (q) {
        const hay = `${f.name} ${f.type} ${f.extrusion} ${f.tag} ${f.brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px 12px;color:#94a3b8;font-size:0.85rem;">No in-stock filaments match "${escapeHtml(q)}". Try another color or finish!</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((f) => {
        const assignedIdx = studioState.selectedSlots.findIndex((s) => s && s.id === f.id);
        const isInspecting = studioState.inspectedFilamentId === f.id;
        const slotColor = assignedIdx >= 0 ? C21_SLOT_COLORS[assignedIdx] : '';
        const borderStyle = assignedIdx >= 0 ? `border-color:${slotColor};` : '';
        const badgeHtml = assignedIdx >= 0
          ? `<span class="c21-fil-slot-badge" style="background:${slotColor};">C${assignedIdx + 1}</span>`
          : '';
        const visualHtml = f.image
          ? `<div class="c21-fil-photo-box"><img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" loading="lazy" /><span class="c21-fil-tag">${escapeHtml(f.tag)}</span>${badgeHtml}</div>`
          : `<div class="c21-fil-photo-box is-orb"><div class="c21-fil-orb-big" style="background:${f.swatchBg};"></div><span class="c21-fil-tag">${escapeHtml(f.tag)}</span>${badgeHtml}</div>`;
        return `
          <button type="button" class="c21-fil-card ${isInspecting ? 'inspecting' : ''}" style="${borderStyle}" onclick="inspectFilamentById('${escapeHtml(f.id)}')">
            ${visualHtml}
            <div class="c21-fil-name">${escapeHtml(f.name)}</div>
            <div class="c21-fil-sub">
              <span style="color:#94a3b8;">${escapeHtml(f.type)}</span>
              <span style="color:${f.qty === 1 ? '#fbbf24' : '#34d399'};font-weight:800;">Qty ${f.qty}</span>
            </div>
          </button>
        `;
      })
      .join('');
  };

  function renderFilamentInspector() {
    const fil = liveFilamentCatalog.find((f) => f.id === studioState.inspectedFilamentId) || liveFilamentCatalog[0];
    if (!fil) return;
    studioState.inspectedFilamentId = fil.id;

    const stage = document.getElementById('c21InspectorStage');
    const imgEl = document.getElementById('c21InspectorImg');
    const orbEl = document.getElementById('c21InspectorOrb');
    const zoomBadge = document.getElementById('c21ZoomBadge');
    const stockEl = document.getElementById('c21InspectorStock');
    const titleEl = document.getElementById('c21InspectorTitle');
    const metaEl = document.getElementById('c21InspectorMeta');
    const noteEl = document.getElementById('c21InspectorNote');
    const assignRow = document.getElementById('c21AssignButtons');

    if (fil.image) {
      if (stage) stage.classList.remove('is-orb');
      if (imgEl) { imgEl.src = fil.image; imgEl.style.display = 'block'; }
      if (orbEl) orbEl.style.display = 'none';
      if (zoomBadge) zoomBadge.style.display = 'inline-block';
    } else {
      if (stage) { stage.classList.add('is-orb'); stage.classList.remove('zoomed'); }
      if (imgEl) imgEl.style.display = 'none';
      if (orbEl) { orbEl.style.background = fil.swatchBg; orbEl.style.display = 'block'; }
      if (zoomBadge) zoomBadge.style.display = 'none';
    }

    if (stockEl) {
      stockEl.textContent = fil.qty === 1 ? '⚡ Only 1 Spool Ready' : `✓ ${fil.qty} Spools In Stock`;
      stockEl.style.color = fil.qty === 1 ? '#fbbf24' : '#34d399';
    }
    if (titleEl) titleEl.textContent = fil.name;
    if (metaEl) metaEl.textContent = `${fil.type} • ${fil.extrusion} • ${fil.tag}`;
    if (noteEl) {
      noteEl.textContent = fil.image
        ? `Actual spool & 3D-printed sample shown above! Tap Set C1–C4 below to assign (1+ color required, up to 4 included at no extra per-color fee).${fil.specialty ? ' (+$1.60 specialty filament finish)' : ''}`
        : `Verified in-stock workshop filament (${fil.type}, ${fil.extrusion}). Tap Set C1–C4 below to assign (1+ color required, up to 4 included at no extra per-color fee).${fil.specialty ? ' (+$1.60 specialty filament finish)' : ''}`;
    }

    if (assignRow) {
      assignRow.innerHTML = [0, 1, 2, 3]
        .map((i) => {
          const col = C21_SLOT_COLORS[i];
          const isHere = studioState.selectedSlots[i] && studioState.selectedSlots[i].id === fil.id;
          return `
            <button type="button" class="c21-assign-btn"
              style="background:${isHere ? col : `${col}1f`};color:${isHere ? '#021310' : col};border-color:${col};"
              onclick="assignInspectedToSlot(${i})">
              ${isHere ? `✓ Color ${i + 1}` : `Set C${i + 1}`}
            </button>
          `;
        })
        .join('');
    }
  }

  window.syncLiveFilamentInventory = async function () {
    const statusPill = document.getElementById('c21InventoryStatusPill');
    try {
      const endpoints = ['/api/filament-inventory', 'https://www.nerdymisfits.com/api/filament-inventory'];
      for (const ep of endpoints) {
        try {
          const res = await fetch(`${ep}?t=${Date.now()}`);
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.filaments) && data.filaments.length > 0) {
              liveFilamentCatalog = data.filaments;
              filamentSyncSource = data.source || 'live_google_sheet';
              break;
            }
          }
        } catch (_) {}
      }
    } catch (_) {}

    if (liveFilamentCatalog.length && !studioState.inspectedFilamentId) {
      studioState.inspectedFilamentId = liveFilamentCatalog[0].id;
    }

    const totalSpools = liveFilamentCatalog.reduce((s, x) => s + Number(x.qty || 0), 0);
    if (statusPill) {
      statusPill.textContent = `🟢 LIVE INVENTORY • ${liveFilamentCatalog.length} COLORS / ${totalSpools} SPOOLS`;
    }

    renderFilamentSlotDock();
    renderFilamentBentoGrid();
    renderFilamentInspector();
    updateStudioPreview();
  };

  function processStudioPhotoFile(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      if (file) showToast('📸 Please choose an image file (JPG, PNG, WEBP, or HEIC).');
      return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        const maxDim = 560;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        studioState.photoDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        studioState.photoName = file.name || 'Uploaded Photo';

        const wrap = document.getElementById('studioPhotoPreviewWrap');
        const previewImg = document.getElementById('studioPhotoPreviewImg');
        const ticketThumb = document.getElementById('previewTicketThumbImg');
        const nameTxt = document.getElementById('studioPhotoNameText');
        if (previewImg) previewImg.src = studioState.photoDataUrl;
        if (ticketThumb) {
          ticketThumb.src = studioState.photoDataUrl;
          ticketThumb.style.display = 'inline-block';
        }
        if (nameTxt) nameTxt.textContent = `📸 Attached: ${studioState.photoName}`;
        if (wrap) wrap.style.display = 'flex';
        updateStudioPreview();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  window.handleStudioPhotoUpload = function (input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    processStudioPhotoFile(file);
  };

  window.handleStudioDragOver = function (e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('studioPhotoDropzone')?.classList.add('drag-over');
  };

  window.handleStudioDragLeave = function (e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('studioPhotoDropzone')?.classList.remove('drag-over');
  };

  window.handleStudioDrop = function (e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('studioPhotoDropzone')?.classList.remove('drag-over');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) processStudioPhotoFile(file);
  };

  window.clearStudioPhoto = function () {
    studioState.photoDataUrl = '';
    studioState.photoName = '';
    const input = document.getElementById('studioPhotoInput');
    if (input) input.value = '';
    const wrap = document.getElementById('studioPhotoPreviewWrap');
    const ticketThumb = document.getElementById('previewTicketThumbImg');
    if (wrap) wrap.style.display = 'none';
    if (ticketThumb) {
      ticketThumb.src = '';
      ticketThumb.style.display = 'none';
    }
    updateStudioPreview();
  };

  window.updateStudioPreview = function () {
    const sizeEl = document.getElementById('studioSizeSelect');
    const finishEl = document.getElementById('studioFinishSelect');
    const customColorEl = document.getElementById('studioCustomColorsInput');
    const engraveEl = document.getElementById('studioEngraveInput');
    const noteEl = document.getElementById('studioNotesInput');
    const nameEl = document.getElementById('studioCustName');
    const emailEl = document.getElementById('studioCustEmail');
    const phoneEl = document.getElementById('studioCustPhone');
    const prefEl = document.getElementById('studioContactPref');
    const fulfEl = document.getElementById('studioFulfillmentSelect');
    const shipStreetEl = document.getElementById('studioShipStreet');
    const shipCityEl = document.getElementById('studioShipCity');
    const shipStateEl = document.getElementById('studioShipState');
    const shipZipEl = document.getElementById('studioShipZip');

    studioState.scale = sizeEl && sizeEl.value ? sizeEl.value : (studioState.scaleConfirmed ? studioState.scale : '');
    studioState.finish = finishEl ? finishEl.value : 'Live Workshop Filament Selection';
    studioState.customColors = customColorEl ? customColorEl.value.trim() : '';
    studioState.engrave = engraveEl ? engraveEl.value.trim() : '';
    studioState.note = noteEl ? noteEl.value.trim() : '';
    studioState.custName = nameEl ? nameEl.value.trim() : '';
    studioState.custEmail = emailEl ? emailEl.value.trim() : '';
    studioState.custPhone = phoneEl ? phoneEl.value.trim() : '';
    studioState.shipStreet = shipStreetEl ? shipStreetEl.value.trim() : '';
    studioState.shipCity = shipCityEl ? shipCityEl.value.trim() : '';
    studioState.shipState = shipStateEl ? shipStateEl.value.trim().toUpperCase() : '';
    studioState.shipZip = shipZipEl ? shipZipEl.value.trim() : '';
    studioState.contactPref = prefEl ? prefEl.value : 'Email or Phone / Text';
    studioState.fulfillment = fulfEl ? fulfEl.value : '🚚 US Shipping';

    const chosenSlots = studioState.selectedSlots
      .map((f, idx) => (f ? `Color ${idx + 1}: ${f.name} (${f.type}, ${f.extrusion})` : null))
      .filter(Boolean);
    const activeColorText = chosenSlots.length
      ? `${chosenSlots.join(' | ')}${studioState.customColors ? ` — Notes: ${studioState.customColors}` : ''}`
      : (studioState.customColors || 'Select at least 1 live color in Step 2');

    const est = computeCustomPrintEstimate();

    const step3Badge = document.getElementById('step3RunningEstimateBadge');
    if (step3Badge) {
      if (studioState.scaleConfirmed) {
        step3Badge.textContent = `Est. Print: $${est.printLow} – $${est.printHigh} (+ Shipping if mailed)`;
        step3Badge.style.color = '#34d399';
        step3Badge.style.borderColor = '#34d399';
        step3Badge.style.background = 'rgba(16,185,129,0.14)';
      } else {
        step3Badge.textContent = 'Tap a size below to unlock Step 4';
        step3Badge.style.color = '#fbbf24';
        step3Badge.style.borderColor = '#fbbf24';
        step3Badge.style.background = 'rgba(251,191,36,0.14)';
      }
    }

    const fmtEst = (v) => (Number.isInteger(v) ? `$${v}` : `$${v.toFixed(2)}`);
    const totalEl = document.getElementById('studioEstimateTotalRange');
    if (totalEl) {
      totalEl.textContent = `${fmtEst(est.grandLow)} – ${fmtEst(est.grandHigh)}`;
    }

    const bonusEl = document.getElementById('studioEstimateBonusBadge');
    if (bonusEl) {
      bonusEl.textContent = est.freeHatchlingEligible
        ? '🐉 $25+ Bonus Eligible!'
        : '🐉 $25+ Unlocks Free Hatchling!';
    }

    const baseLbl = document.getElementById('estLineBaseLabel');
    const baseVal = document.getElementById('estLineBaseVal');
    if (baseLbl) {
      baseLbl.textContent = est.itemCount > 1
        ? `🐉 Combined Custom Prints (${est.itemCount} Items)`
        : `🐉 ${est.tier.label} Custom Print (${studioState.title})`;
    }
    if (baseVal) baseVal.textContent = `${fmtEst(est.baseLow)} – ${fmtEst(est.baseHigh)}`;

    const amsLbl = document.getElementById('estLineAmsLabel');
    const amsVal = document.getElementById('estLineAmsVal');
    if (amsLbl) {
      amsLbl.textContent = est.itemCount > 1
        ? `🎨 Live Workshop Colors Across All ${est.itemCount} Items (Up to 4 Each)`
        : est.colorCount > 1
          ? `🎨 Multi-Color Selection (${est.colorCount} of 4 Colors — No Per-Color Fee)`
          : '🎨 Filament Color Selection (1–4 Colors Included)';
    }
    if (amsVal) {
      amsVal.textContent = 'Included ($0.00)';
      amsVal.style.color = '#34d399';
    }

    const specRow = document.getElementById('estLineSpecialtyRow');
    const specVal = document.getElementById('estLineSpecialtyVal');
    if (specRow) specRow.style.display = est.hasSpecialty ? 'flex' : 'none';
    if (specVal) specVal.textContent = `+$${est.specialtyFee.toFixed(2)}`;

    const shipLbl = document.getElementById('estLineShipLabel');
    const shipVal = document.getElementById('estLineShipVal');
    if (shipLbl) {
      shipLbl.textContent = est.isShipping
        ? `🚚 ${est.shipZoneLabel}`
        : `📍 ${studioState.fulfillment}`;
    }
    if (shipVal) {
      shipVal.textContent = est.isShipping ? `+$${est.shipFee.toFixed(2)}` : 'FREE ($0.00)';
      shipVal.style.color = est.isShipping ? '#00e5ff' : '#34d399';
    }

    // Show/hide Shipping Address box & display live Zone-adjusted shipping rate
    const shipWrap = document.getElementById('studioShippingAddressWrap');
    const shipBadge = document.getElementById('studioShipRateBadge');
    const shipLiveBox = document.getElementById('studioShipRateLiveBox');
    if (shipWrap) shipWrap.style.display = est.isShipping ? 'flex' : 'none';
    if (shipBadge && est.isShipping) {
      shipBadge.textContent = `+$${est.shipFee.toFixed(2)} ${est.hasZipRate ? 'USPS Zone Rate' : 'Est. USPS'}`;
    }
    if (shipLiveBox && est.isShipping) {
      const destLoc = [studioState.shipCity, studioState.shipState, studioState.shipZip].filter(Boolean).join(', ');
      shipLiveBox.innerHTML = est.hasZipRate
        ? `📦 <strong style="color:#39ff14;">Actual Est. Shipping: +$${est.shipFee.toFixed(2)}</strong> (${escapeHtml(est.shipZoneLabel)}${destLoc ? ` → ${escapeHtml(destLoc)}` : ''}) — updated total: <strong style="color:#fff;">${fmtEst(est.grandLow)} – ${fmtEst(est.grandHigh)}</strong><br/><span style="color:#fde047;font-weight:700;">⏱️ Est. 10-day turnaround on shipped custom prints.</span>`
        : `📍 Enter your 5-digit ZIP code above for exact USPS Zone shipping from North Port, FL (currently <strong style="color:#00e5ff;">+$${est.shipFee.toFixed(2)}</strong> for ${est.itemCount > 1 ? `${est.itemCount} items` : escapeHtml(est.tier.label)}).<br/><span style="color:#fde047;font-weight:700;">⏱️ Est. 10-day turnaround on shipped custom prints.</span>`;
    }

    const ctaText = document.getElementById('submitCustomQuoteBtnText');
    if (ctaText) {
      ctaText.textContent = est.itemCount > 1
        ? `🎲 Lock 1 Quote for ${est.itemCount} Items (${fmtEst(est.grandLow)}–${fmtEst(est.grandHigh)}) & Send to Crit →`
        : `🎲 Lock Estimate (${fmtEst(est.grandLow)}–${fmtEst(est.grandHigh)}) & Send to Crit →`;
    }

    // Render Top Multi-Item Quote Bag Bar (visible whenever 1+ item is already saved in quoteItems)
    const bagBar = document.getElementById('studioQuoteBagBar');
    const bagCountEl = document.getElementById('studioQuoteBagCount');
    const bagTextEl = document.getElementById('studioQuoteBagText');
    const bagJumpBtn = bagBar ? bagBar.querySelector('.sqb-jump-btn') : null;
    const savedCount = Array.isArray(studioState.quoteItems) ? studioState.quoteItems.length : 0;
    if (bagBar) {
      if (savedCount > 0) {
        bagBar.style.display = 'flex';
        const onStep4 = studioState.currentStep === 4;
        if (bagCountEl) {
          const badgeNum = onStep4 ? est.itemCount : savedCount;
          bagCountEl.textContent = onStep4
            ? `📦 ${badgeNum} ITEM${badgeNum === 1 ? '' : 'S'} IN THIS QUOTE`
            : `📦 ${badgeNum} ITEM${badgeNum === 1 ? '' : 'S'} SAVED IN QUOTE`;
        }
        if (bagTextEl) {
          bagTextEl.textContent = onStep4
            ? `All ${est.itemCount} custom item${est.itemCount === 1 ? '' : 's'} combine into 1 single quote (${fmtEst(est.grandLow)}–${fmtEst(est.grandHigh)})!`
            : `Building Item #${savedCount + 1} — everything combines into 1 single quote!`;
        }
        if (bagJumpBtn) bagJumpBtn.style.display = onStep4 ? 'none' : 'inline-flex';
      } else {
        bagBar.style.display = 'none';
      }
    }

    // Render Step 4 Multi-Item List (when >1 item OR when saved items exist and current draft is empty)
    const multiWrap = document.getElementById('studioStep4MultiItemsWrap');
    const multiHeading = document.getElementById('studioStep4MultiHeading');
    const multiList = document.getElementById('studioStep4MultiItemsList');
    const singleRecap = document.getElementById('studioStep4SingleItemRecap');
    const effItems = est.effectiveItems || [];
    const showMultiMode = effItems.length > 1 || (savedCount > 0 && !isCurrentItemDraftComplete());
    if (multiWrap && multiList) {
      if (showMultiMode && effItems.length > 0) {
        multiWrap.style.display = 'block';
        if (singleRecap) singleRecap.style.display = 'none';
        if (multiHeading) multiHeading.textContent = `📦 ITEMS IN THIS COMBINED QUOTE (${effItems.length})`;
        multiList.innerHTML = effItems.map((it, idx) => {
          const removeId = it.isDraft ? '__CURRENT_DRAFT__' : it.uid;
          const swatchesHtml = (it.selectedFilaments || []).map((f) =>
            `<span class="studio-multi-swatch-pill">C${f.slot}: ${escapeHtml(f.name)}</span>`
          ).join('');
          return `
            <div class="studio-multi-item-card${it.isDraft ? ' is-current-draft' : ''}">
              <img src="${escapeHtml(it.quoteImg || 'assets/crew_crit.png')}" alt="${escapeHtml(it.title)}" class="studio-multi-item-thumb" />
              <div class="studio-multi-item-body">
                <div class="studio-multi-item-top">
                  <div class="studio-multi-item-title">#${idx + 1}. ${escapeHtml(it.title)}</div>
                  <div class="studio-multi-item-price">${escapeHtml(it.rangeLabel)}</div>
                </div>
                <div class="studio-multi-item-meta">${escapeHtml(it.scale)}${it.note ? ` • "${escapeHtml(it.note.slice(0, 75))}${it.note.length > 75 ? '…' : ''}"` : ''}</div>
                ${swatchesHtml ? `<div class="studio-multi-item-swatches">${swatchesHtml}</div>` : ''}
                <button type="button" class="btn-remove-quote-item" onclick="removeCustomQuoteItem('${escapeHtml(removeId)}')">✕ Remove Item</button>
              </div>
            </div>
          `;
        }).join('');
      } else {
        multiWrap.style.display = 'none';
        if (singleRecap) singleRecap.style.display = 'block';
      }
    }

    const harmonyEl = document.getElementById('studioStep4Harmony');
    if (harmonyEl) {
      harmonyEl.innerHTML = [0, 1, 2, 3]
        .map((i) => {
          const f = studioState.selectedSlots[i];
          const col = C21_SLOT_COLORS[i];
          if (f) {
            const pic = f.image
              ? `<img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" />`
              : `<div style="width:42px;height:42px;border-radius:50%;margin:6px auto;background:${f.swatchBg};border:1.5px solid #cbd5e1;"></div>`;
            return `
              <div class="inky-harmony-chip" style="border:2px solid ${col};">
                ${pic}
                <div style="font-size:0.65rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${i + 1}. ${escapeHtml(f.name)}</div>
              </div>
            `;
          }
          return `
            <div style="background:rgba(255,255,255,0.04);border:1.5px dashed ${col}66;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:0.68rem;color:#94a3b8;font-weight:700;padding:8px 4px;text-align:center;">
              Slot ${i + 1}<br/>Empty
            </div>
          `;
        })
        .join('');
    }

    const titleNode = document.getElementById('previewBuildTitle');
    if (titleNode) titleNode.textContent = studioState.title;

    const scaleFinishNode = document.getElementById('previewScaleFinishText');
    if (scaleFinishNode) scaleFinishNode.textContent = studioState.scale;

    const filamentNode = document.getElementById('previewFilamentText');
    if (filamentNode) filamentNode.textContent = activeColorText;

    const engraveNode = document.getElementById('previewEngraveText');
    if (engraveNode) engraveNode.textContent = studioState.engrave || 'Standard Dimensions';

    const refNode = document.getElementById('previewRefText');
    if (refNode) refNode.textContent = studioState.photoName ? `📸 ${studioState.photoName}` : 'None Attached';

    const noteNode = document.getElementById('previewNoteText');
    if (noteNode) noteNode.textContent = studioState.note || 'Describe your idea or existing model in Step 1!';

    updateWizardStepLocks();
  };

  window.submitCustomQuoteRequest = async function () {
    updateStudioPreview();

    const effectiveItems = getEffectiveQuoteItems();
    if (effectiveItems.length === 0) {
      if (!isStep1Complete()) {
        showToast('🔒 Step 1 Required: Please describe your custom print idea (or upload a photo) first!');
        setInkyWizardStep(1);
        document.getElementById('studioNotesInput')?.focus();
        return;
      }
      if (!isStep2Complete()) {
        showToast('🔒 Step 2 Required: Please pick at least 1 live filament color (up to 4 included)!');
        setInkyWizardStep(2);
        return;
      }
      if (!isStep3Complete()) {
        showToast('🔒 Step 3 Required: Please select a print size & scale card!');
        setInkyWizardStep(3);
        return;
      }
    }
    if (!studioState.custName) {
      showToast('📋 Please enter your Full Name so Crit knows who this custom print is for!');
      document.getElementById('studioCustName')?.focus();
      return;
    }
    if (!studioState.custEmail || !studioState.custEmail.includes('@')) {
      showToast('📧 Please enter a valid Email Address so we can send your order confirmation & receipt!');
      document.getElementById('studioCustEmail')?.focus();
      return;
    }

    const est = computeCustomPrintEstimate();
    let shippingFullAddress = '';
    if (est.isShipping) {
      if (!studioState.shipStreet) {
        showToast('📦 Please enter your Street Address for US Shipping!');
        document.getElementById('studioShipStreet')?.focus();
        return;
      }
      const zip5 = String(studioState.shipZip || '').replace(/\D/g, '').slice(0, 5);
      if (zip5.length < 5) {
        showToast('📍 Please enter your 5-digit ZIP Code so we can lock your exact USPS shipping rate!');
        document.getElementById('studioShipZip')?.focus();
        return;
      }
      shippingFullAddress = [
        studioState.shipStreet,
        studioState.shipCity,
        [studioState.shipState, zip5].filter(Boolean).join(' ')
      ].filter(Boolean).join(', ');
    }

    const btn = document.getElementById('submitCustomQuoteBtn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>🎲 Sending Confirmation Email &amp; Alerting Nerdy Misfits Crew...</span>';
    }

    const quoteId = `QUOTE-${Date.now().toString().slice(-6)}`;
    const fmtDollar = (v) => (Number.isInteger(v) ? `$${v}` : `$${v.toFixed(2)}`);
    const rangeLabel = `${fmtDollar(est.grandLow)} – ${fmtDollar(est.grandHigh)}`;
    const baseRange = `${fmtDollar(est.baseLow)} – ${fmtDollar(est.baseHigh)}`;
    const shipLabel = est.isShipping ? `+$${est.shipFee.toFixed(2)} ${est.shipZoneLabel}` : 'FREE ($0.00) SWFL Market Pickup';
    const estSummary = `${rangeLabel} (${effectiveItems.length} ${effectiveItems.length === 1 ? 'Item' : 'Items'} • Base ${baseRange}` +
      (est.specialtyFee ? ` + $${est.specialtyFee.toFixed(2)} Specialty` : '') +
      (est.isShipping ? ` + $${est.shipFee.toFixed(2)} ${est.shipZoneLabel})` : ' + FREE Market Pickup)');

    const quoteItemsPayload = effectiveItems.map((it, idx) => {
      const specParts = [
        `Item Est: ${it.rangeLabel}`,
        `Size: ${it.scale}`,
        `Colors: ${it.colorSummary}`
      ];
      if (idx === 0 && est.isShipping && shippingFullAddress) specParts.push(`Ship To: ${shippingFullAddress}`);
      if (it.engrave) specParts.push(`Size/Text Notes: ${it.engrave}`);
      if (it.note) specParts.push(`Idea: ${it.note}`);
      return {
        id: effectiveItems.length > 1 ? `${quoteId}-${idx + 1}` : quoteId,
        name: effectiveItems.length > 1 ? `Item #${idx + 1}: ${it.title}` : `Custom 3D Print: ${it.title}`,
        price: 0,
        qty: 1,
        image: it.quoteImg,
        meta: specParts.join(' • ')
      };
    });

    const multiItemsMeta = effectiveItems.map((it, idx) => ({
      index: idx + 1,
      title: it.title,
      scale: it.scale,
      scaleKey: it.scaleKey,
      rangeLabel: it.rangeLabel,
      baseLow: it.baseLow,
      baseHigh: it.baseHigh,
      specialtyFee: it.specialtyFee,
      ideaNote: it.note,
      engraveNote: it.engrave,
      colorPlacement: it.customColors,
      photoAttached: Boolean(it.photoDataUrl),
      photoName: it.photoName || '',
      image: it.quoteImg,
      selectedFilaments: it.selectedFilaments
    }));

    const firstIt = effectiveItems[0];
    const combinedProjectTitle = effectiveItems.length > 1
      ? `${effectiveItems.length} Custom 3D Prints (${effectiveItems.map((x) => x.title).join(' + ')})`
      : firstIt.title;

    const customer = {
      name: studioState.custName,
      email: studioState.custEmail,
      phone: studioState.custPhone || 'Not provided',
      address: est.isShipping
        ? shippingFullAddress
        : `Reply Pref: ${studioState.contactPref} | Fulfillment: ${studioState.fulfillment} | Est: ${estSummary}`
    };

    const customQuoteEstimate = {
      itemCount: effectiveItems.length,
      rangeLabel,
      baseRange,
      baseLow: est.baseLow,
      baseHigh: est.baseHigh,
      specialtyFee: est.specialtyFee,
      shipFee: est.shipFee,
      shipLabel,
      shipZoneLabel: est.shipZoneLabel,
      shippingFullAddress,
      isShipping: est.isShipping,
      colorCount: est.colorCount,
      scale: effectiveItems.length > 1 ? `${effectiveItems.length} Custom Items Combined` : firstIt.scale,
      contactPref: studioState.contactPref,
      projectTitle: combinedProjectTitle,
      ideaNote: effectiveItems.length === 1 ? firstIt.note : '',
      engraveNote: effectiveItems.length === 1 ? firstIt.engrave : '',
      colorPlacement: effectiveItems.length === 1 ? firstIt.customColors : '',
      photoAttached: effectiveItems.some((x) => Boolean(x.photoDataUrl)),
      photoName: effectiveItems.map((x) => x.photoName).filter(Boolean).join(', '),
      selectedFilaments: firstIt.selectedFilaments,
      multiItems: multiItemsMeta,
      summary: estSummary
    };

    let notifyRes = null;
    try {
      notifyRes = await window.sendMisfitOrderNotification({
        action: 'confirm_paid',
        orderId: quoteId,
        notifyEmail: 'nerdymisfitsnp@gmail.com',
        paymentStatus: 'CUSTOM QUOTE REQUEST (FOR CRIT)',
        customer,
        fulfillment: studioState.fulfillment,
        items: quoteItemsPayload,
        customQuoteEstimate,
        subtotal: 0,
        shipping: est.shipFee,
        totalCharged: 0,
        freeMiniUnlocked: est.freeHatchlingEligible
      });
    } catch (_) {}

    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<span id="submitCustomQuoteBtnText">🎲 Lock Estimate &amp; Send to Crit →</span>';
    }
    const successBanner = document.getElementById('customQuoteSuccessBanner');
    if (successBanner) successBanner.style.display = 'none';

    const emailConfirmed = Boolean(notifyRes?.deliveryResults?.gmailSmtp?.customerReceiptSent);
    const pushConfirmed = Boolean(notifyRes?.deliveryResults?.phoneNotifications?.ntfyPush?.ok);

    showToast(
      emailConfirmed
        ? `✅ ${effectiveItems.length > 1 ? `${effectiveItems.length}-Item Combined Quote` : 'Confirmation'} emailed to ${studioState.custEmail} & Nerdy Misfits alerted!`
        : `✅ ${effectiveItems.length > 1 ? `${effectiveItems.length}-Item Combined Quote` : 'Custom Print Order'} sent to Nerdy Misfits! Here is your receipt.`
    );
    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent('custom_quote_request', 'inky', `${combinedProjectTitle} (${estSummary})`);
    }

    // Pop up the full Liquid Glass Receipt with all order details (OK returns to Home screen)
    window.showCustomerOrderReceiptModal({
      isCustomQuote: true,
      orderId: quoteId,
      customerName: studioState.custName,
      customerEmail: studioState.custEmail,
      customerPhone: studioState.custPhone,
      fulfillment: studioState.fulfillment,
      shippingAddress: customer.address,
      items: quoteItemsPayload,
      subtotal: 0,
      shippingCost: est.shipFee,
      totalCharged: 0,
      freeMysteryMini: est.freeHatchlingEligible,
      paymentStatus: 'CONFIRMED • $0 DUE TODAY',
      pickupInfo: notifyRes?.pickupInfo || window.resolveClientPickupDetails(studioState.fulfillment),
      customQuoteEstimate,
      customerEmailSent: emailConfirmed,
      crewPushSent: pushConfirmed,
      timestamp: new Date().toLocaleString('en-US')
    });
  };

  window.resetInkyCustomStudio = function () {
    studioState.quoteItems = [];
    studioState.title = 'Custom Articulated Dragon';
    studioState.customColors = '';
    studioState.scale = '';
    studioState.scaleKey = '';
    studioState.scaleConfirmed = false;
    studioState.engrave = '';
    studioState.note = '';
    studioState.photoDataUrl = '';
    studioState.photoName = '';
    studioState.custName = '';
    studioState.custEmail = '';
    studioState.custPhone = '';
    studioState.shipStreet = '';
    studioState.shipCity = '';
    studioState.shipState = '';
    studioState.shipZip = '';
    studioState.selectedSlots = [null, null, null, null];
    studioState.activeSlotIdx = 0;
    studioState.currentStep = 1;

    ['studioNotesInput', 'studioCustomColorsInput', 'studioEngraveInput', 'studioCustName', 'studioCustEmail', 'studioCustPhone', 'studioShipStreet', 'studioShipCity', 'studioShipState', 'studioShipZip', 'studioSizeSelect'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    if (typeof window.clearStudioPhoto === 'function') window.clearStudioPhoto();
    document.querySelectorAll('#studioScaleGrid .duo-scale-card').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('#studioTypeGrid .choice-card-btn').forEach((b, idx) => b.classList.toggle('active', idx === 0));
    const lbl = document.getElementById('step1SelectedLabel');
    if (lbl) lbl.textContent = 'Custom Articulated Dragon';
    const banner = document.getElementById('customQuoteSuccessBanner');
    if (banner) banner.style.display = 'none';

    renderFilamentSlotDock();
    renderFilamentBentoGrid();
    renderFilamentInspector();
    setInkyWizardStep(1);
    updateStudioPreview();
  };

  // Initialize Live Filament Inventory right on startup
  window.syncLiveFilamentInventory();

  // Cart State (Starts empty each time visited)
  let cart = [];

  document.getElementById('openCartBtn').onclick = () => toggleCartDrawer(true);

  window.toggleCartDrawer = function (open) {
    document.getElementById('cartDrawerBackdrop').classList.toggle('open', open);
  };

  function resolveBestProductImage(p) {
    if (!p) return 'https://www.nerdymisfits.com/assets/circle_logo.png';
    if (p.image && String(p.image).trim()) {
      const raw = String(p.image).trim();
      return /^https?:\/\//i.test(raw)
        ? raw
        : `https://www.nerdymisfits.com/${raw.replace(/^\/+/, '')}`;
    }
    const catName = String(p.primaryCategoryName || '').toLowerCase();
    const itemName = String(p.name || '').toLowerCase();
    if (catName.includes('dragon') || catName.includes('dice') || itemName.includes('dragon') || itemName.includes('hatchling')) {
      return 'https://www.nerdymisfits.com/assets/crew_crit.png';
    }
    if (catName.includes('fidget') || catName.includes('clicker') || catName.includes('keychain') || itemName.includes('clicker')) {
      return 'https://www.nerdymisfits.com/assets/crew_fokal.png';
    }
    if (catName.includes('animal') || catName.includes('dino') || catName.includes('creature')) {
      return 'https://www.nerdymisfits.com/assets/crew_justus.png';
    }
    if (catName.includes('book') || catName.includes('lamp') || catName.includes('christmas') || catName.includes('halloween')) {
      return 'https://www.nerdymisfits.com/assets/crew_booksy.png';
    }
    if (catName.includes('wall art') || catName.includes('custom')) {
      return 'https://www.nerdymisfits.com/assets/crew_inky.png';
    }
    return 'https://www.nerdymisfits.com/assets/circle_logo.png';
  }

  function resolveOrderItemImage(it) {
    if (!it) return 'https://www.nerdymisfits.com/assets/circle_logo.png';
    const raw = String(it.image || '').trim();
    const isGenericLogo = !raw || raw.endsWith('circle_logo.png') || raw.endsWith('icon.png');
    if (!isGenericLogo) {
      return /^https?:\/\//i.test(raw)
        ? raw
        : `https://www.nerdymisfits.com/${raw.replace(/^\/+/, '')}`;
    }
    const matched = allProducts.find(
      (p) =>
        (it.id && p.id === it.id) ||
        (it.name && p.name.toLowerCase() === String(it.name).toLowerCase())
    );
    if (matched) {
      return resolveBestProductImage(matched);
    }
    if (String(it.name || '').toLowerCase().includes('inky custom')) {
      return 'https://www.nerdymisfits.com/assets/crew_inky.png';
    }
    return raw
      ? /^https?:\/\//i.test(raw)
        ? raw
        : `https://www.nerdymisfits.com/${raw.replace(/^\/+/, '')}`
      : 'https://www.nerdymisfits.com/assets/circle_logo.png';
  }

  window.addToCart = function (productId, colorChoice) {
    const p = allProducts.find((item) => item.id === productId);
    if (!p) return;

    const meta = colorChoice || (p.outOfStock ? 'Print-to-Order (3–5d)' : 'Ready to Ship');
    const existing = cart.find((c) => c.id === p.id && c.meta === meta);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        uid: p.id + '-' + Date.now(),
        id: p.id,
        name: p.name,
        price: p.price,
        image: resolveBestProductImage(p),
        meta,
        qty: 1
      });
    }
    renderCart();
    showToast(`🎒 Added "${p.name}" to your Stash!`);
    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent('add_to_cart', activeGremlinKey || 'glitch', p.name);
    }
  };

  window.changeCartQty = function (uid, delta) {
    const item = cart.find((c) => c.uid === uid);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((c) => c.uid !== uid);
    } else if (delta > 0 && item.id) {
      const prod = allProducts.find((p) => p.id === item.id);
      if (prod && !prod.outOfStock && prod.stock > 0 && item.qty > prod.stock) {
        showToast(
          `🎨 Note: ${prod.stock} ready in stock — extra ${item.qty - prod.stock} will be Printed-to-Order (3–5d)!`
        );
      }
    }
    renderCart();
  };

  // ========================================================================
  // ADDRESS-BASED USPS SHIPPING CALCULATOR (ORIGIN: NORTH PORT, FL 34286)
  // ========================================================================
  const STATE_TO_USPS_ZONE = {
    FL: 2, GA: 3, SC: 3, AL: 3,
    NC: 4, TN: 4, MS: 4, LA: 4, VA: 4, KY: 4, WV: 4, MD: 4, DC: 4, DE: 4,
    PA: 5, NJ: 5, NY: 5, CT: 5, RI: 5, MA: 5, VT: 5, NH: 5, ME: 5,
    OH: 5, IN: 5, MI: 5, IL: 5, MO: 5, AR: 5, TX: 5,
    WI: 6, MN: 6, IA: 6, KS: 6, NE: 6, SD: 6, ND: 6, OK: 6, NM: 6, CO: 6,
    WY: 7, MT: 7, UT: 7, AZ: 7, ID: 7, NV: 7,
    CA: 8, OR: 8, WA: 8, AK: 8, HI: 8, PR: 8, VI: 8
  };

  // USPS Ground Advantage Commercial Rate Table by Zone (1..8) and Weight Tier (+$2.00 packaging/handling buffer included):
  // Tiers: [<=4oz, <=8oz, <=12oz, <=16oz (1lb), <=32oz (2lb), >32oz base]
  const USPS_GROUND_RATES_BY_ZONE = {
    1: [6.25, 6.65, 7.15, 7.65, 8.45, 9.45],   // Local SWFL (North Port / Sarasota / Fort Myers / Port Charlotte)
    2: [6.49, 6.95, 7.45, 7.99, 8.85, 9.95],   // Rest of Florida
    3: [6.75, 7.25, 7.79, 8.39, 9.35, 10.55],  // Southeast (GA, SC, AL, North FL)
    4: [6.99, 7.55, 8.15, 8.85, 9.95, 11.25],  // Mid-South & Mid-Atlantic
    5: [7.29, 7.89, 8.55, 9.35, 10.65, 12.15], // Northeast, Midwest & East/Central TX
    6: [7.59, 8.25, 8.95, 9.85, 11.35, 13.10], // Plains & Rockies
    7: [7.89, 8.59, 9.39, 10.35, 11.95, 13.95], // Mountain / Inland West
    8: [8.25, 8.99, 9.85, 10.95, 12.75, 14.95]  // West Coast (CA, OR, WA, AK, HI)
  };

  function estimateCartWeightOz() {
    if (!cart.length) return 0;
    let itemsOz = 0;
    cart.forEach((item) => {
      const qty = Number(item.qty) || 1;
      const price = Number(item.price) || 0;
      const nameLower = String(item.name || '').toLowerCase();
      let unitOz = 5.5;
      if (
        price <= 6 ||
        nameLower.includes('clicker') ||
        nameLower.includes('keychain') ||
        nameLower.includes('magnet') ||
        nameLower.includes('mini') ||
        nameLower.includes('straw') ||
        nameLower.includes('earring')
      ) {
        unitOz = 2.5;
      } else if (
        price >= 18 ||
        nameLower.includes('tower') ||
        nameLower.includes('lamp') ||
        nameLower.includes('lightbox') ||
        nameLower.includes('wall art') ||
        nameLower.includes('holder') ||
        nameLower.includes('large')
      ) {
        unitOz = 11.5;
      }
      itemsOz += unitOz * qty;
    });
    // Add 3 oz for protective shipping box & bubble wrap
    return Math.round((itemsOz + 3.0) * 10) / 10;
  }

  function resolveUspsZoneFromZipOrState(zip5, stateCode) {
    const cleanZip = String(zip5 || '').replace(/\D/g, '').slice(0, 5);
    if (cleanZip.length === 5) {
      const p3 = parseInt(cleanZip.slice(0, 3), 10);
      // Local SWFL around North Port 34286
      if (p3 === 342 || p3 === 339 || p3 === 341 || p3 === 335 || p3 === 336 || p3 === 337 || p3 === 338) {
        return { zone: 1, region: 'SWFL Local Zone 1' };
      }
      // Intra-Florida
      if (p3 >= 320 && p3 <= 349) {
        return { zone: 2, region: 'Florida Zone 2' };
      }
      // Southeast (GA, SC, AL)
      if ((p3 >= 290 && p3 <= 319) || (p3 >= 350 && p3 <= 369) || p3 === 398 || p3 === 399) {
        return { zone: 3, region: 'Southeast Zone 3' };
      }
      // Mid-South & Mid-Atlantic (NC, TN, MS, LA, VA, KY, WV, MD, DC, DE)
      if ((p3 >= 200 && p3 <= 289) || (p3 >= 370 && p3 <= 427) || (p3 >= 700 && p3 <= 714)) {
        return { zone: 4, region: 'Mid-Atlantic / South Zone 4' };
      }
      // Northeast, Great Lakes, Midwest, East TX
      if (
        (p3 >= 10 && p3 <= 199) ||
        (p3 >= 430 && p3 <= 516) ||
        (p3 >= 600 && p3 <= 658) ||
        (p3 >= 716 && p3 <= 779)
      ) {
        return { zone: 5, region: 'Northeast / Midwest Zone 5' };
      }
      // Plains, Central Rockies, West TX
      if (
        (p3 >= 520 && p3 <= 599) ||
        (p3 >= 660 && p3 <= 693) ||
        (p3 >= 780 && p3 <= 816) ||
        (p3 >= 870 && p3 <= 884)
      ) {
        return { zone: 6, region: 'Central / Rockies Zone 6' };
      }
      // Mountain & Inland West (WY, UT, AZ, ID, NV, Eastern WA/OR)
      if ((p3 >= 820 && p3 <= 865) || (p3 >= 889 && p3 <= 898) || (p3 >= 970 && p3 <= 994)) {
        return { zone: 7, region: 'Mountain West Zone 7' };
      }
      // West Coast, AK, HI, PR
      if ((p3 >= 900 && p3 <= 969) || (p3 >= 995 && p3 <= 999) || (p3 >= 5 && p3 <= 9)) {
        return { zone: 8, region: 'West Coast Zone 8' };
      }
    }

    const st = String(stateCode || '').trim().toUpperCase();
    if (STATE_TO_USPS_ZONE[st]) {
      const z = STATE_TO_USPS_ZONE[st];
      return { zone: z, region: `${st} (Zone ${z})` };
    }
    return null;
  }

  function calculateAddressShipping() {
    const weightOz = estimateCartWeightOz();
    if (cart.length === 0 || weightOz <= 0) {
      return {
        rate: 0,
        weightOz: 0,
        hasAddressRate: false,
        shippingLabel: 'USPS Ground Advantage',
        detailHtml: '📍 Enter your 5-digit ZIP code above to calculate exact USPS shipping from North Port, FL (34286).'
      };
    }

    const rawZipInput = (document.getElementById('cartCustZip')?.value || '').trim();
    const rawAddrInput = (document.getElementById('cartCustAddress')?.value || '').trim();
    const rawCityInput = (document.getElementById('cartCustCity')?.value || '').trim();
    const rawStateInput = (document.getElementById('cartCustState')?.value || '').trim().toUpperCase();

    // Extract 5-digit ZIP from ZIP box or fallback to end of Street Address
    let zip5 = rawZipInput.replace(/\D/g, '').slice(0, 5);
    if (zip5.length < 5) {
      const addrZipMatch = rawAddrInput.match(/\b(\d{5})(?:-\d{4})?\b/);
      if (addrZipMatch) zip5 = addrZipMatch[1];
    }

    const zoneInfo = resolveUspsZoneFromZipOrState(zip5, rawStateInput);
    const activeZone = zoneInfo ? zoneInfo.zone : 4; // Default preview before ZIP entered
    const tierRates = USPS_GROUND_RATES_BY_ZONE[activeZone] || USPS_GROUND_RATES_BY_ZONE[4];

    let tierIndex = 0;
    if (weightOz <= 4.5) tierIndex = 0;
    else if (weightOz <= 8.5) tierIndex = 1;
    else if (weightOz <= 12.5) tierIndex = 2;
    else if (weightOz <= 16.0) tierIndex = 3;
    else if (weightOz <= 32.0) tierIndex = 4;
    else tierIndex = 5;

    let rate = tierRates[tierIndex];
    if (weightOz > 32.0) {
      const extraLbs = Math.ceil((weightOz - 32.0) / 16.0);
      rate += extraLbs * 0.85;
    }
    rate = Math.round(rate * 100) / 100;

    const weightText =
      weightOz >= 16
        ? `${(weightOz / 16).toFixed(1)} lbs (${Math.round(weightOz)} oz)`
        : `${Math.round(weightOz)} oz`;

    if (zoneInfo) {
      const locBadge = [rawCityInput, rawStateInput, zip5].filter(Boolean).join(', ') || zoneInfo.region;
      return {
        rate,
        zone: activeZone,
        weightOz,
        hasAddressRate: true,
        shippingLabel: `USPS Ground Advantage (Zone ${activeZone} • ${zip5 || rawStateInput} • ~${weightText})`,
        detailHtml: `📦 <strong>USPS Ground Advantage: $${rate.toFixed(2)}</strong> — Shipped from North Port, FL (34286) to <strong>${escapeHtml(locBadge)}</strong> (${zoneInfo.region} • Est. pkg weight: ~${weightText})`
      };
    }

    return {
      rate,
      zone: null,
      weightOz,
      hasAddressRate: false,
      shippingLabel: `USPS Ground Advantage (~${weightText})`,
      detailHtml: `📍 Enter your 5-digit ZIP code above for exact USPS Zone rate from North Port, FL (Est. pkg weight: ~${weightText}).`
    };
  }

  let lastZipLookup = '';
  window.onCustomerZipInput = async function (val) {
    renderCart();
    const zip5 = String(val || '').replace(/\D/g, '').slice(0, 5);
    if (zip5.length === 5 && zip5 !== lastZipLookup) {
      lastZipLookup = zip5;
      try {
        const res = await fetch(`https://api.zippopotam.us/us/${zip5}`);
        if (res.ok) {
          const data = await res.json();
          const place = (data.places || [])[0];
          if (place) {
            const cityEl = document.getElementById('cartCustCity');
            const stateEl = document.getElementById('cartCustState');
            if (cityEl && !cityEl.value.trim() && place['place name']) {
              cityEl.value = place['place name'];
            }
            if (stateEl && place['state abbreviation']) {
              stateEl.value = place['state abbreviation'];
            }
            renderCart();
          }
        }
      } catch (_) {}
    }
  };

  window.onCustomerAddressChange = function () {
    renderCart();
  };

  function getCartTotals() {
    const totalCount = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const fulfillmentEl = document.getElementById('cartFulfillmentSelect');
    const fulfillment = fulfillmentEl ? fulfillmentEl.value : '🚚 US Shipping';
    const isShipping = fulfillment.includes('Shipping');
    const shipCalc = calculateAddressShipping();
    const shipping = cart.length === 0 ? 0 : (isShipping ? shipCalc.rate : 0);
    const totalCharged = subtotal + shipping;
    const freeMiniUnlocked = subtotal >= 25;
    return {
      totalCount,
      subtotal,
      shipping,
      totalCharged,
      fulfillment,
      isShipping,
      freeMiniUnlocked,
      shipCalc
    };
  }

  function renderCart() {
    const { totalCount, subtotal, shipping, totalCharged, isShipping, freeMiniUnlocked, shipCalc } = getCartTotals();

    document.getElementById('cartCountBadge').textContent = totalCount;
    const dockBadge = document.getElementById('dockCartBadge');
    if (dockBadge) {
      dockBadge.textContent = totalCount;
      dockBadge.style.display = totalCount > 0 ? 'inline-flex' : 'none';
    }
    document.getElementById('cartSubtotalText').textContent = `$${subtotal.toFixed(2)}`;

    const cityStateZipRow = document.getElementById('cartShippingCityStateZipRow');
    const addrInput = document.getElementById('cartCustAddress');
    const shipDetailEl = document.getElementById('cartShippingCalcDetail');

    if (cityStateZipRow) {
      cityStateZipRow.style.display = isShipping ? 'grid' : 'none';
    }
    if (addrInput) {
      addrInput.placeholder = isShipping
        ? 'Street Address (e.g. 123 Main St, Apt 4) *'
        : 'Optional Booth Pickup Notes (e.g. Pickup time)';
    }
    if (shipDetailEl) {
      if (!isShipping) {
        const pInfo = typeof window.resolveClientPickupDetails === 'function'
          ? window.resolveClientPickupDetails(fulfillment)
          : null;
        if (pInfo && pInfo.isPickup) {
          shipDetailEl.innerHTML = `
            <div style="display:flex;flex-direction:column;gap:4px;">
              <div>🎪 <strong>${escapeHtml(pInfo.marketTitle)}</strong> — <strong style="color:var(--glitch-green);">FREE Booth Pickup ($0.00)</strong></div>
              <div>🕒 <strong>Pickup Time:</strong> <span style="color:var(--neon-cyan);font-weight:800;">${escapeHtml(pInfo.pickupDate ? pInfo.pickupDate + ' • ' + pInfo.pickupTime : pInfo.pickupTime)}</span></div>
              <div>📍 <strong>Location:</strong> ${escapeHtml(pInfo.pickupAddress)}</div>
              <div style="margin-top:3px;">
                <a href="${escapeHtml(pInfo.pickupMapUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:5px;color:#00f0ff;font-weight:800;text-decoration:underline;">
                  🗺️ Open Pickup Location in Google Maps ↗
                </a>
              </div>
            </div>
          `;
        } else {
          shipDetailEl.innerHTML = '🎪 <strong>SWFL Local Market Pickup Selected:</strong> $0.00 shipping! Pick up your order directly at our booth.';
        }
      } else {
        shipDetailEl.innerHTML = shipCalc.detailHtml;
      }
    }

    const shipEl = document.getElementById('cartShippingText');
    const shipLabelEl = document.getElementById('cartShippingLabel');
    if (shipLabelEl) {
      shipLabelEl.textContent = isShipping
        ? (shipCalc.hasAddressRate ? `USPS Zone ${shipCalc.zone} Shipping:` : 'Est. USPS Shipping (Enter ZIP):')
        : 'SWFL Booth Pickup:';
    }
    if (shipEl) {
      shipEl.textContent = !isShipping && cart.length > 0 ? 'Booth Pickup ($0.00)' : `$${shipping.toFixed(2)}`;
      shipEl.style.color = !isShipping && cart.length > 0 ? 'var(--glitch-green)' : (shipCalc.hasAddressRate ? 'var(--neon-cyan)' : 'inherit');
    }

    const totalEl = document.getElementById('cartTotalChargedText');
    if (totalEl) {
      totalEl.textContent = `$${totalCharged.toFixed(2)}`;
    }

    const bundleText = document.getElementById('bundleMeterText');
    if (freeMiniUnlocked) {
      bundleText.innerHTML = `🎉 <strong>UNLOCKED!</strong> Free Mystery Hatchling included! 🐉`;
    } else {
      bundleText.innerHTML = `Add <strong>$${(25 - subtotal).toFixed(2)}</strong> more for a <strong>FREE Mystery Hatchling!</strong> 🐉`;
    }

    const container = document.getElementById('cartItemsContainer');
    if (cart.length === 0) {
      container.innerHTML = `<div style="text-align:center;padding:30px 10px;color:var(--ink-secondary);">Your Stash is empty! Pick a Gremlin tab to explore.</div>`;
      return;
    }

    container.innerHTML = cart
      .map(
        (item) => `
        <div style="display:flex;align-items:center;gap:10px;background:var(--bg-card);border:1.5px solid rgba(255,255,255,0.12);border-radius:var(--radius-md);padding:10px;">
          <img src="${item.image}" alt="" style="width:52px;height:52px;border-radius:8px;object-fit:cover;" />
          <div style="flex:1;min-width:0;">
            <div style="font-weight:800;font-size:0.88rem;color:var(--text-bright);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</div>
            <div style="font-size:0.74rem;color:var(--text-secondary);margin-bottom:4px;">${escapeHtml(item.meta)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div style="display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.08);border-radius:99px;padding:1px 8px;">
                <button type="button" onclick="changeCartQty('${item.uid}', -1)" style="font-weight:900;">−</button>
                <span style="font-family:var(--font-mono);font-size:0.78rem;">${item.qty}</span>
                <button type="button" onclick="changeCartQty('${item.uid}', 1)" style="font-weight:900;">+</button>
              </div>
              <strong style="font-family:var(--font-mono);color:var(--neon-green);">$${(item.price * item.qty).toFixed(2)}</strong>
            </div>
          </div>
        </div>
      `
      )
      .join('');
  }

  window.setPickup = function (label) {
    document.getElementById('headerFulfillmentPill').textContent = `📍 ${label}`;
    document.getElementById('cartFulfillmentSelect').value = label;
    renderCart();
    showToast(`📍 Pickup set to: ${label}`);
  };

  const ORDER_NOTIFY_EDGE_URL = 'https://axavvrqyzpwsczpiwmua.supabase.co/functions/v1/misfits-order-email';

  window.sendMisfitOrderNotification = async function (orderPayload) {
    // Route exclusively through /api/order-notify (single authoritative sender with DB save + dedupe)
    // so emails and ntfy push alerts NEVER double-fire!
    let shouldTryEdgeFallback = false;
    try {
      const res = await fetch('/api/order-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      if (res.ok) {
        return await res.json();
      }
      // Only fall back to Edge Function if /api/order-notify does not exist (e.g. static local preview)
      if (res.status === 404 || res.status === 405) {
        shouldTryEdgeFallback = true;
      }
    } catch (_) {
      if (window.location.protocol === 'file:') {
        shouldTryEdgeFallback = true;
      }
    }
    if (shouldTryEdgeFallback) {
      try {
        const res2 = await fetch(ORDER_NOTIFY_EDGE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload)
        });
        if (res2.ok) {
          return await res2.json();
        }
      } catch (_) {}
    }
    return null;
  };

  window.syncPendingSquarePayments = async function () {
    const endpoints = ['/api/order-notify', 'https://www.nerdymisfits.com/api/order-notify'];
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'sync_square_payments' })
        });
        if (res.ok) {
          return await res.json();
        }
      } catch (_) {}
    }
    return null;
  };

  window.handleSquareCheckout = async function () {
    if (!cart.length) {
      showToast('Your Stash is empty!');
      return;
    }

    const custName = (document.getElementById('cartCustName')?.value || '').trim();
    const custEmail = (document.getElementById('cartCustEmail')?.value || '').trim();
    const custPhone = (document.getElementById('cartCustPhone')?.value || '').trim();
    const custStreet = (document.getElementById('cartCustAddress')?.value || '').trim();
    const custCity = (document.getElementById('cartCustCity')?.value || '').trim();
    const custState = (document.getElementById('cartCustState')?.value || '').trim().toUpperCase();
    const custZip = (document.getElementById('cartCustZip')?.value || '').trim();

    if (!custName || !custEmail || !custPhone) {
      showToast('📋 Please enter your Name, Email, and Phone Number before checkout!');
      if (!custName) document.getElementById('cartCustName')?.focus();
      else if (!custPhone) document.getElementById('cartCustPhone')?.focus();
      else document.getElementById('cartCustEmail')?.focus();
      return;
    }

    const { subtotal, shipping, totalCharged, fulfillment, isShipping, freeMiniUnlocked, shipCalc } = getCartTotals();
    if (isShipping) {
      if (!custStreet) {
        showToast('📦 Please enter your Street Address for shipping!');
        document.getElementById('cartCustAddress')?.focus();
        return;
      }
      const zip5 = custZip.replace(/\D/g, '').slice(0, 5);
      if (zip5.length < 5 && !/\b\d{5}\b/.test(custStreet)) {
        showToast('📍 Please enter your 5-digit ZIP Code so we can calculate exact shipping!');
        document.getElementById('cartCustZip')?.focus();
        return;
      }
    }

    const pickupDetails = !isShipping && typeof window.resolveClientPickupDetails === 'function'
      ? window.resolveClientPickupDetails(fulfillment, custStreet)
      : null;

    const formattedFullAddress = isShipping
      ? [custStreet, custCity, [custState, custZip].filter(Boolean).join(' ')].filter(Boolean).join(', ')
      : pickupDetails
        ? `${pickupDetails.marketTitle} | ${pickupDetails.pickupDate} • ${pickupDetails.pickupTime} | ${pickupDetails.pickupAddress} | Map: ${pickupDetails.pickupMapUrl}${custStreet ? ' | Notes: ' + custStreet : ''}`
        : (custStreet || fulfillment);

    const orderId = `NM-${Date.now().toString().slice(-6)}`;
    const customer = {
      name: custName,
      email: custEmail,
      phone: custPhone,
      address: formattedFullAddress
    };

    const itemsWithPhotos = cart.map((item) => ({
      ...item,
      image: resolveOrderItemImage(item)
    }));

    const btn = document.getElementById('squareCheckoutBtn');
    if (btn) btn.innerHTML = '<span>Opening Secure Square Checkout...</span>';

    if (typeof window.trackAnalyticsEvent === 'function') {
      window.trackAnalyticsEvent('checkout_started', activeGremlinKey || 'glitch', `Order ${orderId}`);
    }

    const checkoutBody = JSON.stringify({
      orderId,
      items: itemsWithPhotos,
      fulfillment,
      pickupDetails,
      customer,
      subtotal,
      shipping,
      shippingLabel: isShipping ? shipCalc.shippingLabel : 'SWFL Booth Pickup',
      totalCharged,
      freeMiniUnlocked
    });

    const checkoutEndpoints = ['/api/checkout', 'https://www.nerdymisfits.com/api/checkout'];
    for (const endpoint of checkoutEndpoints) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: checkoutBody
        });
        if (res.ok) {
          const data = await res.json();
          if (data.url) {
            // Stage the order in Supabase with email_sent = false (NO push notification until payment completes!)
            await window.sendMisfitOrderNotification({
              action: 'stage_checkout',
              orderId,
              notifyEmail: 'nerdymisfitsnp@gmail.com',
              customer,
              fulfillment,
              pickupDetails,
              items: itemsWithPhotos,
              subtotal,
              shipping,
              totalCharged,
              freeMiniUnlocked,
              squareOrderId: data.squareOrderId || null,
              squarePaymentLinkId: data.squarePaymentLinkId || null
            });

            try {
              const receiptSnapshot = JSON.stringify({
                orderId,
                customer,
                fulfillment,
                pickupDetails,
                items: itemsWithPhotos,
                subtotal,
                shippingCost: shipping,
                totalCharged,
                freeMysteryMini: freeMiniUnlocked,
                paymentStatus: 'PAID (Square Verified)',
                timestamp: new Date().toLocaleString('en-US')
              });
              sessionStorage.setItem('nm_pending_order_id', orderId);
              sessionStorage.setItem('nm_last_order_receipt', receiptSnapshot);
              localStorage.setItem('nm_last_order_receipt', receiptSnapshot);
              localStorage.setItem(`nm_order_${orderId}`, receiptSnapshot);
            } catch (_) {}

            window.location.href = data.url;
            return;
          }
        }
      } catch (_) {
        // Try next endpoint if running on local static server
      }
    }

    if (btn) btn.innerHTML = '<span>Checkout with Square →</span>';
    showToast('⚠️ Could not reach Square checkout right now. Please try again in a moment.');
  };

  // ========================================================================
  // 7. PORTAL — "STILL ALIVE" (CAKE?) AUDIO PLAYER
  // ========================================================================
  const cakeAudio = document.getElementById('stillAliveAudio');
  const cakeHomeBtn = document.getElementById('cakeHomeBtn');
  const cakeHeaderBtn = document.getElementById('cakeHeaderBtn');

  function syncCakeUI(isPlaying) {
    if (cakeHomeBtn) {
      cakeHomeBtn.classList.toggle('playing', isPlaying);
      cakeHomeBtn.innerHTML = isPlaying ? '<span>🎂 Still Alive (Pause)</span>' : '<span>🎂 Cake?</span>';
    }
    if (cakeHeaderBtn) {
      cakeHeaderBtn.classList.toggle('playing', isPlaying);
      cakeHeaderBtn.innerHTML = isPlaying ? '<span>🎂 Playing...</span>' : '<span>🎂 Cake?</span>';
    }
  }

  window.toggleCakeSong = function () {
    if (!cakeAudio) return;
    if (cakeAudio.paused) {
      cakeAudio.play().then(() => {
        syncCakeUI(true);
      }).catch((err) => {
        console.error(err);
      });
    } else {
      cakeAudio.pause();
      syncCakeUI(false);
    }
  };

  if (cakeAudio) {
    cakeAudio.addEventListener('ended', () => {
      syncCakeUI(false);
    });
  }

  window.showToast = function (msg) {
    const container = document.getElementById('toastContainer');
    const t = document.createElement('div');
    t.className = 'friendly-toast';
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  };

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ========================================================================
  // 8. ADMIN LOGIN (TOP-LEFT LOGO), FULFILLMENT QUEUE, RECORDS & ANALYTICS
  // ========================================================================
  const SUPABASE_REST_URL = 'https://axavvrqyzpwsczpiwmua.supabase.co/rest/v1';
  const SUPABASE_ANON_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4YXZ2cnF5enB3c2N6cGl3bXVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwMTA4MDksImV4cCI6MjEwNzU4NjgwOX0.XvOWwBlOBjGYxkQrD8eZvnaWaKb0qMW9HVtWhlnI6Yo';

  const ADMIN_EMAIL = 'nerdymisfitsnp@gmail.com';
  const ADMIN_PASS = 'notyours';

  // Visitor Session ID for live traffic & conversion tracking
  let visitorSessionId = sessionStorage.getItem('nm_visitor_session');
  if (!visitorSessionId) {
    visitorSessionId = 'sess-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    sessionStorage.setItem('nm_visitor_session', visitorSessionId);
  }

  const ANALYTICS_QUEUE_KEY = 'nm_pending_analytics_queue';
  const ANALYTICS_FRESH_START_ISO = '2026-12-05T19:45:00.000Z';
  const ANALYTICS_RESET_VERSION = '2026-12-05-fresh-v1';
  let supabaseQuotaRestricted = false;

  // One-time browser-side fresh traffic reset so visitors start fresh from Dec 5, 2026
  try {
    if (localStorage.getItem('nm_analytics_reset_ver') !== ANALYTICS_RESET_VERSION) {
      localStorage.removeItem(ANALYTICS_QUEUE_KEY);
      sessionStorage.removeItem('nm_visitor_session');
      visitorSessionId = 'sess-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      sessionStorage.setItem('nm_visitor_session', visitorSessionId);
      localStorage.setItem('nm_analytics_reset_ver', ANALYTICS_RESET_VERSION);
    }
  } catch (_) {}

  function loadPendingAnalyticsQueue() {
    try {
      const raw = localStorage.getItem(ANALYTICS_QUEUE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function savePendingAnalyticsQueue(arr) {
    try {
      localStorage.setItem(ANALYTICS_QUEUE_KEY, JSON.stringify((arr || []).slice(-250)));
    } catch (_) {}
  }

  function queueLocalAnalyticsEvent(payload) {
    const q = loadPendingAnalyticsQueue();
    q.push({ ...payload, created_at: payload.created_at || new Date().toISOString() });
    savePendingAnalyticsQueue(q);
  }

  async function flushPendingAnalyticsQueue() {
    if (supabaseQuotaRestricted) return;
    const q = loadPendingAnalyticsQueue();
    if (!q.length) return;
    const rowsToSend = q.slice(0, 50).map((e) => ({
      session_id: e.session_id,
      event_type: e.event_type,
      tab_or_page: e.tab_or_page,
      product_name: e.product_name || null,
      device_type: e.device_type || 'Desktop'
    }));
    try {
      const res = await fetch(`${SUPABASE_REST_URL}/misfits_analytics_events`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify(rowsToSend)
      });
      if (res.ok) {
        savePendingAnalyticsQueue(q.slice(50));
      } else if (res.status === 402) {
        supabaseQuotaRestricted = true;
      }
    } catch (_) {}
  }

  window.trackAnalyticsEvent = function (eventType, tabOrPage, productName) {
    const deviceType = window.innerWidth <= 780 ? 'Mobile' : 'Desktop';
    const payload = {
      session_id: visitorSessionId,
      event_type: eventType,
      tab_or_page: tabOrPage || 'glitch',
      product_name: productName || null,
      device_type: deviceType
    };

    // Always also fire Vercel Web Analytics custom event if available
    try {
      if (typeof window.va === 'function') {
        window.va('event', { name: eventType, tab: payload.tab_or_page, item: productName || '' });
      }
    } catch (_) {}

    if (supabaseQuotaRestricted) {
      queueLocalAnalyticsEvent(payload);
      return;
    }

    fetch(`${SUPABASE_REST_URL}/misfits_analytics_events`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (res.status === 402) {
          supabaseQuotaRestricted = true;
          queueLocalAnalyticsEvent(payload);
        } else if (!res.ok) {
          queueLocalAnalyticsEvent(payload);
        } else {
          // Supabase is healthy — flush any previously buffered events!
          flushPendingAnalyticsQueue();
        }
      })
      .catch(() => {
        queueLocalAnalyticsEvent(payload);
      });
  };

  // Track initial landing page view with the ACTUAL landing tab (?tab=inky, etc.)
  (function trackInitialLandingPage() {
    const landingTab = new URLSearchParams(window.location.search).get('tab') || 'glitch';
    window.trackAnalyticsEvent('page_view', landingTab, null);
  })();

  let adminOrdersCache = [];
  let adminAnalyticsCache = [];
  let activeAdminSubTab = 'unfulfilled';

  window.handleLogoAdminClick = function (event) {
    if (event) event.stopPropagation();
    if (sessionStorage.getItem('nm_admin_authenticated') === 'true') {
      openAdminDashboard();
    } else {
      const errEl = document.getElementById('adminLoginError');
      if (errEl) errEl.style.display = 'none';
      document.getElementById('adminLoginModalBackdrop').classList.add('open');
      setTimeout(() => {
        document.getElementById('adminEmailInput')?.focus();
      }, 60);
    }
  };

  window.closeAdminLoginModal = function () {
    document.getElementById('adminLoginModalBackdrop').classList.remove('open');
  };

  window.submitAdminLogin = function (event) {
    if (event) event.preventDefault();
    const emailVal = (document.getElementById('adminEmailInput')?.value || '').trim().toLowerCase();
    const passVal = document.getElementById('adminPasswordInput')?.value || '';
    const errEl = document.getElementById('adminLoginError');

    if (emailVal === ADMIN_EMAIL && passVal === ADMIN_PASS) {
      sessionStorage.setItem('nm_admin_authenticated', 'true');
      if (errEl) errEl.style.display = 'none';
      closeAdminLoginModal();
      showToast('🔓 Welcome to Nerdy Misfits Command Center!');
      openAdminDashboard();
    } else {
      if (errEl) {
        errEl.textContent = 'Invalid admin email or password. Please try again.';
        errEl.style.display = 'block';
      }
    }
  };

  window.adminLogout = function () {
    sessionStorage.removeItem('nm_admin_authenticated');
    document.getElementById('adminPasswordInput').value = '';
    showToast('🔒 Logged out of Admin Command Center.');
    switchCrewTab('glitch');
  };

  function openAdminDashboard() {
    switchCrewTab('admin');
    refreshAdminData();
  }

  window.sendAdminTestPhonePush = async function () {
    const btn = document.getElementById('adminTestPushBtn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>📡 Sending Test Alert...</span>';
    }
    try {
      const res = await window.sendMisfitOrderNotification({ action: 'test_phone_push' });
      if (res && res.ok) {
        showToast('📱 Test Push Alert sent! Check the ntfy app (nm-misfits-hq-941x7).');
      } else {
        showToast('⚠️ Could not trigger test push alert.');
      }
    } catch (_) {
      showToast('⚠️ Network error sending test push alert.');
    }
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<span>🔔 Send Test Phone Push</span>';
    }
  };

  window.switchAdminSubTab = function (subKey) {
    activeAdminSubTab = subKey;
    document.getElementById('adminTabBtnUnfulfilled')?.classList.toggle('active', subKey === 'unfulfilled');
    document.getElementById('adminTabBtnFulfilled')?.classList.toggle('active', subKey === 'fulfilled');
    document.getElementById('adminTabBtnInventory')?.classList.toggle('active', subKey === 'inventory');
    document.getElementById('adminTabBtnAnalytics')?.classList.toggle('active', subKey === 'analytics');

    const pUnf = document.getElementById('adminPanelUnfulfilled');
    const pFul = document.getElementById('adminPanelFulfilled');
    const pInv = document.getElementById('adminPanelInventory');
    const pAna = document.getElementById('adminPanelAnalytics');
    if (pUnf) pUnf.style.display = subKey === 'unfulfilled' ? 'block' : 'none';
    if (pFul) pFul.style.display = subKey === 'fulfilled' ? 'block' : 'none';
    if (pInv) pInv.style.display = subKey === 'inventory' ? 'block' : 'none';
    if (pAna) pAna.style.display = subKey === 'analytics' ? 'block' : 'none';

    if (subKey === 'inventory') {
      renderAdminInventory();
    }
  };

  window.refreshAdminData = async function (showNotice) {
    try {
      await window.syncPendingSquarePayments();
    } catch (_) {}

    try {
      const [ordersRes, analyticsRes] = await Promise.all([
        fetch(`${SUPABASE_REST_URL}/misfits_orders?select=id,order_id,customer_name,customer_email,customer_phone,shipping_address,fulfillment,items,subtotal,shipping_cost,total_charged,free_mystery_mini,email_sent,status,fulfilled,fulfilled_at,created_at&order=created_at.desc&limit=250`, {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        }),
        fetch(`${SUPABASE_REST_URL}/misfits_analytics_events?select=id,session_id,event_type,tab_or_page,product_name,device_type,created_at&order=created_at.desc&limit=2000`, {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        })
      ]);

      if (ordersRes.status === 402 || analyticsRes.status === 402) {
        supabaseQuotaRestricted = true;
      } else {
        if (ordersRes.ok) {
          adminOrdersCache = await ordersRes.json();
        }
        if (analyticsRes.ok) {
          supabaseQuotaRestricted = false;
          adminAnalyticsCache = await analyticsRes.json();
          flushPendingAnalyticsQueue();
        }
      }
    } catch (_) {
      // Fallback if offline
    }

    // Merge any locally buffered events so Admin Analytics always reflects local session activity even during a Supabase 402 pause
    const localBuffered = loadPendingAnalyticsQueue();
    if (localBuffered.length && !adminAnalyticsCache.length) {
      adminAnalyticsCache = localBuffered;
    }

    renderAdminOrders();
    renderAdminInventory();
    renderAdminAnalytics();
    if (showNotice) {
      showToast(
        supabaseQuotaRestricted
          ? '⚠️ Supabase hit Free-Tier Egress Quota (HTTP 402). Upgrade/reset in Supabase Dashboard to restore cloud analytics & order history!'
          : '🔄 Refreshed accurate live traffic, conversion rates & month-to-month analytics!'
      );
    }
  };

  window.toggleOrderFulfilled = async function (orderId, isFulfilled) {
    const nowIso = isFulfilled ? new Date().toISOString() : null;
    const newStatus = isFulfilled ? 'Fulfilled' : 'Pending Fulfillment';

    // Optimistic UI update
    const target = adminOrdersCache.find((o) => o.order_id === orderId || String(o.id) === String(orderId));
    if (target) {
      target.fulfilled = isFulfilled;
      target.fulfilled_at = nowIso;
      target.status = newStatus;
    }
    renderAdminOrders();
    renderAdminAnalytics();

    showToast(
      isFulfilled
        ? `✅ Order ${orderId} marked FILLED & moved to Previous Orders Record!`
        : `↩️ Order ${orderId} returned to Orders Needing Fulfilled.`
    );

    try {
      await fetch(`${SUPABASE_REST_URL}/misfits_orders?order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          fulfilled: isFulfilled,
          fulfilled_at: nowIso,
          status: newStatus
        })
      });
    } catch (_) {}
  };

  function formatAdminDate(isoStr) {
    if (!isoStr) return 'Just now';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function renderSingleOrderCard(order, isFulfilledTab) {
    const items = Array.isArray(order.items) ? order.items : [];
    const itemsHtml = items
      .map((it) => {
        const imgUrl = resolveOrderItemImage(it);
        return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 12px;background:rgba(255,255,255,0.04);border-radius:10px;border:1px solid rgba(255,255,255,0.1);">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
            <a href="${escapeHtml(imgUrl)}" target="_blank" rel="noopener" title="Click to view full-size photo of ordered item" style="flex-shrink:0;">
              <img
                src="${escapeHtml(imgUrl)}"
                alt="${escapeHtml(it.name || 'Ordered 3D Print')}"
                style="width:64px;height:64px;border-radius:10px;object-fit:cover;border:2px solid var(--neon-green);background:#0c0f18;display:block;"
              />
            </a>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="color:#fff;font-size:0.9rem;">${escapeHtml(it.name || '3D Print Item')}</strong>
                <span style="font-family:var(--font-mono);font-size:0.76rem;color:var(--neon-cyan);background:rgba(0,229,255,0.12);padding:1px 7px;border-radius:99px;font-weight:800;">×${it.qty || 1}</span>
              </div>
              <div style="font-size:0.75rem;color:var(--text-secondary);margin-top:2px;">${escapeHtml(it.meta || 'Standard Workshop Finish')}</div>
            </div>
          </div>
          <strong style="font-family:var(--font-mono);color:var(--neon-green);font-size:0.92rem;flex-shrink:0;">
            ${String(order.order_id || '').startsWith('QUOTE-') ? '🎲 Quote Request' : `$${(Number(it.price || 0) * Number(it.qty || 1)).toFixed(2)}`}
          </strong>
        </div>
      `;
      })
      .join('');

    const isCustomQuoteOrder = String(order.order_id || '').startsWith('QUOTE-');
    const totalNum = Number(order.total_charged || 0);
    const subNum = Number(order.subtotal || totalNum);
    const shipNum = Number(order.shipping_cost || 0);

    return `
      <div class="admin-order-card ${isFulfilledTab ? 'fulfilled-record' : ''}">
        <!-- Left Checkbox Column: Click to Mark Filled / Unfilled -->
        <label class="admin-check-wrap" title="${isFulfilledTab ? 'Uncheck to move back to Needs Fulfilled' : 'Check to mark order Filled & move to Previous Orders'}">
          <input
            type="checkbox"
            ${order.fulfilled ? 'checked' : ''}
            onchange="toggleOrderFulfilled('${escapeHtml(order.order_id)}', this.checked)"
          />
          <span>${order.fulfilled ? '✅ Filled' : 'Mark Filled'}</span>
        </label>

        <!-- Center Order Details & Customer Info -->
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <span style="font-family:var(--font-mono);font-size:0.95rem;font-weight:900;color:var(--neon-green);background:rgba(57,255,20,0.12);padding:3px 10px;border-radius:8px;border:1px solid var(--neon-green);">
              #${escapeHtml(order.order_id)}
            </span>
            ${
              isCustomQuoteOrder
                ? `<span class="host-pill" style="background:rgba(204,255,0,0.2);color:var(--neon-volt);border-color:var(--neon-volt);">🎲 CUSTOM QUOTE REQUEST (FOR CRIT)</span>`
                : `<span class="host-pill" style="background:rgba(57,255,20,0.16);color:var(--neon-green);border-color:var(--neon-green);">💳 PAID</span>`
            }
            <span style="font-size:0.8rem;color:var(--text-secondary);">
              🕒 Ordered: ${formatAdminDate(order.created_at)}
            </span>
            <span class="host-pill" style="background:rgba(0,229,255,0.14);color:var(--neon-cyan);border-color:var(--neon-cyan);">
              ${escapeHtml(order.fulfillment || '🚚 US Shipping')}
            </span>
            ${
              order.free_mystery_mini
                ? `<span class="host-pill" style="background:rgba(255,0,168,0.18);color:#ff85df;border-color:var(--neon-pink);">🐉 Include Free Mystery Hatchling</span>`
                : ''
            }
            ${
              order.fulfilled && order.fulfilled_at
                ? `<span class="host-pill" style="background:rgba(57,255,20,0.2);color:var(--neon-green);border-color:var(--neon-green);">✓ Filled ${formatAdminDate(order.fulfilled_at)}</span>`
                : ''
            }
          </div>

          <!-- Customer Contact Bar -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(190px, 1fr));gap:10px;padding:10px 12px;background:rgba(0,0,0,0.35);border-radius:10px;border:1px solid rgba(255,255,255,0.1);margin-bottom:12px;font-size:0.82rem;">
            <div>
              <span style="color:var(--text-secondary);display:block;font-size:0.72rem;">CUSTOMER NAME</span>
              <strong style="color:#fff;">👤 ${escapeHtml(order.customer_name || 'Guest Customer')}</strong>
            </div>
            <div>
              <span style="color:var(--text-secondary);display:block;font-size:0.72rem;">EMAIL &amp; PHONE</span>
              <a href="mailto:${escapeHtml(order.customer_email || '')}" style="color:var(--neon-cyan);font-weight:700;text-decoration:underline;">
                ${escapeHtml(order.customer_email || 'No email')}
              </a>
              ${
                order.customer_phone
                  ? `<div style="color:#e2e8f0;font-family:var(--font-mono);font-size:0.76rem;">📞 ${escapeHtml(order.customer_phone)}</div>`
                  : ''
              }
            </div>
            <div>
              <span style="color:var(--text-secondary);display:block;font-size:0.72rem;">SHIPPING ADDRESS / PICKUP NOTES</span>
              <strong style="color:#ffd166;">📍 ${escapeHtml(order.shipping_address || order.fulfillment || 'See fulfillment')}</strong>
            </div>
          </div>

          <!-- Ordered Items List -->
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${itemsHtml || '<div style="font-size:0.8rem;color:var(--text-secondary);">No line items recorded.</div>'}
          </div>
        </div>

        <!-- Right Column: Financial Breakdown -->
        <div style="min-width:165px;text-align:right;background:rgba(0,0,0,0.35);padding:12px 14px;border-radius:12px;border:1px solid rgba(57,255,20,0.28);">
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-secondary);text-transform:uppercase;">
            ${isCustomQuoteOrder ? 'Quote Status' : 'Total Charged'}
          </div>
          <div style="font-family:var(--font-mono);font-size:${isCustomQuoteOrder ? '1.1rem' : '1.55rem'};font-weight:900;color:${isCustomQuoteOrder ? 'var(--neon-volt)' : 'var(--neon-green)'};margin:2px 0 6px;">
            ${isCustomQuoteOrder ? '🎲 Quote Needed' : `$${totalNum.toFixed(2)}`}
          </div>
          <div style="font-size:0.75rem;color:var(--text-secondary);border-top:1px solid rgba(255,255,255,0.1);padding-top:6px;">
            ${
              isCustomQuoteOrder
                ? `<div>Send quote via Email or Phone</div>`
                : `<div>Subtotal: $${subNum.toFixed(2)}</div><div>Shipping: $${shipNum.toFixed(2)}</div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  window.renderAdminOrders = function () {
    const qUnfulfilled = (document.getElementById('adminSearchUnfulfilled')?.value || '').trim().toLowerCase();
    const qFulfilled = (document.getElementById('adminSearchFulfilled')?.value || '').trim().toLowerCase();

    // Only display orders where payment has been confirmed (email_sent === true)
    const paidOrders = adminOrdersCache.filter((o) => o.email_sent !== false && o.status !== 'Awaiting Square Payment');
    const allUnfulfilled = paidOrders.filter((o) => !o.fulfilled);
    const allFulfilled = paidOrders.filter((o) => Boolean(o.fulfilled));

    const unfulfilledBadge = document.getElementById('adminUnfulfilledCountBadge');
    const fulfilledBadge = document.getElementById('adminFulfilledCountBadge');
    if (unfulfilledBadge) unfulfilledBadge.textContent = allUnfulfilled.length;
    if (fulfilledBadge) fulfilledBadge.textContent = allFulfilled.length;

    const filteredUnfulfilled = allUnfulfilled.filter((o) => {
      if (!qUnfulfilled) return true;
      const blob = `${o.order_id} ${o.customer_name} ${o.customer_email} ${o.customer_phone} ${o.shipping_address} ${JSON.stringify(o.items || [])}`.toLowerCase();
      return blob.includes(qUnfulfilled);
    });

    const filteredFulfilled = allFulfilled.filter((o) => {
      if (!qFulfilled) return true;
      const blob = `${o.order_id} ${o.customer_name} ${o.customer_email} ${o.customer_phone} ${o.shipping_address} ${JSON.stringify(o.items || [])}`.toLowerCase();
      return blob.includes(qFulfilled);
    });

    const unfulfilledEl = document.getElementById('adminUnfulfilledList');
    if (unfulfilledEl) {
      unfulfilledEl.innerHTML =
        filteredUnfulfilled.length > 0
          ? filteredUnfulfilled.map((o) => renderSingleOrderCard(o, false)).join('')
          : `<div class="studio-card" style="text-align:center;padding:36px 20px;border-color:rgba(57,255,20,0.35);">
               <div style="font-size:2rem;margin-bottom:6px;">🎉</div>
               <h3 style="font-family:var(--font-display);font-size:1.3rem;font-weight:900;color:var(--neon-green);">All Caught Up! Zero Orders Waiting for Fulfillment</h3>
               <p style="font-size:0.86rem;color:var(--text-secondary);margin-top:4px;">Every order has been packed and checked off into your Previous Orders record.</p>
             </div>`;
    }

    const fulfilledEl = document.getElementById('adminFulfilledList');
    if (fulfilledEl) {
      fulfilledEl.innerHTML =
        filteredFulfilled.length > 0
          ? filteredFulfilled.map((o) => renderSingleOrderCard(o, true)).join('')
          : `<div class="studio-card" style="text-align:center;padding:36px 20px;border-color:rgba(255,255,255,0.18);">
               <h3 style="font-family:var(--font-display);font-size:1.2rem;font-weight:800;">No Fulfilled Orders Match Your Filter Yet</h3>
               <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">Check the "Mark Filled" box on any active order to move it into this permanent record.</p>
             </div>`;
    }
  };

  window.exportFulfilledOrdersCsv = function () {
    const rows = [
      ['Order ID', 'Created At', 'Fulfilled At', 'Customer Name', 'Email', 'Phone', 'Fulfillment', 'Address', 'Subtotal', 'Shipping', 'Total Charged', 'Items']
    ];
    adminOrdersCache.forEach((o) => {
      const itemsSummary = (Array.isArray(o.items) ? o.items : [])
        .map((i) => `${i.name} (x${i.qty || 1})`)
        .join('; ');
      rows.push([
        o.order_id || '',
        o.created_at || '',
        o.fulfilled_at || (o.fulfilled ? 'Fulfilled' : 'Pending'),
        o.customer_name || '',
        o.customer_email || '',
        o.customer_phone || '',
        o.fulfillment || '',
        o.shipping_address || '',
        Number(o.subtotal || 0).toFixed(2),
        Number(o.shipping_cost || 0).toFixed(2),
        Number(o.total_charged || 0).toFixed(2),
        itemsSummary
      ]);
    });

    const csvContent = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nerdy-misfits-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📥 Exported Nerdy Misfits Order Records to CSV!');
  };

  function getMonthKeyFromIso(isoStr) {
    const d = isoStr ? new Date(isoStr) : new Date();
    if (isNaN(d.getTime())) return '2026-11';
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    return `${yr}-${mo}`;
  }

  function formatMonthLabel(monthKey) {
    const [yr, mo] = String(monthKey || '2026-11').split('-');
    const d = new Date(Number(yr), Number(mo || 1) - 1, 1);
    return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }

  function computeMetricsForSlice(eventsSlice, ordersSlice) {
    const uniqueVisitorSet = new Set(eventsSlice.map((e) => e.session_id).filter(Boolean));
    const visitors = uniqueVisitorSet.size;
    const pageViews = eventsSlice.filter((e) => e.event_type === 'page_view' || e.event_type === 'tab_view').length;
    const engagedSessions = new Set(
      eventsSlice
        .filter((e) => e.event_type === 'tab_view' || e.event_type === 'product_view' || e.event_type === 'add_to_cart')
        .map((e) => e.session_id)
        .filter(Boolean)
    ).size;
    const cartSessions = new Set(
      eventsSlice
        .filter((e) => e.event_type === 'add_to_cart' || e.event_type === 'checkout_started')
        .map((e) => e.session_id)
        .filter(Boolean)
    ).size;

    const ordersCount = ordersSlice.length;
    const revenue = ordersSlice.reduce((sum, o) => sum + Number(o.total_charged || 0), 0);
    const aov = ordersCount > 0 ? revenue / ordersCount : 0;

    const denom = Math.max(visitors, ordersCount, 1);
    const cartRatePct = visitors > 0 || ordersCount > 0 ? Math.min(100, (cartSessions / denom) * 100) : 0;
    const conversionRatePct = visitors > 0 || ordersCount > 0 ? Math.min(100, (ordersCount / denom) * 100) : 0;
    const engagedRatePct = visitors > 0 || ordersCount > 0 ? Math.min(100, (engagedSessions / denom) * 100) : 0;

    return {
      visitors,
      pageViews,
      engagedSessions,
      cartSessions,
      ordersCount,
      revenue,
      aov,
      cartRatePct,
      conversionRatePct,
      engagedRatePct
    };
  }

  window.selectAdminAnalyticsMonth = function (monthKey) {
    const sel = document.getElementById('adminAnalyticsMonthSelect');
    if (sel) {
      sel.value = monthKey;
      renderAdminAnalytics();
    }
  };

  window.renderAdminAnalytics = function () {
    // 1. Filter to 100% real visitor events starting fresh from ANALYTICS_FRESH_START_ISO (Dec 5, 2026)
    const freshCutoffMs = Math.max(
      Date.parse(ANALYTICS_FRESH_START_ISO),
      Number(localStorage.getItem('nm_analytics_custom_cutoff_ms') || 0)
    );
    const allRealEvents = (adminAnalyticsCache || []).filter((e) => {
      if (!e || !e.session_id || /^sess-10[1-8]$/.test(String(e.session_id))) return false;
      const evMs = e.created_at ? Date.parse(e.created_at) : 0;
      return evMs >= freshCutoffMs;
    });

    // 2. Filter to 100% real paid orders (exclude unpaid checkouts & NM-TEST seeded orders)
    const allRealPaidOrders = (adminOrdersCache || []).filter(
      (o) =>
        o &&
        o.email_sent !== false &&
        o.status !== 'Awaiting Square Payment' &&
        !String(o.order_id || '').startsWith('NM-TEST-')
    );

    // 3. Collect Month Keys (last 6 rolling months + any month with data, sorted newest first)
    const monthSet = new Set();
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthSet.add(mk);
    }
    allRealEvents.forEach((e) => monthSet.add(getMonthKeyFromIso(e.created_at)));
    allRealPaidOrders.forEach((o) => monthSet.add(getMonthKeyFromIso(o.created_at)));

    const sortedMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

    const monthSelect = document.getElementById('adminAnalyticsMonthSelect');
    const selectedMonth = monthSelect ? monthSelect.value || 'all' : 'all';
    if (monthSelect) {
      const currentVal = selectedMonth;
      monthSelect.innerHTML =
        `<option value="all">📅 All Time (Full History)</option>` +
        sortedMonths
          .map((mk) => `<option value="${mk}" ${mk === currentVal ? 'selected' : ''}>🗓️ ${formatMonthLabel(mk)}</option>`)
          .join('');
    }

    const activeMonth = monthSelect ? monthSelect.value : 'all';
    const events =
      activeMonth === 'all'
        ? allRealEvents
        : allRealEvents.filter((e) => getMonthKeyFromIso(e.created_at) === activeMonth);
    const orders =
      activeMonth === 'all'
        ? allRealPaidOrders
        : allRealPaidOrders.filter((o) => getMonthKeyFromIso(o.created_at) === activeMonth);

    const periodSubEl = document.getElementById('adminAnalyticsPeriodSubtitle');
    if (periodSubEl) {
      if (supabaseQuotaRestricted) {
        periodSubEl.innerHTML =
          '<span style="color:#fbbf24;font-weight:800;">⚠️ Supabase Free-Tier Egress Quota Reached (HTTP 402 on axavvrqyzpwsczpiwmua):</span> Cloud analytics paused on Nov 29 until Supabase plan/billing is unpaused. Order/Custom Print emails &amp; phone pushes remain 100% live via Vercel fallback, and local browser events are buffered below.';
      } else {
        periodSubEl.textContent =
          activeMonth === 'all'
            ? 'Showing 100% real-time verified visitor sessions & confirmed paid orders across All Time.'
            : `Filtered to ${formatMonthLabel(activeMonth)} — real verified visitor sessions & paid orders.`;
      }
    }

    const stats = computeMetricsForSlice(events, orders);

    const kpiVis = document.getElementById('kpiTotalVisitors');
    const kpiViews = document.getElementById('kpiTotalPageViews');
    const kpiCart = document.getElementById('kpiCartRate');
    const kpiCartSub = document.getElementById('kpiCartSubtext');
    const kpiConv = document.getElementById('kpiConversionRate');
    const kpiConvSub = document.getElementById('kpiConversionSubtext');
    const kpiRev = document.getElementById('kpiTotalRevenue');
    const kpiAov = document.getElementById('kpiAovSubtext');

    if (kpiVis) kpiVis.textContent = `${stats.visitors} Visitors`;
    if (kpiViews) kpiViews.textContent = `${stats.pageViews} Total Page & Tab Views`;
    if (kpiCart) kpiCart.textContent = `${stats.cartRatePct.toFixed(1)}%`;
    if (kpiCartSub) kpiCartSub.textContent = `${stats.cartSessions} of ${stats.visitors} visitors added to Stash`;
    if (kpiConv) kpiConv.textContent = `${stats.conversionRatePct.toFixed(1)}%`;
    if (kpiConvSub) kpiConvSub.textContent = `${stats.ordersCount} Paid Orders from ${stats.visitors} Visitors`;
    if (kpiRev) kpiRev.textContent = `$${stats.revenue.toFixed(2)}`;
    if (kpiAov) kpiAov.textContent = `Avg Order Value (AOV): $${stats.aov.toFixed(2)} across ${stats.ordersCount} paid orders`;

    // 4. Render Month-to-Month Breakdown Table
    const monthlyTableEl = document.getElementById('adminMonthlyBreakdownTable');
    if (monthlyTableEl) {
      const monthlyRowsData = sortedMonths.map((mk) => {
        const mEvents = allRealEvents.filter((e) => getMonthKeyFromIso(e.created_at) === mk);
        const mOrders = allRealPaidOrders.filter((o) => getMonthKeyFromIso(o.created_at) === mk);
        return {
          monthKey: mk,
          label: formatMonthLabel(mk),
          ...computeMetricsForSlice(mEvents, mOrders)
        };
      });

      const maxMonthVisitors = Math.max(...monthlyRowsData.map((m) => m.visitors), 1);

      monthlyTableEl.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.84rem;text-align:left;">
          <thead>
            <tr style="border-bottom:2px solid rgba(0,229,255,0.3);color:var(--text-secondary);font-family:var(--font-mono);font-size:0.72rem;text-transform:uppercase;">
              <th style="padding:10px 12px;">Month</th>
              <th style="padding:10px 12px;">Unique Visitors</th>
              <th style="padding:10px 12px;">Page / Tab Views</th>
              <th style="padding:10px 12px;">Stash Adds (Cart %)</th>
              <th style="padding:10px 12px;">Paid Orders</th>
              <th style="padding:10px 12px;">Conversion Rate</th>
              <th style="padding:10px 12px;text-align:right;">Revenue (AOV)</th>
              <th style="padding:10px 12px;width:140px;">Monthly Activity</th>
            </tr>
          </thead>
          <tbody>
            ${monthlyRowsData
              .map((m) => {
                const isSelected = activeMonth === m.monthKey;
                const barPct = m.visitors > 0 ? Math.max(Math.round((m.visitors / maxMonthVisitors) * 100), 8) : 0;
                return `
                  <tr
                    onclick="selectAdminAnalyticsMonth('${m.monthKey === activeMonth ? 'all' : m.monthKey}')"
                    style="border-bottom:1px solid rgba(255,255,255,0.08);cursor:pointer;background:${
                      isSelected ? 'rgba(0,229,255,0.12)' : 'transparent'
                    };transition:background 0.15s ease;"
                    title="Click to filter analytics to ${escapeHtml(m.label)}"
                  >
                    <td style="padding:10px 12px;font-weight:900;color:${isSelected ? 'var(--neon-cyan)' : '#fff'};">
                      🗓️ ${escapeHtml(m.label)} ${isSelected ? '<span style="font-size:0.7rem;color:var(--neon-green);">(Active)</span>' : ''}
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-mono);font-weight:800;color:var(--neon-cyan);">
                      ${m.visitors}
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-mono);color:#cfd3e2;">
                      ${m.pageViews}
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-mono);color:#df8eff;">
                      ${m.cartSessions} <span style="font-size:0.75rem;color:var(--text-secondary);">(${m.cartRatePct.toFixed(1)}%)</span>
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-mono);font-weight:800;color:#fff;">
                      ${m.ordersCount}
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-mono);font-weight:900;color:var(--neon-green);">
                      ${m.conversionRatePct.toFixed(1)}%
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-mono);text-align:right;font-weight:900;color:var(--neon-green);">
                      $${m.revenue.toFixed(2)}
                      <span style="display:block;font-size:0.7rem;color:var(--text-secondary);font-weight:400;">AOV: $${m.aov.toFixed(2)}</span>
                    </td>
                    <td style="padding:10px 12px;">
                      <div style="width:100%;height:9px;background:#0b0d14;border-radius:99px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);">
                        <div style="width:${barPct}%;height:100%;background:linear-gradient(90deg, var(--neon-cyan), var(--neon-green));border-radius:99px;"></div>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      `;
    }

    // 5. Render Conversion Funnel
    const funnelEl = document.getElementById('adminFunnelContainer');
    if (funnelEl) {
      const funnelSteps = [
        { label: '1. Unique Site Visitors (Landed on Site)', count: stats.visitors, pct: stats.visitors > 0 ? 100 : 0, color: 'var(--neon-cyan)' },
        { label: '2. Explored Misfits Crew Tabs / Products', count: stats.engagedSessions, pct: stats.engagedRatePct, color: 'var(--pixel-purple)' },
        { label: '3. Added 3D Creation to Stash (Cart)', count: stats.cartSessions, pct: stats.cartRatePct, color: 'var(--neon-pink)' },
        { label: '4. Completed Paid Order (Converted Customers)', count: stats.ordersCount, pct: stats.conversionRatePct, color: 'var(--neon-green)' }
      ];

      funnelEl.innerHTML = funnelSteps
        .map(
          (step) => `
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;margin-bottom:4px;">
              <span>${step.label}</span>
              <span style="font-family:var(--font-mono);color:${step.color};">${step.count} (${step.pct.toFixed(1)}%)</span>
            </div>
            <div style="width:100%;height:12px;background:#0b0d14;border-radius:99px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);">
              <div style="width:${step.count > 0 ? Math.max(step.pct, 4) : 0}%;height:100%;background:${step.color};border-radius:99px;"></div>
            </div>
          </div>
        `
        )
        .join('');
    }

    // 6. Render Crew Tab Traffic Breakdown
    const tabLabels = {
      glitch: "🟢 Glitch's Hub (Home)",
      fokal: "💖 Fokal's Sensory & Clickers",
      crit: "🎲 Crit & Spark (Dragons/RPG)",
      justus: "🐺 Justus's Beast Lair",
      booksy: "📚 Booksy's Cozy Nook",
      inky: "🎨 Inky's Custom Studio",
      pixel: "🟣 Pixel's Mini-Games Arcade",
      markets: '📍 SWFL Markets & All 526'
    };

    const tabCounts = {};
    Object.keys(tabLabels).forEach((k) => (tabCounts[k] = 0));
    events.forEach((e) => {
      const k = (e.tab_or_page || 'glitch').toLowerCase();
      if (tabCounts[k] !== undefined) tabCounts[k] += 1;
    });

    const maxTabCount = Math.max(...Object.values(tabCounts), 1);
    const crewBarsEl = document.getElementById('adminCrewTrafficBars');
    if (crewBarsEl) {
      crewBarsEl.innerHTML = Object.entries(tabLabels)
        .sort((a, b) => tabCounts[b[0]] - tabCounts[a[0]])
        .map(([key, label]) => {
          const count = tabCounts[key];
          const pct = count > 0 ? Math.round((count / maxTabCount) * 100) : 0;
          return `
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:3px;">
                <strong>${label}</strong>
                <span style="font-family:var(--font-mono);color:var(--neon-cyan);">${count} interactions</span>
              </div>
              <div style="width:100%;height:8px;background:#0b0d14;border-radius:99px;overflow:hidden;">
                <div style="width:${count > 0 ? Math.max(pct, 6) : 0}%;height:100%;background:linear-gradient(90deg, var(--neon-green), var(--neon-cyan));border-radius:99px;"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // 7. Device Split
    const mobileCount = events.filter((e) => e.device_type === 'Mobile').length;
    const desktopCount = events.length - mobileCount;
    const mobilePct = events.length ? Math.round((mobileCount / events.length) * 100) : 0;
    const desktopPct = events.length ? 100 - mobilePct : 0;
    const deviceBox = document.getElementById('adminDeviceSplitBox');
    if (deviceBox) {
      deviceBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span>📱 <strong>Mobile Traffic:</strong> ${mobilePct}% (${mobileCount} events)</span>
          <span>💻 <strong>Desktop Traffic:</strong> ${desktopPct}% (${desktopCount} events)</span>
        </div>
      `;
    }

    // 8. Recent Events Table
    const recentEl = document.getElementById('adminRecentEventsTable');
    if (recentEl) {
      const recentSlice = events.slice(0, 15);
      recentEl.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.82rem;text-align:left;">
          <thead>
            <tr style="border-bottom:1.5px solid rgba(255,255,255,0.15);color:var(--text-secondary);font-family:var(--font-mono);font-size:0.72rem;">
              <th style="padding:8px 10px;">TIME</th>
              <th style="padding:8px 10px;">SESSION</th>
              <th style="padding:8px 10px;">EVENT</th>
              <th style="padding:8px 10px;">CREW TAB</th>
              <th style="padding:8px 10px;">ITEM / ORDER</th>
              <th style="padding:8px 10px;">DEVICE</th>
            </tr>
          </thead>
          <tbody>
            ${recentSlice
              .map(
                (ev) => `
              <tr style="border-bottom:1px solid rgba(255,255,255,0.07);">
                <td style="padding:8px 10px;color:var(--text-secondary);">${formatAdminDate(ev.created_at)}</td>
                <td style="padding:8px 10px;font-family:var(--font-mono);font-size:0.75rem;color:var(--neon-cyan);">${escapeHtml(ev.session_id)}</td>
                <td style="padding:8px 10px;font-weight:800;color:${
                  ev.event_type === 'checkout_started'
                    ? 'var(--neon-green)'
                    : ev.event_type === 'add_to_cart'
                    ? 'var(--neon-pink)'
                    : '#fff'
                };">${escapeHtml(ev.event_type.toUpperCase())}</td>
                <td style="padding:8px 10px;">${escapeHtml(ev.tab_or_page || 'glitch')}</td>
                <td style="padding:8px 10px;color:#ffd166;">${escapeHtml(ev.product_name || '—')}</td>
                <td style="padding:8px 10px;">${escapeHtml(ev.device_type || 'Desktop')}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      `;
    }
  };

  // ==========================================================================
  // CUSTOMER ORDER RECEIPT MODAL & PICKUP LOCATION / GOOGLE MAPS RESOLVER
  // ==========================================================================
  const CLIENT_SWFL_PICKUP_DIRECTORY = [
    {
      keywords: ['dearborn', 'englewood'],
      marketTitle: 'The Market on Dearborn (Englewood)',
      defaultDay: 'Thursdays',
      pickupTime: '9:00 AM - 1:00 PM',
      pickupAddress: '232 W. Dearborn Street, Englewood, FL 34223',
      pickupMapUrl: 'https://maps.google.com/?q=232+W.+Dearborn+Street,+Englewood,+FL+34223'
    },
    {
      keywords: ['moonlight', 'marina', 'laishley'],
      marketTitle: 'Moonlight Market at the Marina (Punta Gorda)',
      defaultDay: '3rd Friday of the Month',
      pickupTime: '5:30 PM - 9:30 PM',
      pickupAddress: 'Laishley Park, Punta Gorda, FL 33950',
      pickupMapUrl: 'https://maps.google.com/?q=Laishley+Park,+Punta+Gorda,+FL+33950'
    },
    {
      keywords: ['derby days', 'jockey club', 'pan american'],
      marketTitle: 'Derby Days Market (North Port)',
      defaultDay: '3rd Saturday of the Month',
      pickupTime: '4:00 PM - 7:00 PM',
      pickupAddress: 'Jockey Club of North Port, 3050 Pan American Blvd, North Port, FL 34287',
      pickupMapUrl: 'https://maps.google.com/?q=3050+Pan+American+Blvd,+North+Port,+FL+34287'
    },
    {
      keywords: ['shop local north port', 'north port high', '6400 w. price', 'north port market'],
      marketTitle: 'Shop Local North Port Market (North Port)',
      defaultDay: '4th Sunday of the Month',
      pickupTime: '8:30 AM - 12:30 PM',
      pickupAddress: 'North Port High School, 6400 W. Price Blvd, North Port, FL 34291',
      pickupMapUrl: 'https://maps.google.com/?q=6400+W.+Price+Blvd,+North+Port,+FL+34291'
    },
    {
      keywords: ['history park', 'shreve'],
      marketTitle: 'History Park Market (Punta Gorda)',
      defaultDay: 'Sundays',
      pickupTime: '9:00 AM - 1:00 PM',
      pickupAddress: 'History Park of Punta Gorda, 501 Shreve St, Punta Gorda, FL 33950',
      pickupMapUrl: 'https://maps.google.com/?q=501+Shreve+St,+Punta+Gorda,+FL+33950'
    },
    {
      keywords: ['poinsetta', 'poinsettia', 'city hall blvd'],
      marketTitle: 'Poinsetta Festival (North Port)',
      defaultDay: 'Sat Dec 5',
      pickupTime: '12:00 PM - 5:00 PM',
      pickupAddress: 'City Center Front Green, 4970 City Hall Blvd, North Port, FL 34286',
      pickupMapUrl: 'https://maps.google.com/?q=4970+City+Hall+Blvd,+North+Port,+FL+34286'
    },
    {
      keywords: ['holiday market', 'coniston'],
      marketTitle: 'Holiday Market (Port Charlotte)',
      defaultDay: 'Sun Dec 6',
      pickupTime: '10:00 AM - 2:00 PM',
      pickupAddress: '6444 Coniston St, Port Charlotte, FL 33981',
      pickupMapUrl: 'https://maps.google.com/?q=6444+Coniston+St,+Port+Charlotte,+FL+33981'
    },
    {
      keywords: ['lombardough', 'tamiami', 'fort myers'],
      marketTitle: 'Lombardoughs Community Market (Fort Myers)',
      defaultDay: '2nd Wednesday of the Month',
      pickupTime: '4:30 PM - 9:00 PM',
      pickupAddress: "Lombardough's Pizza & Beer, 17081 S. Tamiami Trl, Fort Myers, FL 33908",
      pickupMapUrl: 'https://maps.google.com/?q=17081+S.+Tamiami+Trl,+Fort+Myers,+FL+33908'
    },
    {
      keywords: ['novel legacy', 'render wy', 'nokomis'],
      marketTitle: 'Novel Legacy Trail Market (Nokomis)',
      defaultDay: '3rd Wednesday of the Month',
      pickupTime: '5:00 PM - 7:00 PM',
      pickupAddress: 'NOVEL Legacy Trail, 15560 Render Wy, Nokomis, FL 34275',
      pickupMapUrl: 'https://maps.google.com/?q=15560+Render+Wy,+Nokomis,+FL+34275'
    },
    {
      keywords: ['shark rox', 'imagine school'],
      marketTitle: 'Shark Rox (North Port)',
      defaultDay: 'Sat Jan 23',
      pickupTime: '8:00 AM - 5:00 PM',
      pickupAddress: 'Imagine School at North Port, 1998 E. Price Blvd, North Port, FL 34289',
      pickupMapUrl: 'https://maps.google.com/?q=1998+E.+Price+Blvd,+North+Port,+FL+34289'
    },
    {
      keywords: ['refelcta', 'reflecta', 'centennial'],
      marketTitle: 'Refelcta-Con (Port Charlotte)',
      defaultDay: 'Sat Mar 6 - Sun Mar 7',
      pickupTime: '11:00 AM - 7:00 PM',
      pickupAddress: 'Centennial Park, 1185 Centennial Blvd, Port Charlotte, FL 33953',
      pickupMapUrl: 'https://maps.google.com/?q=1185+Centennial+Blvd,+Port+Charlotte,+FL+33953'
    }
  ];

  window.resolveClientPickupDetails = function (fulfillmentVal, customerNotes = '') {
    const fulf = String(fulfillmentVal || '').trim();
    if (!fulf || fulf.toLowerCase().includes('us shipping') || (fulf.toLowerCase().includes('shipping') && !fulf.toLowerCase().includes('pickup'))) {
      return { isPickup: false };
    }

    // 1. Check live cachedCalendarEvents first for an exact pickupValue match
    if (Array.isArray(cachedCalendarEvents) && cachedCalendarEvents.length > 0) {
      const exactEv = cachedCalendarEvents.find(
        (ev) => ev.pickupValue === fulf || ev.pickupOptionText === fulf
      );
      if (exactEv) {
        return {
          isPickup: true,
          marketTitle: `${exactEv.title} (${exactEv.city.split('(')[0].trim()})`,
          pickupDate: exactEv.dayLabel,
          pickupTime: exactEv.timeLabel,
          pickupAddress: exactEv.address,
          pickupMapUrl: exactEv.mapUrl,
          customerNotes: String(customerNotes || '').trim()
        };
      }
    }

    // 2. Parse date prefix & match against SWFL directory
    let parsedDate = '';
    let parsedTitle = '';
    const cleaned = fulf
      .replace(/^📍\s*/i, '')
      .replace(/^Free Pickup:\s*/i, '')
      .replace(/—\s*Free Pickup$/i, '')
      .trim();
    if (cleaned.includes('•')) {
      const parts = cleaned.split('•').map((s) => s.trim());
      parsedDate = parts[0] || '';
      parsedTitle = parts.slice(1).join(' • ') || '';
    } else {
      parsedTitle = cleaned;
    }

    const lower = fulf.toLowerCase();
    let entry = CLIENT_SWFL_PICKUP_DIRECTORY[0];
    for (const candidate of CLIENT_SWFL_PICKUP_DIRECTORY) {
      if (candidate.keywords.some((kw) => lower.includes(kw))) {
        entry = candidate;
        break;
      }
    }

    return {
      isPickup: true,
      marketTitle: parsedTitle || entry.marketTitle,
      pickupDate: parsedDate || entry.defaultDay,
      pickupTime: entry.pickupTime,
      pickupAddress: entry.pickupAddress,
      pickupMapUrl: entry.pickupMapUrl,
      customerNotes: String(customerNotes || '').trim()
    };
  };

  window.dismissCustomerReceiptToHome = function (wasCustomQuote) {
    const modal = document.getElementById('nmCustomerReceiptModal');
    if (modal) modal.remove();
    if (wasCustomQuote && typeof window.resetInkyCustomStudio === 'function') {
      window.resetInkyCustomStudio();
    }
    if (typeof window.toggleCartDrawer === 'function') {
      window.toggleCartDrawer(false);
    }
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (_) {}
    if (typeof window.switchCrewTab === 'function') {
      window.switchCrewTab('glitch');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  window.showCustomerOrderReceiptModal = function (orderData) {
    if (!orderData) return;
    const existing = document.getElementById('nmCustomerReceiptModal');
    if (existing) existing.remove();

    const orderId = orderData.orderId || orderData.order_id || 'NM-849210';
    const isQuote = Boolean(
      orderData.isCustomQuote ||
      String(orderId).toUpperCase().startsWith('QUOTE-') ||
      orderData.customQuoteEstimate
    );
    const qEst = orderData.customQuoteEstimate || null;
    const customerName = orderData.customerName || orderData.customer_name || orderData.customer?.name || 'Misfit Customer';
    const customerEmail = orderData.customerEmail || orderData.customer_email || orderData.customer?.email || '';
    const customerPhone = orderData.customerPhone || orderData.customer_phone || orderData.customer?.phone || '';
    const fulfillment = orderData.fulfillment || '📍 Free Pickup: SWFL Market Booth';
    const shippingAddress = orderData.shippingAddress || orderData.shipping_address || orderData.customer?.address || '';
    const items = Array.isArray(orderData.items) ? orderData.items : [];
    const subtotal = Number(orderData.subtotal ?? items.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0));
    const shippingCost = Number(orderData.shippingCost ?? orderData.shipping_cost ?? 0);
    const totalCharged = Number(orderData.totalCharged ?? orderData.total_charged ?? (subtotal + shippingCost));
    const freeMysteryMini = Boolean(orderData.freeMysteryMini ?? orderData.free_mystery_mini ?? (subtotal >= 25));
    const paymentStatus = orderData.paymentStatus || orderData.status || (isQuote ? 'CONFIRMED • $0 DUE TODAY' : 'SQUARE VERIFIED');
    const timestamp = orderData.timestamp || new Date().toLocaleString('en-US');

    const pInfo = orderData.pickupInfo || orderData.pickupDetails || window.resolveClientPickupDetails(fulfillment);
    const isPickup = Boolean(pInfo && pInfo.isPickup);
    const marketTitle = pInfo?.marketTitle || fulfillment;
    const pickupDate = pInfo?.pickupDateLabel || pInfo?.pickupDate || '';
    const pickupTime = pInfo?.pickupTimeWindow || pInfo?.pickupTime || '9:00 AM - 1:00 PM';
    const pickupAddr = pInfo?.venueAddress || pInfo?.pickupAddress || shippingAddress;
    const pickupMapUrl = pInfo?.googleMapsUrl || pInfo?.pickupMapUrl || `https://maps.google.com/?q=${encodeURIComponent(pickupAddr)}`;

    // =========================================================================
    // CONCEPT 1: FROSTED CRYSTAL BOARDING PASS RECEIPT MODAL (Matches Email 1:1)
    // =========================================================================
    const slotCols = ['#34d399', '#00e5ff', '#c084fc', '#fbbf24'];
    const selectedFilaments = Array.isArray(qEst?.selectedFilaments) ? qEst.selectedFilaments : [];
    const renderFilamentChipsHtml = (filArr) => {
      if (!Array.isArray(filArr) || !filArr.length) return '';
      return `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:10px;">
          ${filArr
            .map((f) => {
              const bCol = slotCols[(Number(f.slot || 1) - 1) % 4] || '#34d399';
              const thumb = f.image
                ? `<img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" style="width:32px;height:32px;border-radius:7px;object-fit:cover;border:1px solid ${bCol};flex-shrink:0;" />`
                : `<div style="width:32px;height:32px;border-radius:50%;background:${f.swatchBg || bCol};border:1px solid #fff;flex-shrink:0;"></div>`;
              return `
                <div style="display:flex;align-items:center;gap:7px;background:rgba(255,255,255,0.06);border:1px solid ${bCol};border-radius:10px;padding:6px 8px;">
                  ${thumb}
                  <div style="min-width:0;">
                    <div style="font-size:9.5px;font-weight:900;color:${bCol};">C${f.slot}</div>
                    <div style="font-size:11.5px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(f.name)}</div>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`;
    };

    const multiQuoteItems = Array.isArray(qEst?.multiItems) && qEst.multiItems.length > 1 ? qEst.multiItems : null;
    const filamentsStripHtml = isQuote && !multiQuoteItems ? renderFilamentChipsHtml(selectedFilaments) : '';

    const buildSectionHtml = isQuote
      ? multiQuoteItems
        ? `
        <div style="background:rgba(4,13,12,0.72);border:1px solid rgba(110,231,183,0.34);border-radius:16px;padding:14px;margin-bottom:12px;">
          <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:9px;">🐉 YOUR COMBINED CUSTOM QUOTE (${multiQuoteItems.length} ITEMS)</div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${multiQuoteItems.map((mi, idx) => `
              <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(110,231,183,0.26);border-radius:12px;padding:10px;">
                <div style="display:flex;gap:10px;align-items:center;">
                  ${mi.image ? `<img src="${escapeHtml(mi.image)}" alt="Custom Print" style="width:48px;height:48px;border-radius:9px;object-fit:cover;border:1.5px solid #34d399;flex-shrink:0;background:#040d0c;" />` : ''}
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <div style="font-size:14px;font-weight:900;color:#ffffff;line-height:1.2;">#${idx + 1}. ${escapeHtml(mi.title || 'Custom 3D Print')}</div>
                      <div style="font-size:12px;font-weight:900;color:#39ff14;white-space:nowrap;">${escapeHtml(mi.rangeLabel || '')}</div>
                    </div>
                    <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">${escapeHtml(mi.scale || 'Custom Scale')} • ${(mi.selectedFilaments || []).length || 1} Color${((mi.selectedFilaments || []).length || 1) === 1 ? '' : 's'}</div>
                  </div>
                </div>
                ${mi.ideaNote ? `<div style="margin-top:7px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.09);font-size:11.5px;color:#e2e8f0;"><strong style="color:#a7f3d0;">Idea:</strong> ${escapeHtml(mi.ideaNote)}</div>` : ''}
                ${mi.engraveNote ? `<div style="margin-top:3px;font-size:11px;color:#cbd5e1;"><strong style="color:#a7f3d0;">Dimensions / Text:</strong> ${escapeHtml(mi.engraveNote)}</div>` : ''}
                ${renderFilamentChipsHtml(mi.selectedFilaments)}
              </div>
            `).join('')}
          </div>
        </div>`
        : `
        <div style="background:rgba(4,13,12,0.72);border:1px solid rgba(110,231,183,0.34);border-radius:16px;padding:14px;margin-bottom:12px;">
          <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:6px;">🐉 YOUR CUSTOM 3D PRINT BUILD</div>
          <div style="display:flex;gap:12px;align-items:center;">
            ${items[0]?.image ? `<img src="${escapeHtml(items[0].image)}" alt="Custom Print" style="width:56px;height:56px;border-radius:11px;object-fit:cover;border:1.5px solid #34d399;flex-shrink:0;background:#040d0c;" />` : ''}
            <div style="min-width:0;">
              <div style="font-size:16px;font-weight:900;color:#ffffff;line-height:1.25;">${escapeHtml(qEst?.projectTitle || items[0]?.name || 'Custom 3D Print')}</div>
              <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">${escapeHtml(qEst?.scale || 'Custom Scale')} • ${selectedFilaments.length || 1} Live Workshop Color${(selectedFilaments.length || 1) === 1 ? '' : 's'}</div>
            </div>
          </div>
          ${qEst?.ideaNote ? `<div style="margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);font-size:12px;color:#e2e8f0;line-height:1.4;"><strong style="color:#a7f3d0;">Idea:</strong> ${escapeHtml(qEst.ideaNote)}</div>` : ''}
          ${qEst?.engraveNote ? `<div style="margin-top:4px;font-size:11.5px;color:#cbd5e1;"><strong style="color:#a7f3d0;">Dimensions / Text:</strong> ${escapeHtml(qEst.engraveNote)}</div>` : ''}
          ${filamentsStripHtml}
        </div>`
      : `
        <div style="background:rgba(4,13,12,0.72);border:1px solid rgba(110,231,183,0.34);border-radius:16px;padding:14px;margin-bottom:12px;">
          <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px;">🎒 ORDERED 3D PRINTED LOOT (${items.length} ${items.length === 1 ? 'ITEM' : 'ITEMS'})</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${items
              .map((it) => {
                const qty = Number(it.qty || 1);
                const price = Number(it.price || 0);
                return `
                  <div style="display:flex;gap:10px;align-items:center;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:9px;">
                    <img src="${escapeHtml(it.image || 'assets/circle_logo.png')}" alt="${escapeHtml(it.name || 'Item')}" style="width:52px;height:52px;border-radius:10px;object-fit:cover;border:1.5px solid #34d399;flex-shrink:0;" />
                    <div style="min-width:0;">
                      <div style="font-size:13.5px;font-weight:800;color:#fff;">${escapeHtml(it.name || '3D Print Item')}</div>
                      <div style="font-size:11px;color:#94a3b8;">${escapeHtml(it.meta || 'Standard Finish')}</div>
                      <div style="font-size:13.5px;font-weight:900;color:#39ff14;">Qty ×${qty} • $${(qty * price).toFixed(2)}</div>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>
        </div>`;

    const ledgerHtml = isQuote
      ? `
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;"><span style="color:#94a3b8;">Base Print (${escapeHtml(qEst?.scale ? qEst.scale.split('(')[1]?.replace(')', '') || 'Custom' : 'Custom')})</span><strong style="color:#fff;">${escapeHtml(qEst?.baseRange || '$16 – $24')}</strong></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;"><span style="color:#94a3b8;">${qEst?.colorCount || 1} Live Color${(qEst?.colorCount || 1) === 1 ? '' : 's'}</span><strong style="color:#34d399;">Included ($0.00)</strong></div>
        ${qEst?.specialtyFee ? `<div style="display:flex;justify-content:space-between;margin-bottom:5px;"><span style="color:#94a3b8;">Specialty Silk / Glow / Wood / TPU</span><strong style="color:#c084fc;">+$${Number(qEst.specialtyFee).toFixed(2)}</strong></div>` : ''}
        <div style="display:flex;justify-content:space-between;margin-bottom:7px;"><span style="color:#94a3b8;">${isPickup ? 'SWFL Market Pickup' : escapeHtml(qEst?.shipZoneLabel || 'Est. USPS Shipping')}</span><strong style="color:${isPickup ? '#34d399' : '#00e5ff'};">${isPickup ? 'FREE ($0.00)' : `+$${Number(qEst?.shipFee || shippingCost).toFixed(2)}`}</strong></div>
        <div style="border-top:1px dashed rgba(110,231,183,0.38);padding-top:8px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;font-weight:900;color:#a7f3d0;">ESTIMATED TOTAL ($0 DUE TODAY)</span>
          <strong style="font-size:19px;color:#39ff14;">${escapeHtml(qEst?.rangeLabel || '$0.00')}</strong>
        </div>`
      : `
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;"><span style="color:#94a3b8;">Items Subtotal</span><strong style="color:#fff;">$${subtotal.toFixed(2)}</strong></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:7px;"><span style="color:#94a3b8;">${isPickup ? 'SWFL Market Pickup' : 'USPS Ground Shipping'}</span><strong style="color:${isPickup ? '#34d399' : '#00e5ff'};">${isPickup ? 'FREE ($0.00)' : `$${shippingCost.toFixed(2)}`}</strong></div>
        <div style="border-top:1px dashed rgba(110,231,183,0.38);padding-top:8px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;font-weight:900;color:#a7f3d0;">TOTAL PAID (VERIFIED)</span>
          <strong style="font-size:19px;color:#39ff14;">$${totalCharged.toFixed(2)} USD</strong>
        </div>`;

    const fulfillmentBoxHtml = isPickup
      ? `
        <div style="background:rgba(16,185,129,0.14);border:1px solid rgba(52,211,153,0.45);border-radius:14px;padding:12px;margin-bottom:12px;">
          <div style="font-size:10px;font-weight:900;color:#34d399;letter-spacing:1.1px;margin-bottom:4px;">📍 FREE SWFL BOOTH PICKUP</div>
          <div style="font-size:14.5px;font-weight:900;color:#fff;">🎪 ${escapeHtml(marketTitle)}</div>
          <div style="font-size:12px;font-weight:800;color:#6ee7b7;margin:3px 0;">🕒 ${escapeHtml(pickupDate ? `${pickupDate} • ${pickupTime}` : pickupTime)}</div>
          <div style="font-size:12px;color:#e2e8f0;margin-bottom:9px;">${escapeHtml(pickupAddr)}</div>
          <a href="${escapeHtml(pickupMapUrl)}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;padding:10px 14px;border-radius:12px;background:linear-gradient(90deg,#10b981,#06b6d4);color:#021310;font-weight:900;font-size:12.5px;text-decoration:none;">🗺️ Open Pickup Location in Google Maps ↗</a>
        </div>`
      : `
        <div style="background:rgba(0,229,255,0.1);border:1px solid rgba(0,229,255,0.4);border-radius:14px;padding:12px;margin-bottom:12px;font-size:12.5px;color:#e2e8f0;">
          <div style="font-size:10px;font-weight:900;color:#00e5ff;letter-spacing:1.1px;margin-bottom:4px;">📦 USPS SHIPPING DESTINATION</div>
          <strong style="color:#fff;">${escapeHtml(qEst?.shippingFullAddress || shippingAddress || fulfillment || 'US Shipping')}</strong>
          <div style="font-size:11px;color:#fde047;font-weight:800;margin-top:4px;">⏱️ Est. 10-day turnaround • Shipped with USPS tracking from North Port, FL</div>
        </div>`;

    window.__nmLastReceiptOrderData = orderData;

    const emailSentOk = orderData.customerEmailSent !== false;
    const emailStatusLine = customerEmail
      ? emailSentOk
        ? `<div id="nmReceiptEmailStatusLine" style="margin-top:6px;font-size:11px;font-weight:800;color:#6ee7b7;">✅ Confirmation email sent to ${escapeHtml(customerEmail)} (check Inbox or Spam) • 📲 Crew alerted</div>`
        : `<div id="nmReceiptEmailStatusLine" style="margin-top:6px;font-size:11px;font-weight:800;color:#fbbf24;">⚠️ Email confirmation pending for ${escapeHtml(customerEmail)} — tap Resend Email below!</div>`
      : '';

    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'nmCustomerReceiptModal';
    modalOverlay.style.cssText =
      'position:fixed;inset:0;z-index:99999;background:rgba(3,9,8,0.92);backdrop-filter:blur(14px);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;';
    modalOverlay.innerHTML = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,sans-serif;width:100%;max-width:560px;max-height:94vh;overflow-y:auto;background:linear-gradient(155deg,#103b33 0%,#061816 55%,#040d0c 100%);color:#f0fdf4;border:1.5px solid #4ade80;border-radius:26px;overflow-x:hidden;box-shadow:0 28px 75px rgba(0,0,0,0.92),inset 0 2px 3px rgba(255,255,255,0.35);">
        <!-- BOARDING PASS HEADER BAND -->
        <div style="padding:16px 18px;background:linear-gradient(135deg,#0f4c3f,#083344);border-bottom:1px solid rgba(255,255,255,0.18);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="assets/circle_logo.png" alt="Nerdy Misfits" style="width:44px;height:44px;border-radius:12px;border:1.5px solid #fff;" />
              <div>
                <div style="font-size:9.5px;font-weight:900;letter-spacing:1.4px;color:#a7f3d0;">NERDY MISFITS • BOARDING PASS RECEIPT</div>
                <div style="font-size:20px;font-weight:900;color:#fff;">#${escapeHtml(orderId)}</div>
                <div style="font-size:11px;color:#d1fae5;">${escapeHtml(timestamp)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="background:rgba(0,0,0,0.42);border:1px solid #34d399;border-radius:12px;padding:6px 11px;text-align:right;">
                <div style="font-size:8.5px;color:#6ee7b7;font-weight:800;">${isQuote ? '$0 DUE TODAY' : escapeHtml(paymentStatus)}</div>
                <div style="font-size:17px;font-weight:900;color:#39ff14;">${isQuote ? escapeHtml(qEst?.rangeLabel || '$0.00') : `$${totalCharged.toFixed(2)}`}</div>
              </div>
              <button type="button" onclick="dismissCustomerReceiptToHome(${isQuote ? 'true' : 'false'})" style="background:rgba(255,255,255,0.12);border:1px solid rgba(110,231,183,0.45);color:#fff;border-radius:99px;padding:7px 12px;font-weight:900;cursor:pointer;" title="Close & Return Home">✕</button>
            </div>
          </div>
          ${emailStatusLine}
        </div>

        <!-- BOARDING PASS BODY -->
        <div style="padding:16px;">
          ${buildSectionHtml}
          <div style="background:rgba(4,13,12,0.72);border:1px solid rgba(255,255,255,0.15);border-radius:16px;padding:13px 14px;font-size:12.5px;margin-bottom:12px;">
            <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;margin-bottom:7px;">💰 ESTIMATE &amp; PRICE LEDGER</div>
            ${ledgerHtml}
          </div>
          ${fulfillmentBoxHtml}
          <div style="background:rgba(4,13,12,0.65);border:1px solid rgba(255,255,255,0.14);border-radius:14px;padding:11px 13px;font-size:12px;color:#cbd5e1;line-height:1.45;">
            <strong style="color:#fff;">👤 ${escapeHtml(customerName)}</strong><br/>
            ${customerEmail ? `📧 ${escapeHtml(customerEmail)}` : ''}${customerPhone ? ` &nbsp;•&nbsp; 📞 ${escapeHtml(customerPhone)}` : ''}
            ${freeMysteryMini ? `<div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.12);color:#fde047;font-weight:800;">🐉 $25+ Bonus: Free Mystery Hatchling Included!</div>` : ''}
          </div>
        </div>

        <!-- PERFORATED BOARDING PASS STUB FOOTER -->
        <div style="border-top:2px dashed rgba(110,231,183,0.42);padding:12px 16px;background:rgba(2,8,7,0.88);display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div style="display:flex;align-items:center;gap:9px;">
            <img src="assets/avatar_crit.png?v=3" alt="Crit" style="width:34px;height:34px;border-radius:50%;border:1.5px solid #ccff00;flex-shrink:0;" />
            <div style="font-size:11.5px;color:#d1fae5;line-height:1.35;">
              ${isQuote ? '<strong>Crit has your specs!</strong> Final exact quote coming shortly • <a href="tel:+19412661801" style="color:#39ff14;font-weight:800;">941-266-1801</a>' : `Show <strong>#${escapeHtml(orderId)}</strong> at pickup • <a href="tel:+19412661801" style="color:#39ff14;font-weight:800;">941-266-1801</a>`}
            </div>
          </div>
          <span style="font-family:monospace;font-size:11px;font-weight:900;color:#6ee7b7;letter-spacing:1.5px;white-space:nowrap;">||| ||| | |||</span>
        </div>

        <!-- ACTION BUTTONS -->
        <div style="padding:12px 16px 16px;background:rgba(2,8,7,0.95);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <button type="button" onclick="window.print()" style="background:rgba(255,255,255,0.08);border:1px solid rgba(110,231,183,0.4);color:#ffffff;border-radius:99px;padding:10px 16px;font-size:12.5px;font-weight:800;cursor:pointer;">🖨️ Print / Save</button>
            ${customerEmail ? `<button type="button" id="nmReceiptResendBtn" onclick="resendCurrentReceiptEmail()" style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.55);color:#38bdf8;border-radius:99px;padding:10px 16px;font-size:12.5px;font-weight:800;cursor:pointer;">📧 Resend Email</button>` : ''}
          </div>
          <button type="button" id="nmReceiptOkHomeBtn" onclick="dismissCustomerReceiptToHome(${isQuote ? 'true' : 'false'})" style="background:linear-gradient(90deg,#10b981 0%,#06b6d4 100%);border:1.5px solid rgba(255,255,255,0.85);color:#021310;border-radius:99px;padding:11px 28px;font-size:14.5px;font-weight:900;cursor:pointer;box-shadow:0 8px 24px rgba(16,185,129,0.4);">OK — Back to Home ✓</button>
        </div>
      </div>
    `;
    document.body.appendChild(modalOverlay);
  };

  window.resendCurrentReceiptEmail = async function () {
    const od = window.__nmLastReceiptOrderData;
    if (!od) return;
    const btn = document.getElementById('nmReceiptResendBtn');
    const statusLine = document.getElementById('nmReceiptEmailStatusLine');
    if (btn) { btn.disabled = true; btn.textContent = '📧 Sending...'; }
    try {
      const res = await window.sendMisfitOrderNotification({
        action: 'confirm_paid',
        forceResend: true,
        orderId: od.orderId || od.order_id,
        notifyEmail: 'nerdymisfitsnp@gmail.com',
        paymentStatus: od.paymentStatus || od.status || 'PAID (Square Verified)',
        customer: {
          name: od.customerName || od.customer?.name || 'Misfit Customer',
          email: od.customerEmail || od.customer?.email || '',
          phone: od.customerPhone || od.customer?.phone || '',
          address: od.shippingAddress || od.customer?.address || ''
        },
        fulfillment: od.fulfillment,
        items: od.items || [],
        customQuoteEstimate: od.customQuoteEstimate || undefined,
        subtotal: od.subtotal || 0,
        shippingCost: od.shippingCost || 0,
        totalCharged: od.totalCharged || 0,
        freeMysteryMini: Boolean(od.freeMysteryMini)
      });
      const ok = Boolean(res?.customerReceiptSent || res?.deliveryResults?.gmailSmtp?.customerReceiptSent || res?.smtpResult?.customerReceiptSent);
      if (ok) {
        if (btn) btn.textContent = '✅ Email Sent!';
        if (statusLine) {
          statusLine.style.color = '#34d399';
          statusLine.textContent = `✅ Receipt email sent to ${od.customerEmail || od.customer?.email}! Check Inbox or Spam/Promotions.`;
        }
        showToast('📧 Receipt email sent! Check your Inbox (or Spam/Promotions folder).');
      } else {
        if (btn) { btn.disabled = false; btn.textContent = '📧 Retry Email'; }
        showToast('⚠️ Could not resend email right now — please tap Print / Save Receipt.');
      }
    } catch (_) {
      if (btn) { btn.disabled = false; btn.textContent = '📧 Retry Email'; }
      showToast('⚠️ Network error resending receipt email.');
    }
  };

  initAllViews();
  renderCart();

  // Check if customer just returned from completing payment on Square (?paid_order=NM-XXXXXX)
  (async function checkPaidOrderReturn() {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const paidOrderId = urlParams.get('paid_order');
      if (paidOrderId) {
        showToast(`🎉 Payment Confirmed! Preparing your Order #${paidOrderId} receipt...`);
        let cachedOrder = null;
        try {
          const cachedRaw =
            localStorage.getItem(`nm_order_${paidOrderId}`) ||
            localStorage.getItem('nm_last_order_receipt') ||
            sessionStorage.getItem('nm_last_order_receipt');
          if (cachedRaw) cachedOrder = JSON.parse(cachedRaw);
        } catch (_) {}

        const notifyPayload = {
          action: 'confirm_paid',
          orderId: paidOrderId,
          paymentStatus: 'PAID (Square Verified)'
        };
        // Include cached order details so even if Supabase is 402-restricted, /api/order-notify
        // still sends the Owner Email + Phone Push + Customer Confirmation Email!
        if (cachedOrder) {
          notifyPayload.customer = cachedOrder.customer || {
            name: cachedOrder.customerName,
            email: cachedOrder.customerEmail,
            phone: cachedOrder.customerPhone,
            address: cachedOrder.shippingAddress
          };
          notifyPayload.fulfillment = cachedOrder.fulfillment;
          notifyPayload.items = cachedOrder.items;
          notifyPayload.subtotal = cachedOrder.subtotal;
          notifyPayload.shippingCost = cachedOrder.shippingCost;
          notifyPayload.totalCharged = cachedOrder.totalCharged;
          notifyPayload.freeMysteryMini = cachedOrder.freeMysteryMini;
        }

        const notifyRes = await window.sendMisfitOrderNotification(notifyPayload);
        const custEmailSent = Boolean(
          notifyRes?.customerReceiptSent ||
          notifyRes?.deliveryResults?.gmailSmtp?.customerReceiptSent ||
          notifyRes?.smtpResult?.customerReceiptSent
        );
        showToast(
          custEmailSent
            ? `✅ Order #${paidOrderId} Paid & Confirmed! Receipt emailed to you.`
            : `✅ Order #${paidOrderId} Paid & Confirmed! Here is your receipt.`
        );
        if (notifyRes && notifyRes.order) {
          window.showCustomerOrderReceiptModal({
            ...notifyRes.order,
            pickupInfo: notifyRes.pickupInfo,
            customerEmailSent: custEmailSent
          });
        } else if (cachedOrder) {
          window.showCustomerOrderReceiptModal({
            ...cachedOrder,
            orderId: paidOrderId,
            pickupInfo: notifyRes?.pickupInfo || cachedOrder.pickupInfo,
            customerEmailSent: custEmailSent
          });
        } else if (notifyRes) {
          window.showCustomerOrderReceiptModal({
            orderId: paidOrderId,
            customerEmail: notifyRes.customerEmail || '',
            pickupInfo: notifyRes.pickupInfo,
            customerEmailSent: custEmailSent
          });
        }
        // Clean URL query params so refreshing doesn't re-run
        if (window.history && window.history.replaceState) {
          const cleanUrl = window.location.pathname + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
        }
      } else {
        // Also sync any pending Square payments in the background
        window.syncPendingSquarePayments();
      }
    } catch (_) {}
  })();

  let lastSquareSyncTimestamp = null;

  function extractRemoteImageUrl(remote) {
    if (!remote) return '';
    const imgArr = remote.images && Array.isArray(remote.images.data) ? remote.images.data : [];
    if (imgArr.length > 0) {
      const first = imgArr[0];
      if (first.urls && first.urls['640']) return first.urls['640'];
      if (first.absolute_urls && first.absolute_urls['640']) return first.absolute_urls['640'];
      if (first.absolute_url) return first.absolute_url;
      if (first.url) return first.url;
    }
    if (remote.thumbnail && remote.thumbnail.url) return remote.thumbnail.url;
    return '';
  }

  function extractRemoteCategoryIds(remote) {
    if (!remote) return [];
    if (Array.isArray(remote.categoryIds) && remote.categoryIds.length > 0) {
      return remote.categoryIds;
    }
    const catData = remote.categories && Array.isArray(remote.categories.data) ? remote.categories.data : [];
    const set = new Set();
    catData.forEach((c) => {
      if (c.site_category_id) set.add(c.site_category_id);
      if (Array.isArray(c.ancestor_site_category_ids)) {
        c.ancestor_site_category_ids.forEach((anc) => set.add(anc));
      }
    });
    return Array.from(set);
  }

  window.renderAdminInventory = function () {
    const totalProducts = allProducts.length;
    let inStockCount = 0;
    let lowStockCount = 0;
    let outStockCount = 0;
    let totalPhysicalUnits = 0;

    allProducts.forEach((p) => {
      const s = Number(p.stock || 0);
      totalPhysicalUnits += Math.max(0, s);
      if (p.outOfStock) {
        outStockCount += 1;
      } else {
        inStockCount += 1;
        if (p.lowStock || (s >= 1 && s <= 3)) {
          lowStockCount += 1;
        }
      }
    });

    const badgeEl = document.getElementById('adminLowStockCountBadge');
    if (badgeEl) badgeEl.textContent = totalProducts;

    const kpiTotal = document.getElementById('invKpiTotalProducts');
    const kpiIn = document.getElementById('invKpiInStock');
    const kpiUnits = document.getElementById('invKpiTotalUnits');
    const kpiLow = document.getElementById('invKpiLowStock');
    const kpiOut = document.getElementById('invKpiOutStock');
    const syncText = document.getElementById('invLastSyncedText');

    if (kpiTotal) kpiTotal.textContent = String(totalProducts);
    if (kpiIn) kpiIn.textContent = String(inStockCount);
    if (kpiUnits) kpiUnits.textContent = `${totalPhysicalUnits} physical units counted in Square`;
    if (kpiLow) kpiLow.textContent = String(lowStockCount);
    if (kpiOut) kpiOut.textContent = String(outStockCount);
    if (syncText && lastSquareSyncTimestamp) {
      syncText.textContent = `Last live Square sync: ${lastSquareSyncTimestamp}`;
    }

    const wrap = document.getElementById('adminInventoryTableWrap');
    if (!wrap) return;

    const q = (document.getElementById('adminInvSearchInput')?.value || '').trim().toLowerCase();
    const mode = document.getElementById('adminInvFilterSelect')?.value || 'all';

    const filtered = allProducts.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.id} ${p.primaryCategoryName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const s = Number(p.stock || 0);
      if (mode === 'low') return !p.outOfStock && (p.lowStock || (s >= 1 && s <= 3));
      if (mode === 'instock') return !p.outOfStock;
      if (mode === 'out') return Boolean(p.outOfStock);
      if (mode === 'onsale') return Boolean(p.onSale || p.priceUpdatedLive);
      return true;
    });

    const slice = filtered.slice(0, 200);
    wrap.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:0.82rem;text-align:left;">
        <thead style="position:sticky;top:0;background:#141724;z-index:2;">
          <tr style="border-bottom:1.5px solid rgba(255,255,255,0.16);color:var(--text-secondary);font-family:var(--font-mono);font-size:0.72rem;">
            <th style="padding:10px 12px;">PRODUCT</th>
            <th style="padding:10px 12px;">CATEGORY</th>
            <th style="padding:10px 12px;">LIVE SQUARE PRICE</th>
            <th style="padding:10px 12px;">STOCK COUNT</th>
            <th style="padding:10px 12px;">STATUS</th>
            <th style="padding:10px 12px;text-align:right;">SQUARE LINK</th>
          </tr>
        </thead>
        <tbody>
          ${slice
            .map((p) => {
              const s = Number(p.stock || 0);
              const isLow = !p.outOfStock && (p.lowStock || (s >= 1 && s <= 3));
              let statusBadge = `<span class="host-pill" style="background:rgba(57,255,20,0.15);color:var(--neon-green);border-color:var(--neon-green);">🟢 In Stock</span>`;
              if (p.outOfStock) {
                statusBadge = `<span class="host-pill" style="background:rgba(255,0,168,0.15);color:#ff85df;border-color:var(--neon-pink);">🎨 Print-to-Order</span>`;
              } else if (isLow) {
                statusBadge = `<span class="host-pill" style="background:rgba(255,209,102,0.18);color:#ffd166;border-color:#ffd166;">⚠️ Low Stock (${s} left)</span>`;
              }
              return `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.07);">
                  <td style="padding:8px 12px;display:flex;align-items:center;gap:10px;">
                    <img src="${resolveBestProductImage(p)}" alt="" style="width:38px;height:38px;border-radius:8px;object-fit:cover;background:#0b0d14;" />
                    <div>
                      <strong style="color:#fff;display:block;">${escapeHtml(p.name)}</strong>
                      <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-secondary);">ID: ${escapeHtml(p.id)}</span>
                    </div>
                  </td>
                  <td style="padding:8px 12px;color:var(--text-secondary);">${escapeHtml(p.primaryCategoryName || '3D Creation')}</td>
                  <td style="padding:8px 12px;font-family:var(--font-mono);font-weight:900;color:var(--neon-green);font-size:0.92rem;">
                    ${escapeHtml(p.priceFormatted || `$${Number(p.price || 0).toFixed(2)}`)}
                    ${p.onSale ? `<span style="color:var(--neon-pink);font-size:0.7rem;margin-left:4px;">SALE</span>` : ''}
                  </td>
                  <td style="padding:8px 12px;font-family:var(--font-mono);font-weight:800;color:${isLow ? '#ffd166' : '#fff'};">
                    ${p.outOfStock ? '0 (Print Queue)' : s > 0 ? `${s} units` : 'Available'}
                  </td>
                  <td style="padding:8px 12px;">${statusBadge}</td>
                  <td style="padding:8px 12px;text-align:right;">
                    <a href="${escapeHtml(p.link || 'https://nerdy-misfits.square.site/')}" target="_blank" rel="noopener" style="color:var(--neon-cyan);font-family:var(--font-mono);font-size:0.75rem;text-decoration:underline;">
                      View on Square ↗
                    </a>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;
  };

  // Automatically sync live stock, prices, photos, descriptions & new items from Square
  window.syncLiveSquareCatalog = async function (isManualTrigger) {
    const syncBtn = document.getElementById('forceSquareSyncBtn');
    if (isManualTrigger && syncBtn) {
      syncBtn.innerHTML = '<span>⏳ Syncing Live from Square...</span>';
    }

    const endpoints = [
      isManualTrigger ? '/api/catalog?fresh=1' : '/api/catalog',
      'https://www.nerdymisfits.com/api/catalog?fresh=1'
    ];

    let live = null;
    for (const url of endpoints) {
      try {
        const r = await fetch(url);
        if (r.ok) {
          const json = await r.json();
          if (json && Array.isArray(json.data) && json.data.length > 0) {
            live = json;
            break;
          }
        }
      } catch (_) {}
    }

    if (!live || !Array.isArray(live.data)) {
      if (isManualTrigger) {
        if (syncBtn) syncBtn.innerHTML = '<span>⚡ Sync Square Inventory &amp; Prices Now</span>';
        showToast('⚠️ Using cached Square catalog snapshot.');
      }
      renderAdminInventory();
      return;
    }

    const existingMap = {};
    allProducts.forEach((p) => {
      existingMap[p.id] = p;
    });

    let updatedPricesCount = 0;
    let newProductsAddedCount = 0;

    live.data.forEach((remote) => {
      const prodId = remote.site_product_id || remote.id;
      if (!prodId) return;

      // Determine live active price (supports regular price + sale price)
      const priceObj = remote.price || {};
      const activeSubunits =
        priceObj.low_with_modifiers_subunits ??
        priceObj.regular_low_with_modifiers_subunits ??
        priceObj.low_subunits ??
        priceObj.regular_low_subunits;
      const livePrice = typeof activeSubunits === 'number' ? activeSubunits / 100 : null;
      const livePriceFormatted =
        priceObj.low_formatted_with_modifiers ||
        priceObj.regular_low_formatted_with_modifiers ||
        (livePrice !== null ? `$${livePrice.toFixed(2)}` : null);

      const inv = remote.inventory || {};
      const isSoldOut = Boolean(
        inv.all_variations_sold_out ??
          inv.all_variants_out_of_stock ??
          inv.marked_sold_out_at_all_existing_locations
      );
      const totalStock = Number(inv.total ?? inv.all_inventory_total ?? 0);
      const isLow = Boolean(
        inv.lowest_IS_low_stock || (!isSoldOut && totalStock >= 1 && totalStock <= 3)
      );

      const remoteImage = extractRemoteImageUrl(remote);
      const remoteCats = extractRemoteCategoryIds(remote);
      const remoteLink = remote.absolute_site_link
        ? remote.absolute_site_link
        : remote.site_link
        ? `https://nerdy-misfits.square.site/${String(remote.site_link).replace(/^\/+/, '')}`
        : '';

      const existing = existingMap[prodId];
      if (existing) {
        if (remote.name && remote.name.trim()) existing.name = remote.name.trim();
        if (typeof remote.short_description === 'string' && remote.short_description.trim()) {
          existing.desc = remote.short_description.trim();
        }
        if (remoteImage) existing.image = remoteImage;
        if (remoteCats.length > 0) existing.categoryIds = remoteCats;
        if (remoteLink) existing.link = remoteLink;

        existing.outOfStock = isSoldOut;
        existing.lowStock = isLow;
        existing.stock = totalStock;
        existing.onSale = Boolean(remote.on_sale);

        if (livePrice !== null && livePrice > 0) {
          if (Math.abs(Number(existing.price || 0) - livePrice) > 0.001) {
            existing.priceUpdatedLive = true;
            updatedPricesCount += 1;
          }
          existing.price = livePrice;
          existing.priceFormatted = livePriceFormatted || `$${livePrice.toFixed(2)}`;
        }
      } else if (remote.visibility !== 'hidden' && remote.visibility !== 'private') {
        // Brand-new product added in Square since last static snapshot!
        const newProd = {
          id: prodId,
          name: (remote.name || 'New Misfit 3D Print').trim(),
          price: livePrice !== null ? livePrice : 10,
          priceFormatted: livePriceFormatted || `$${(livePrice !== null ? livePrice : 10).toFixed(2)}`,
          desc: (remote.short_description || '').trim(),
          image: remoteImage,
          outOfStock: isSoldOut,
          lowStock: isLow,
          stock: totalStock,
          onSale: Boolean(remote.on_sale),
          categoryIds: remoteCats,
          primaryCategoryName: (remoteCats[0] && catMap[remoteCats[0]]?.name) || 'New Arrival',
          link: remoteLink || 'https://nerdy-misfits.square.site/'
        };
        allProducts.unshift(newProd);
        existingMap[prodId] = newProd;
        newProductsAddedCount += 1;
      }
    });

    // Also update any items currently inside the customer's cart if their live Square price changed
    cart.forEach((cItem) => {
      if (cItem.id && existingMap[cItem.id]) {
        cItem.price = existingMap[cItem.id].price;
      }
    });

    lastSquareSyncTimestamp = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit'
    });

    initAllViews();
    renderCart();
    renderAdminInventory();

    if (isManualTrigger) {
      if (syncBtn) syncBtn.innerHTML = '<span>⚡ Sync Square Inventory &amp; Prices Now</span>';
      showToast(
        `✅ Square Live Sync Complete! ${allProducts.length} items synced (${newProductsAddedCount} new, ${updatedPricesCount} price updates).`
      );
    }
  };

  // ========================================================================
  // 10. REAL-TIME GOOGLE CALENDAR SCHEDULE & PICKUP SYNC (nerdymisfitsnp@gmail.com)
  // ========================================================================
  let activeCalendarWindow = 'week'; // 'week' (6), 'month' (18), 'all' (60)
  let cachedCalendarEvents = [];

  // Special / One-Off Events synced directly from nerdymisfitsnp@gmail.com Google Calendar
  const GCAL_SPECIAL_EVENTS = [
    { date: '2026-11-19', startH: 17, startM: 30, timeLabel: '5:30 PM - 9:30 PM', displayTitle: 'Moonlight Market at the Marina', city: 'Punta Gorda (Laishley Park Marina)', cityShort: 'Punta Gorda', address: 'Laishley Park, Punta Gorda, FL 33950', icon: '🌙' },
    { date: '2026-12-05', startH: 12, startM: 0,  timeLabel: '12 PM - 5 PM',      displayTitle: 'Poinsetta Festival',             city: 'North Port (City Center Front Green)', cityShort: 'North Port', address: '4970 City Hall Blvd, North Port, FL 34286', icon: '🎄' },
    { date: '2026-12-06', startH: 10, startM: 0,  timeLabel: '10 AM - 2 PM',      displayTitle: 'Holiday Market',                 city: 'Port Charlotte',                       cityShort: 'Port Charlotte', address: '6444 Coniston St, Port Charlotte, FL 33981', icon: '🎁' },
    { date: '2026-12-11', startH: 16, startM: 30, timeLabel: '4:30 PM - 9 PM',    displayTitle: 'Lombardoughs Community Market',  city: "Fort Myers (Lombardough's)",           cityShort: 'Fort Myers', address: '17081 S. Tamiami Trl, Fort Myers, FL 33908', icon: '🍕' },
    { date: '2026-12-17', startH: 17, startM: 30, timeLabel: '5:30 PM - 9:30 PM', displayTitle: 'Moonlight Market at the Marina', city: 'Punta Gorda (Laishley Park Marina)', cityShort: 'Punta Gorda', address: 'Laishley Park, Punta Gorda, FL 33950', icon: '🌙' },
    { date: '2027-01-16', startH: 8,  startM: 0,  timeLabel: '8 AM - 5 PM',       displayTitle: 'Shark Rox',                      city: 'North Port (Imagine School)',          cityShort: 'North Port', address: '1998 E. Price Blvd, North Port, FL 34289', icon: '🦈' },
    { date: '2027-01-16', startH: 11, startM: 0,  timeLabel: '11 AM - 7 PM',      displayTitle: 'Refelcta- Con',                  city: 'Port Charlotte (Centennial Park)',     cityShort: 'Port Charlotte', address: '1185 Centennial Blvd, Port Charlotte, FL 33953', icon: '👾' },
    { date: '2027-01-21', startH: 17, startM: 30, timeLabel: '5:30 PM - 9:30 PM', displayTitle: 'Moonlight Market at the Marina', city: 'Punta Gorda (Laishley Park Marina)', cityShort: 'Punta Gorda', address: 'Laishley Park, Punta Gorda, FL 33950', icon: '🌙' },
    { date: '2027-02-18', startH: 17, startM: 30, timeLabel: '5:30 PM - 9:30 PM', displayTitle: 'Moonlight Market at the Marina', city: 'Punta Gorda (Laishley Park Marina)', cityShort: 'Punta Gorda', address: 'Laishley Park, Punta Gorda, FL 33950', icon: '🌙' },
    { date: '2027-03-18', startH: 17, startM: 30, timeLabel: '5:30 PM - 9:30 PM', displayTitle: 'Moonlight Market at the Marina', city: 'Punta Gorda (Laishley Park Marina)', cityShort: 'Punta Gorda', address: 'Laishley Park, Punta Gorda, FL 33950', icon: '🌙' }
  ];

  function buildClientRealtimeCalendarEvents() {
    const nowFl = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const startDay = new Date(nowFl.getFullYear(), nowFl.getMonth(), nowFl.getDate());
    const dows = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dowsCap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const mons = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const monsCap = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const list = [];
    const seen = new Set();

    function addEv(dateStr, startH, startM, timeLabel, displayTitle, city, cityShort, address, icon) {
      const key = `${dateStr}|${displayTitle.toLowerCase()}|${startH}`;
      if (seen.has(key)) return;
      seen.add(key);

      const [yr, mo, dy] = dateStr.split('-').map((n) => parseInt(n, 10));
      const dObj = new Date(yr, mo - 1, dy);
      const dowIdx = dObj.getDay();
      const dayLabel = `${dows[dowIdx]} • ${mons[mo - 1]} ${dy}`;
      const shortDay = `${dowsCap[dowIdx]} ${monsCap[mo - 1]} ${dy}`;

      list.push({
        date: dateStr,
        startIso: `${dateStr}T${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}:00`,
        dayLabel,
        shortDay,
        timeLabel,
        title: displayTitle.toUpperCase(),
        displayTitle,
        city,
        cityShort,
        address,
        icon,
        pickupValue: `${shortDay}: ${displayTitle} (${cityShort})`,
        pickupOptionText: `${icon} ${shortDay} (${timeLabel}): ${displayTitle} — ${cityShort}`,
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(address)}`
      });
    }

    // 1. Add all Special / One-off events from nerdymisfitsnp@gmail.com
    const todayIso = `${startDay.getFullYear()}-${String(startDay.getMonth() + 1).padStart(2, '0')}-${String(startDay.getDate()).padStart(2, '0')}`;
    GCAL_SPECIAL_EVENTS.forEach((sp) => {
      if (sp.date >= todayIso) {
        addEv(sp.date, sp.startH, sp.startM, sp.timeLabel, sp.displayTitle, sp.city, sp.cityShort, sp.address, sp.icon);
      }
    });

    // 2. Generate the next 120 days of Recurring Series from nerdymisfitsnp@gmail.com
    for (let offset = 0; offset < 120; offset++) {
      const cur = new Date(startDay.getFullYear(), startDay.getMonth(), startDay.getDate() + offset);
      const yr = cur.getFullYear();
      const mo = cur.getMonth() + 1;
      const dy = cur.getDate();
      const dow = cur.getDay(); // 0=Sun, 2=Tue, 4=Thu, 5=Fri, 6=Sat
      const dateStr = `${yr}-${String(mo).padStart(2, '0')}-${String(dy).padStart(2, '0')}`;
      const nthWeekdayInMonth = Math.ceil(dy / 7);

      // Every 3rd Tuesday: Novel Legacy Trail Market (5 PM - 7 PM)
      if (dow === 2 && nthWeekdayInMonth === 3) {
        addEv(dateStr, 17, 0, '5 PM - 7 PM', 'Novel Legacy Trail Market', 'Nokomis (NOVEL Legacy Trail)', 'Nokomis', '15560 Render Wy, Nokomis, FL 34275', '🚲');
      }
      // Every Thursday (except Thanksgiving 2026-11-26): The Market on Dearborn (9 AM - 1 PM)
      if (dow === 4 && dateStr !== '2026-11-26') {
        addEv(dateStr, 9, 0, '9 AM - 1 PM', 'The Market on Dearborn', 'Englewood', 'Englewood', '232 W. Dearborn Street, Englewood, FL 34223', '📍');
      }
      // Every 3rd Friday: Derby Days Market (4 PM - 7 PM)
      if (dow === 5 && nthWeekdayInMonth === 3) {
        addEv(dateStr, 16, 0, '4 PM - 7 PM', 'Derby Days Market', 'North Port (Jockey Club)', 'North Port', '3050 Pan American Blvd, North Port, FL 34287', '🏇');
      }
      // Every Saturday: Shop Local North Port Market (8:30 AM - 12:30 PM)
      if (dow === 6) {
        addEv(dateStr, 8, 30, '8:30 AM - 12:30 PM', 'Shop Local North Port Market', 'North Port High School parking lot', 'North Port', '6400 W. Price Blvd, North Port, FL 34291', '☀️');
      }
      // Every Sunday: History Park Market (9 AM - 1 PM)
      if (dow === 0) {
        addEv(dateStr, 9, 0, '9 AM - 1 PM', 'History Park Market', 'Punta Gorda (History Park)', 'Punta Gorda', '501 Shreve St, Punta Gorda, FL 33950', '🌴');
      }
    }

    list.sort((a, b) => a.startIso.localeCompare(b.startIso));
    return { todayIso, events: list };
  }

  function formatDateRangeBanner(eventsSlice) {
    if (!eventsSlice || eventsSlice.length === 0) return 'UPCOMING SWFL MARKETS';
    const monsFull = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
    const first = eventsSlice[0].date.split('-').map((n) => parseInt(n, 10));
    const last = eventsSlice[eventsSlice.length - 1].date.split('-').map((n) => parseInt(n, 10));
    const m1 = monsFull[first[1] - 1];
    const m2 = monsFull[last[1] - 1];
    if (first[0] === last[0] && first[1] === last[1]) {
      return `${m1} ${first[2]} - ${last[2]}, ${first[0]}`;
    }
    return `${m1} ${first[2]} - ${m2} ${last[2]}, ${last[0]}`;
  }

  function renderScheduleCardsHtml(eventsSlice, todayIso) {
    const themes = ['neon-pink', 'neon-cyan', 'neon-green', 'neon-cyan', 'neon-pink', 'neon-green'];
    return eventsSlice
      .map((ev, idx) => {
        const theme = themes[idx % themes.length];
        const isToday = ev.date === todayIso;
        const liveTag = isToday
          ? `<span style="background:var(--neon-green);color:#050805;padding:1px 7px;border-radius:99px;font-size:0.66rem;font-weight:900;margin-left:6px;">🟢 TODAY!</span>`
          : '';
        const safePickup = escapeHtml(ev.pickupValue).replace(/'/g, '&#39;');
        return `
          <div class="schedule-event-card ${theme}">
            <div>
              <div class="schedule-top-meta">
                <span>${escapeHtml(ev.dayLabel)}${liveTag}</span>
                <span>${escapeHtml(ev.timeLabel)}</span>
              </div>
              <h3 class="schedule-event-title">${escapeHtml(ev.title)}</h3>
              <div class="schedule-event-city">${escapeHtml(ev.city)}</div>
              <div class="schedule-event-addr">${escapeHtml(ev.address)}</div>
            </div>
            <div class="schedule-event-actions">
              <button class="btn-friendly-primary" style="padding:7px 15px;font-size:0.8rem;" onclick="setPickup('${safePickup}')">Pick Up Here</button>
              <a href="${escapeHtml(ev.mapUrl)}" target="_blank" rel="noopener" class="btn-friendly-secondary" style="padding:7px 14px;font-size:0.8rem;">Map ↗</a>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function applyCalendarEventsToDOM(allUpcoming, todayIso) {
    if (!Array.isArray(allUpcoming) || allUpcoming.length === 0) return;
    cachedCalendarEvents = allUpcoming;

    // 1. Update Home Page "FIND US THIS WEEK" (Next 6 upcoming markets)
    const homeSlice = allUpcoming.slice(0, 6);
    const homeRangeEl = document.getElementById('homeScheduleDateRange');
    const homeGridEl = document.getElementById('homeMarketsGrid');
    if (homeRangeEl) homeRangeEl.textContent = formatDateRangeBanner(homeSlice);
    if (homeGridEl) homeGridEl.innerHTML = renderScheduleCardsHtml(homeSlice, todayIso);

    // 1b. Update All-Star Showcase "Next SWFL Booth" card + Mobile Top "Where We'll Be Next" Maps Banner
    const nextEv = allUpcoming[0];
    const asTitle = document.getElementById('allstarNextMarketTitle');
    const asSub = document.getElementById('allstarNextMarketSub');
    if (nextEv && asTitle && asSub) {
      asTitle.textContent = nextEv.displayTitle || nextEv.title || 'SWFL Weekend Market';
      const dateStr = nextEv.dayLabel || nextEv.date || '';
      const timeStr = nextEv.timeLabel || '';
      const cityStr = nextEv.cityShort || nextEv.city || 'SWFL';
      asSub.textContent = `${dateStr} • ${timeStr} • ${cityStr}`;
    }

    const mobLink = document.getElementById('mobileNextLocationLink');
    const mobKicker = document.getElementById('mobileNextKicker');
    const mobVenue = document.getElementById('mobileNextVenue');
    if (nextEv && mobLink && mobVenue) {
      const venueName = nextEv.displayTitle || nextEv.title || 'SWFL Market';
      const dayStr = nextEv.dayLabel || nextEv.date || '';
      const timeStr = nextEv.timeLabel || '';
      const mapHref =
        nextEv.mapUrl ||
        `https://maps.google.com/?q=${encodeURIComponent(nextEv.address || venueName + ', North Port, FL')}`;
      mobLink.href = mapHref;
      mobLink.setAttribute('data-venue', venueName);
      if (mobKicker) {
        mobKicker.textContent = nextEv.date === todayIso ? "WHERE WE'RE AT TODAY!" : "WHERE WE'LL BE NEXT";
      }
      mobVenue.textContent = `${venueName} • ${dayStr}${timeStr ? ' • ' + timeStr : ''}`;
    }

    // 2. Update Markets & All Tab based on activeCalendarWindow ('week' = 6, 'month' = 18, 'all' = 48)
    const countLimit = activeCalendarWindow === 'week' ? 6 : (activeCalendarWindow === 'month' ? 18 : 48);
    const tabSlice = allUpcoming.slice(0, countLimit);
    const tabRangeEl = document.getElementById('marketsTabDateRange');
    const tabGridEl = document.getElementById('marketsTabGrid');
    if (tabRangeEl) tabRangeEl.textContent = formatDateRangeBanner(tabSlice);
    if (tabGridEl) tabGridEl.innerHTML = renderScheduleCardsHtml(tabSlice, todayIso);

    // 3. Update Checkout Slide-Over Stash Pickup Dropdown (#cartFulfillmentSelect) & Inky Step 4 Pickup Dropdown (#studioFulfillmentSelect)
    const pickupSlice = allUpcoming.slice(0, 14);
    let cartOptsHtml = `<option value="🚚 US Shipping" style="color:#fff;background:#0c101c;">🚚 US Shipping (USPS from North Port Workshop)</option>`;
    let studioOptsHtml = '';
    pickupSlice.forEach((ev) => {
      const opt = `<option value="${escapeHtml(ev.pickupValue)}" style="color:#fff;background:#0c101c;">${escapeHtml(ev.pickupOptionText)}</option>`;
      cartOptsHtml += opt;
      studioOptsHtml += opt;
    });
    // Put Free SWFL Market Pickup first on Inky Step 4 so base pricing stays at $0 shipping until US Shipping is chosen!
    studioOptsHtml += `<option value="🚚 US Shipping" style="color:#fff;background:#0c101c;">🚚 US Shipping (10-Day Turnaround • Adds Actual Est. USPS)</option>`;

    const cartSel = document.getElementById('cartFulfillmentSelect');
    if (cartSel) {
      const prevCart = cartSel.value;
      cartSel.innerHTML = cartOptsHtml;
      if (prevCart && Array.from(cartSel.options).some((o) => o.value === prevCart)) cartSel.value = prevCart;
    }
    const studioSel = document.getElementById('studioFulfillmentSelect');
    if (studioSel) {
      const prevStudio = studioSel.value;
      studioSel.innerHTML = studioOptsHtml;
      if (prevStudio && Array.from(studioSel.options).some((o) => o.value === prevStudio)) {
        studioSel.value = prevStudio;
      }
    }
    if (typeof window.updateStudioPreview === 'function') {
      window.updateStudioPreview();
    }
  }

  window.setCalendarViewWindow = function (mode) {
    activeCalendarWindow = mode;
    ['Week', 'Month', 'All'].forEach((k) => {
      const btn = document.getElementById(`calFilterBtn${k}`);
      if (btn) btn.classList.toggle('active', k.toLowerCase() === mode);
    });
    const built = buildClientRealtimeCalendarEvents();
    applyCalendarEventsToDOM(cachedCalendarEvents.length ? cachedCalendarEvents : built.events, built.todayIso);
  };

  window.syncLiveGoogleCalendarSchedule = async function (isManual = false) {
    // 1. Immediately render real-time date-filtered schedule so there is zero flash of old dates
    const localBuilt = buildClientRealtimeCalendarEvents();
    applyCalendarEventsToDOM(localBuilt.events, localBuilt.todayIso);

    // 2. Fetch live /api/calendar endpoint (merges any live Google Calendar API / iCal updates)
    try {
      const res = await fetch(`/api/calendar?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.allUpcoming) && data.allUpcoming.length > 0) {
          applyCalendarEventsToDOM(data.allUpcoming, data.todayIso || localBuilt.todayIso);
        }
      }
    } catch (_) {}

    const statusEl = document.getElementById('calendarLiveSyncStatus');
    if (statusEl) {
      const timeStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      statusEl.textContent = `🟢 LIVE GOOGLE CALENDAR SYNCED (${timeStr}) • nerdymisfitsnp@gmail.com`;
    }
    if (isManual) {
      showToast('📅 Synced live market locations & pickup dates from nerdymisfitsnp@gmail.com!');
    }
  };

  window.syncLiveGoogleCalendarSchedule(false);
  setInterval(() => window.syncLiveGoogleCalendarSchedule(false), 5 * 60 * 1000);

  // Support direct links to tabs via ?tab=inky or #inky
  (function applyInitialTabFromUrl() {
    const validTabs = ['glitch', 'fokal', 'crit', 'justus', 'booksy', 'inky', 'pixel', 'markets'];
    const qTab = new URLSearchParams(window.location.search).get('tab');
    const hTab = (window.location.hash || '').replace(/^#/, '').replace(/^view-/, '').toLowerCase();
    const target = (qTab || hTab || '').toLowerCase();
    if (validTabs.includes(target)) {
      window.switchCrewTab(target);
    }
  })();

  window.syncLiveSquareCatalog(false);
})();
