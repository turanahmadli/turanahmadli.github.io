(() => {
  const canvas=document.querySelector('#resume-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.imageSmoothingEnabled=false;
  const W=960,H=540,WORLD=3000;
  const keys={};
  const unlocked=new Set();
  const particles=[];

  const progressText=document.querySelector('#quest-progress-text');
  const progressBar=document.querySelector('#quest-progress-bar');
  const badgeRack=document.querySelector('#badge-rack');
  const stationCounter=document.querySelector('#station-counter');
  const prompt=document.querySelector('#interaction-prompt');
  const dialog=document.querySelector('#station-dialog');
  const dialogTitle=document.querySelector('#dialog-title');
  const dialogCategory=document.querySelector('#dialog-category');
  const dialogContent=document.querySelector('#dialog-content');
  const dialogClose=document.querySelector('#dialog-close');
  const launch=document.querySelector('#game-launch');
  const launchButton=document.querySelector('#launch-game');
  const completion=document.querySelector('#mission-complete');
  const restartButton=document.querySelector('#restart-game');
  const restartTop=document.querySelector('#restart-quest');
  const fullscreen=document.querySelector('#fullscreen-game');
  const questShell=document.querySelector('.quest-shell');
  const miniMapPlayer=document.querySelector('#mini-map-player');

  const hero=new Image();hero.src='images/resume-quest-hero.svg';
  const sky=new Image();sky.src='images/resume-quest-sky.png';
  const platform=new Image();platform.src='images/resume-quest-platform-strip.png';
  const city=new Image();city.src='images/cinematic-red-city.svg';
  const stationAssets={
    education:new Image(),skills:new Image(),projects:new Image(),interests:new Image()
  };
  stationAssets.education.src='images/station-education.svg';
  stationAssets.skills.src='images/station-skills.svg';
  stationAssets.projects.src='images/station-projects.svg';
  stationAssets.interests.src='images/station-interests.svg';

  const stations=[
    {id:'education',x:560,y:350,title:'Education',category:'ACADEMIC RECORD',icon:'EDU',asset:'education',content:'<p><strong>ADA University</strong></p><p>Engineering Student.</p><p>Verified academic details include education at ADA University.</p>'},
    {id:'skills',x:1180,y:350,title:'Technical Skills',category:'CAPABILITY DATABASE',icon:'SYS',asset:'skills',content:'<ul><li>SolidWorks</li><li>Microsoft Office</li><li>Adobe Photoshop</li><li>Hardware and software systems</li></ul>'},
    {id:'projects',x:1810,y:350,title:'Projects',category:'MISSION ARCHIVE',icon:'M03',asset:'projects',content:'<ul><li><strong>Digital Logic Gates</strong> — 25% contribution</li><li><strong>Hour of Code</strong> — 50% contribution</li><li><strong>Robotics and Autonomous Navigation</strong> — 33.3% contribution</li></ul>'},
    {id:'interests',x:2440,y:350,title:'Interests and Experience',category:'INTEREST MATRIX',icon:'EXP',asset:'interests',content:'<p><strong>Interests:</strong> space technologies, satellite systems, automotive engineering, engineering innovation, sales, and negotiation.</p><p>Work-experience details have not been provided.</p>'}
  ];

  const player={x:170,y:350,vx:0,vy:0,facing:1,tilt:0};
  let camera=0,running=false,dialogOpen=false,last=performance.now();

  badgeRack.innerHTML='<span class="station-counter" id="station-counter-inline">0 / 4 STATIONS</span>'+stations.map(s=>{ const icons={education:'🎓',skills:'⚙',projects:'▣',interests:'★'}; return `<span class="badge" data-badge="${s.id}" title="${s.title}"><span class="badge-hex"><span class="badge-state">LOCK</span><span class="badge-icon">${icons[s.id]}</span></span><span class="badge-label">${s.title}</span></span>`; }).join('');
  stations.forEach(s=>{const m=document.querySelector(`[data-map="${s.id}"]`);if(m)m.style.left=`${s.x/WORLD*100}%`;});

  function updateProgress(){
    const percent=unlocked.size*25;
    progressText.textContent=`${percent}%`;progressBar.style.width=`${percent}%`;
    if(stationCounter)stationCounter.textContent=`${unlocked.size} / 4 STATIONS DISCOVERED`;
    const inline=document.querySelector('#station-counter-inline');if(inline)inline.textContent=`${unlocked.size} / 4 STATIONS`;
    stations.forEach(s=>{ const badge=document.querySelector(`[data-badge="${s.id}"]`); badge?.classList.toggle('unlocked',unlocked.has(s.id)); const state=badge?.querySelector('.badge-state'); if(state)state.textContent=unlocked.has(s.id)?'✓':'LOCK'; document.querySelector(`[data-map="${s.id}"]`)?.classList.toggle('discovered',unlocked.has(s.id));});
    if(percent===100)setTimeout(()=>{completion.setAttribute('aria-hidden','false');window.JarvisAudio?.success();},500);
  }

  function openStation(s){
    if(dialogOpen)return;dialogOpen=true;
    dialogCategory.textContent=s.category;dialogTitle.textContent=s.title;dialogContent.innerHTML=s.content;
    dialog.classList.add('open');dialog.setAttribute('aria-hidden','false');window.JarvisAudio?.hologram();
    if(!unlocked.has(s.id)){unlocked.add(s.id);updateProgress();window.JarvisAudio?.achievement();}
  }
  function closeDialog(){dialogOpen=false;dialog.classList.remove('open');dialog.setAttribute('aria-hidden','true');}
  function reset(){unlocked.clear();Object.assign(player,{x:170,y:350,vx:0,vy:0,facing:1,tilt:0});camera=0;completion.setAttribute('aria-hidden','true');badgeRack.querySelectorAll('.badge').forEach(b=>b.classList.remove('unlocked'));updateProgress();}

  function keyName(e){if(e.key==='ArrowUp')return'w';if(e.key==='ArrowDown')return's';if(e.key==='ArrowLeft')return'a';if(e.key==='ArrowRight')return'd';return e.key.toLowerCase();}
  window.addEventListener('keydown',e=>{const k=keyName(e);if(['w','a','s','d','e'].includes(k)){e.preventDefault();keys[k]=true;}if(e.key==='Escape')closeDialog();});
  window.addEventListener('keyup',e=>{keys[keyName(e)]=false;});
  document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const down=e=>{e.preventDefault();keys[k]=true};const up=e=>{e.preventDefault();keys[k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);});
  launchButton?.addEventListener('click',()=>{launch.classList.add('hidden');running=true;window.JarvisAudio?.activation();});
  restartButton?.addEventListener('click',reset);restartTop?.addEventListener('click',reset);dialogClose?.addEventListener('click',closeDialog);
  fullscreen?.addEventListener('click',()=>{if(!document.fullscreenElement)questShell?.requestFullscreen?.();else document.exitFullscreen?.();});

  function update(dt){
    if(!running||dialogOpen)return;
    let dx=0,dy=0;if(keys.a)dx--;if(keys.d)dx++;if(keys.w)dy--;if(keys.s)dy++;
    if(dx||dy){const l=Math.hypot(dx,dy);dx/=l;dy/=l;player.vx+=(dx*220-player.vx)*Math.min(1,dt*8);player.vy+=(dy*170-player.vy)*Math.min(1,dt*8);if(dx)player.facing=dx>0?1:-1;window.JarvisAudio?.thrusterStart();}
    else{player.vx*=Math.pow(.004,dt);player.vy*=Math.pow(.004,dt);window.JarvisAudio?.thrusterStop();}
    player.x=Math.max(70,Math.min(WORLD-70,player.x+player.vx*dt));player.y=Math.max(205,Math.min(370,player.y+player.vy*dt));player.tilt+=(player.vx/900-player.tilt)*Math.min(1,dt*7);

    if(Math.abs(player.vx)>20||Math.abs(player.vy)>20){for(let i=0;i<4;i++)particles.push({x:player.x-player.facing*20+(Math.random()-0.5)*18,y:player.y+58,vx:-player.facing*(20+Math.random()*35)+(Math.random()-0.5)*12,vy:90+Math.random()*120,life:1,size:2+Math.random()*6});}
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=25*dt;p.life-=dt*1.8;p.size*=Math.pow(.982,dt*60);});

    if(keys.e){const near=stations.find(s=>Math.hypot(s.x-player.x,s.y-player.y)<120);if(near)openStation(near);keys.e=false;}
    const near=stations.find(s=>Math.hypot(s.x-player.x,s.y-player.y)<120);prompt.textContent=near?`Press E — ${near.title}`:'';prompt.classList.toggle('visible',Boolean(near));
    const target=Math.max(0,Math.min(WORLD-W,player.x-W*.38));camera+=(target-camera)*Math.min(1,dt*4.5);
    if(miniMapPlayer)miniMapPlayer.style.left=`${player.x/WORLD*100}%`;
  }

  function drawSky(time){
    ctx.fillStyle='#08142b';ctx.fillRect(0,0,W,H);
    if(sky.complete&&sky.naturalWidth){const offset=-(camera*.08)%1920;for(let x=offset-1920;x<W+1920;x+=1920)ctx.drawImage(sky,x,0,1920,540);}
    ctx.save();ctx.globalAlpha=.55;for(let i=0;i<35;i++){const x=(i*173-camera*.05)%W;const y=20+(i*53)%220;if(i%9===0){ctx.fillStyle='#9edfff';ctx.fillRect(x,y,2,2);}else{ctx.fillStyle='#54ddf5';ctx.fillRect(x,y,1,1);}}ctx.restore();
    ctx.save();ctx.globalAlpha=.12;for(let i=0;i<5;i++){const x=(i*260-camera*.12+time*.004*(i+1))%1100-180;const g=ctx.createRadialGradient(x,300,10,x,300,170);g.addColorStop(0,'#54ddf5');g.addColorStop(1,'rgba(84,221,245,0)');ctx.fillStyle=g;ctx.fillRect(x-170,140,340,320);}ctx.restore();
  }

  function drawDistantCity(){
    if(city.complete&&city.naturalWidth){const offset=-(camera*.18)%1920;ctx.globalAlpha=.72;for(let x=offset-1920;x<W+1920;x+=1920)ctx.drawImage(city,x,74,1920,430);ctx.globalAlpha=1;}
  }

  function drawPlatform(time){
    ctx.save();
    if(platform.complete&&platform.naturalWidth){const offset=-(camera*.42)%1920;for(let x=offset-1920;x<W+1920;x+=1920)ctx.drawImage(platform,x,418,1920,206);}
    ctx.fillStyle='rgba(7,12,20,.88)';ctx.fillRect(0,476,W,64);
    ctx.fillStyle='#0d1e34';ctx.fillRect(0,416,W,34);
    ctx.fillStyle='#f58a3b';ctx.fillRect(0,414,W,5);ctx.fillStyle='#54ddf5';ctx.fillRect(0,420,W,2);
    ctx.fillStyle='#07101c';ctx.fillRect(0,450,W,26);
    ctx.strokeStyle='rgba(84,221,245,.16)';ctx.lineWidth=1;
    for(let i=-100;i<W+100;i+=64){const x=i-(camera*.42)%64;ctx.beginPath();ctx.moveTo(x,452);ctx.lineTo(x+20,476);ctx.stroke();}
    ctx.restore();
  }

  function drawStation(s,time){
    const x=s.x-camera;if(x<-180||x>W+180)return;
    const discovered=unlocked.has(s.id);
    ctx.save();ctx.translate(x,326);
    ctx.globalAlpha=0.18+Math.sin(time*.003+s.x)*0.06;ctx.fillStyle=discovered?'#67f5c2':'#54ddf5';ctx.beginPath();ctx.ellipse(0,88,72,13,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;

    ctx.save();ctx.translate(-58,-66);
    const asset=stationAssets[s.asset];if(asset.complete&&asset.naturalWidth)ctx.drawImage(asset,0,0,116,148);
    ctx.restore();

    ctx.strokeStyle=discovered?'#67f5c2':'#54ddf5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-118,48+Math.sin(time*.004)*3,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,-118,38,(time*.001+s.x)%6.28,(time*.001+s.x)%6.28+Math.PI*1.15);ctx.stroke();

    ctx.fillStyle='rgba(5,15,28,.92)';ctx.strokeStyle=discovered?'#67f5c2':'#54ddf5';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-62,-168);ctx.lineTo(-52,-178);ctx.lineTo(52,-178);ctx.lineTo(62,-168);ctx.lineTo(62,-146);ctx.lineTo(52,-136);ctx.lineTo(-52,-136);ctx.lineTo(-62,-146);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=discovered?'#67f5c2':'#bdf3ff';ctx.font='700 11px Orbitron, sans-serif';ctx.textAlign='center';ctx.fillText(discovered?'DISCOVERED':s.title.toUpperCase(),0,-152);

    for(let i=0;i<5;i++){const a=time*.001+i*Math.PI*2/5;ctx.fillStyle=discovered?'#67f5c2':'#54ddf5';ctx.fillRect(Math.cos(a)*55-2,Math.sin(a)*55-2,4,4);} 
    ctx.restore();
  }

  function drawCharacter(time){
    const y=player.y+Math.sin(time*.004)*3,x=player.x-camera;
    ctx.save();ctx.translate(x,y);ctx.rotate(player.tilt);ctx.scale(player.facing,1);
    const speed=Math.hypot(player.vx,player.vy);
    ctx.save();ctx.globalCompositeOperation='lighter';for(const bx of [-18,18]){const flame=16+Math.sin(time*.025+bx)*5+Math.min(18,speed*.07);const g=ctx.createRadialGradient(bx,64,2,bx,64+flame,flame);g.addColorStop(0,'#fff');g.addColorStop(.18,'#d6fbff');g.addColorStop(.48,'#54ddf5');g.addColorStop(1,'rgba(84,221,245,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(bx-8,56);ctx.quadraticCurveTo(bx,62+flame,bx+8,56);ctx.closePath();ctx.fill();}ctx.restore();
    if(hero.complete&&hero.naturalWidth){ctx.imageSmoothingEnabled=false;ctx.drawImage(hero,-48,-66,96,160);} 
    ctx.restore();

    ctx.save();particles.forEach(p=>{const px=p.x-camera,g=ctx.createRadialGradient(px,p.y,0,px,p.y,p.size*2.5);g.addColorStop(0,'#fff');g.addColorStop(.35,'#54ddf5');g.addColorStop(1,'rgba(84,221,245,0)');ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,p.y,p.size*2.5,0,Math.PI*2);ctx.fill();});ctx.restore();
  }

  function render(time){drawSky(time);drawDistantCity();drawPlatform(time);stations.forEach(s=>drawStation(s,time));drawCharacter(time);}
  function loop(time){const dt=Math.min(.032,(time-last)/1000);last=time;update(dt);ctx.save();render(time);ctx.restore();requestAnimationFrame(loop);}

  updateProgress();launch.classList.remove('hidden');requestAnimationFrame(loop);
})();