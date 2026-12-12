(() => {
  const intro = document.querySelector('#jarvis-intro');
  if (!intro) return;

  const introStorageGet = () => {
    try { return sessionStorage.getItem('jarvis-intro-complete') === 'true'; }
    catch (_) { return false; }
  };
  const introStorageSet = () => {
    try { sessionStorage.setItem('jarvis-intro-complete', 'true'); }
    catch (_) {}
  };

  if (introStorageGet()) {
    intro.remove();
    document.body.classList.remove('intro-active');
    return;
  }

  const title = intro.querySelector('#intro-title');
  const status = intro.querySelector('#intro-status');
  const diagnostics = intro.querySelector('#intro-diagnostics');
  const initiate = intro.querySelector('#initiate-access');
  const skip = intro.querySelector('#skip-intro');
  const start = intro.querySelector('#start-access');
  const progressBar = intro.querySelector('#intro-progress-bar');
  const progressValue = intro.querySelector('#intro-progress-value');
  const progressTrack = intro.querySelector('#intro-segment-track');
  const canvas = intro.querySelector('#intro-particle-canvas');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let sequenceStarted = false;
  let readyState = false;
  let enteringState = false;
  let authorizationFinished = false;
  let finishing = false;
  let particleFrame = 0;

  const exitIntro = (completed = false) => {
    if (finishing) return;
    finishing = true;
    if (particleFrame) cancelAnimationFrame(particleFrame);
    window.JarvisAudio?.stopVoice();
    if (completed) introStorageSet();
    intro.classList.add('is-exiting');
    document.body.classList.remove('intro-active');
    window.setTimeout(() => intro.remove(), reduceMotion ? 50 : 950);
  };

  const diagnosticsSequence = [
    ['CORE BUS', '12.47 THz'],
    ['NEURAL LINK', 'CONNECTED'],
    ['SECURITY NODE', 'STANDBY'],
    ['PORTFOLIO DATA', 'VERIFIED'],
    ['AUTH MATRIX', 'READY']
  ];

  for (let i = 0; i < 24; i++) {
    const segment = document.createElement('i');
    segment.className = 'progress-segment';
    progressTrack.appendChild(segment);
  }

  const segments = [...progressTrack.children];

  const wait = (ms) => new Promise(resolve => setTimeout(resolve, reduceMotion ? Math.min(ms, 70) : ms));

  function setProgress(value) {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    progressValue.textContent = `${String(clamped).padStart(3, '0')}%`;
    progressBar.style.width = `${clamped}%`;
    const active = Math.ceil((clamped / 100) * segments.length);
    segments.forEach((segment, index) => segment.classList.toggle('active', index < active));
  }

  function animateParticles() {
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: Math.min(72, Math.max(36, Math.round(width / 18))) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.2 + .25,
        vx: (Math.random() - .5) * .08,
        vy: -.05 - Math.random() * .16,
        alpha: Math.random() * .42 + .08,
        cyan: Math.random() > .18
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.y < -4) particle.y = height + 4;
        if (particle.x < -4) particle.x = width + 4;
        if (particle.x > width + 4) particle.x = -4;
        ctx.globalAlpha = particle.alpha;
        ctx.fillStyle = particle.cyan ? '#54ddf5' : '#d4af37';
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      particleFrame = requestAnimationFrame(draw);
    };
    particleFrame = requestAnimationFrame(draw);
  }

  async function runInitialization() {
    title.textContent = 'J.A.R.V.I.S.';
    status.textContent = 'INITIALIZING CORE PROTOCOL';

    await wait(reduceMotion ? 120 : 750);
    title.textContent = 'J.A.R.V.I.S.';

    for (let i = 0; i < diagnosticsSequence.length; i++) {
      await wait(reduceMotion ? 70 : 420);
      const [label, value] = diagnosticsSequence[i];
      let item = diagnostics.children[i];
      if (!item) {
        item = document.createElement('div');
        diagnostics.appendChild(item);
      }
      item.className = 'diagnostic-item';
      item.innerHTML = `<i></i><span>${label}</span><b>${value}</b>`;
      item.style.opacity = '1';
    }

    status.textContent = 'SYSTEM ONLINE';
    await wait(reduceMotion ? 100 : 480);
    status.textContent = 'SECURITY PROTOCOL ACTIVATED';
    await wait(reduceMotion ? 100 : 520);
    status.textContent = 'ACCESS REQUIRED';
    initiate.hidden = false;
  }

  async function initiateAccess(event) {
    if (event) event.preventDefault();
    if (sequenceStarted || finishing) return;
    sequenceStarted = true;
    initiate.disabled = true;

    intro.classList.add('scanning');
    title.textContent = 'VERIFYING AUTHORIZATION';
    status.textContent = 'ANALYZING CLEARANCE SIGNAL';
    setProgress(0);

    window.JarvisAudio?.scan?.();

    const recordedDuration = window.JarvisAudio?.duration(introductionVoice);
    const durationMs = reduceMotion ? 700 : Math.max(3000, (recordedDuration || 5.16) * 1000);
    const startedAt = performance.now();

    let voicePromise = Promise.resolve(false);
    try {
      voicePromise = window.JarvisAudio?.voice(introductionVoice) || Promise.resolve(false);
    } catch (_) {
      voicePromise = Promise.resolve(false);
    }

    window.setTimeout(() => {
      if (!readyState && !finishing) completeAuthorization();
    }, reduceMotion ? 1200 : Math.max(6500, durationMs + 800));

    await new Promise(resolve => {
      let finished = false;
      const audioFallback = window.setTimeout(() => {
        if (!finished) {
          finished = true;
          setProgress(100);
          resolve();
        }
      }, durationMs + 8000);

      const frame = () => {
        if (finishing) {
          finished = true;
          window.clearTimeout(audioFallback);
          resolve();
          return;
        }
        const elapsed = performance.now() - startedAt;
        setProgress(Math.min(100, elapsed / durationMs * 100));
        if (elapsed >= durationMs && !finished) {
          finished = true;
          window.clearTimeout(audioFallback);
          setProgress(100);
          resolve();
        } else if (!finished) {
          requestAnimationFrame(frame);
        }
      };
      requestAnimationFrame(frame);
    });

    await Promise.race([
      voicePromise.catch(() => false),
      new Promise(resolve => window.setTimeout(() => resolve(false), 3000))
    ]);

    if (!finishing) await completeAuthorization();
  }

  async function completeAuthorization() {
    if (authorizationFinished || finishing) return;
    authorizationFinished = true;
    intro.classList.remove('scanning');
    intro.classList.add('authorized');
    title.textContent = 'ACCESS ACCEPTED';
    status.textContent = 'SECURITY CLEARANCE GRANTED';
    window.JarvisAudio?.authorization?.();

    await wait(reduceMotion ? 160 : 450);

    try {
      const confirmationPromise = window.JarvisAudio?.voice(systemsVoice) || Promise.resolve(false);
      confirmationPromise.catch(() => false);
    } catch (_) {}

    title.textContent = 'ENGINEERING PORTFOLIO';
    status.textContent = 'ALL SYSTEMS OPERATIONAL';
    intro.classList.add('ready');
    readyState = true;
    start.hidden = false;
    initiate.hidden = true;
    start.disabled = false;
  }

  function startPortfolio(event) {
    if (event) event.preventDefault();
    if (!readyState || enteringState || finishing) return;
    enteringState = true;
    start.disabled = true;
    intro.classList.remove('ready');
    intro.classList.add('entering');
    window.JarvisAudio?.activation?.();

    title.textContent = 'SYSTEM ACTIVATED';
    status.textContent = 'PORTFOLIO INTERFACE READY';

    window.setTimeout(() => {
      exitIntro(true);
    }, reduceMotion ? 120 : 1050);
  }

  function skipIntro(event) {
    if (event) event.preventDefault();
    exitIntro(true);
  }

  const introductionVoice = 'assets/audio/jarvis-introduction.wav';
  const systemsVoice = 'assets/audio/jarvis-systems-operational.wav';
  window.JarvisAudio?.preload(introductionVoice);
  window.JarvisAudio?.preload(systemsVoice);

  initiate.hidden = true;
  start.hidden = true;
  initiate.addEventListener('click', initiateAccess, { passive: false });
  start.addEventListener('click', startPortfolio, { passive: false });
  skip.addEventListener('click', skipIntro, { passive: false });
  animateParticles();
  runInitialization();

  window.setTimeout(() => {
    if (!sequenceStarted && !finishing) exitIntro(false);
  }, reduceMotion ? 12000 : 30000);
})();