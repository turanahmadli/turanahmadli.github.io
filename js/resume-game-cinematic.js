(() => {
  const canvas = document.querySelector('#resume-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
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
  const miniMapPlayer = document.querySelector('#mini-map-player');

  const WIDTH = 960;
  const HEIGHT = 540;
  const WORLD_WIDTH = 2400;
  const keys = Object.create(null);
  const unlocked = new Set();
  const particles = [];

  const armor = new Image(); armor.src = 'images/resume-armor-sprite.svg';
  const farCity = new Image(); farCity.src = 'images/city-skyline-far.svg';
  const nearCity = new Image(); nearCity.src = 'images/city-skyline-near.svg';

  const stations = [
    { id:'education', x:520, y:330, title:'Education', category:'ACADEMIC RECORD', short:'Education', icon:'EDU', content:'<p><strong>ADA University</strong></p><p>Engineering Student.</p><p>Additional academic details can be added when verified.</p>' },
    { id:'skills', x:1040, y:280, title:'Technical Skills', category:'CAPABILITY DATABASE', short:'Skills', icon:'SYS', content:'<ul><li>SolidWorks</li><li>Microsoft Office</li><li>Adobe Photoshop</li><li>Hardware and software systems</li></ul>' },
    { id:'projects', x:1560, y:330, title:'Projects', category:'MISSION ARCHIVE', short:'Projects', icon:'M03', content:'<ul><li><strong>Digital Logic Gates</strong> — 25% contribution</li><li><strong>Hour of Code</strong> — 50% contribution</li><li><strong>Robotics and Autonomous Navigation</strong> — 33.3% contribution</li></ul>' },
    { id:'interests', x:2080, y:280, title:'Interests and Experience', category:'INTEREST MATRIX', short:'Interests', icon:'EXP', content:'<p><strong>Interests:</strong> space technologies, satellite systems, automotive engineering, engineering innovation, sales, and negotiation.</p><p>Work-experience details have not been provided.</p>' }
  ];

  const player = { x:150, y:310, vx:0, vy:0, facing:1, tilt:0, radius:48 };
  let cameraX = 0;
  let activeStation = null;
  let running = false;
  let dialogOpen = false;
  let lastTime = performance.now();

  badgeRack.innerHTML = stations.map((station) => `<span class="badge" data-badge="${station.id}" title="${station.short}"><span>${station.icon}</span></span>`).join('');

  stations.forEach((station) => {
    const marker = document.querySelector(`[data-map="${station.id}"]`);
    if (marker) { marker.style.left = `${station.x / WORLD_WIDTH * 100}%`; }
  });

  function updateProgress() {
    const percent = unlocked.size * 25;
    progressText.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    stations.forEach((station) => {
      document.querySelector(`[data-badge="${station.id}"]`)?.classList.toggle('unlocked', unlocked.has(station.id));
      document.querySelector(`[data-map="${station.id}"]`)?.classList.toggle('discovered', unlocked.has(station.id));
    });
    if (percent === 100) {
      window.setTimeout(() => {
        completion.setAttribute('aria-hidden','false');
        window.JarvisAudio?.success();
      }, 500);
    }
  }

  function openStation(station) {
    if (dialogOpen) return;
    dialogOpen = true;
    activeStation = station;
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

  function resetGame() {
    unlocked.clear();
    player.x = 150; player.y = 310; player.vx = 0; player.vy = 0;
    cameraX = 0;
    completion.setAttribute('aria-hidden','true');
    badgeRack.querySelectorAll('.badge').forEach((badge) => badge.classList.remove('unlocked'));
    updateProgress();
  }

  function keyName(event) {
    if (event.key === 'ArrowUp') return 'w';
    if (event.key === 'ArrowDown') return 's';
    if (event.key === 'ArrowLeft') return 'a';
    if (event.key === 'ArrowRight') return 'd';
    return event.key.toLowerCase();
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (['w','a','s','d','e'].includes(name)) { event.preventDefault(); keys[name] = true; }
    if (event.key === 'Escape') closeDialog();
  });
  window.addEventListener('keyup', (event) => { keys[keyName(event)] = false; });

  document.querySelectorAll('[data-key]').forEach((button) => {
    const name = button.dataset.key;
    const start = (event) => { event.preventDefault(); keys[name] = true; };
    const end = (event) => { event.preventDefault(); keys[name] = false; };
    button.addEventListener('pointerdown', start);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointerleave', end);
    button.addEventListener('pointercancel', end);
  });

  launchButton?.addEventListener('click', () => { launch.classList.add('hidden'); running = true; window.JarvisAudio?.activation(); });
  restartButton?.addEventListener('click', resetGame);
  dialogClose?.addEventListener('click', closeDialog);

  function update(dt, time) {
    if (!running || dialogOpen) return;
    let dx = 0, dy = 0;
    if (keys.a) dx -= 1;
    if (keys.d) dx += 1;
    if (keys.w) dy -= 1;
    if (keys.s) dy += 1;

    if (dx || dy) {
      const length = Math.hypot(dx,dy); dx /= length; dy /= length;
      const acceleration = 8;
      player.vx += (dx * 220 - player.vx) * Math.min(1, dt * acceleration);
      player.vy += (dy * 220 - player.vy) * Math.min(1, dt * acceleration);
      if (dx) player.facing = dx > 0 ? 1 : -1;
      window.JarvisAudio?.thrusterStart();
    } else {
      player.vx *= Math.pow(.006,dt);
      player.vy *= Math.pow(.006,dt);
      window.JarvisAudio?.thrusterStop();
    }

    player.x = Math.max(65, Math.min(WORLD_WIDTH-65, player.x + player.vx*dt));
    player.y = Math.max(105, Math.min(430, player.y + player.vy*dt));
    player.tilt += ((player.vx/700) - player.tilt) * Math.min(1,dt*7);

    if (Math.abs(player.vx) > 20 || Math.abs(player.vy) > 20) {
      const count = Math.min(3,1+Math.floor(Math.abs(player.vx)/160));
      for(let i=0;i<count;i++) {
        particles.push({ x:player.x-player.facing*18+(Math.random()-0.5)*22, y:player.y+92+Math.random()*8, vx:-player.facing*(20+Math.random()*35)+(Math.random()-0.5)*18, vy:85+Math.random()*130, life:1, size:3+Math.random()*7 });
      }
    }

    particles.forEach((particle) => { particle.x += particle.vx*dt; particle.y += particle.vy*dt; particle.vy += 35*dt; particle.life -= dt*1.8; particle.size *= Math.pow(.985,dt*60); });
    while(particles.length && particles[particles.length-1].life <= 0) particles.pop();

    if (keys.e) {
      const nearby = stations.find((station) => Math.hypot(station.x-player.x, station.y-player.y)<105);
      if (nearby) openStation(nearby);
      keys.e=false;
    }

    activeStation = stations.find((station) => Math.hypot(station.x-player.x, station.y-player.y)<105) || null;
    prompt.textContent = activeStation ? `Press E — ${activeStation.title}` : '';
    prompt.classList.toggle('visible',Boolean(activeStation));

    const targetCamera = Math.max(0,Math.min(WORLD_WIDTH-WIDTH,player.x-WIDTH*.42));
    cameraX += (targetCamera-cameraX)*Math.min(1,dt*4.2);
    if(miniMapPlayer) miniMapPlayer.style.left = `${player.x/WORLD_WIDTH*100}%`;
  }

  function drawStars(time) {
    ctx.save();
    ctx.fillStyle='#020710';ctx.fillRect(0,0,WIDTH,HEIGHT);
    const sky=ctx.createLinearGradient(0,0,0,HEIGHT);
    sky.addColorStop(0,'#07162f'); sky.addColorStop(.55,'#091a31'); sky.addColorStop(1,'#02050b');
    ctx.fillStyle=sky;ctx.fillRect(0,0,WIDTH,HEIGHT);
    for(let i=0;i<70;i++) {
      const x=((i*137-(cameraX*.035)%WIDTH+WIDTH)%WIDTH);
      const y=28+(i*53)%250;
      const twinkle=.35+.45*Math.sin(time*.002+i);
      ctx.globalAlpha=Math.max(.08,twinkle);ctx.fillStyle=i%7?'#bdeeff':'#fff4bf';ctx.fillRect(x,y,i%11===0?2:1,i%11===0?2:1);
    }
    ctx.restore();
  }

  function drawImageLayer(image, speed, y, height) {
    if(!image.complete || !image.naturalWidth) return;
    const offset=-(cameraX*speed)%1920;
    for(let x=offset-1920;x<WIDTH+1920;x+=1920) ctx.drawImage(image,x,y,1920,height);
  }

  function drawFog(time) {
    ctx.save();
    for(let i=0;i<5;i++){
      const x=((i*260-cameraX*.05+time*.006*(i+1))%1200)-150;
      const gradient=ctx.createRadialGradient(x,430,20,x,430,180);
      gradient.addColorStop(0,'rgba(100,205,230,.07)');gradient.addColorStop(1,'rgba(100,205,230,0)');
      ctx.fillStyle=gradient;ctx.fillRect(x-180,250,360,260);
    }
    ctx.restore();
  }

  function stationIcon(station, time) {
    const colors={education:'#65dcff',skills:'#91aaff',projects:'#e2b64c',interests:'#9ef7cf'};
    ctx.save();ctx.translate(0,-106);
    ctx.strokeStyle=colors[station.id];ctx.fillStyle='rgba(86,220,255,.08)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(0,0,25+Math.sin(time*.004+station.x)*3,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,34,time*.001+station.x,.1+time*.001+station.x+Math.PI*1.2);ctx.stroke();
    ctx.rotate(Math.sin(time*.001)*.08);
    ctx.strokeStyle='#ccefff';ctx.fillStyle='rgba(12,30,48,.95)';
    if(station.id==='education'){
      ctx.beginPath();ctx.moveTo(-16,-8);ctx.lineTo(0,-16);ctx.lineTo(16,-8);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(-10,10);ctx.quadraticCurveTo(0,16,10,10);ctx.lineTo(10,-5);ctx.stroke();
    }else if(station.id==='skills'){
      ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.fillRect(8,-3,10,6);ctx.restore();}
    }else if(station.id==='projects'){
      ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(14,-5);ctx.lineTo(9,12);ctx.lineTo(-9,12);ctx.lineTo(-14,-5);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-9,12);ctx.lineTo(0,17);ctx.lineTo(9,12);ctx.stroke();
    }else{
      ctx.beginPath();ctx.ellipse(0,0,18,8,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,8,18,Math.PI/3,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }

  function drawStations(time) {
    stations.forEach((station) => {
      const x=station.x-cameraX;
      if(x<-100||x>WIDTH+100)return;
      const discovered=unlocked.has(station.id);
      ctx.save();ctx.translate(x,station.y);
      ctx.globalAlpha=.45+Math.sin(time*.003+station.x)*.12;
      ctx.fillStyle='rgba(86,220,255,.12)';ctx.beginPath();ctx.ellipse(0,74,44,10,0,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=1;
      ctx.strokeStyle=discovered?'#67f5c2':'#56dcff';ctx.fillStyle='rgba(6,17,31,.92)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(-40,54);ctx.lineTo(-28,34);ctx.lineTo(28,34);ctx.lineTo(40,54);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-24,34);ctx.lineTo(-14,-36);ctx.lineTo(14,-36);ctx.lineTo(24,34);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(86,220,255,.16)';ctx.fillRect(-20,6,40,22);
      ctx.font='600 9px Orbitron, sans-serif';ctx.textAlign='center';ctx.fillStyle='#a9edff';ctx.fillText(discovered?'DISCOVERED':station.icon,0,21);
      for(let i=0;i<4;i++){const a=time*.001+i*Math.PI/2;ctx.fillStyle=discovered?'#67f5c2':'#56dcff';ctx.beginPath();ctx.arc(Math.cos(a)*34,Math.sin(a)*34,2,0,Math.PI*2);ctx.fill();}
      stationIcon(station,time);
      ctx.restore();
    });
  }

  function drawThrusters(time) {
    ctx.save();
    particles.forEach((particle) => {
      const x=particle.x-cameraX;
      ctx.globalAlpha=Math.max(0,particle.life);
      const gradient=ctx.createRadialGradient(x,particle.y,0,x,particle.y,particle.size*3);
      gradient.addColorStop(0,'#efffff');gradient.addColorStop(.25,'#74dfff');gradient.addColorStop(1,'rgba(38,165,220,0)');
      ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,particle.y,particle.size*3,0,Math.PI*2);ctx.fill();
    });
    ctx.restore();
  }

  function drawCharacter(time) {
    const x=player.x-cameraX;
    const hover=Math.sin(time*.004)*4;
    const y=player.y+hover;
    ctx.save();ctx.translate(x,y);ctx.rotate(player.tilt);ctx.scale(player.facing,1);
    drawThrustersAtBoots(time); 

    if(armor.complete&&armor.naturalWidth) ctx.drawImage(armor,-72,-118,144,280);

    ctx.restore();
  }

  function drawThrustersAtBoots(time) {
    const speed=Math.hypot(player.vx,player.vy);
    ctx.save();
    for(const offset of [-42,42]){
      const flame=18+Math.sin(time*.018+offset)*8+Math.min(22,speed*.08);
      const gradient=ctx.createRadialGradient(offset,84,2,offset,84+flame*.6,flame);
      gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.18,'#aef4ff');gradient.addColorStop(.48,'#52cfff');gradient.addColorStop(1,'rgba(30,155,215,0)');
      ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(offset-12,82);ctx.quadraticCurveTo(offset,82+flame,offset+12,82);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(120,220,255,.55)';ctx.beginPath();ctx.ellipse(offset,82+flame*.48,12,flame*.36,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }

  function render(time) {
    drawStars(time);
    drawImageLayer(farCity,.10,95,445);
    drawImageLayer(nearCity,.22,105,435);
    drawFog(time);
    ctx.fillStyle='rgba(3,7,13,.72)';ctx.fillRect(0,440,WIDTH,100);
    ctx.strokeStyle='rgba(86,220,255,.12)';ctx.beginPath();ctx.moveTo(0,440);ctx.lineTo(WIDTH,440);ctx.stroke();
    drawStations(time);
    drawThrusters(time);
    drawCharacter(time);
  }

  function loop(time) {
    const dt=Math.min(.032,(time-lastTime)/1000);
    lastTime=time;
    update(dt,time);
    ctx.save();render(time);ctx.restore();
    requestAnimationFrame(loop);
  }

  updateProgress();
  launch.classList.remove('hidden');
  requestAnimationFrame(loop);
})();