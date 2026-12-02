/* ==========================================================================
   G0291 - CONSTRUCTION SITE SIMULATOR
   Main Game Controller, State Machine, Scoring & LocalStorage Persistence
   (100% English + Crisp SVG Icons, zero encoding issues)
   ========================================================================== */

const STORAGE_KEY = 'g0291_construction_sim_v1';

const App = (() => {
  let profile = {
    playerName: '',
    characterId: 'rex',
    unlockedLevel: 1,
    coins: 100,
    totalScore: 0,
    achievements: [],
    levelBest: {},
    muted: false
  };

  let leaderboard = [...GAME_DATA.defaultLeaderboard];
  let prevScreenBeforeSubpage = 'screen-welcome';
  let currentScreen = 'screen-welcome';

  let run = null;
  let tickInterval = null;
  let eventTimeout = null;
  let activeEvent = null;

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = ICONS.get(el.dataset.icon, el.dataset.size || 'ico-md');
    });
  }

  // ==================== PERSISTENCE ====================
  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.profile) profile = { ...profile, ...parsed.profile };
        if (Array.isArray(parsed.leaderboard)) leaderboard = parsed.leaderboard;
      }
    } catch (err) {
      console.warn('Could not load save:', err);
    }
    SoundFX.setMuted(profile.muted);
    updateGlobalSoundUI();
  }

  function saveGame() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, leaderboard }));
    } catch (err) {
      console.warn('Could not save game:', err);
    }
  }

  function updateLeaderboardEntry() {
    if (!profile.playerName) return;
    const total = Object.values(profile.levelBest).reduce((acc, item) => acc + (item.score || 0), 0);
    profile.totalScore = total;
    const char = GAME_DATA.characters.find((c) => c.id === profile.characterId) || GAME_DATA.characters[0];
    const bestMedal = getOverallMedal(total).medalKey;

    const existingIdx = leaderboard.findIndex((e) => e.name.toLowerCase() === profile.playerName.toLowerCase() && e.isPlayer);
    const entry = { name: profile.playerName, iconKey: char.iconKey, score: total, medalKey: bestMedal, isPlayer: true };
    if (existingIdx >= 0) {
      leaderboard[existingIdx] = entry;
    } else {
      leaderboard.push(entry);
    }
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 10);
    saveGame();
  }

  // ==================== SCREEN NAVIGATION ====================
  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add('active');
      currentScreen = screenId;
    }

    const globalControls = document.getElementById('globalControls');
    globalControls.classList.toggle('in-gameplay', screenId === 'screen-gameplay');

    const showQuickBtns = screenId !== 'screen-gameplay' && screenId !== 'screen-welcome';
    document.getElementById('btnGlobalAchievements').classList.toggle('hidden', !showQuickBtns);
    document.getElementById('btnGlobalLeaderboard').classList.toggle('hidden', !showQuickBtns);

    window.scrollTo({ top: 0, behavior: 'auto' });

    if (screenId === 'screen-welcome') refreshWelcome();
    if (screenId === 'screen-player') refreshPlayerScreen();
    if (screenId === 'screen-levels') refreshLevelsScreen();
    if (screenId === 'screen-achievements') refreshAchievementsScreen();
    if (screenId === 'screen-final') refreshFinalReport();
  }

  function updateGlobalSoundUI() {
    const muted = SoundFX.isMuted();
    const btn = document.getElementById('btnGlobalSound');
    const icon = document.getElementById('globalSoundIcon');
    const lbl = document.getElementById('globalSoundLabel');
    const hudIcon = document.getElementById('hudSoundIcon');

    btn.classList.toggle('muted', muted);
    icon.innerHTML = ICONS.get(muted ? 'soundOff' : 'soundOn', 'ico-sm');
    lbl.textContent = muted ? 'Sound OFF' : 'Sound ON';
    if (hudIcon) hudIcon.innerHTML = ICONS.get(muted ? 'soundOff' : 'soundOn', 'ico-xs');
  }

  function toggleMute() {
    SoundFX.setMuted(!SoundFX.isMuted());
    profile.muted = SoundFX.isMuted();
    saveGame();
    updateGlobalSoundUI();
    if (!profile.muted) {
      SoundFX.unlock();
      SoundFX.click();
    }
  }

  // ==================== 1. WELCOME SCREEN ====================
  function refreshWelcome() {
    const banner = document.getElementById('welcomeReturningBanner');
    if (profile.playerName) {
      document.getElementById('returningPlayerName').textContent = profile.playerName;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  // ==================== 2. PLAYER SELECTION ====================
  function refreshPlayerScreen() {
    const input = document.getElementById('inputPlayerName');
    input.value = profile.playerName || '';
    renderCharacterCards();
    updateCharacterPreview();
  }

  function renderCharacterCards() {
    const grid = document.getElementById('characterGrid');
    grid.innerHTML = '';
    GAME_DATA.characters.forEach((ch) => {
      const card = document.createElement('div');
      card.className = `char-card ${profile.characterId === ch.id ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="char-emoji">${ICONS.get(ch.iconKey, 'ico-xl')}</div>
        <div class="char-name">${ch.name}</div>
        <div class="char-perk">${ch.perkText}</div>
      `;
      card.addEventListener('click', () => {
        SoundFX.click();
        profile.characterId = ch.id;
        renderCharacterCards();
        updateCharacterPreview();
      });
      grid.appendChild(card);
    });
  }

  function updateCharacterPreview() {
    const ch = GAME_DATA.characters.find((c) => c.id === profile.characterId) || GAME_DATA.characters[0];
    document.getElementById('previewAvatarEmoji').innerHTML = ICONS.get(ch.iconKey, 'ico-xxl');
    document.getElementById('previewAvatarName').textContent = ch.name;
    document.getElementById('previewAvatarPerk').textContent = ch.perkText;
    document.getElementById('previewAvatarBio').textContent = ch.bio;
  }

  // ==================== 4. LEVEL SELECTION ====================
  function refreshLevelsScreen() {
    const ch = GAME_DATA.characters.find((c) => c.id === profile.characterId) || GAME_DATA.characters[0];
    document.getElementById('hqAvatar').innerHTML = ICONS.get(ch.iconKey, 'ico-lg');
    document.getElementById('hqName').textContent = profile.playerName || 'Manager';
    document.getElementById('hqCoins').textContent = profile.coins;
    document.getElementById('hqTotalScore').textContent = profile.totalScore;
    document.getElementById('hqBadgeCount').textContent = profile.achievements.length;

    const allDone = [1, 2, 3, 4].every((id) => Boolean(profile.levelBest[id]));
    document.getElementById('btnViewFinalReport').classList.toggle('hidden', !allDone);

    const nextLvl = GAME_DATA.levels.find((l) => l.id === Math.min(4, profile.unlockedLevel)) || GAME_DATA.levels[0];
    document.getElementById('dailyChallengeText').textContent =
      `Level ${nextLvl.id} Bonus: ${nextLvl.bonusChallenge.text} (+${nextLvl.bonusChallenge.rewardScore} pts, +${nextLvl.bonusChallenge.rewardCoins} Coins)`;

    const grid = document.getElementById('levelsGrid');
    grid.innerHTML = '';
    GAME_DATA.levels.forEach((lvl) => {
      const unlocked = lvl.id <= profile.unlockedLevel;
      const best = profile.levelBest[lvl.id];
      const card = document.createElement('div');
      card.className = `level-card ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <div class="level-banner ${lvl.cardTheme}">
          <div class="level-banner-left">
            <span class="level-icon">${ICONS.get(lvl.iconKey, 'ico-lg')}</span>
            <div>
              <div class="level-num">Level ${lvl.id} - ${lvl.bgLabel}</div>
              <div class="level-name">${lvl.title}</div>
            </div>
          </div>
          <span class="level-diff-pill">${lvl.difficulty}</span>
        </div>
        <div class="level-body">
          <p class="level-desc">${lvl.description}</p>
          <div class="level-meta-row">
            <span>Time: ${formatTime(lvl.timeLimit)}</span>
            <span>Budget: $${lvl.budget}</span>
            <span>Zones: ${lvl.zones.length}</span>
            ${lvl.availableMachines.length ? `<span>Machines: ${lvl.availableMachines.length}</span>` : ''}
          </div>
          <div class="level-card-footer">
            <span class="level-best-medal">
              ${best ? `${ICONS.get(best.medalKey || 'gold', 'ico-xs')} Best: ${best.score} pts` : unlocked ? 'Ready to Build!' : `Locked (Finish Level ${lvl.id - 1})`}
            </span>
            <button class="btn-3d ${unlocked ? 'btn-success' : 'btn-neutral'} btn-sm" ${unlocked ? '' : 'disabled'}>
              ${unlocked ? (best ? 'Replay' : 'Build Now') : 'Locked'}
            </button>
          </div>
        </div>
      `;
      if (unlocked) {
        card.querySelector('button').addEventListener('click', () => {
          SoundFX.click();
          startLevel(lvl.id);
        });
      }
      grid.appendChild(card);
    });
  }

  // ==================== 5. START & RUN LEVEL ====================
  function startLevel(levelId) {
    SoundFX.unlock();
    const levelDef = GAME_DATA.levels.find((l) => l.id === levelId);
    if (!levelDef) return;

    const char = GAME_DATA.characters.find((c) => c.id === profile.characterId) || GAME_DATA.characters[0];
    const startBudget = char.perkId === 'budget' ? Math.round(levelDef.budget * 1.12) : levelDef.budget;

    run = {
      level: levelDef,
      character: char,
      paused: false,
      ended: false,
      timeLeft: levelDef.timeLimit,
      budget: startBudget,
      startBudget,
      score: 0,
      coinsEarned: 0,
      wastageCount: 0,
      repairedMachine: false,
      operatedMachineIds: new Set(),
      inventory: { ...levelDef.initialInventory },
      batchQty: '1',
      selectedMaterial: null,
      draggingMaterial: null,
      selectedWorker: null,
      hiredWorkers: [],
      zones: levelDef.zones.map((z) => ({
        ...z,
        delivered: {},
        progress: 0,
        completed: false,
        materialsMet: false
      })),
      machines: levelDef.availableMachines.map((mId) => ({
        ...GAME_DATA.machines[mId],
        activeTimer: 0,
        cooldown: 0,
        broken: false
      })),
      breakdownTimer: 16 + Math.random() * 12,
      eventTimer: 14 + Math.random() * 10
    };

    activeEvent = null;
    document.getElementById('surpriseEventBanner').classList.add('hidden');

    const gameplayEl = document.getElementById('screen-gameplay');
    gameplayEl.className = `screen gameplay-screen ${levelDef.themeClass}`;
    document.getElementById('tabMachinesBtn').classList.toggle('hidden', run.machines.length === 0);

    switchPanelTab('left', 'workers');
    switchPanelTab('right', 'inventory');

    showScreen('screen-gameplay');
    SiteCanvas.init(() => run, handleZoneClick, handleMachineCanvasClick);
    SiteCanvas.resize();

    renderGameplayUI();
    startGameLoop();
    toastFeedback(`Level ${levelDef.id}: Let's build ${levelDef.shortName}!`, 'info', 50, 22);
  }

  function stopGameLoop() {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
    if (eventTimeout) {
      clearTimeout(eventTimeout);
      eventTimeout = null;
    }
  }

  function startGameLoop() {
    stopGameLoop();
    tickInterval = setInterval(gameTick, 250);
  }

  function gameTick() {
    if (!run || run.paused || run.ended) return;

    const dt = 0.25;
    run.timeLeft = Math.max(0, run.timeLeft - dt);

    let craneBoost = 1;
    run.machines.forEach((m) => {
      if (m.activeTimer > 0 && !m.broken) {
        m.activeTimer = Math.max(0, m.activeTimer - dt);
        if (m.id === 'crane') craneBoost = 1.45;
        if (m.id === 'mixer') {
          run.zones.forEach((z) => {
            if (!z.completed && z.materialsMet) z.progress = Math.min(z.workNeeded, z.progress + 1.1);
          });
        }
      }
      if (m.cooldown > 0) m.cooldown = Math.max(0, m.cooldown - dt);
    });

    if (run.machines.length > 0) {
      run.breakdownTimer -= dt;
      if (run.breakdownTimer <= 0) {
        run.breakdownTimer = 22 + Math.random() * 14;
        const candidates = run.machines.filter((m) => !m.broken);
        if (candidates.length > 0) {
          const victim = candidates[Math.floor(Math.random() * candidates.length)];
          victim.broken = true;
          victim.activeTimer = 0;
          SoundFX.alert();
          toastFeedback(`Warning: ${victim.name} broke down! Repair it!`, 'bad', 50, 25);
          renderMachinesList();
        }
      }
    }

    run.eventTimer -= dt;
    if (run.eventTimer <= 0 && !activeEvent) {
      run.eventTimer = 24 + Math.random() * 14;
      triggerSurpriseEvent();
    }

    const charSpeedMult = run.character.perkId === 'speed' ? 1.15 : 1;
    const machPerkMult = run.character.perkId === 'machine' ? 1.25 : 1;

    run.zones.forEach((z, idx) => {
      if (z.completed || !z.materialsMet) return;

      const assigned = run.hiredWorkers.filter((w) => w.assignedZone === idx);
      let workRate = 0.6;

      assigned.forEach((w) => {
        if (w.stamina > 0) {
          const matchBonus = (w.specialty === z.specialty || w.specialty === 'any') ? 1.35 : 0.9;
          workRate += w.speedBoost * matchBonus * 1.45;
          w.stamina = Math.max(0, w.stamina - dt * 2.1);
        }
      });

      const effectiveCrane = craneBoost > 1 ? craneBoost * machPerkMult : 1;
      z.progress = Math.min(z.workNeeded, z.progress + workRate * charSpeedMult * effectiveCrane * dt * 2.2);

      if (z.progress >= z.workNeeded && !z.completed) {
        z.completed = true;
        SoundFX.zoneComplete();
        addScore(180);
        addCoins(30);
        toastFeedback(`${z.name} Done! +180 pts`, 'good', 50, 35);
        run.hiredWorkers.forEach((w) => {
          if (w.assignedZone === idx) w.assignedZone = null;
        });
      }
    });

    run.hiredWorkers.forEach((w) => {
      if (w.assignedZone === null) {
        w.stamina = Math.min(100, w.stamina + dt * 4.5);
      }
    });

    if (run.zones.every((z) => z.completed)) {
      completeLevel();
      return;
    }

    if (run.timeLeft <= 0) {
      failLevel();
      return;
    }

    updateDynamicHUD();
  }

  // ==================== WORKERS, MATERIALS & MACHINES ====================
  function hireWorker(workerId) {
    if (!run || run.paused || run.ended) return;
    if (run.hiredWorkers.some((w) => w.id === workerId)) return;
    const def = GAME_DATA.workers[workerId];
    if (!def) return;

    if (run.budget < def.hireCost) {
      SoundFX.error();
      toastFeedback(`Need $${def.hireCost} to hire ${def.name}!`, 'bad', 30, 35);
      return;
    }

    run.budget -= def.hireCost;
    run.hiredWorkers.push({
      ...def,
      stamina: 100,
      assignedZone: null
    });
    run.selectedWorker = workerId;
    run.selectedMaterial = null;
    SoundFX.hire();
    unlockAchievement('first_hire');
    toastFeedback(`Hired ${def.name}! Click a zone to assign.`, 'good', 30, 35);
    renderGameplayUI();
  }

  function boostWorker(workerId) {
    if (!run || run.paused || run.ended) return;
    const w = run.hiredWorkers.find((hw) => hw.id === workerId);
    if (!w) return;
    const cost = 25;
    if (run.budget < cost) {
      SoundFX.error();
      toastFeedback('Not enough budget ($25)!', 'bad', 30, 40);
      return;
    }
    run.budget -= cost;
    w.stamina = 100;
    SoundFX.coin();
    toastFeedback(`${w.name} energized to 100%!`, 'good', 30, 45);
    renderWorkersList();
    updateDynamicHUD();
  }

  function selectWorker(workerId) {
    if (!run) return;
    SoundFX.click();
    run.selectedWorker = run.selectedWorker === workerId ? null : workerId;
    run.selectedMaterial = null;
    renderWorkersList();
    renderMaterialsList();
    updateToolStatusText();
  }

  function handleZoneClick(zoneIndex) {
    if (!run || run.paused || run.ended) return;
    const zone = run.zones[zoneIndex];
    if (!zone) return;

    if (run.selectedWorker) {
      const w = run.hiredWorkers.find((hw) => hw.id === run.selectedWorker);
      if (w) {
        if (zone.completed) {
          SoundFX.error();
          toastFeedback('This zone is already finished!', 'info', 50, 45);
          return;
        }
        w.assignedZone = zoneIndex;
        const isSpecialtyMatch = w.specialty === zone.specialty || w.specialty === 'any';
        if (isSpecialtyMatch) {
          addScore(100);
          toastFeedback(`${w.name} matched ${zone.name}! +100 pts`, 'good', 50, 40);
        } else {
          toastFeedback(`${w.name} assigned to ${zone.name}`, 'info', 50, 40);
        }
        SoundFX.hire();
        run.selectedWorker = null;
        renderGameplayUI();
        return;
      }
    }

    if (run.selectedMaterial) {
      deliverMaterialToZone(run.selectedMaterial, zoneIndex);
      return;
    }

    if (zone.materialsMet && !zone.completed) {
      zone.progress = Math.min(zone.workNeeded, zone.progress + 3.5);
      SoundFX.build();
      SiteCanvas.spawnSpark(300, 180, '#ffca28');
      toastFeedback('Direct supervision! +Progress', 'info', 50, 50);
      updateDynamicHUD();
      renderZonesStrip();
    } else if (!zone.materialsMet) {
      SoundFX.click();
      toastFeedback('Drag or tap materials onto this zone!', 'info', 50, 50);
    }
  }

  function deliverMaterialToZone(matId, zoneIndex) {
    if (!run || run.paused || run.ended) return;
    const zone = run.zones[zoneIndex];
    const mat = GAME_DATA.materials[matId];
    if (!zone || !mat) return;

    if (zone.completed) {
      SoundFX.error();
      toastFeedback('Zone already 100% built!', 'info', 50, 45);
      return;
    }

    const stock = run.inventory[matId] || 0;
    if (stock <= 0) {
      SoundFX.error();
      toastFeedback(`Out of ${mat.name}! Buy more in Supply Shop!`, 'bad', 65, 45);
      addScore(-35);
      return;
    }

    const neededTotal = zone.requiredMaterials[matId] || 0;
    const already = zone.delivered[matId] || 0;
    const remaining = Math.max(0, neededTotal - already);

    if (neededTotal === 0 || remaining === 0) {
      run.inventory[matId] = Math.max(0, stock - 1);
      run.wastageCount++;
      addScore(-40);
      SoundFX.error();
      toastFeedback(`${mat.name} wasted! -40 pts`, 'bad', 55, 40);
      renderGameplayUI();
      return;
    }

    let amount = 1;
    if (run.batchQty === '5') amount = Math.min(5, stock);
    else if (run.batchQty === 'exact') amount = Math.min(remaining, stock);

    const over = Math.max(0, amount - remaining);
    const useful = amount - over;

    run.inventory[matId] -= amount;
    zone.delivered[matId] = already + useful;

    if (over > 0) {
      run.wastageCount += over;
      addScore(-40 * over);
      toastFeedback(`${over} ${mat.name} wasted!`, 'bad', 55, 35);
    }

    if (useful > 0) {
      SoundFX.build();
      SiteCanvas.spawnSpark(320, 190, mat.color);
      if (zone.delivered[matId] === neededTotal) {
        addScore(120);
        toastFeedback(`${mat.name} complete for ${zone.name}! +120 pts`, 'good', 50, 38);
      } else {
        addScore(25 * useful);
        toastFeedback(`+${useful} ${mat.name} placed!`, 'good', 50, 45);
      }
    }

    zone.materialsMet = Object.entries(zone.requiredMaterials).every(
      ([reqKey, reqAmt]) => (zone.delivered[reqKey] || 0) >= reqAmt
    );

    if (zone.materialsMet && zone.progress < 15) {
      zone.progress = 15;
    }

    renderGameplayUI();
  }

  function buyMaterial(matId, qty) {
    if (!run || run.paused || run.ended) return;
    const mat = GAME_DATA.materials[matId];
    const totalCost = mat.unitCost * qty;
    if (run.budget < totalCost) {
      SoundFX.error();
      toastFeedback(`Need $${totalCost} for ${qty} ${mat.name}!`, 'bad', 75, 40);
      return;
    }
    run.budget -= totalCost;
    run.inventory[matId] = (run.inventory[matId] || 0) + qty;
    SoundFX.coin();
    toastFeedback(`Bought +${qty} ${mat.name}!`, 'good', 75, 45);
    renderGameplayUI();
  }

  function operateMachine(machineId) {
    if (!run || run.paused || run.ended) return;
    const m = run.machines.find((item) => item.id === machineId);
    if (!m) return;

    if (m.broken) {
      repairMachine(machineId);
      return;
    }
    if (m.activeTimer > 0) {
      toastFeedback(`${m.name} is already running!`, 'info', 25, 40);
      return;
    }
    if (m.cooldown > 0) {
      SoundFX.error();
      toastFeedback(`${m.name} cooling down (${Math.ceil(m.cooldown)}s)!`, 'info', 25, 40);
      return;
    }
    if (run.budget < m.operateCost) {
      SoundFX.error();
      toastFeedback(`Need $${m.operateCost} fuel to run ${m.name}!`, 'bad', 25, 40);
      return;
    }

    run.budget -= m.operateCost;
    const perkMult = run.character.perkId === 'machine' ? 1.25 : 1;
    m.activeTimer = Math.round(m.duration * perkMult);
    m.cooldown = 6;
    run.operatedMachineIds.add(m.id);
    SoundFX.machine();
    addScore(90);

    if (m.id === 'truck') {
      run.inventory.sand += 3;
      run.inventory.bricks += 3;
      run.inventory.steel += 2;
      toastFeedback('Dump Truck delivered +3 Sand, +3 Bricks, +2 Steel!', 'good', 50, 30);
    } else if (m.id === 'mixer') {
      run.inventory.cement += 3;
      toastFeedback('Concrete Mixer pouring +3 Cement & rapid progress!', 'good', 50, 30);
    } else {
      toastFeedback('Tower Crane boosting ALL zones +45%!', 'good', 50, 30);
    }

    renderGameplayUI();
  }

  function repairMachine(machineId) {
    if (!run || run.paused || run.ended) return;
    const m = run.machines.find((item) => item.id === machineId);
    if (!m || !m.broken) return;

    const cost = run.character.perkId === 'machine' ? Math.round(m.repairCost * 0.5) : m.repairCost;
    if (run.budget < cost) {
      SoundFX.error();
      toastFeedback(`Need $${cost} to repair!`, 'bad', 25, 40);
      return;
    }

    run.budget -= cost;
    m.broken = false;
    run.repairedMachine = true;
    SoundFX.repair();
    addScore(110);
    unlockAchievement('mechanic_pro');
    toastFeedback(`${m.name} repaired! +110 pts`, 'good', 40, 35);
    renderGameplayUI();
  }

  function handleMachineCanvasClick(machineId) {
    const m = run?.machines.find((item) => item.id === machineId);
    if (!m) return;
    if (m.broken) repairMachine(machineId);
    else operateMachine(machineId);
  }

  // ==================== SURPRISE EVENTS ====================
  function triggerSurpriseEvent() {
    const ev = GAME_DATA.surpriseEvents[Math.floor(Math.random() * GAME_DATA.surpriseEvents.length)];
    activeEvent = ev;
    SoundFX.alert();

    const banner = document.getElementById('surpriseEventBanner');
    document.getElementById('eventBannerIcon').innerHTML = ICONS.get(ev.iconKey, 'ico-lg');
    document.getElementById('eventBannerTitle').textContent = ev.title;
    document.getElementById('eventBannerDesc').textContent = ev.desc;
    document.getElementById('btnEventAction').textContent = ev.actionText;
    banner.classList.remove('hidden');

    if (eventTimeout) clearTimeout(eventTimeout);
    eventTimeout = setTimeout(() => {
      if (activeEvent && activeEvent.id === ev.id) {
        if (ev.type === 'challenge') {
          addScore(ev.penaltyScore || -60);
          toastFeedback(`Missed ${ev.title}! ${ev.penaltyScore} pts`, 'bad', 50, 22);
        }
        activeEvent = null;
        banner.classList.add('hidden');
      }
    }, 10000);
  }

  function resolveActiveEvent() {
    if (!activeEvent || !run) return;
    const ev = activeEvent;

    if (ev.cost && run.budget < ev.cost) {
      SoundFX.error();
      toastFeedback(`Need $${ev.cost} to respond!`, 'bad', 50, 25);
      return;
    }
    if (ev.cost) run.budget -= ev.cost;

    if (ev.effect) {
      if (ev.effect.addMat) {
        Object.entries(ev.effect.addMat).forEach(([k, v]) => {
          run.inventory[k] = (run.inventory[k] || 0) + v;
        });
      }
      if (ev.effect.coins) addCoins(ev.effect.coins);
      if (ev.effect.score) addScore(ev.effect.score);
      if (ev.effect.restoreAllStamina) {
        run.hiredWorkers.forEach((w) => { w.stamina = 100; });
      }
    }
    if (ev.rewardScore) addScore(ev.rewardScore);

    SoundFX.coin();
    toastFeedback(`Handled ${ev.title}!`, 'good', 50, 25);
    activeEvent = null;
    document.getElementById('surpriseEventBanner').classList.add('hidden');
    if (eventTimeout) clearTimeout(eventTimeout);
    renderGameplayUI();
  }

  // ==================== SCORING, COINS & COMPLETION ====================
  function addScore(delta) {
    if (!run) return;
    const mult = delta > 0 && run.character.perkId === 'score' ? 1.15 : 1;
    run.score = Math.max(0, run.score + Math.round(delta * mult));
  }

  function addCoins(delta) {
    if (!run) return;
    run.coinsEarned += delta;
  }

  function getMedalForScore(score) {
    if (score >= 2500) return { medalKey: 'diamond', rank: 'DIAMOND MANAGER', label: 'Diamond' };
    if (score >= 1800) return { medalKey: 'gold', rank: 'GOLD MANAGER', label: 'Gold' };
    if (score >= 1200) return { medalKey: 'silver', rank: 'SILVER MANAGER', label: 'Silver' };
    return { medalKey: 'bronze', rank: 'BRONZE MANAGER', label: 'Bronze' };
  }

  function getOverallMedal(totalScore) {
    if (totalScore >= 9500) return { medalKey: 'diamond', rank: 'DIAMOND ARCHITECT' };
    if (totalScore >= 7000) return { medalKey: 'gold', rank: 'GOLD ARCHITECT' };
    if (totalScore >= 4500) return { medalKey: 'silver', rank: 'SILVER ARCHITECT' };
    return { medalKey: 'bronze', rank: 'BRONZE ARCHITECT' };
  }

  function completeLevel() {
    run.ended = true;
    stopGameLoop();
    SoundFX.levelWin();
    ConfettiFX.launch(150);

    const timeLeftInt = Math.ceil(run.timeLeft);
    const timeBonus = timeLeftInt * 15;
    const budgetBonus = Math.round(run.budget * 0.45);
    const efficiencyBonus = run.wastageCount === 0 ? 250 : Math.max(0, 150 - run.wastageCount * 35);

    let bonusAchieved = false;
    const bId = run.level.bonusChallenge.id;
    if (bId === 'no_waste' && run.wastageCount === 0) bonusAchieved = true;
    if (bId === 'time_left_35' && timeLeftInt >= 35) bonusAchieved = true;
    if (bId === 'operate_all_machines' && run.operatedMachineIds.size === run.machines.length) bonusAchieved = true;
    if (bId === 'budget_saver_400' && run.budget >= 400) bonusAchieved = true;

    const bonusPts = bonusAchieved ? run.level.bonusChallenge.rewardScore : 0;
    const bonusCoins = bonusAchieved ? run.level.bonusChallenge.rewardCoins : 0;

    addScore(timeBonus + budgetBonus + efficiencyBonus + bonusPts);
    const finalScore = run.score;
    const totalCoins = run.coinsEarned + 80 + bonusCoins + Math.round(timeLeftInt * 1.2);
    const medal = getMedalForScore(finalScore);

    profile.coins += totalCoins;
    if (run.level.id >= profile.unlockedLevel && run.level.id < 4) {
      profile.unlockedLevel = run.level.id + 1;
    }

    const prevBest = profile.levelBest[run.level.id];
    if (!prevBest || finalScore > prevBest.score) {
      profile.levelBest[run.level.id] = {
        score: finalScore,
        medalKey: medal.medalKey,
        medalLabel: medal.label,
        timeLeft: timeLeftInt
      };
    }

    const newlyUnlocked = [];
    const checkUnlock = (id, cond) => {
      if (cond && !profile.achievements.includes(id)) {
        profile.achievements.push(id);
        const def = GAME_DATA.achievements.find((a) => a.id === id);
        if (def) newlyUnlocked.push(def);
      }
    };
    checkUnlock('foundation_done', run.level.id === 1);
    checkUnlock('walls_done', run.level.id === 2);
    checkUnlock('roof_done', run.level.id === 3);
    checkUnlock('dream_done', run.level.id === 4);
    checkUnlock('zero_waste', run.wastageCount === 0);
    checkUnlock('speed_demon', timeLeftInt >= 40);
    checkUnlock('diamond_rank', finalScore >= 2500);
    checkUnlock('budget_king', run.budget >= 400);

    updateLeaderboardEntry();

    document.getElementById('completeRibbon').textContent = run.level.id === 4 ? 'DREAM BUILDING COMPLETE!' : 'PROJECT COMPLETE!';
    document.getElementById('completeMedalEmoji').innerHTML = ICONS.get(medal.medalKey, 'ico-xxl');
    document.getElementById('completeMedalRank').textContent = medal.rank;
    document.getElementById('completeTitle').textContent = `Level ${run.level.id}: ${run.level.title}`;
    document.getElementById('completeSubtitle').textContent = bonusAchieved
      ? 'Bonus Challenge Completed! Outstanding site management!'
      : 'Great construction teamwork! Replay to beat your high score!';

    document.getElementById('completeBreakdown').innerHTML = `
      <div class="breakdown-item"><span>Time Saved (${timeLeftInt}s)</span><span>+${timeBonus} pts</span></div>
      <div class="breakdown-item"><span>Budget Saved ($${run.budget})</span><span>+${budgetBonus} pts</span></div>
      <div class="breakdown-item"><span>Material Efficiency</span><span>+${efficiencyBonus} pts</span></div>
      <div class="breakdown-item"><span>Bonus Challenge</span><span>${bonusAchieved ? `+${bonusPts} pts` : 'Not Met'}</span></div>
      <div class="breakdown-item"><span>Coins Earned</span><span>+${totalCoins} Coins</span></div>
      <div class="breakdown-item"><span>Material Wastage</span><span>${run.wastageCount} units</span></div>
      <div class="breakdown-item total"><span>FINAL LEVEL SCORE</span><span>${finalScore} pts</span></div>
    `;

    const badgesStrip = document.getElementById('completeNewBadges');
    if (newlyUnlocked.length > 0) {
      badgesStrip.innerHTML = `New Badges Unlocked: ${newlyUnlocked.map((b) => `${ICONS.get(b.iconKey, 'ico-xs')} ${b.title}`).join(' &bull; ')}`;
      badgesStrip.classList.remove('hidden');
    } else {
      badgesStrip.classList.add('hidden');
    }

    const nextBtn = document.getElementById('btnCompleteNext');
    if (run.level.id < 4) {
      nextBtn.textContent = `Next: Level ${run.level.id + 1}`;
      nextBtn.onclick = () => { SoundFX.click(); startLevel(run.level.id + 1); };
    } else {
      nextBtn.textContent = 'View Grand Final Report';
      nextBtn.onclick = () => { SoundFX.click(); showScreen('screen-final'); };
    }

    showScreen('screen-complete');
  }

  function failLevel() {
    run.ended = true;
    stopGameLoop();
    SoundFX.error();
    document.getElementById('failedModalTitle').textContent = 'Deadline Missed!';
    document.getElementById('failedModalReason').textContent = 'Time ran out before all construction zones reached 100%. Hire specialists earlier and use Exact materials!';
    document.getElementById('modal-failed').classList.remove('hidden');
  }

  function unlockAchievement(id) {
    if (!profile.achievements.includes(id)) {
      profile.achievements.push(id);
      saveGame();
    }
  }

  // ==================== UI RENDERING IN GAMEPLAY ====================
  function renderGameplayUI() {
    if (!run) return;
    document.getElementById('hudLevelBadge').textContent = `LVL ${run.level.id}`;
    document.getElementById('hudLevelTitle').textContent = run.level.title;
    document.getElementById('hudAvatar').innerHTML = ICONS.get(run.character.iconKey, 'ico-sm');
    document.getElementById('hudPlayerName').textContent = profile.playerName || 'Manager';
    document.getElementById('hudBonusDesc').textContent = run.level.bonusChallenge.text;

    renderWorkersList();
    renderMachinesList();
    renderMaterialsList();
    renderShopList();
    renderZonesStrip();
    updateDynamicHUD();
    updateToolStatusText();
  }

  function updateDynamicHUD() {
    if (!run) return;
    const t = Math.ceil(run.timeLeft);
    document.getElementById('hudTimer').textContent = formatTime(t);
    document.getElementById('hudTimerBox').classList.toggle('urgent', t <= 20);
    document.getElementById('hudBudget').textContent = `$${run.budget}`;
    document.getElementById('hudScore').textContent = run.score;
    document.getElementById('hudCoins').textContent = profile.coins + run.coinsEarned;
    document.getElementById('crewCountBadge').textContent = run.hiredWorkers.length;

    const totalWork = run.zones.reduce((s, z) => s + z.workNeeded, 0);
    const doneWork = run.zones.reduce((s, z) => s + z.progress, 0);
    const pct = Math.round((doneWork / totalWork) * 100);
    document.getElementById('overallProgressBar').style.width = `${pct}%`;
    document.getElementById('overallProgressPct').textContent = `${pct}%`;

    const bId = run.level.bonusChallenge.id;
    const bEl = document.getElementById('hudBonusState');
    if (bId === 'no_waste') {
      bEl.textContent = run.wastageCount === 0 ? 'On Track' : 'Wasted';
    } else if (bId === 'time_left_35') {
      bEl.textContent = t >= 35 ? `${t}s Left` : 'Hurry!';
    } else if (bId === 'operate_all_machines') {
      bEl.textContent = `${run.operatedMachineIds.size}/${run.machines.length} Used`;
    } else if (bId === 'budget_saver_400') {
      bEl.textContent = run.budget >= 400 ? '$400+ Safe' : 'Under $400';
    }

    run.zones.forEach((z, idx) => {
      const fill = document.getElementById(`zoneFill_${idx}`);
      if (fill) fill.style.width = `${Math.round((z.progress / z.workNeeded) * 100)}%`;
    });
  }

  function renderWorkersList() {
    const list = document.getElementById('workerHireList');
    list.innerHTML = '';
    run.level.availableWorkers.forEach((wId) => {
      const def = GAME_DATA.workers[wId];
      const hired = run.hiredWorkers.find((h) => h.id === wId);
      const isSelected = run.selectedWorker === wId;

      const card = document.createElement('div');
      card.className = `worker-card ${hired ? 'hired' : ''} ${isSelected ? 'selected' : ''}`;
      if (hired) {
        const assignedLabel = hired.assignedZone !== null ? `Assigned: ${run.zones[hired.assignedZone].name}` : 'Waiting for Zone';
        card.innerHTML = `
          <div class="worker-top">
            <div class="worker-avatar">${ICONS.get(def.iconKey, 'ico-md')}</div>
            <div class="worker-meta">
              <div class="worker-name">${def.name}</div>
              <div class="worker-role">${assignedLabel}</div>
            </div>
          </div>
          <div class="worker-quote">${def.quote}</div>
          <div class="stamina-bar-wrap"><div class="stamina-bar-fill" style="width:${Math.round(hired.stamina)}%"></div></div>
          <div class="worker-actions">
            <button class="btn-mini btn-assign">${isSelected ? 'Click a Zone!' : 'Assign Zone'}</button>
            <button class="btn-mini boost" title="Restore Stamina ($25)">Boost $25</button>
          </div>
        `;
        card.querySelector('.btn-assign').addEventListener('click', () => selectWorker(wId));
        card.querySelector('.boost').addEventListener('click', () => boostWorker(wId));
      } else {
        card.innerHTML = `
          <div class="worker-top">
            <div class="worker-avatar">${ICONS.get(def.iconKey, 'ico-md')}</div>
            <div class="worker-meta">
              <div class="worker-name">${def.name}</div>
              <div class="worker-role">${def.role} (${def.speedBoost}x)</div>
            </div>
          </div>
          <div class="worker-quote">${def.quote}</div>
          <div class="worker-actions">
            <button class="btn-mini hire">Hire ($${def.hireCost})</button>
          </div>
        `;
        card.querySelector('.hire').addEventListener('click', () => hireWorker(wId));
      }
      list.appendChild(card);
    });
  }

  function renderMachinesList() {
    const list = document.getElementById('machineControlList');
    list.innerHTML = '';
    if (run.machines.length === 0) {
      list.innerHTML = '<p class="drag-tip">No heavy machines required on this level!</p>';
      return;
    }

    run.machines.forEach((m) => {
      const card = document.createElement('div');
      card.className = `machine-card ${m.broken ? 'broken' : m.activeTimer > 0 ? 'active-run' : ''}`;
      const statusText = m.broken ? 'BROKEN' : m.activeTimer > 0 ? `${Math.ceil(m.activeTimer)}s` : m.cooldown > 0 ? `Wait ${Math.ceil(m.cooldown)}s` : 'Ready';
      const repairCost = run.character.perkId === 'machine' ? Math.round(m.repairCost * 0.5) : m.repairCost;

      card.innerHTML = `
        <div class="machine-head">
          <span class="machine-icon">${ICONS.get(m.iconKey, 'ico-md')}</span>
          <div>
            <div class="worker-name">${m.name}</div>
            <div class="worker-role">${m.effectText}</div>
          </div>
          <span class="machine-status-pill">${statusText}</span>
        </div>
        <div class="worker-actions">
          ${m.broken
            ? `<button class="btn-mini repair">Repair ($${repairCost})</button>`
            : `<button class="btn-mini" ${m.activeTimer > 0 || m.cooldown > 0 ? 'disabled' : ''}>Operate ($${m.operateCost})</button>`
          }
        </div>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (m.broken) repairMachine(m.id);
        else operateMachine(m.id);
      });
      list.appendChild(card);
    });
  }

  function renderMaterialsList() {
    const list = document.getElementById('materialInventoryList');
    list.innerHTML = '';
    Object.values(GAME_DATA.materials).forEach((mat) => {
      const qty = run.inventory[mat.id] || 0;
      const isSelected = run.selectedMaterial === mat.id;
      const card = document.createElement('div');
      card.className = `material-card ${isSelected ? 'selected' : ''} ${qty <= 0 ? 'empty' : ''}`;
      card.draggable = qty > 0;
      card.innerHTML = `
        <div class="mat-icon">${ICONS.get(mat.iconKey, 'ico-md')}</div>
        <div class="mat-name">${mat.name}</div>
        <div class="mat-qty">${qty} pcs</div>
      `;

      card.addEventListener('click', () => {
        if (qty <= 0) {
          SoundFX.error();
          toastFeedback(`Out of ${mat.name}! Buy in Supply Shop.`, 'bad', 75, 45);
          return;
        }
        SoundFX.click();
        run.selectedMaterial = run.selectedMaterial === mat.id ? null : mat.id;
        run.selectedWorker = null;
        renderWorkersList();
        renderMaterialsList();
        updateToolStatusText();
      });

      card.addEventListener('dragstart', (e) => {
        if (qty <= 0) { e.preventDefault(); return; }
        run.draggingMaterial = mat.id;
        e.dataTransfer.setData('text/plain', mat.id);
        document.getElementById('canvasWrapper').classList.add('drag-active');
        document.querySelectorAll('.zone-card').forEach((zc) => zc.classList.add('drop-target'));
      });

      card.addEventListener('dragend', () => {
        run.draggingMaterial = null;
        document.getElementById('canvasWrapper').classList.remove('drag-active');
        document.querySelectorAll('.zone-card').forEach((zc) => zc.classList.remove('drop-target'));
      });

      list.appendChild(card);
    });
  }

  function renderShopList() {
    const list = document.getElementById('materialShopList');
    list.innerHTML = '';
    Object.values(GAME_DATA.materials).forEach((mat) => {
      const packQty = 5;
      const packCost = mat.unitCost * packQty;
      const row = document.createElement('div');
      row.className = 'shop-item-card';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;">
          ${ICONS.get(mat.iconKey, 'ico-sm')}
          <div>
            <div class="worker-name">${mat.name} (+${packQty})</div>
            <div class="worker-role">$${mat.unitCost}/unit - Pack $${packCost}</div>
          </div>
        </div>
        <button class="btn-mini hire" style="flex:0 0 auto; padding:7px 11px;">Buy $${packCost}</button>
      `;
      row.querySelector('button').addEventListener('click', () => buyMaterial(mat.id, packQty));
      list.appendChild(row);
    });
  }

  function renderZonesStrip() {
    const strip = document.getElementById('zonesStrip');
    strip.innerHTML = '';
    run.zones.forEach((z, idx) => {
      const assignedCount = run.hiredWorkers.filter((w) => w.assignedZone === idx).length;
      const pct = Math.round((z.progress / z.workNeeded) * 100);
      const card = document.createElement('div');
      card.className = `zone-card ${z.completed ? 'done' : ''}`;
      card.innerHTML = `
        <div class="zone-head">
          <span class="zone-title">${ICONS.get(z.iconKey, 'ico-xs')} ${z.name}</span>
          <span class="zone-worker-pill">Crew: ${assignedCount}</span>
        </div>
        <div class="zone-reqs">
          ${Object.entries(z.requiredMaterials).map(([mId, req]) => {
            const cur = z.delivered[mId] || 0;
            const mDef = GAME_DATA.materials[mId];
            return `<span class="req-chip ${cur >= req ? 'met' : ''}">${mDef.name}: ${cur}/${req}</span>`;
          }).join('')}
        </div>
        <div class="zone-progress-track">
          <div class="zone-progress-fill" id="zoneFill_${idx}" style="width:${pct}%"></div>
        </div>
      `;

      card.addEventListener('click', () => handleZoneClick(idx));
      card.addEventListener('dragover', (e) => e.preventDefault());
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        const matId = e.dataTransfer.getData('text/plain') || run.draggingMaterial;
        if (matId) deliverMaterialToZone(matId, idx);
      });

      strip.appendChild(card);
    });
  }

  function updateToolStatusText() {
    const box = document.getElementById('selectedToolStatus');
    if (run.selectedWorker) {
      const w = GAME_DATA.workers[run.selectedWorker];
      box.textContent = `Selected ${w.name}: Click any construction zone to assign!`;
    } else if (run.selectedMaterial) {
      const m = GAME_DATA.materials[run.selectedMaterial];
      box.textContent = `Selected ${m.name} (${run.batchQty}): Click a zone to deliver!`;
    } else {
      box.textContent = 'Tip: Drag materials onto zones, or click a worker then click a zone!';
    }
  }

  function toastFeedback(msg, kind = 'info', leftPct = 50, topPct = 40) {
    const layer = document.getElementById('floatingFeedbackLayer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = `float-toast ${kind}`;
    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1350);
  }

  function switchPanelTab(side, tabName) {
    const panel = document.querySelector(side === 'left' ? '.left-panel' : '.right-panel');
    if (!panel) return;
    panel.querySelectorAll('.panel-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === tabName);
    });
    panel.querySelectorAll('.tab-content').forEach((c) => {
      c.classList.toggle('active', c.id === `tab-${tabName}`);
    });
  }

  // ==================== SMART HINT SYSTEM ====================
  function showSmartHint() {
    if (!run) return;
    run.paused = true;
    SoundFX.click();

    let hint = run.level.hints[Math.floor(Math.random() * run.level.hints.length)];
    const broken = run.machines.find((m) => m.broken);
    const needMats = run.zones.find((z) => !z.materialsMet && !z.completed);

    if (broken) {
      hint = `${broken.name} is BROKEN! Open the Machines tab (or click the machine on the site) and click Repair right away!`;
    } else if (run.hiredWorkers.length === 0) {
      hint = `You have not hired any workers yet! Hire a specialist in the Crew panel and assign them to speed up building!`;
    } else if (needMats) {
      const missing = Object.entries(needMats.requiredMaterials)
        .filter(([k, v]) => (needMats.delivered[k] || 0) < v)
        .map(([k, v]) => `${v - (needMats.delivered[k] || 0)} ${GAME_DATA.materials[k].name}`)
        .join(', ');
      hint = `"${needMats.name}" still needs: ${missing}. Select "Exact" batch in Materials and drag or click to deliver!`;
    }

    document.getElementById('hintModalText').textContent = hint;
    document.getElementById('modal-hint').classList.remove('hidden');
  }

  // ==================== ACHIEVEMENTS, LEADERBOARD & FINAL REPORT ====================
  function refreshAchievementsScreen() {
    document.getElementById('achUnlockedCount').textContent = profile.achievements.length;
    document.getElementById('achTotalCount').textContent = GAME_DATA.achievements.length;
    const grid = document.getElementById('achievementsGrid');
    grid.innerHTML = '';

    GAME_DATA.achievements.forEach((a) => {
      const unlocked = profile.achievements.includes(a.id);
      const card = document.createElement('div');
      card.className = `ach-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div class="ach-icon">${ICONS.get(unlocked ? a.iconKey : 'lock', 'ico-lg')}</div>
        <div>
          <div class="ach-title">${a.title}</div>
          <div class="ach-desc">${a.desc}</div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function openLeaderboard() {
    SoundFX.click();
    const list = document.getElementById('leaderboardList');
    list.innerHTML = '';
    leaderboard.forEach((entry, idx) => {
      const isMe = profile.playerName && entry.name.toLowerCase() === profile.playerName.toLowerCase();
      const row = document.createElement('div');
      row.className = `lb-row ${isMe ? 'highlight' : ''}`;
      row.innerHTML = `
        <span class="lb-rank">#${idx + 1}</span>
        <span>${ICONS.get(entry.iconKey || 'charRex', 'ico-sm')}</span>
        <span class="lb-name">${entry.name} ${entry.medalKey ? ICONS.get(entry.medalKey, 'ico-xs') : ''}</span>
        <span class="lb-score">${entry.score} pts</span>
      `;
      list.appendChild(row);
    });
    document.getElementById('modal-leaderboard').classList.remove('hidden');
  }

  function refreshFinalReport() {
    const ch = GAME_DATA.characters.find((c) => c.id === profile.characterId) || GAME_DATA.characters[0];
    const total = Object.values(profile.levelBest).reduce((s, x) => s + (x.score || 0), 0);
    const overall = getOverallMedal(total);

    document.getElementById('finalAvatar').innerHTML = ICONS.get(ch.iconKey, 'ico-xxl');
    document.getElementById('finalOverallMedal').textContent = overall.rank;
    document.getElementById('finalPlayerTitle').textContent = `${profile.playerName || 'Manager'}'s Career Report`;

    document.getElementById('finalKpis').innerHTML = `
      <div class="kpi-box"><div class="kpi-val">${total}</div><div class="kpi-lbl">Total Career Score</div></div>
      <div class="kpi-box"><div class="kpi-val">${profile.coins}</div><div class="kpi-lbl">Total Coins</div></div>
      <div class="kpi-box"><div class="kpi-val">${profile.achievements.length}/${GAME_DATA.achievements.length}</div><div class="kpi-lbl">Badges Earned</div></div>
      <div class="kpi-box"><div class="kpi-val">${Object.keys(profile.levelBest).length}/4</div><div class="kpi-lbl">Levels Built</div></div>
    `;

    const summary = document.getElementById('finalLevelsSummary');
    summary.innerHTML = '';
    GAME_DATA.levels.forEach((lvl) => {
      const best = profile.levelBest[lvl.id];
      const row = document.createElement('div');
      row.className = 'final-lvl-row';
      row.innerHTML = `
        <span>${ICONS.get(lvl.iconKey, 'ico-sm')} Lvl ${lvl.id}: ${lvl.shortName}</span>
        <span>${best ? `${ICONS.get(best.medalKey || 'gold', 'ico-xs')} ${best.score} pts (${best.timeLeft}s left)` : 'Not Played'}</span>
      `;
      summary.appendChild(row);
    });

    ConfettiFX.launch(120);
  }

  // ==================== HELPERS & EVENT BINDINGS ====================
  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function bindEvents() {
    document.getElementById('btnGlobalSound').addEventListener('click', toggleMute);
    document.getElementById('btnHudSound').addEventListener('click', toggleMute);

    document.getElementById('btnGlobalAchievements').addEventListener('click', () => {
      SoundFX.click();
      prevScreenBeforeSubpage = currentScreen;
      showScreen('screen-achievements');
    });

    document.getElementById('btnGlobalLeaderboard').addEventListener('click', openLeaderboard);
    document.getElementById('btnCloseLeaderboard').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-leaderboard').classList.add('hidden');
    });

    document.getElementById('btnWelcomeStart').addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.click();
      showScreen('screen-player');
    });
    document.getElementById('btnQuickContinue').addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.click();
      showScreen('screen-levels');
    });
    document.getElementById('btnWelcomeInstructions').addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.click();
      prevScreenBeforeSubpage = 'screen-welcome';
      showScreen('screen-instructions');
    });
    document.getElementById('btnWelcomeAchievements').addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.click();
      prevScreenBeforeSubpage = 'screen-welcome';
      showScreen('screen-achievements');
    });
    document.getElementById('btnWelcomeLeaderboard').addEventListener('click', openLeaderboard);

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        showScreen(btn.dataset.nav);
      });
    });

    document.getElementById('btnRandomName').addEventListener('click', () => {
      SoundFX.click();
      const names = ['Captain Builder', 'Bolt Master', 'Chef Concrete', 'Super Foreman', 'Brick Wizard', 'Skyline Ace'];
      document.getElementById('inputPlayerName').value = names[Math.floor(Math.random() * names.length)];
    });

    document.getElementById('btnPlayerContinue').addEventListener('click', () => {
      const name = document.getElementById('inputPlayerName').value.trim();
      const hint = document.getElementById('nameErrorMsg');
      if (name.length < 2) {
        SoundFX.error();
        hint.textContent = 'Please enter a Manager Name (at least 2 characters)!';
        hint.classList.add('error');
        return;
      }
      hint.classList.remove('error');
      hint.textContent = 'Choose your name & character avatar to unlock your site badge!';
      profile.playerName = name;
      saveGame();
      SoundFX.hire();
      showScreen('screen-levels');
    });

    document.getElementById('btnPlayerResetSave').addEventListener('click', () => {
      if (confirm('Reset your saved career progress, coins, and unlocked levels?')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
      }
    });

    document.getElementById('btnInstrBack').addEventListener('click', () => {
      SoundFX.click();
      const dest = prevScreenBeforeSubpage || 'screen-welcome';
      showScreen(dest);
      if (dest === 'screen-gameplay' && run && !run.ended) run.paused = false;
    });
    document.getElementById('btnInstrReady').addEventListener('click', () => {
      SoundFX.click();
      if (prevScreenBeforeSubpage === 'screen-gameplay') {
        showScreen('screen-gameplay');
        if (run && !run.ended) run.paused = false;
      } else {
        showScreen(profile.playerName ? 'screen-levels' : 'screen-player');
      }
    });

    document.getElementById('btnAchBack').addEventListener('click', () => {
      SoundFX.click();
      showScreen(prevScreenBeforeSubpage || 'screen-levels');
    });

    document.getElementById('btnLevelsInstructions').addEventListener('click', () => {
      SoundFX.click();
      prevScreenBeforeSubpage = 'screen-levels';
      showScreen('screen-instructions');
    });
    document.getElementById('btnLevelsAchievements').addEventListener('click', () => {
      SoundFX.click();
      prevScreenBeforeSubpage = 'screen-levels';
      showScreen('screen-achievements');
    });
    document.getElementById('btnLevelsLeaderboard').addEventListener('click', openLeaderboard);
    document.getElementById('btnViewFinalReport').addEventListener('click', () => {
      SoundFX.click();
      showScreen('screen-final');
    });

    document.querySelectorAll('.left-panel .panel-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        SoundFX.click();
        switchPanelTab('left', tab.dataset.tab);
      });
    });
    document.querySelectorAll('.right-panel .panel-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        SoundFX.click();
        switchPanelTab('right', tab.dataset.tab);
      });
    });

    document.querySelectorAll('.qty-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.click();
        document.querySelectorAll('.qty-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (run) {
          run.batchQty = btn.dataset.qty;
          updateToolStatusText();
        }
      });
    });

    const canvasWrap = document.getElementById('canvasWrapper');
    canvasWrap.addEventListener('dragover', (e) => e.preventDefault());
    canvasWrap.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!run) return;
      const matId = e.dataTransfer.getData('text/plain') || run.draggingMaterial;
      if (!matId) return;
      const rect = canvasWrap.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const idx = Math.min(run.zones.length - 1, Math.max(0, Math.floor(relX * run.zones.length)));
      deliverMaterialToZone(matId, idx);
    });

    document.getElementById('btnEventAction').addEventListener('click', resolveActiveEvent);

    document.getElementById('btnGameHint').addEventListener('click', showSmartHint);
    document.getElementById('btnCloseHint').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-hint').classList.add('hidden');
      if (run && !run.ended) run.paused = false;
    });

    document.getElementById('btnGameRestart').addEventListener('click', () => {
      SoundFX.click();
      if (run) startLevel(run.level.id);
    });

    document.getElementById('btnGamePause').addEventListener('click', () => {
      if (!run || run.ended) return;
      SoundFX.click();
      run.paused = true;
      document.getElementById('pauseStatsMini').textContent =
        `Level ${run.level.id} - ${formatTime(run.timeLeft)} left - ${run.score} pts - $${run.budget}`;
      document.getElementById('screen-pause').classList.remove('hidden');
    });

    document.getElementById('btnPauseResume').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('screen-pause').classList.add('hidden');
      if (run && !run.ended) run.paused = false;
    });

    document.getElementById('btnPauseRestart').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('screen-pause').classList.add('hidden');
      if (run) startLevel(run.level.id);
    });

    document.getElementById('btnPauseInstructions').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('screen-pause').classList.add('hidden');
      prevScreenBeforeSubpage = 'screen-gameplay';
      showScreen('screen-instructions');
    });

    document.getElementById('btnPauseQuit').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('screen-pause').classList.add('hidden');
      stopGameLoop();
      run = null;
      showScreen('screen-levels');
    });

    document.getElementById('btnFailedRetry').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-failed').classList.add('hidden');
      if (run) startLevel(run.level.id);
    });
    document.getElementById('btnFailedMap').addEventListener('click', () => {
      SoundFX.click();
      document.getElementById('modal-failed').classList.add('hidden');
      run = null;
      showScreen('screen-levels');
    });

    document.getElementById('btnCompleteReplay').addEventListener('click', () => {
      SoundFX.click();
      if (run) startLevel(run.level.id);
    });
    document.getElementById('btnCompleteMap').addEventListener('click', () => {
      SoundFX.click();
      showScreen('screen-levels');
    });

    document.getElementById('btnFinalLeaderboard').addEventListener('click', openLeaderboard);
    document.getElementById('btnFinalMap').addEventListener('click', () => {
      SoundFX.click();
      showScreen('screen-levels');
    });
    document.getElementById('btnFinalHome').addEventListener('click', () => {
      SoundFX.click();
      showScreen('screen-welcome');
    });
  }

  function init() {
    hydrateStaticIcons();
    loadSave();
    bindEvents();
    showScreen('screen-welcome');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
