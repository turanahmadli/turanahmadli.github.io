(() => {
  const canvas = document.querySelector('#resume-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha:false });
  const progressText=document.querySelector('#quest-progress-text'), progressBar=document.querySelector('#quest-progress-bar');
  const badgeRack=document.querySelector('#badge-rack'), prompt=document.querySelector('#interaction-prompt');
  const dialog=document.querySelector('#station-dialog'), dialogTitle=document.querySelector('#dialog-title'), dialogCategory=document.querySelector('#dialog-category'), dialogContent=document.querySelector('#dialog-content'), dialogClose=document.querySelector('#dialog-close');
  const launch=document.querySelector('#game-launch'), launchButton=document.querySelector('#launch-game'), completion=document.querySelector('#mission-complete'), restartButton=document.querySelector('#restart-game');
  const miniMapPlayer=document.querySelector('#mini-map-player'), fullscreen=document.querySelector('#fullscreen-game'), questShell=document.querySelector('.quest-shell');

  const W=960,H=540,WORLD=2400,keys={};
  const armor=new Image();armor.src='images/premium-armor-character.svg';
  const city=new Image();city.src='images/cinematic-red-city.svg';
  const particles=[];const unlocked=new Set();
  const player={x:150,y:300,vx:0,vy:0,facing:1,tilt:0};
  let camera=0,dialogOpen=false,running=false,last=performance.now();

  const stations=[
    {id:'education',x:520,y:330,title:'Education',category:'ACADEMIC RECORD',icon:'EDU',label:'Education',content:'<p><strong>ADA University</strong></p><p>Engineering Student.</p><p>Verified academic details include education at ADA University.</p>'},
    {id:'skills',x:1040,y:280,title:'Technical Skills',category:'CAPABILITY DATABASE',icon:'SYS',label:'Skills',content:'<ul><li>SolidWorks</li><li>Microsoft Office</li><li>Adobe Photoshop</li><li>Hardware and software systems</li></ul>'},
    {id:'projects',x:1560,y:330,title:'Projects',category:'MISSION ARCHIVE',icon:'M03',label:'Projects',content:'<ul><li><strong>Digital Logic Gates</strong> — 25% contribution</li><li><strong>Hour of Code</strong> — 50% contribution</li><li><strong>Robotics and Autonomous Navigation</strong> — 33.3% contribution</li></ul>'},
    {id:'interests',x:2080,y:280,title:'Interests and Experience',category:'INTEREST MATRIX',icon:'EXP',label:'Interests',content:'<p><strong>Interests:</strong> space technologies, satellite systems, automotive engineering, engineering innovation, sales, and negotiation.</p><p>Work-experience details have not been provided.</p>'}
  ];

  badgeRack.innerHTML=stations.map(s=>`<span class="badge" data-badge="${s.id}" title="${s.label}"><span>${s.icon}</span></span>`).join('');
  stations.forEach(s=>{const m=document.querySelector(`[data-map="${s.id}"]`);if(m)m.style.left=`${s.x/WORLD*100}%`;});

  function updateProgress(){
    const percent=unlocked.size*25;
    progressText.textContent=`${percent}%`;progressBar.style.width=`${percent}%`;
    stations.forEach(s=>{document.querySelector(`[data-badge="${s.id}"]`)?.classList.toggle('unlocked',unlocked.has(s.id));document.querySelector(`[data-map="${s.id}"]`)?.classList.toggle('discovered',unlocked.has(s.id));});
    if(percent===100)setTimeout(()=>{completion.setAttribute('aria-hidden','false');window.JarvisAudio?.success();},500);
  }

  function openStation(s){
    if(dialogOpen)return;dialogOpen=true;
    dialogCategory.textContent=s.category;dialogTitle.textContent=s.title;dialogContent.innerHTML=s.content;
    dialog.classList.add('open');dialog.setAttribute('aria-hidden','false');window.JarvisAudio?.hologram();
    if(!unlocked.has(s.id)){unlocked.add(s.id);updateProgress();window.JarvisAudio?.achievement();}
  }
  function closeDialog(){dialogOpen=false;dialog.classList.remove('open');dialog.setAttribute('aria-hidden','true');}
  function reset(){unlocked.clear();Object.assign(player,{x:150,y:300,vx:0,vy:0,facing:1,tilt:0});camera=0;completion.setAttribute('aria-hidden','true');badgeRack.querySelectorAll('.badge').forEach(b=>b.classList.remove('unlocked'));updateProgress();}

  function keyName(e){if(e.key==='ArrowUp')return'w';if(e.key==='ArrowDown')return's';if(e.key==='ArrowLeft')return'a';if(e.key==='ArrowRight')return'd';return e.key.toLowerCase();}
  window.addEventListener('keydown',e=>{const k=keyName(e);if(['w','a','s','d','e'].includes(k)){e.preventDefault();keys[k]=true;}if(e.key==='Escape')closeDialog();});
  window.addEventListener('keyup',e=>{keys[keyName(e)]=false;});
  document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true};const up=e=>{e.preventDefault();keys[k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);});

  launchButton?.addEventListener('click',()=>{launch.classList.add('hidden');running=true;window.JarvisAudio?.activation();});
  restartButton?.addEventListener('click',reset);dialogClose?.addEventListener('click',closeDialog);
  fullscreen?.addEventListener('click',()=>{if(!document.fullscreenElement)questShell?.requestFullscreen?.();else document.exitFullscreen?.();});

  function update(dt,time){
    if(!running||dialogOpen)return;
    let dx=0,dy=0;if(keys.a)dx--;if(keys.d)dx++;if(keys.w)dy--;if(keys.s)dy++;
    if(dx||dy){const l=Math.hypot(dx,dy);dx/=l;dy/=l;player.vx+=(dx*220-player.vx)*Math.min(1,dt*8);player.vy+=(dy*220-player.vy)*Math.min(1,dt*8);if(dx)player.facing=dx>0?1:-1;window.JarvisAudio?.thrusterStart();}
    else{player.vx*=Math.pow(.004,dt);player.vy*=Math.pow(.004,dt);window.JarvisAudio?.thrusterStop();}
    player.x=Math.max(70,Math.min(WORLD-70,player.x+player.vx*dt));player.y=Math.max(105,Math.min(430,player.y+player.vy*dt));
    player.tilt+=(player.vx/800-player.tilt)*Math.min(1,dt*7);

    if(Math.abs(player.vx)>20||Math.abs(player.vy)>20){for(let i=0;i<3;i++)particles.push({x:player.x-player.facing*16+(Math.random()-0.5)*20,y:player.y+100,vx:-player.facing*(25+Math.random()*45)+(Math.random()-0.5)*15,vy:70+Math.random()*120,life:1,size:3+Math.random()*7});}
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=28*dt;p.life-=dt*1.7;p.size*=Math.pow(.985,dt*60);});

    if(keys.e){const nearby=stations.find(s=>Math.hypot(s.x-player.x,s.y-player.y)<105);if(nearby)openStation(nearby);keys.e=false;}
    const near=stations.find(s=>Math.hypot(s.x-player.x,s.y-player.y)<105);prompt.textContent=near?`Press E — ${near.title}`:'';prompt.classList.toggle('visible',Boolean(near));
    const target=Math.max(0,Math.min(WORLD-W,player.x-W*.42));camera+=(target-camera)*Math.min(1,dt*4.2);
    if(miniMapPlayer)miniMapPlayer.style.left=`${player.x/WORLD*100}%`;
  }

  function drawSky(time){
    ctx.fillStyle='#100709';ctx.fillRect(0,0,W,H);
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#09070d');sky.addColorStop(.58,'#24090e');sky.addColorStop(1,'#100709');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    for(let i=0;i<75;i++){const x=(i*139-(camera*.025)%W+W)%W,y=24+(i*47)%240;ctx.globalAlpha=.18+((i*13)%5)*.08;ctx.fillStyle=i%9?'#54ddf5':'#f0db82';ctx.fillRect(x,y,i%17===0?2:1,i%17===0?2:1);}ctx.globalAlpha=1;
  }
  function drawCity(time){
    if(city.complete&&city.naturalWidth){const offset=-(camera*.12)%1920;for(let x=offset-1920;x<W+1920;x+=1920)ctx.drawImage(city,x,0,1920,540);}
    ctx.save();ctx.globalAlpha=.12;for(let i=0;i<6;i++){const x=(i*320-camera*.28+time*.008*(i+1))%1200-150;const g=ctx.createRadialGradient(x,430,20,x,430,180);g.addColorStop(0,'#54ddf5');g.addColorStop(1,'rgba(84,221,245,0)');ctx.fillStyle=g;ctx.fillRect(x-180,250,360,260);}ctx.restore();
  }
  function drawStation(s,time){
    const x=s.x-camera;if(x<-100||x>W+100)return;
    const discovered=unlocked.has(s.id);ctx.save();ctx.translate(x,s.y);
    ctx.globalAlpha=.35+Math.sin(time*.003+s.x)*.12;ctx.fillStyle='#54ddf5';ctx.beginPath();ctx.ellipse(0,72,48,10,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    ctx.strokeStyle=discovered?'#67f5c2':'#54ddf5';ctx.fillStyle='rgba(16,7,9,.94)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-34,58);ctx.lineTo(-24,36);ctx.lineTo(24,36);ctx.lineTo(34,58);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-22,36);ctx.lineTo(-12,-34);ctx.lineTo(12,-34);ctx.lineTo(22,36);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#d4af37';ctx.beginPath();ctx.arc(0,-76,26+Math.sin(time*.004)*3,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,-76,38,(time*.001+s.x)%6.28,(time*.001+s.x)%6.28+Math.PI*1.25);ctx.stroke();
    ctx.fillStyle='#54ddf5';ctx.beginPath();ctx.arc(0,-76,4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(84,221,245,.10)';ctx.fillRect(-18,8,36,18);ctx.fillStyle='#d8faff';ctx.font='600 8px Orbitron, sans-serif';ctx.textAlign='center';ctx.fillText(discovered?'DISCOVERED':s.icon,0,20);
    ctx.font='600 9px Orbitron, sans-serif';ctx.fillStyle='#f5f5f5';ctx.fillText(s.label.toUpperCase(),0,-132);
    ctx.restore();
  }
  function drawCharacter(time){
    const x=player.x-camera,y=player.y+Math.sin(time*.004)*4;
    ctx.save();ctx.translate(x,y);ctx.rotate(player.tilt);ctx.scale(player.facing,1);
    const speed=Math.hypot(player.vx,player.vy);for(const bx of [-31,31]){const flame=22+Math.sin(time*.018+bx)*8+Math.min(24,speed*.08);const g=ctx.createRadialGradient(bx,112,2,bx,112+flame,flame);g.addColorStop(0,'#fff');g.addColorStop(.16,'#d6fbff');g.addColorStop(.42,'#54ddf5');g.addColorStop(1,'rgba(84,221,245,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(bx-11,100);ctx.quadraticCurveTo(bx,108+flame,bx+11,100);ctx.closePath();ctx.fill();}
    if(armor.complete&&armor.naturalWidth)ctx.drawImage(armor,-66,-126,132,308);
    ctx.restore();
  }
  function render(time){drawSky(time);drawCity(time);ctx.fillStyle='rgba(16,7,9,.62)';ctx.fillRect(0,430,W,110);ctx.strokeStyle='rgba(84,221,245,.12)';ctx.beginPath();ctx.moveTo(0,430);ctx.lineTo(W,430);ctx.stroke();stations.forEach(s=>drawStation(s,time));
    ctx.save();particles.forEach(p=>{const x=p.x-camera,g=ctx.createRadialGradient(x,p.y,0,x,p.y,p.size*3);g.addColorStop(0,'#fff');g.addColorStop(.3,'#54ddf5');g.addColorStop(1,'rgba(84,221,245,0)');ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,p.y,p.size*3,0,Math.PI*2);ctx.fill();});ctx.restore();drawCharacter(time);
  }
  function loop(time){const dt=Math.min(.032,(time-last)/1000);last=time;update(dt,time);ctx.save();render(time);ctx.restore();requestAnimationFrame(loop);}
  updateProgress();launch.classList.remove('hidden');requestAnimationFrame(loop);
})();