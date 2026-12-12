(() => {
  const canvas = document.querySelector('#resume-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const W = 960, H = 540, WORLD = 3000, PLATFORM_Y = 430;
  const keys = Object.create(null);
  const unlocked = new Set();
  const discovered = new Set();
  const projectiles = [];
  const particles = [];

  const progressText = document.querySelector('#quest-progress-text');
  const progressBar = document.querySelector('#quest-progress-bar');
  const badgeRack = document.querySelector('#badge-rack');
  const prompt = document.querySelector('#interaction-prompt');
  const dialog = document.querySelector('#station-dialog');
  const dialogTitle = document.querySelector('#dialog-title');
  const dialogCategory = document.querySelector('#dialog-category');
  const dialogContent = document.querySelector('#dialog-content');
  const dialogClose = document.querySelector('#dialog-close');
  const launch = document.querySelector('#game-launch');
  const launchButton = document.querySelector('#launch-game');
  const completion = document.querySelector('#mission-complete');
  const restartButton = document.querySelector('#restart-game');
  const restartTop = document.querySelector('#restart-quest');
  const fullscreen = document.querySelector('#fullscreen-game');
  const questShell = document.querySelector('.quest-shell');
  const miniMapPlayer = document.querySelector('#mini-map-player');
  const canvasWrap = document.querySelector('#canvas-wrap');
  const completionHud = completion?.querySelector('.completion-hud');
  const completionStatus = document.querySelector('#completion-status');
  const completionUnlocked = document.querySelector('#completion-unlocked');
  const completionProgressBar = document.querySelector('#completion-progress-bar');
  const completionProgressText = document.querySelector('#completion-progress-text');
  const completionAchievements = document.querySelector('#completion-achievements');
  const jarvisHud = document.querySelector('#jarvis-hud');
  const jarvisMessage = document.querySelector('#jarvis-message');
  const boostIndicator = document.querySelector('#boost-indicator');
  const suitActivation = document.querySelector('#suit-activation');
  const suitChecks = document.querySelector('#suit-system-checks');
  const skipActivation = document.querySelector('#skip-activation');
  const suitEnergyText = document.querySelector('#suit-energy-text');
  const suitEnergyBar = document.querySelector('#suit-energy-bar');
  const suitEnergyContainer = document.querySelector('.suit-energy');
  const energyWarning = document.querySelector('#energy-warning');
  const suitFailure = document.querySelector('#suit-failure');
  const restartFailure = document.querySelector('#restart-failure');

  const armor = new Image();
  armor.src = 'images/pixel-hero.svg';
  const stations = [
    {
      id:'education', x:560, y:430, title:'Education', category:'ACADEMIC RECORD', icon:'EDU',
      content:`<h3>Education</h3><p>I study Electrical and Electronics Engineering at ADA University.</p><ul><li>Degree: BSEEE.</li><li>My academic focus includes digital logic, electronics, programming, and robotics.</li><li>I use team projects to test technical ideas and develop practical engineering skills.</li></ul>`
    },
    {
      id:'skills', x:1180, y:300, title:'Technical Skills', category:'CAPABILITY DATABASE', icon:'SYS',
      content:`<h3>Technical Skills</h3><ul><li><strong>SolidWorks:</strong> I use it for 3D design and engineering modelling.</li><li><strong>Microsoft Office:</strong> I use it for documents, reports, and presentations.</li><li><strong>Adobe Photoshop:</strong> I use it for images and visual project work.</li><li><strong>Hardware and software:</strong> I use both to understand and build practical systems.</li></ul>`
    },
    {
      id:'projects', x:1810, y:220, title:'Projects', category:'MISSION ARCHIVE', icon:'M03',
      content:`<h3>University Projects</h3><ul><li><strong>Digital Logic Gates:</strong> I built and tested logic circuits. My contribution is 25%.</li><li><strong>Hour of Code:</strong> I helped prepare and teach practical coding activities. My contribution is 50%.</li><li><strong>Robotics Project:</strong> I helped test robot code and movement. My contribution is 33.3%.</li></ul>`
    },
    {
      id:'interests', x:2440, y:390, title:'Interests and Experience', category:'INTEREST MATRIX', icon:'EXP',
      content:`<h3>Interests</h3><ul><li>Space technologies</li><li>Satellite systems</li><li>Automotive engineering</li><li>Engineering innovation</li><li>Sales and negotiation</li></ul><p>I am interested in how engineering, sensors, software, and mechanical systems work together in practical projects.</p>`
    }
  ];

  const player = { x:170, y:PLATFORM_Y, vx:0, vy:0, facing:1, tilt:0, passiveDescent:false };
  const companion = { x:122, y:PLATFORM_Y, vx:0, vy:0, facing:1, phase:0, flying:false };
  const secretStation = {
    id:'classified-06', x:2080, y:205, discovered:false,
    title:'CLASSIFIED FILE 06', category:'CLASSIFIED SIGNAL',
    content:`<h3>CLASSIFIED FILE 06</h3><div class="saturn-art" aria-label="Animated pixel-art Saturn"><span class="ring"></span><span class="planet"></span></div><ul><li><strong>Favorite planet:</strong> Saturn.</li><li><strong>Favorite number:</strong> 6.</li><li>Interest in space technologies.</li><li>Interest in satellite systems.</li><li>Interest in future engineering innovations.</li></ul>`
  };
  const achievements = new Set();
  let camera = 0, running = false, dialogOpen = false, last = performance.now();
  let completionStarted=false, completionPhase='idle', completionStart=0, completionTimers=[];
  let blastCooldown = 0;
  let unlockNoticeTimer = 0;
  let jarvisTimer=0;
  let lastJarvisMessage='';
  let petting=0;
  let petCooldown=0;
  let boostActive=false;
  let boostWasActive=false;
  let activationTimer=0;
  let activationStep=0;
  let suitEnergy=100;
  let lowEnergyWarned=false;
  let criticalEnergyWarned=false;
  let rechargeEffect=0;
  let suitShutdown=0;
  let failureTimer=0;
  let gravityGrace=0;

  const icons = { education:'EDU', skills:'SYS', projects:'M03', interests:'EXP' };
  badgeRack.innerHTML = '<span class="station-counter" id="station-counter-inline">0 / 4 STATIONS</span>' + stations.map(s =>
    `<span class="badge" data-badge="${s.id}" title="${s.title}"><span class="badge-hex"><span class="badge-state">LOCK</span><span class="badge-icon">${icons[s.id]}</span></span><span class="badge-label">${s.title.replace('Technical ','').replace(' and Experience','')}</span></span>`
  ).join('');

  stations.forEach(s => {
    const marker = document.querySelector(`[data-map="${s.id}"]`);
    if (marker) {
      marker.style.left = `${s.x / WORLD * 100}%`;
      marker.style.top = `${Math.max(1,Math.min(9,(s.y-205)/25))}px`;
      marker.title = s.title;
    }
  });

  function getLandingSurface(x) {
    let surface=PLATFORM_Y;
    for (const platform of [
      {x:1180,y:300,width:54},
      {x:1810,y:220,width:54},
      {x:2080,y:205,width:54},
      {x:2440,y:390,width:54}
    ]) {
      if (Math.abs(x-platform.x)<=platform.width && platform.y<surface) surface=platform.y;
    }
    return surface;
  }

  function updateProgress() {
    const percent = discovered.size * 25;
    progressText.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    const counter = document.querySelector('#station-counter-inline');
    if (counter) counter.textContent = `${discovered.size} / 4 STATIONS`;
    stations.forEach(s => {
      const badge = document.querySelector(`[data-badge="${s.id}"]`);
      badge?.classList.toggle('unlocked', discovered.has(s.id));
      const state = badge?.querySelector('.badge-state');
      if (state) state.textContent = discovered.has(s.id) ? '✓' : 'LOCK';
      document.querySelector(`[data-map="${s.id}"]`)?.classList.toggle('discovered', discovered.has(s.id));
    });
  }

  function updateEnergyHUD() {
    const energy=Math.max(0,Math.min(100,suitEnergy));
    if(suitEnergyText) suitEnergyText.textContent=`${Math.ceil(energy)}%`;
    if(suitEnergyBar) {
      suitEnergyBar.style.width=`${energy}%`;
      suitEnergyBar.style.background=energy>=50?'#54ddf5':energy>=20?'#d4af37':'#ff5b66';
      suitEnergyBar.style.boxShadow=`0 0 10px ${energy>=50?'#54ddf5':energy>=20?'#d4af37':'#ff5b66'}`;
    }
    suitEnergyContainer?.classList.toggle('energy-low',energy<50&&energy>=20);
    suitEnergyContainer?.classList.toggle('energy-critical',energy<20);

    if(energy<10) {
      if(energyWarning) energyWarning.textContent='CRITICAL ENERGY — FIND A STATION';
      if(!criticalEnergyWarned) {
        criticalEnergyWarned=true;
        lowEnergyWarned=true;
        window.JarvisAudio?.warning?.();
      }
    } else if(energy<20) {
      if(energyWarning) energyWarning.textContent='WARNING: LOW ENERGY';
      if(!lowEnergyWarned) {
        lowEnergyWarned=true;
        window.JarvisAudio?.warning?.();
      }
    } else {
      if(energyWarning) energyWarning.textContent='';
      lowEnergyWarned=false;
      criticalEnergyWarned=false;
    }
  }

  function rechargeSuitEnergy() {
    suitEnergy=100;
    rechargeEffect=1;
    lowEnergyWarned=false;
    criticalEnergyWarned=false;
    updateEnergyHUD();
    showJarvis('ENERGY FULLY RESTORED',2.8);
    window.JarvisAudio?.charge?.();
  }

  function triggerSuitFailure() {
    if(suitShutdown>0) return;
    suitShutdown=1.8;
    failureTimer=5;
    running=false;
    boostActive=false;
    keys.w=false;keys.a=false;keys.s=false;keys.d=false;keys.shift=false;
    boostIndicator?.classList.remove('active');
    canvasWrap?.classList.remove('boosting');
    window.JarvisAudio?.thrusterStop();
    window.JarvisAudio?.shutdown?.();
  }

  function openStation(station) {
    if (dialogOpen) return;
    dialogOpen = true;
    dialogCategory.textContent = station.category;
    dialogTitle.textContent = station.title;
    dialogContent.innerHTML = station.content;
    dialog.classList.add('open');
    dialog.setAttribute('aria-hidden','false');
    window.JarvisAudio?.hologram();
    if (!discovered.has(station.id)) {
      discovered.add(station.id);
      updateProgress();
      updateEnergyHUD();
      window.JarvisAudio?.achievement();
      showJarvis('Data successfully recovered.');
    }
    rechargeSuitEnergy();
  }

  function closeDialog() {
    dialogOpen = false;
    dialog.classList.remove('open');
    dialog.setAttribute('aria-hidden','true');
    if (discovered.size === stations.length && !completionStarted) startMissionCompletion();
  }

  function spawnCompletionParticles() {
    for (let i=0;i<30;i++) {
      const angle=(Math.PI*2*i/30)+(Math.random()*0.12);
      const speed=45+Math.random()*110;
      particles.push({
        x:player.x+Math.cos(angle)*12,
        y:player.y-60+Math.sin(angle)*12,
        vx:Math.cos(angle)*speed,
        vy:Math.sin(angle)*speed,
        life:1,
        size:2+Math.random()*4,
        color:i%4===0?'#d4af37':'#54ddf5'
      });
    }
  }

  function startMissionCompletion() {
    showJarvis('Mission complete.',3.5);
    completionStarted=true;
    completionPhase='mechanical';
    completionStart=performance.now();
    running=false;
    dialogOpen=false;
    keys.w=false;keys.a=false;keys.s=false;keys.d=false;
    window.JarvisAudio?.thrusterStop();
    window.JarvisAudio?.missionMechanical();
    completion?.setAttribute('aria-hidden','false');
    canvasWrap?.classList.add('completion-active');
    completionHud?.classList.remove('verification','complete','results');
    if (completionStatus) completionStatus.textContent='MECHANICAL SYSTEMS LOCKING';
    if (completionProgressBar) completionProgressBar.style.width='100%';
    if (completionProgressText) completionProgressText.textContent='100%';
    if (completionUnlocked) completionUnlocked.textContent='';

    completionTimers.push(setTimeout(() => {
      completionPhase='verification';
      completionHud?.classList.add('verification');
      if (completionStatus) completionStatus.textContent='SYSTEM VERIFICATION';
      if (completionUnlocked) completionUnlocked.textContent='ALL DATA MODULES UNLOCKED';
      window.JarvisAudio?.missionScan();
    },1000));

    completionTimers.push(setTimeout(() => {
      completionPhase='completion';
      completionHud?.classList.remove('verification');
      completionHud?.classList.add('complete');
      if (completionStatus) completionStatus.textContent='MISSION AUTHORIZATION CONFIRMED';
      spawnCompletionParticles();
      window.JarvisAudio?.missionImpact();
    },2000));

    completionTimers.push(setTimeout(() => {
      completionPhase='results';
      completionHud?.classList.add('results');
      if (completionStatus) completionStatus.textContent='100% EXPLORATION';
      if (completionProgressText) completionProgressText.textContent='100%';
      if (completionAchievements) {
        completionAchievements.innerHTML=stations.map(s => `<span class="completion-achievement">${s.icon}<br>✓</span>`).join('') +
          [...achievements].map(name => `<span class="completion-achievement">★<br>${name}</span>`).join('');
      }
    },4000));
  }

  function reset() {
    completionTimers.forEach(timer => clearTimeout(timer));
    completionTimers.length=0;
    completionStarted=false;
    completionPhase='idle';
    running=true;
    canvasWrap?.classList.remove('completion-active');
    window.JarvisAudio?.thrusterStop();
    window.JarvisAudio?.stopVoice();
    Object.keys(keys).forEach(k=>keys[k]=false);
    completionHud?.classList.remove('verification','complete','results');
    completion?.setAttribute('aria-hidden','true');
    if (completionStatus) completionStatus.textContent='MECHANICAL SYSTEMS LOCKING';
    if (completionUnlocked) completionUnlocked.textContent='';
    if (completionAchievements) completionAchievements.innerHTML='';
    if (completionProgressBar) completionProgressBar.style.width='0%';
    if (completionProgressText) completionProgressText.textContent='0%';
    unlocked.clear();
    discovered.clear();
    secretStation.discovered=false;
    achievements.clear();
    projectiles.length=0;
    particles.length=0;
    blastCooldown=0;
    unlockNoticeTimer=0;
    petting=0;
    petCooldown=0;
    boostActive=false;
    boostWasActive=false;
    activationTimer=0;
    activationStep=0;
    suitEnergy=100;
    lowEnergyWarned=false;
    criticalEnergyWarned=false;
    rechargeEffect=0;
    suitShutdown=0;
    failureTimer=0;
    gravityGrace=0;
    suitFailure?.classList.remove('active');
    suitFailure?.setAttribute('aria-hidden','true');
    boostWasActive=false;
    lastJarvisMessage='';
    jarvisHud?.classList.remove('visible');
    suitActivation?.classList.remove('active');
    suitActivation?.setAttribute('aria-hidden','true');
    boostIndicator?.classList.remove('active');
    canvasWrap?.classList.remove('boosting');
    stations.forEach(s => { s.dissipation=0; s.dissipationStart=0; });
    Object.assign(player,{x:170,y:PLATFORM_Y,vx:0,vy:0,facing:1,tilt:0,passiveDescent:false});
    Object.assign(companion,{x:122,y:PLATFORM_Y,vx:0,vy:0,facing:1,phase:0,flying:false});
    camera = 0;
    particles.length = 0;
    completion.setAttribute('aria-hidden','true');
    updateProgress();
    updateEnergyHUD();
  }

  function keyName(e) {
    if (e.key === 'ArrowUp') return 'w';
    if (e.key === 'ArrowDown') return 's';
    if (e.key === 'ArrowLeft') return 'a';
    if (e.key === 'ArrowRight') return 'd';
    return e.key.toLowerCase();
  }

  function fireEnergyBlast() {
    if (!running || dialogOpen || blastCooldown>0) return;
    projectiles.push({
      x:player.x+player.facing*34,
      y:player.y-58,
      vx:player.facing*620,
      life:.92
    });
    blastCooldown=.38;
    window.JarvisAudio?.energyBlast();
  }

  function showJarvis(message,duration=2.4) {
    if (!jarvisHud || !jarvisMessage || message===lastJarvisMessage) return;
    lastJarvisMessage=message;
    jarvisMessage.textContent=message;
    jarvisHud.classList.add('visible');
    jarvisTimer=duration;
  }

  function unlockAchievement(name) {
    if (achievements.has(name)) return;
    achievements.add(name);
    showJarvis(name);
  }

  function petCompanion() {
    if (!running || dialogOpen || petting>0 || petCooldown>0) return;
    petting=1.8;
    petCooldown=2.2;
    companion.vx=0;
    companion.vy=0;
    player.vx=0;
    player.vy=0;
    keys.w=false;keys.a=false;keys.s=false;keys.d=false;
    companion.facing=player.facing;
    for(let i=0;i<12;i++) {
      particles.push({
        x:companion.x+(Math.random()-.5)*20,
        y:companion.y-48-Math.random()*18,
        vx:(Math.random()-.5)*24,
        vy:-18-Math.random()*24,
        life:.8+Math.random()*.5,
        size:2+Math.random()*2,
        color:'#ff8fb5'
      });
    }
    window.JarvisAudio?.pet?.();
    unlockAchievement('LOYAL COMPANION');
  }

  function openSecretStation() {
    if (dialogOpen) return;
    if (!secretStation.discovered) {
      secretStation.discovered=true;
      unlockAchievement('SECRET FILE DISCOVERED');
    }
    dialogOpen=true;
    dialogCategory.textContent=secretStation.category;
    dialogTitle.textContent=secretStation.title;
    dialogContent.innerHTML=secretStation.content;
    dialog.classList.add('open');
    dialog.setAttribute('aria-hidden','false');
    showJarvis('Data successfully recovered.');
    window.JarvisAudio?.secret?.();
  }

  function finishSuitActivation() {
    activationTimer=0;
    suitActivation?.classList.remove('active');
    suitActivation?.setAttribute('aria-hidden','true');
    running=true;
    showJarvis('All systems operational.',2.6);
    window.JarvisAudio?.thrusterStart();
    setTimeout(()=>window.JarvisAudio?.thrusterStop(),300);
  }

  function startSuitActivation() {
    activationStep=0;
    activationTimer=2.6;
    suitActivation?.classList.add('active');
    suitActivation?.setAttribute('aria-hidden','false');
    if(suitChecks) suitChecks.textContent='INITIALIZING SUIT';
    running=false;
    showJarvis('New objective detected.',2.2);
    window.JarvisAudio?.suitActivation?.();
  }

  window.addEventListener('keydown', e => {
    const k = keyName(e);
    if (['w','a','s','d','e','f','p','shift'].includes(k)) { e.preventDefault(); keys[k] = true; }
    if (k==='f' && !e.repeat) fireEnergyBlast();
    if (k==='p' && !e.repeat) petCompanion();
    if (k==='e' && !e.repeat && running && !dialogOpen) {
      const near=stations.find(s => unlocked.has(s.id) && s.dissipation<=0 && Math.abs(s.x-player.x)<72 && Math.abs(s.y-player.y)<72);
      if (near) openStation(near);
      else if (Math.abs(secretStation.x-player.x)<72 && Math.abs(secretStation.y-player.y)<72) openSecretStation();
      keys.e=false;
    }
    if (e.key === 'Escape') closeDialog();
  });
  window.addEventListener('keyup', e => { keys[keyName(e)] = false; });

  document.querySelectorAll('[data-key]').forEach(button => {
    const k = button.dataset.key;
    const down = e => {
      e.preventDefault();
      keys[k] = true;
      if (k==='f') fireEnergyBlast();
      if (k==='p') petCompanion();
      if (k==='e' && running && !dialogOpen) {
        const near=stations.find(s => unlocked.has(s.id) && s.dissipation<=0 && Math.abs(s.x-player.x)<72 && Math.abs(s.y-player.y)<72);
        if (near) openStation(near);
        else if (Math.abs(secretStation.x-player.x)<72 && Math.abs(secretStation.y-player.y)<72) openSecretStation();
        keys.e=false;
      }
    };
    const up = e => { e.preventDefault(); keys[k] = false; };
    button.addEventListener('pointerdown',down);
    button.addEventListener('pointerup',up);
    button.addEventListener('pointerleave',up);
    button.addEventListener('pointercancel',up);
  });

  launchButton?.addEventListener('click', () => {
    launch.classList.add('hidden');
    startSuitActivation();
  });
  skipActivation?.addEventListener('click', finishSuitActivation);
  restartButton?.addEventListener('click', reset);
  restartTop?.addEventListener('click', reset);
  restartFailure?.addEventListener('click', reset);
  dialogClose?.addEventListener('click', closeDialog);
  fullscreen?.addEventListener('click', () => {
    if (!document.fullscreenElement) questShell?.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  function updateCompanion(dt) {
    let targetX=player.x-player.facing*48;
    let targetY=player.y;
    let followFlying=player.y<PLATFORM_Y-8 || Math.abs(player.vy)>18;

    if (completionStarted) {
      targetX=player.x+player.facing*46;
      targetY=player.y;
      followFlying=false;
    } else if (dialogOpen) {
      targetX=player.x-player.facing*48;
      targetY=player.y;
    }

    targetX=Math.max(70,Math.min(WORLD-70,targetX));
    targetY=Math.max(205,Math.min(PLATFORM_Y,targetY));
    const companionFollow=boostActive?11.5:5.5;
    companion.vx+=(targetX-companion.x)*Math.min(1,dt*companionFollow);
    companion.vy+=(targetY-companion.y)*Math.min(1,dt*(boostActive?9:6));
    companion.vx*=Math.pow(.12,dt);
    companion.vy*=Math.pow(.12,dt);
    companion.x+=companion.vx*dt;
    companion.y+=companion.vy*dt;
    const companionLanding=getLandingSurface(companion.x);
    if(companion.y>companionLanding) {
      companion.y=companionLanding;
      companion.vy=0;
    }

    const horizontalDelta=targetX-companion.x;
    if (Math.abs(horizontalDelta)>2) companion.facing=horizontalDelta>0?1:-1;
    else if (dialogOpen || completionStarted) companion.facing=player.facing;

    companion.flying=followFlying && !dialogOpen;
    companion.phase+=dt*(Math.abs(companion.vx)+Math.abs(companion.vy)>20?10:2);
  }

  function update(dt) {
    rechargeEffect=Math.max(0,rechargeEffect-dt);
    if(suitShutdown>0) {
      suitShutdown-=dt;
      if(suitShutdown<=0 && !suitFailure?.classList.contains('active')) {
        suitFailure?.classList.add('active');
        suitFailure?.setAttribute('aria-hidden','false');
      }
      if(failureTimer<=0) reset();
      return;
    }
    if(failureTimer>0 && suitFailure?.classList.contains('active')) {
      failureTimer-=dt;
      if(failureTimer<=0) reset();
      return;
    }
    if (activationTimer>0) {
      activationTimer-=dt;
      const elapsed=2.6-activationTimer;
      const step=elapsed<.65?0:elapsed<1.3?1:elapsed<1.95?2:3;
      if(step!==activationStep) {
        activationStep=step;
        if(suitChecks) suitChecks.textContent=['INITIALIZING SUIT','POWER SYSTEM ONLINE','FLIGHT SYSTEM READY','ALL SYSTEMS OPERATIONAL'][step];
      }
      if(activationTimer<=0) finishSuitActivation();
      return;
    }
    if(jarvisTimer>0) {
      jarvisTimer-=dt;
      if(jarvisTimer<=0) jarvisHud?.classList.remove('visible');
    }
    petCooldown=Math.max(0,petCooldown-dt);
    petting=Math.max(0,petting-dt);

    if (completionStarted) {
      updateCompanion(dt);
      particles.forEach(p => {
        p.x += p.vx*dt;
        p.y += p.vy*dt;
        p.vx *= Math.pow(.8,dt);
        p.vy += 24*dt;
        p.life -= dt*.7;
        p.size *= Math.pow(.992,dt*60);
      });
      for (let i=particles.length-1;i>=0;i--) if (particles[i].life<=0) particles.splice(i,1);
      return;
    }
    if (!running) return;
    updateCompanion(dt);
    if (dialogOpen) return;
    if(petting>0) {
      player.vx*=Math.pow(.02,dt);
      player.vy*=Math.pow(.02,dt);
      boostActive=false;
      companion.x+=(player.x-player.facing*32-companion.x)*Math.min(1,dt*8);
      companion.y+=(player.y-companion.y)*Math.min(1,dt*8);
    }
    let dx = 0, dy = 0;
    if (keys.a) dx--;
    if (keys.d) dx++;
    if (keys.w) dy--;
    if (keys.s) dy++;
    if (petting>0) {
      dx=0;dy=0;boostActive=false;
    }
    if (dx || dy) {
      const l = Math.hypot(dx,dy);
      dx /= l; dy /= l;
      boostActive=!!keys.shift && (Math.abs(dx)>0 || Math.abs(dy)>0);
      if(boostActive&&!boostWasActive) window.JarvisAudio?.boost?.();
      if(!boostActive&&boostWasActive) window.JarvisAudio?.navigation?.();
      boostWasActive=boostActive;
      const speedMultiplier=boostActive?2.3:1;
      player.vx += (dx * 220 * speedMultiplier - player.vx) * Math.min(1,dt * 8);
      player.vy += (dy * 170 * speedMultiplier - player.vy) * Math.min(1,dt * 8);
      if (dx) player.facing = dx > 0 ? 1 : -1;
      window.JarvisAudio?.thrusterStart();
    } else {
      boostActive=false;
      player.vx *= Math.pow(.004,dt);
      player.vy *= Math.pow(.004,dt);
      if(player.y>=getLandingSurface(player.x)-2) window.JarvisAudio?.thrusterStop();
      else if(!keys.w) window.JarvisAudio?.thrusterStart();
    }
    const previousY=player.y;
    player.x = Math.max(70,Math.min(WORLD-70,player.x + player.vx * dt));
    if(!keys.w && !keys.s) {
      if(player.y<getLandingSurface(player.x)-2) {
        gravityGrace=Math.min(.35,gravityGrace+dt);
        player.vy+=Math.min(74,28+gravityGrace*95)*dt;
      } else {
        player.vy*=Math.pow(.02,dt);
      }
    } else if(keys.s) {
      player.vy=Math.min(170,player.vy+74*dt);
    } else {
      player.vy=Math.max(-170,player.vy-220*dt);
      player.vy=Math.min(player.vy,80);
    }

    player.y += player.vy*dt;
    player.y=Math.max(205,player.y);
    const landingSurface=getLandingSurface(player.x);
    if(previousY<=landingSurface && player.y>=landingSurface && player.vy>=0) {
      player.y=landingSurface;
      player.vy=0;
    }
    if(player.y>landingSurface && player.vy>0) {
      player.y=landingSurface;
      player.vy=0;
    }
    player.passiveDescent=!keys.w&&!keys.s&&player.vy>0&&player.y<landingSurface;
    player.tilt += ((player.vx / 900) - player.tilt) * Math.min(1,dt * 7);
    if(!completionStarted && !dialogOpen && suitShutdown<=0) {
      const landingSurface=getLandingSurface(player.x);
      const isAirborne=player.y<landingSurface-2;
      if(isAirborne) {
        suitEnergy=Math.max(0,suitEnergy-(boostActive?2:1)*dt);
        updateEnergyHUD();
        if(suitEnergy<=0) triggerSuitFailure();
      }
    }
    boostIndicator?.classList.toggle('active',boostActive);
    canvasWrap?.classList.toggle('boosting',boostActive);

    if (Math.abs(player.vx) > 18 || Math.abs(player.vy) > 18) {
      for (let i=0;i<3;i++) particles.push({
        x:player.x-player.facing*22+(Math.random()-0.5)*18,
        y:player.y-18+(Math.random()-0.5)*8,
        vx:-player.facing*(25+Math.random()*45)+(Math.random()-0.5)*12,
        vy:65+Math.random()*90,
        life:1,
        size:3+Math.random()*6
      });
    }
    particles.forEach(p => {
      p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 20*dt;
      p.life -= dt*1.7; p.size *= Math.pow(.985,dt*60);
    });
    for (let i=particles.length-1;i>=0;i--) if (particles[i].life <= 0) particles.splice(i,1);

    blastCooldown = Math.max(0,blastCooldown-dt);
    if (keys.f && blastCooldown <= 0) {
      projectiles.push({
        x:player.x+player.facing*34,
        y:player.y-58,
        vx:player.facing*620,
        life:.92
      });
      blastCooldown=.38;
      keys.f=false;
      window.JarvisAudio?.energyBlast();
    }

    for (let i=projectiles.length-1;i>=0;i--) {
      const projectile=projectiles[i];
      projectile.x+=projectile.vx*dt;
      projectile.life-=dt;
      let hit=false;
      for (const station of stations) {
        if (unlocked.has(station.id) || station.dissipation>0) continue;
        const robotY=station.y-58;
        if (Math.abs(projectile.x-station.x)<46 && Math.abs(projectile.y-robotY)<64) {
          unlocked.add(station.id);
          station.dissipation=.72;
          station.dissipationStart=performance.now();
          hit=true;
          unlockNoticeTimer=1.5;
          showJarvis('Station unlocked.');
          prompt.textContent='STATION UNLOCKED';
          prompt.classList.add('visible');
          window.JarvisAudio?.activation();
          for (let j=0;j<18;j++) {
            particles.push({
              x:station.x+(Math.random()-.5)*50,
              y:robotY+(Math.random()-.5)*50,
              vx:(Math.random()-.5)*150,
              vy:(Math.random()-.5)*150,
              life:.7+Math.random()*.4,
              size:2+Math.random()*4,
              color:j%3===0?'#67f5c2':'#54ddf5'
            });
          }
          break;
        }
      }
      if (hit || projectile.life<=0 || projectile.x<-80 || projectile.x>WORLD+80) projectiles.splice(i,1);
    }

    stations.forEach(s => {
      if (s.dissipation>0) s.dissipation=Math.max(0,s.dissipation-dt);
    });
    if (unlockNoticeTimer>0) {
      unlockNoticeTimer-=dt;
      if (unlockNoticeTimer<=0) prompt.classList.remove('visible');
    }

    if (keys.e) {
      const near = stations.find(s => unlocked.has(s.id) && s.dissipation<=0 && Math.abs(s.x-player.x)<72 && Math.abs(s.y-player.y)<72);
      if (near) openStation(near);
      else if (Math.abs(secretStation.x-player.x)<72 && Math.abs(secretStation.y-player.y)<72) openSecretStation();
      keys.e = false;
    }
    const near = stations.find(s => unlocked.has(s.id) && s.dissipation<=0 && Math.abs(s.x-player.x)<72 && Math.abs(s.y-player.y)<72);
    const nearSecret=Math.abs(secretStation.x-player.x)<72 && Math.abs(secretStation.y-player.y)<72;
    if (near && unlockNoticeTimer<=0) {
      prompt.textContent='PRESS E TO DISCOVER';
      prompt.classList.add('visible');
    } else if (nearSecret && unlockNoticeTimer<=0) {
      prompt.textContent=secretStation.discovered?'CLASSIFIED FILE DISCOVERED':'CLASSIFIED SIGNAL DETECTED';
      prompt.classList.add('visible');
      showJarvis(secretStation.discovered?'Data successfully recovered.':'Secret signal detected.',2.4);
    } else if (!near && unlockNoticeTimer<=0) {
      prompt.textContent='';
      prompt.classList.remove('visible');
    }

    const target = Math.max(0,Math.min(WORLD-W,player.x-W*.38));
    camera += (target-camera)*Math.min(1,dt*4.5);
    if (miniMapPlayer) miniMapPlayer.style.left = `${player.x/WORLD*100}%`;
  }

  function drawSky(time) {
    ctx.fillStyle='#090b24';
    ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#0d1233';
    ctx.fillRect(0,180,W,250);
    ctx.fillStyle='#b6a9d8';
    for (let i=0;i<44;i++) {
      const x=(i*181-(camera*.025)%181)%W;
      const y=24+(i*67)%210;
      ctx.globalAlpha=.25+.45*Math.abs(Math.sin(time*.001+i));
      ctx.fillRect(Math.floor(x),y,i%13===0?3:2,2);
    }
    ctx.globalAlpha=1;

    ctx.fillStyle='#17183c';
    for (let i=-2;i<18;i++) {
      const w=46+(i*17%36+36)%36;
      const h=80+(i*29%90+90)%90;
      const x=i*76-(camera*.08)%76;
      ctx.fillRect(x,PLATFORM_Y-h,w,h);
      ctx.fillStyle='#25234f';
      ctx.fillRect(x+4,PLATFORM_Y-h+8,w-8,4);
      ctx.fillStyle='#17183c';
      for (let wy=PLATFORM_Y-h+20;wy<PLATFORM_Y-8;wy+=16) {
        for (let wx=x+8;wx<x+w-6;wx+=14) {
          ctx.fillStyle=(wx+wy+i)%5===0?'#b53b56':'#7474a6';
          ctx.globalAlpha=.45;
          ctx.fillRect(wx,wy,6,4);
        }
      }
      ctx.globalAlpha=1;
      ctx.fillStyle='#17183c';
    }

    ctx.fillStyle='#12152f';
    for (let i=-2;i<14;i++) {
      const w=58+(i*23%46+46)%46;
      const h=120+(i*37%130+130)%130;
      const x=i*104-(camera*.16)%104;
      ctx.fillRect(x,PLATFORM_Y-h,w,h);
      ctx.fillStyle='#d0aa4a';
      for (let wy=PLATFORM_Y-h+18;wy<PLATFORM_Y-10;wy+=20) {
        for (let wx=x+9;wx<x+w-8;wx+=18) {
          if ((i+Math.floor(wy/20))%3!==0) ctx.fillRect(wx,wy,7,5);
        }
      }
      ctx.fillStyle='#12152f';
    }
  }

  function drawPlatform(time) {
    ctx.fillStyle='#090c18';
    ctx.fillRect(0,PLATFORM_Y,W,H-PLATFORM_Y);
    ctx.fillStyle='#252d48';
    ctx.fillRect(0,PLATFORM_Y,W,14);
    ctx.fillStyle='#505a73';
    ctx.fillRect(0,PLATFORM_Y,W,4);
    ctx.fillStyle='#1a2134';
    ctx.fillRect(0,PLATFORM_Y+14,W,18);
    ctx.fillStyle='#56dcff';
    ctx.globalAlpha=.6+.35*Math.abs(Math.sin(time*.003));
    ctx.fillRect(0,PLATFORM_Y-2,W,2);
    ctx.globalAlpha=1;

    ctx.fillStyle='#343d57';
    for (let i=-1;i<16;i++) {
      const x=i*72-(camera*.35)%72;
      ctx.fillRect(x,PLATFORM_Y+34,48,6);
      ctx.fillStyle='#171b2d';
      ctx.fillRect(x+8,PLATFORM_Y+40,32,12);
      ctx.fillStyle='#343d57';
    }
  }

  function drawDissipation(s,time) {
    const x=s.x-camera;
    if (x<-180 || x>W+180) return;
    const cy=s.y-58;
    const progress=1-(s.dissipation/.72);
    ctx.save();
    ctx.translate(x,cy);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=Math.max(.15,1-progress);
    ctx.fillStyle='#54ddf5';
    for (let i=0;i<14;i++) {
      const angle=i*Math.PI*2/14+time*.006;
      const radius=18+progress*42;
      ctx.fillRect(Math.round(Math.cos(angle)*radius)-3,Math.round(Math.sin(angle)*radius*.7)-3,6,6);
    }
    ctx.strokeStyle='#67f5c2';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.arc(0,0,18+progress*28,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }

  function drawVillainRobot(s,time) {
    const x=s.x-camera;
    if (x<-180 || x>W+180) return;
    ctx.save();
    ctx.translate(x,s.y-58);
    ctx.fillStyle='#07101d';
    ctx.fillRect(-42,-38,84,76);

    const pulse=.75+.25*Math.sin(time*.006+s.x*.01);
    ctx.globalAlpha=pulse;
    if (s.id==='education') {
      ctx.fillStyle='#8f1828';ctx.fillRect(-34,-30,68,58);
      ctx.fillStyle='#e0af4f';ctx.fillRect(-34,-30,68,7);ctx.fillRect(-34,21,68,7);
      ctx.fillStyle='#54ddf5';ctx.fillRect(-22,-14,44,18);
      ctx.fillStyle='#f5d6a0';ctx.fillRect(-14,-9,8,8);ctx.fillRect(6,-9,8,8);
    } else if (s.id==='skills') {
      ctx.fillStyle='#5a2336';ctx.fillRect(-38,-28,76,56);
      ctx.fillStyle='#bc3a57';ctx.fillRect(-38,-28,76,8);
      ctx.fillStyle='#54ddf5';ctx.fillRect(-25,-12,50,24);
      ctx.fillStyle='#f3d38d';ctx.fillRect(-18,-7,12,12);ctx.fillRect(6,-7,12,12);
      ctx.fillStyle='#8e6680';ctx.fillRect(-45,-20,7,40);ctx.fillRect(38,-20,7,40);
    } else if (s.id==='projects') {
      ctx.fillStyle='#26364f';ctx.fillRect(-36,-34,72,68);
      ctx.fillStyle='#d0aa4a';ctx.fillRect(-36,-34,72,8);ctx.fillRect(-36,18,72,8);
      ctx.fillStyle='#54ddf5';ctx.fillRect(-24,-20,48,28);
      ctx.fillStyle='#b9eaff';ctx.fillRect(-16,-15,32,5);ctx.fillRect(-16,-5,32,5);
      ctx.fillStyle='#9b2942';ctx.fillRect(-42,-10,6,20);ctx.fillRect(36,-10,6,20);
    } else {
      ctx.fillStyle='#44304d';ctx.fillRect(-40,-26,80,52);
      ctx.fillStyle='#9d4e67';ctx.fillRect(-40,-26,80,7);
      ctx.fillStyle='#54ddf5';ctx.fillRect(-28,-13,56,20);
      ctx.fillStyle='#e8c66a';ctx.fillRect(-20,-8,8,8);ctx.fillRect(12,-8,8,8);
      ctx.fillStyle='#b53b56';ctx.fillRect(-48,-20,8,40);ctx.fillRect(40,-20,8,40);
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='#050914';
    ctx.fillRect(-30,28,18,14);ctx.fillRect(12,28,18,14);
    ctx.fillStyle='#54ddf5';
    ctx.fillRect(-26,31,10,4);ctx.fillRect(16,31,10,4);
    ctx.restore();
  }

  function drawSecretStation(time) {
    const x=secretStation.x-camera;
    if(x<-180||x>W+180)return;
    const pulse=.55+.25*Math.sin(time*.004);
    ctx.save();
    ctx.translate(x,secretStation.y);
    ctx.fillStyle='#252d48';
    ctx.fillRect(-58,-2,116,8);
    ctx.fillStyle='#d4af37';
    ctx.globalAlpha=.8;
    ctx.fillRect(-58,-4,116,3);
    ctx.fillStyle='#505a73';
    ctx.globalAlpha=1;
    ctx.fillRect(-58,6,116,12);
    ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle='#d4af37';
    ctx.fillStyle='#7a4bb3';
    ctx.globalAlpha=pulse;
    ctx.fillRect(-38,-92,76,72);
    ctx.globalAlpha=.7;
    ctx.strokeRect(-44,-98,88,84);
    ctx.globalAlpha=.45;
    ctx.beginPath();ctx.arc(0,-56,44+Math.sin(time*.005)*4,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=1;
    ctx.fillStyle='#d4af37';
    ctx.fillRect(-30,-74,60,4);
    ctx.fillStyle='#b9a0ff';
    ctx.fillRect(-18,-64,36,30);
    ctx.fillStyle='#d4af37';
    ctx.beginPath();ctx.ellipse(0,-49,20,7,-.12,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#7a4bb3';
    ctx.beginPath();ctx.ellipse(0,-49,11,16,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#d4af37';
    ctx.font='700 7px Orbitron, sans-serif';
    ctx.textAlign='center';
    ctx.fillText('CLASSIFIED 06',0,-112);
    ctx.restore();
  }

  function drawStation(s,time) {
    const x=s.x-camera;
    if (x<-180 || x>W+180) return;
    if (!unlocked.has(s.id)) {
      drawVillainRobot(s,time);
      return;
    }
    if (s.dissipation>0) {
      drawDissipation(s,time);
      return;
    }
    const discoveredStation=discovered.has(s.id);
    const near=Math.abs(s.x-player.x)<72 && Math.abs(s.y-player.y)<72;
    ctx.save();
    ctx.translate(x,s.y);

    if (s.y < PLATFORM_Y) {
      ctx.fillStyle='#252d48';
      ctx.fillRect(-54,-2,108,8);
      ctx.fillStyle='#505a73';
      ctx.fillRect(-54,-6,108,5);
      ctx.fillStyle='#56dcff';
      ctx.globalAlpha=.55+.25*Math.sin(time*.003+s.x);
      ctx.fillRect(-54,-7,108,2);
      ctx.globalAlpha=1;
      ctx.fillStyle='#343d57';
      for (let px=-44;px<45;px+=22) ctx.fillRect(px,6,10,10);
    }

    if (near || discoveredStation) {
      ctx.fillStyle=discoveredStation?'rgba(103,245,194,.12)':'rgba(84,221,245,.12)';
      ctx.fillRect(-48,-136,96,138);
    }

    ctx.fillStyle='#181d2f';
    ctx.fillRect(-36,-34,72,34);
    ctx.fillStyle='#505a73';
    ctx.fillRect(-32,-30,64,4);
    ctx.fillStyle='#252d48';
    ctx.fillRect(-28,-26,56,26);

    const bob=Math.round(Math.sin(time*.003+s.x*.01)*2);
    ctx.fillStyle='#202743';
    ctx.fillRect(-44,-104+bob,88,76);
    ctx.fillStyle=discoveredStation?'#67f5c2':'#54ddf5';
    ctx.fillRect(-44,-104+bob,88,3);
    ctx.fillRect(-44,-31+bob,88,3);
    ctx.fillRect(-44,-104+bob,3,76);
    ctx.fillRect(41,-104+bob,3,76);

    ctx.fillStyle=discoveredStation?'#15362f':'#0c1d32';
    ctx.fillRect(-38,-98+bob,76,60);
    ctx.strokeStyle=discoveredStation?'#67f5c2':'#9bdff0';
    ctx.lineWidth=2;

    ctx.fillStyle=discoveredStation?'#67f5c2':'#54ddf5';
    ctx.font='700 10px Orbitron, sans-serif';
    ctx.textAlign='center';
    if (s.id==='education') {
      ctx.fillRect(-12,-82+bob,24,18);
      ctx.fillStyle='#0c1d32';ctx.fillRect(-8,-78+bob,16,4);
    } else if (s.id==='skills') {
      ctx.fillRect(-10,-84+bob,20,20);
      ctx.fillRect(-15,-79+bob,30,10);
    } else if (s.id==='projects') {
      ctx.fillRect(-13,-86+bob,26,24);
      ctx.fillStyle='#0c1d32';ctx.fillRect(-8,-81+bob,16,4);ctx.fillRect(-8,-73+bob,16,4);
    } else {
      ctx.fillRect(-12,-84+bob,24,22);
      ctx.fillStyle='#0c1d32';ctx.fillRect(-7,-79+bob,14,4);ctx.fillRect(-7,-71+bob,14,4);
    }

    ctx.fillStyle=discoveredStation?'#67f5c2':'#ccefff';
    ctx.font='700 8px Orbitron, sans-serif';
    const label=s.id==='interests'?'INTERESTS & EXPERIENCE':s.title.toUpperCase();
    ctx.fillText(label,0,-18+bob);

    if (discoveredStation) {
      ctx.fillStyle='#67f5c2';
      ctx.fillRect(29,-110+bob,16,16);
      ctx.fillStyle='#092016';
      ctx.font='700 12px sans-serif';
      ctx.fillText('✓',37,-98+bob);
    }

    if (near && !dialogOpen) {
      ctx.fillStyle='rgba(4,16,28,.94)';
      ctx.fillRect(-70,-144+bob,140,22);
      ctx.strokeStyle='#54ddf5';
      ctx.strokeRect(-70,-144+bob,140,22);
      ctx.fillStyle='#dffaff';
      ctx.font='700 8px Orbitron, sans-serif';
      ctx.fillText('PRESS E TO INTERACT',0,-130+bob);
    }
    ctx.restore();
  }

  function drawCharacter(time) {
    const x=player.x-camera;
    const idle=running&&!dialogOpen?Math.sin(time*.004)*1:0;
    const y=player.y+idle;
    const speed=Math.hypot(player.vx,player.vy);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(player.tilt);
    ctx.scale(player.facing,1);
    const shutdownAlpha=suitShutdown>0?Math.max(.05,suitShutdown/1.8):1;
    const armorLightAlpha=Math.max(.08,suitEnergy/100)*shutdownAlpha;

    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for (const bx of [-15,15]) {
      const baseFlame=player.passiveDescent?5:(boostActive?28:10);
      const flame=baseFlame+Math.sin(time*.024+bx)*3+Math.min(16,speed*.08);
      const g=ctx.createRadialGradient(bx,-7,1,bx,-7+flame,flame);
      g.addColorStop(0,'#fff');
      g.addColorStop(.18,'#d9fbff');
      g.addColorStop(.48,'#54ddf5');
      g.addColorStop(1,'rgba(84,221,245,0)');
      ctx.fillStyle=g;
      ctx.beginPath();
      ctx.moveTo(bx-7,-8);
      ctx.quadraticCurveTo(bx,-8+flame,bx+7,-8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.globalAlpha=armorLightAlpha;
    if (armor.complete && armor.naturalWidth) {
      ctx.drawImage(armor,-32,-112,64,112);
    }
    ctx.globalAlpha=1;
    if(rechargeEffect>0) {
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.strokeStyle='#54ddf5';
      ctx.lineWidth=3;
      ctx.globalAlpha=rechargeEffect;
      ctx.beginPath();
      ctx.arc(0,-58,30+rechargeEffect*24,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    if(boostActive) {
      ctx.save();
      ctx.globalAlpha=.35;
      ctx.strokeStyle='#54ddf5';
      ctx.lineWidth=2;
      for(let i=-2;i<=2;i++) {
        ctx.beginPath();
        ctx.moveTo(-player.facing*(34+i*7),-80+i*14);
        ctx.lineTo(-player.facing*(82+i*12),-80+i*14);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCompanion(time) {
    const x=companion.x-camera;
    const y=companion.y;
    const idle=Math.round(Math.sin(companion.phase)*1);
    const moving=Math.abs(companion.vx)+Math.abs(companion.vy)>18;
    const legSwing=moving&&!companion.flying?Math.round(Math.sin(companion.phase)*3):0;

    ctx.save();
    ctx.translate(x,y);
    ctx.scale(companion.facing,1);

    if (companion.flying) {
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      for (const pawX of [-11,11]) {
        const flame=(boostActive?12:7)+Math.sin(time*.028+pawX)*3;
        const glow=ctx.createRadialGradient(pawX,-2,1,pawX,-2+flame,flame);
        glow.addColorStop(0,'#efffff');
        glow.addColorStop(.35,'#54ddf5');
        glow.addColorStop(1,'rgba(84,221,245,0)');
        ctx.fillStyle=glow;
        ctx.fillRect(pawX-5,-2,10,flame+4);
      }
      ctx.restore();
    }

    ctx.fillStyle='#101827';
    ctx.fillRect(-25,-30+idle,50,26);
    ctx.fillStyle='#9b2638';
    ctx.fillRect(-22,-28+idle,44,22);
    ctx.fillStyle='#d4af37';
    ctx.fillRect(-22,-28+idle,44,5);
    ctx.fillRect(-22,-10+idle,44,4);
    ctx.fillStyle='#54ddf5';
    ctx.fillRect(-17,-20+idle,5,5);
    ctx.fillRect(12,-20+idle,5,5);
    ctx.fillStyle='#b73b4c';
    ctx.fillRect(-18,-24+idle,36,3);

    ctx.fillStyle='#7d1f31';
    ctx.fillRect(-19,-8+idle,9,10+legSwing);
    ctx.fillRect(10,-8+idle,9,10-legSwing);
    ctx.fillStyle='#d4af37';
    ctx.fillRect(-20,2+idle+legSwing,11,4);
    ctx.fillRect(9,2+idle-legSwing,11,4);

    ctx.fillStyle='#caa374';
    ctx.fillRect(-15,-43+idle,30,18);
    ctx.fillStyle='#b99568';
    ctx.fillRect(-20,-38+idle,40,16);
    ctx.fillStyle='#d8b27d';
    ctx.fillRect(-18,-46+idle,36,10);
    ctx.fillRect(-24,-40+idle,12,12);
    ctx.fillRect(12,-40+idle,12,12);
    ctx.fillRect(-14,-50+idle,28,8);

    ctx.fillStyle='#b99568';
    ctx.fillRect(-10,-38+idle,20,13);
    ctx.fillStyle='#ead4ae';
    ctx.fillRect(-7,-34+idle,14,7);
    ctx.fillStyle='#1b1b24';
    ctx.fillRect(-11,-39+idle,4,4);
    ctx.fillRect(7,-39+idle,4,4);
    ctx.fillRect(-2,-29+idle,4,3);
    ctx.fillStyle='#54ddf5';
    ctx.fillRect(15,-27+idle,4,4);

    ctx.fillStyle='#d4af37';
    ctx.fillRect(-22,-30+idle,5,6);
    ctx.fillRect(17,-30+idle,5,6);
    ctx.fillStyle='#caa374';
    const tailLift=petting>0?Math.round(Math.sin(time*.018)*8):-2;
    ctx.fillRect(companion.facing>0?20: -28,-18+idle+tailLift,10,6);
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    particles.forEach(p => {
      const x=p.x-camera;
      const g=ctx.createRadialGradient(x,p.y,0,x,p.y,p.size*2.5);
      g.addColorStop(0,'#fff');
      g.addColorStop(.35,p.color || '#54ddf5');
      g.addColorStop(1,p.color ? 'rgba(212,175,55,0)' : 'rgba(84,221,245,0)');
      ctx.globalAlpha=Math.max(0,p.life);
      if(p.color==='#ff8fb5') {
        ctx.fillStyle='#ff8fb5';
        ctx.fillRect(x-4,p.y-3,4,4);ctx.fillRect(x,p.y-3,4,4);ctx.fillRect(x-2,p.y+1,4,4);
      } else {
        ctx.fillStyle=g;
        ctx.beginPath();
        ctx.arc(x,p.y,p.size*2.5,0,Math.PI*2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawProjectiles() {
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    projectiles.forEach(projectile => {
      const x=projectile.x-camera;
      const direction=Math.sign(projectile.vx)||1;
      const glow=ctx.createRadialGradient(x,projectile.y,1,x,projectile.y,18);
      glow.addColorStop(0,'#efffff');
      glow.addColorStop(.22,'#67f5c2');
      glow.addColorStop(.48,'#54ddf5');
      glow.addColorStop(1,'rgba(84,221,245,0)');
      ctx.fillStyle=glow;
      ctx.beginPath();
      ctx.arc(x,projectile.y,18,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#dffaff';
      ctx.fillRect(direction>0?x-12:x-8,projectile.y-3,20,6);
      ctx.fillStyle='#54ddf5';
      ctx.fillRect(direction>0?x-22:x+2,projectile.y-2,10,4);
    });
    ctx.restore();
  }

  function render(time) {
    drawSky(time);
    drawPlatform(time);
    stations.forEach(s => drawStation(s,time));
    drawSecretStation(time);
    drawParticles();
    drawProjectiles();
    drawCompanion(time);
    drawCharacter(time);
    if (completionPhase==='mechanical') {
      ctx.fillStyle='rgba(2,5,12,.28)';
      ctx.fillRect(0,0,W,H);
    }
    if (completionPhase==='completion' || completionPhase==='results') {
      const pulse=completionPhase==='completion' ? (Math.sin(performance.now*.012)+1)/2 : .12;
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.12+pulse*.16;
      ctx.fillStyle='#54ddf5';
      ctx.beginPath();
      ctx.arc(player.x-camera,player.y-72,64+pulse*50,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  function loop(time) {
    const dt=Math.min(.032,(time-last)/1000);
    last=time;
    update(dt);
    ctx.save();
    render(time);
    ctx.restore();
    requestAnimationFrame(loop);
  }

  updateProgress();
  launch?.classList.remove('hidden');
  requestAnimationFrame(loop);
})();
