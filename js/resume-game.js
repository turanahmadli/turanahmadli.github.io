(() => {
  const canvas = document.querySelector('#resume-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  const W = 960, H = 540, WORLD = 3000, PLATFORM_Y = 430;
  const keys = Object.create(null);
  const unlocked = new Set();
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

  const armor = new Image();
  armor.src = 'images/pixel-hero.svg';
  const stations = [
    {
      id:'education', x:560, title:'Education', category:'ACADEMIC RECORD', icon:'EDU',
      content:`<h3>ADA University</h3>
        <p><strong>Degree:</strong> Bachelor of Science in Electrical and Electronics Engineering (BSEEE).</p>
        <p><strong>Verified course:</strong> SITE 1101 — Principles of Information Systems.</p>
        <p>The academic profile documents an engineering background with an emphasis on understanding how hardware and software work together in practical systems.</p>
        <h3>Academic areas</h3>
        <ul><li>Engineering fundamentals and technical problem-solving.</li><li>Digital logic, electronic circuits, Boolean logic, and circuit testing.</li><li>Programming concepts, algorithms, sensors, and conditional navigation.</li><li>Team-based engineering implementation and laboratory testing.</li></ul>
        <h3>Academic projects</h3>
        <p>Engineering work includes the Digital Logic Gates, Hour of Code, and Robotics and Autonomous Navigation projects documented in this archive.</p>`
    },
    {
      id:'skills', x:1180, title:'Technical Skills', category:'CAPABILITY DATABASE', icon:'SYS',
      content:`<h3>SolidWorks</h3><p>Used for 3D design and engineering modelling. It provides practical experience with creating technical models and visualising engineering components.</p>
        <h3>Microsoft Office</h3><p>Used for productivity, document preparation, presentations, reports, and organizing project information.</p>
        <h3>Adobe Photoshop</h3><p>Used for digital image editing and graphic preparation, including visual materials for presentations and project work.</p>
        <h3>Hardware and software systems</h3><p>The portfolio records an engineering interest in how hardware and software interact to create practical and innovative systems.</p>
        <h3>Programming and robotics experience</h3><p>Project work includes introducing programming concepts and algorithms during a 40-minute class, plus developing, modifying, and testing robot navigation code using reflected-light measurements and motor control.</p>
        <h3>Web development</h3><p>This portfolio uses HTML, CSS, JavaScript, and Git/GitHub. AI-assisted tools supported planning, implementation, debugging, and testing; final decisions and verified content remained under my review.</p>
        <h3>Practical applications documented</h3><ul><li>Digital circuit design and electronic testing.</li><li>Presentation design and guided coding exercises.</li><li>Sensor-based navigation, debugging, and engineering problem-solving.</li></ul>`
    },
    {
      id:'projects', x:1810, title:'Projects', category:'MISSION ARCHIVE', icon:'M03',
      content:`<div class="project-record">
          <img src="images/project1.png" alt="Digital Logic Gates project circuit">
          <div><h3>Digital Logic Gates</h3><p><strong>Overview:</strong> Designed, built, and tested digital logic gate circuits covering NOT, AND, OR, and XOR gates through Boolean logic and practical electronic circuit work.</p><p><strong>Personal contribution — 25%:</strong> Designed and built the NOT, AND, and OR gate circuits, connected the electronic components, and tested their functionality.</p><p><strong>Technologies:</strong> Digital logic gates, electronic circuits, Boolean logic, and circuit testing.</p><p><strong>Skills developed:</strong> Circuit design, practical problem-solving, electronic testing, and team collaboration.</p><p><strong>Team note:</strong> Collaborated with Group 43 on the bonus XOR gate project.</p><p><a href="https://youtu.be/lxGVRgjH0dI" target="_blank" rel="noopener noreferrer">Watch Project Video ↗</a></p></div>
        </div>
        <div class="project-record">
          <img src="images/project2.png" alt="Hour of Code session at Kaspi Lyceum">
          <div><h3>Hour of Code</h3><p><strong>Overview:</strong> Organized a 40-minute Hour of Code session at Kaspi Lyceum on December 2, 2026 for 14 fifth-grade students, introducing programming concepts and practical coding exercises.</p><p><strong>Personal contribution — 50%:</strong> Designed the ADA University presentation, prepared visual materials, explained programming concepts and algorithms, and guided students through practical coding exercises.</p><p><strong>Technologies:</strong> Bug Arena, algorithms, digital presentations, and interactive coding.</p><p><strong>Skills developed:</strong> Public speaking, teaching and communication, presentation design, and teamwork.</p><p><a href="https://youtu.be/Rj4dnbOZJig" target="_blank" rel="noopener noreferrer">Watch Project Video ↗</a> · <a href="https://kaspiliseyi.edu.az/az/news/mektebliler-ucun-hour-of-code-sessiyasi-916" target="_blank" rel="noopener noreferrer">Official Publication ↗</a></p></div>
        </div>
        <div class="project-record">
          <img src="images/project3.png" alt="Robotics autonomous navigation project">
          <div><h3>Robotics and Autonomous Navigation</h3><p><strong>Overview:</strong> Programmed a robot to navigate a predefined path using reflected-light intensity measurements and motor control, testing movement, turns, and conditional navigation in laboratory sessions.</p><p><strong>Personal contribution — 33.3%:</strong> Contributed to developing, implementing, modifying, and testing navigation code and helped troubleshoot movement and turning problems.</p><p><strong>Technical approach:</strong> Reflected-light detection used the color sensor to read environmental intensity, while motor commands controlled movement and turning. Conditional statements and continuous loops directed the navigation behavior.</p><p><strong>Laboratory difficulties:</strong> Equipment and connectivity issues were encountered and addressed through continued implementation and troubleshooting.</p><p><strong>Completed result:</strong> The team successfully recorded the robot navigating the simple path. No verified evidence in the existing record confirms completion of an additional Complex Path objective.</p><p><strong>Technologies:</strong> Robot programming, color sensors, reflected light, motor control, conditional statements, and continuous loops.</p><p><strong>Skills developed:</strong> Robotics programming, debugging, sensor-based navigation, and engineering problem-solving.</p><p><a href="https://youtu.be/RryWq4FS3So" target="_blank" rel="noopener noreferrer">Watch Project Video ↗</a></p></div>
        </div>`
    },
    {
      id:'interests', x:2440, title:'Interests and Experience', category:'INTEREST MATRIX', icon:'EXP',
      content:`<h3>Focus areas</h3><ul><li>Space technologies.</li><li>Satellite systems.</li><li>Automotive engineering.</li><li>Engineering innovation.</li><li>Sales and negotiation.</li></ul>
        <h3>Relevant activities and experience</h3><p>Organized and participated in the Hour of Code session for fifth-grade students, explaining programming concepts and guiding practical exercises.</p>
        <p>Collaborated on digital logic and electronics circuit work, including circuit design and testing.</p>
        <p>Contributed to robotics laboratory work involving sensor-based movement, debugging, and navigation code.</p>
        <h3>Engineering direction</h3><p>The website describes strong curiosity about how hardware and software work together to create practical and innovative systems, especially in future-focused engineering fields.</p>
        <p>No additional work experience or qualifications are claimed beyond the activities documented above.</p>`
    }
  ];

  const player = { x:170, y:PLATFORM_Y, vx:0, vy:0, facing:1, tilt:0 };
  let camera = 0, running = false, dialogOpen = false, last = performance.now();

  const icons = { education:'EDU', skills:'SYS', projects:'M03', interests:'EXP' };
  badgeRack.innerHTML = '<span class="station-counter" id="station-counter-inline">0 / 4 STATIONS</span>' + stations.map(s =>
    `<span class="badge" data-badge="${s.id}" title="${s.title}"><span class="badge-hex"><span class="badge-state">LOCK</span><span class="badge-icon">${icons[s.id]}</span></span><span class="badge-label">${s.title.replace('Technical ','').replace(' and Experience','')}</span></span>`
  ).join('');

  stations.forEach(s => {
    const marker = document.querySelector(`[data-map="${s.id}"]`);
    if (marker) marker.style.left = `${s.x / WORLD * 100}%`;
  });

  function updateProgress() {
    const percent = unlocked.size * 25;
    progressText.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    const counter = document.querySelector('#station-counter-inline');
    if (counter) counter.textContent = `${unlocked.size} / 4 STATIONS`;
    stations.forEach(s => {
      const badge = document.querySelector(`[data-badge="${s.id}"]`);
      badge?.classList.toggle('unlocked', unlocked.has(s.id));
      const state = badge?.querySelector('.badge-state');
      if (state) state.textContent = unlocked.has(s.id) ? '✓' : 'LOCK';
      document.querySelector(`[data-map="${s.id}"]`)?.classList.toggle('discovered', unlocked.has(s.id));
    });
    if (percent === 100) setTimeout(() => {
      completion.setAttribute('aria-hidden','false');
      window.JarvisAudio?.success();
    }, 500);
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
    if (!unlocked.has(station.id)) {
      unlocked.add(station.id);
      updateProgress();
      window.JarvisAudio?.achievement();
    }
  }

  function closeDialog() {
    dialogOpen = false;
    dialog.classList.remove('open');
    dialog.setAttribute('aria-hidden','true');
  }

  function reset() {
    unlocked.clear();
    Object.assign(player,{x:170,y:PLATFORM_Y,vx:0,vy:0,facing:1,tilt:0});
    camera = 0;
    particles.length = 0;
    completion.setAttribute('aria-hidden','true');
    updateProgress();
  }

  function keyName(e) {
    if (e.key === 'ArrowUp') return 'w';
    if (e.key === 'ArrowDown') return 's';
    if (e.key === 'ArrowLeft') return 'a';
    if (e.key === 'ArrowRight') return 'd';
    return e.key.toLowerCase();
  }

  window.addEventListener('keydown', e => {
    const k = keyName(e);
    if (['w','a','s','d','e'].includes(k)) { e.preventDefault(); keys[k] = true; }
    if (e.key === 'Escape') closeDialog();
  });
  window.addEventListener('keyup', e => { keys[keyName(e)] = false; });

  document.querySelectorAll('[data-key]').forEach(button => {
    const k = button.dataset.key;
    const down = e => { e.preventDefault(); keys[k] = true; };
    const up = e => { e.preventDefault(); keys[k] = false; };
    button.addEventListener('pointerdown',down);
    button.addEventListener('pointerup',up);
    button.addEventListener('pointerleave',up);
    button.addEventListener('pointercancel',up);
  });

  launchButton?.addEventListener('click', () => {
    launch.classList.add('hidden');
    running = true;
    window.JarvisAudio?.activation();
  });
  restartButton?.addEventListener('click', reset);
  restartTop?.addEventListener('click', reset);
  dialogClose?.addEventListener('click', closeDialog);
  fullscreen?.addEventListener('click', () => {
    if (!document.fullscreenElement) questShell?.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  function update(dt) {
    if (!running || dialogOpen) return;
    let dx = 0, dy = 0;
    if (keys.a) dx--;
    if (keys.d) dx++;
    if (keys.w) dy--;
    if (keys.s) dy++;
    if (dx || dy) {
      const l = Math.hypot(dx,dy);
      dx /= l; dy /= l;
      player.vx += (dx * 220 - player.vx) * Math.min(1,dt * 8);
      player.vy += (dy * 170 - player.vy) * Math.min(1,dt * 8);
      if (dx) player.facing = dx > 0 ? 1 : -1;
      window.JarvisAudio?.thrusterStart();
    } else {
      player.vx *= Math.pow(.004,dt);
      player.vy *= Math.pow(.004,dt);
      window.JarvisAudio?.thrusterStop();
    }
    player.x = Math.max(70,Math.min(WORLD-70,player.x + player.vx * dt));
    player.y = Math.max(205,Math.min(PLATFORM_Y,player.y + player.vy * dt));
    player.tilt += ((player.vx / 900) - player.tilt) * Math.min(1,dt * 7);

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

    if (keys.e) {
      const near = stations.find(s => Math.hypot(s.x-player.x,PLATFORM_Y-60-player.y)<125);
      if (near) openStation(near);
      keys.e = false;
    }
    const near = stations.find(s => Math.hypot(s.x-player.x,PLATFORM_Y-60-player.y)<125);
    prompt.textContent = '';
    prompt.classList.remove('visible');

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

  function drawStation(s,time) {
    const x=s.x-camera;
    if (x<-180 || x>W+180) return;
    const discovered=unlocked.has(s.id);
    const near=Math.abs(s.x-player.x)<125;
    ctx.save();
    ctx.translate(x,PLATFORM_Y);

    if (near || discovered) {
      ctx.fillStyle=discovered?'rgba(103,245,194,.12)':'rgba(84,221,245,.12)';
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
    ctx.fillStyle=discovered?'#67f5c2':'#54ddf5';
    ctx.fillRect(-44,-104+bob,88,3);
    ctx.fillRect(-44,-31+bob,88,3);
    ctx.fillRect(-44,-104+bob,3,76);
    ctx.fillRect(41,-104+bob,3,76);

    ctx.fillStyle=discovered?'#15362f':'#0c1d32';
    ctx.fillRect(-38,-98+bob,76,60);
    ctx.strokeStyle=discovered?'#67f5c2':'#9bdff0';
    ctx.lineWidth=2;

    ctx.fillStyle=discovered?'#67f5c2':'#54ddf5';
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

    ctx.fillStyle=discovered?'#67f5c2':'#ccefff';
    ctx.font='700 8px Orbitron, sans-serif';
    const label=s.id==='interests'?'INTERESTS & EXPERIENCE':s.title.toUpperCase();
    ctx.fillText(label,0,-18+bob);

    if (discovered) {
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

    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for (const bx of [-15,15]) {
      const flame=10+Math.sin(time*.024+bx)*3+Math.min(12,speed*.06);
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

    if (armor.complete && armor.naturalWidth) {
      ctx.drawImage(armor,-32,-112,64,112);
    }
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    particles.forEach(p => {
      const x=p.x-camera;
      const g=ctx.createRadialGradient(x,p.y,0,x,p.y,p.size*2.5);
      g.addColorStop(0,'#fff');
      g.addColorStop(.35,'#54ddf5');
      g.addColorStop(1,'rgba(84,221,245,0)');
      ctx.globalAlpha=Math.max(0,p.life);
      ctx.fillStyle=g;
      ctx.beginPath();
      ctx.arc(x,p.y,p.size*2.5,0,Math.PI*2);
      ctx.fill();
    });
    ctx.restore();
  }

  function render(time) {
    drawSky(time);
    drawPlatform(time);
    stations.forEach(s => drawStation(s,time));
    drawParticles();
    drawCharacter(time);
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
