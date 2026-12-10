(() => {
  const canvas = document.querySelector('#resume-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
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

  const WIDTH = 960;
  const HEIGHT = 540;
  const WORLD_WIDTH = 2400;
  const keys = Object.create(null);
  const face = new Image();
  face.src = 'images/face-side.png.jpeg';

  const stations = [
    { id:'education', x:520, y:330, title:'Education', category:'EDUCATION STATION', short:'Education', content:'<p><strong>ADA University</strong></p><p>Engineering Student.</p><p>Additional academic details can be added when provided.</p>' },
    { id:'skills', x:1040, y:280, title:'Technical Skills', category:'TECHNICAL SKILLS STATION', short:'Skills', content:'<ul><li>SolidWorks</li><li>Microsoft Office</li><li>Adobe Photoshop</li><li>Hardware and software systems</li></ul>' },
    { id:'projects', x:1560, y:330, title:'Projects', category:'PROJECTS STATION', short:'Projects', content:'<ul><li><strong>Project 1</strong> — details available in Mission Archive</li><li><strong>Hour of Code</strong> — details available in Mission Archive</li><li><strong>Robotics</strong> — details available in Mission Archive</li></ul>' },
    { id:'interests', x:2080, y:280, title:'Interests and Experience', category:'INTERESTS AND EXPERIENCE STATION', short:'Interests', content:'<p>Interests: space technologies, satellite systems, automotive engineering, engineering innovation, sales, and negotiation.</p><p>Work-experience details have not been provided.</p>' }
  ];

  const player = { x:150, y:310, vx:0, vy:0, facing:1, radius:38 };
  let cameraX = 0;
  let unlocked = new Set();
  let activeStation = null;
  let lastTime = performance.now();
  let running = false;
  let dialogOpen = false;

  badgeRack.innerHTML = stations.map((station) => `<span class="badge" data-badge="${station.id}" title="${station.short}">${station.short.slice(0,2).toUpperCase()}</span>`).join('');

  function updateProgress() {
    const progress = unlocked.size * 25;
    progressText.textContent = `${progress}%`;
    progressBar.style.width = `${progress}%`;
    stations.forEach((station) => {
      const badge = badgeRack.querySelector(`[data-badge="${station.id}"]`);
      if (badge && unlocked.has(station.id)) badge.classList.add('unlocked');
    });
    if (progress === 100) {
      window.setTimeout(() => {
        completion.setAttribute('aria-hidden', 'false');
        window.JarvisAudio?.success();
      }, 450);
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
    dialog.setAttribute('aria-hidden', 'false');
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
    dialog.setAttribute('aria-hidden', 'true');
  }

  function resetGame() {
    player.x = 150;
    player.y = 310;
    player.vx = 0;
    player.vy = 0;
    cameraX = 0;
    unlocked = new Set();
    completion.setAttribute('aria-hidden', 'true');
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
    if (['w','a','s','d','e'].includes(name)) {
      event.preventEvent?.();
      event.preventDefault();
      keys[name] = true;
    }
    if (event.key === 'Escape') closeDialog();
  });

  window.addEventListener('keyup', (event) => {
    keys[keyName(event)] = false;
  });

  document.querySelectorAll('[data-key]').forEach((button) => {
    const name = button.dataset.key;
    const start = (event) => { event.preventDefault(); keys[name] = true; };
    const end = (event) => { event.preventDefault(); keys[name] = false; };
    button.addEventListener('pointerdown', start);
    button.addEventListener('pointerup', end);
    button.addEventListener('pointerleave', end);
    button.addEventListener('pointercancel', end);
  });

  launchButton?.addEventListener('click', () => {
    launch.classList.add('hidden');
    running = true;
    window.JarvisAudio?.activation();
  });
  restartButton?.addEventListener('click', () => resetGame());
  dialogClose?.addEventListener('click', closeDialog);

  function update(dt) {
    if (!running || dialogOpen) return;
    const speed = 210;
    let dx = 0;
    let dy = 0;
    if (keys.a) dx -= 1;
    if (keys.d) dx += 1;
    if (keys.w) dy -= 1;
    if (keys.s) dy += 1;
    if (dx || dy) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
      player.vx += (dx * speed - player.vx) * Math.min(1, dt * 7);
      player.vy += (dy * speed - player.vy) * Math.min(1, dt * 7);
      if (dx) player.facing = dx > 0 ? 1 : -1;
      window.JarvisAudio?.thrusterStart();
    } else {
      player.vx *= Math.pow(.001, dt);
      player.vy *= Math.pow(.001, dt);
      window.JarvisAudio?.thrusterStop();
    }

    player.x = Math.max(55, Math.min(WORLD_WIDTH - 55, player.x + player.vx * dt));
    player.y = Math.max(120, Math.min(430, player.y + player.vy * dt));

    if (keys.e) {
      const nearby = stations.find((station) => Math.abs(station.x - player.x) < 92 && Math.abs(station.y - player.y) < 110);
      if (nearby) openStation(nearby);
      keys.e = false;
    }

    const nearby = stations.find((station) => Math.abs(station.x - player.x) < 92 && Math.abs(station.y - player.y) < 110);
    activeStation = nearby || null;
    prompt.textContent = nearby ? 'Press E to interact' : '';
    prompt.classList.toggle('visible', Boolean(nearby));

    const targetCamera = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, player.x - WIDTH * .42));
    cameraX += (targetCamera - cameraX) * Math.min(1, dt * 4.5);
  }

  function drawCity() {
    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, '#07152b');
    gradient.addColorStop(.68, '#09182a');
    gradient.addColorStop(1, '#02040a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = 'rgba(86,220,255,.45)';
    for (let i=0;i<38;i++) {
      const x=((i*173 - cameraX*.12)%1200+1200)%1200-120;
      const y=55+(i*37)%180;
      ctx.fillRect(x,y,1,1);
    }

    for (let layer=0; layer<2; layer++) {
      const speed = layer === 0 ? .18 : .32;
      const baseY = layer === 0 ? 390 : 420;
      for (let i=-2;i<12;i++) {
        const w=100+(i*31%70+70)%70;
        const h=110+(i*47%150+150)%150;
        const x=i*145 - (cameraX*speed)%145;
        ctx.fillStyle=layer===0?'#09162a':'#0c1d35';
        ctx.fillRect(x,baseY-h,w,h);
        ctx.strokeStyle='rgba(86,220,255,.16)';
        ctx.strokeRect(x,baseY-h,w,h);
        ctx.fillStyle='rgba(86,220,255,.42)';
        for(let wx=x+12;wx<x+w-8;wx+=24){ for(let wy=baseY-h+18;wy<baseY-10;wy+=28){ if((wx+wy+i)%3<2)ctx.fillRect(wx,wy,8,2); }}
      }
    }

    ctx.fillStyle = 'rgba(86,220,255,.04)';
    ctx.fillRect(0,470,WIDTH,70);
  }

  function drawStation(station) {
    const x = station.x - cameraX;
    const pulse = 1 + Math.sin(performance.now()/500)*.05;
    ctx.save();
    ctx.translate(x,station.y);
    ctx.fillStyle = unlocked.has(station.id)?'rgba(86,220,255,.22)':'rgba(13,28,50,.95)';
    ctx.strokeStyle = unlocked.has(station.id)?'#56dcff':'#1a7893';
    ctx.lineWidth = 2;
    ctx.fillRect(-24,-54,48,54);
    ctx.strokeRect(-24,-54,48,54);
    ctx.beginPath();
    ctx.arc(0,-82,24*pulse,0,Math.PI*2);
    ctx.fillStyle='rgba(86,220,255,.10)';
    ctx.fill();
    ctx.strokeStyle='#56dcff';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24,-54);ctx.lineTo(-8,-82);ctx.lineTo(8,-82);ctx.lineTo(24,-54);ctx.closePath();
    ctx.stroke();
    ctx.font='10px Orbitron, sans-serif';
    ctx.textAlign='center';
    ctx.fillStyle='#a9edff';
    ctx.fillText(station.short.toUpperCase(),0,18);
    ctx.restore();
  }

  function drawCharacter(time) {
    const x = player.x - cameraX;
    const y = player.y + Math.sin(time/180)*3;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(player.facing,1);

    ctx.globalAlpha=.7;
    for(let i=0;i<5;i++){
      const len=25+i*8+Math.sin(time/55+i)*5;
      ctx.strokeStyle=i%2?'#56dcff':'#197eaa';
      ctx.lineWidth=3-i*.35;
      ctx.beginPath();ctx.moveTo(-18,38+i*2);ctx.quadraticCurveTo(-42,54+i*5,-32-len,82+i*8);ctx.stroke();
    }
    ctx.globalAlpha=1;

    ctx.fillStyle='#7b1d16';
    ctx.beginPath();ctx.moveTo(-36,2);ctx.lineTo(-22,-20);ctx.lineTo(-8,-14);ctx.lineTo(-12,38);ctx.lineTo(-34,32);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c83a20';
    ctx.beginPath();ctx.moveTo(-8,-22);ctx.lineTo(22,-16);ctx.lineTo(34,20);ctx.lineTo(18,42);ctx.lineTo(-18,38);ctx.lineTo(-28,-5);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#e2b94d';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(-22,-10);ctx.lineTo(-36,24);ctx.moveTo(22,-8);ctx.lineTo(34,24);ctx.stroke();

    ctx.fillStyle='#8f2418';ctx.fillRect(-24,12,48,28);
    ctx.fillStyle='#e2b94d';ctx.fillRect(-10,-8,20,18);
    ctx.beginPath();ctx.arc(0,1,10,0,Math.PI*2);ctx.fillStyle='#56dcff';ctx.fill();ctx.strokeStyle='#bff4ff';ctx.lineWidth=2;ctx.stroke();

    ctx.fillStyle='#8f2418';ctx.beginPath();ctx.moveTo(-18,-18);ctx.quadraticCurveTo(-26,-62,0,-68);ctx.quadraticCurveTo(26,-62,18,-18);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#d3ad47';ctx.lineWidth=4;ctx.stroke();

    const hx=2, hy=-44, hw=38, hh=48;
    ctx.save();
    ctx.beginPath();ctx.ellipse(hx,hy,hw*.44,hh*.48,0,0,Math.PI*2);ctx.clip();
    if(face.complete && face.naturalWidth){
      ctx.drawImage(face,hx-hw*.55,hy-hh*.58,hw*1.1,hh*1.16);
    } else {
      ctx.fillStyle='#b98968';ctx.fillRect(hx-hw*.45,hy-hh*.48,hw*.9,hh*.96);
    }
    ctx.restore();

    ctx.strokeStyle='#d3ad47';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(-20,-18);ctx.quadraticCurveTo(-28,-53,-8,-68);ctx.moveTo(20,-18);ctx.quadraticCurveTo(28,-53,8,-68);ctx.stroke();
    ctx.restore();
  }

  function render(time) {
    drawCity();
    stations.forEach(drawStation);
    drawCharacter(time);
    requestAnimationFrame(loop);
  }

  function loop(time) {
    const dt=Math.min(.032,(time-lastTime)/1000);
    lastTime=time;
    update(dt);
    render(time);
  }

  updateProgress();
  launch.classList.remove('hidden');
  requestAnimationFrame(loop);
})();