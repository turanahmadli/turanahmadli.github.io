(() => {
  const intro = document.querySelector('#jarvis-intro');
  if (!intro) return;

  if (sessionStorage.getItem('jarvis-intro-complete') === 'true') {
    intro.remove();
    document.body.classList.remove('intro-active');
    return;
  }

  const title = intro.querySelector('#intro-title');
  const status = intro.querySelector('#intro-status');
  const diagnostics = intro.querySelector('#intro-diagnostics');
  const initiate = intro.querySelector('#initiate-access');
  const skip = intro.querySelector('#skip-intro');
  const progress = intro.querySelector('#intro-progress-bar');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sequenceStarted = false;

  const introductionVoice = 'assets/audio/jarvis-introduction.wav';
  const systemsVoice = 'assets/audio/jarvis-systems-operational.wav';
  window.JarvisAudio?.preload(introductionVoice);
  window.JarvisAudio?.preload(systemsVoice);

  document.body.classList.add('intro-active');

  const diagnosticMessages = [
    'CORE SYSTEMS ........',
    'NEURAL INTERFACE ....',
    'PORTFOLIO DATABASE ..',
    'SECURITY PROTOCOL ...',
    'AUTHORIZATION NODE ..'
  ];

  const wait = (ms) => new Promise(resolve => setTimeout(resolve, reducedMotion ? Math.min(ms, 80) : ms));

  const addDiagnostic = (text) => {
    const line = document.createElement('div');
    line.className = 'diagnostic-line done';
    line.innerHTML = `<span>${text}</span><span>ONLINE</span>`;
    line.style.opacity = '0';
    line.style.transform = 'translateX(-8px)';
    diagnostics.appendChild(line);
    requestAnimationFrame(() => {
      line.style.transition = 'opacity .25s ease, transform .25s ease';
      line.style.opacity = '1';
      line.style.transform = 'translateX(0)';
    });
  };

  async function runInitialization() {
    title.textContent = 'J.A.R.V.I.S. INITIALIZING...';
    status.textContent = 'CORE DIAGNOSTICS ACTIVE';
    window.JarvisAudio?.startup();

    for (const message of diagnosticMessages) {
      await wait(reducedMotion ? 70 : 430);
      addDiagnostic(message);
    }

    await wait(reducedMotion ? 80 : 480);
    title.textContent = 'SYSTEM ONLINE';
    status.textContent = 'SECURITY PROTOCOL ACTIVATED';
    await wait(reducedMotion ? 100 : 650);
    status.textContent = 'ACCESS REQUIRED';
    initiate.hidden = false;
  }

  async function initiateAccess() {
    if (sequenceStarted) return;
    sequenceStarted = true;
    initiate.disabled = true;
    intro.classList.add('scanning');
    title.textContent = 'VERIFYING AUTHORIZATION...';
    status.textContent = 'BIOMETRIC INTERFACE ACTIVE';
    window.JarvisAudio?.scan?.();

    const voicePromise = window.JarvisAudio?.voice(introductionVoice) || Promise.resolve(false);
    const recordedDuration = window.JarvisAudio?.duration(introductionVoice) || 5.16;
    const durationMs = reducedMotion ? 700 : Math.max(3000, recordedDuration * 1000);
    const startedAt = performance.now();

    let completed = false;
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const value = Math.min(100, Math.round((elapsed / durationMs) * 100));
      progress.style.width = `${value}%`;
      if (value >= 100 && !completed) {
        completed = true;
        window.clearInterval(timer);
        completeAuthorization();
      }
    }, reducedMotion ? 30 : 50);

    voicePromise.catch(() => {});
  }

  async function completeAuthorization() {
    intro.classList.remove('scanning');
    intro.classList.add('authorized');
    title.textContent = 'ACCESS ACCEPTED';
    status.textContent = 'SECURITY CLEARANCE GRANTED';
    window.JarvisAudio?.authorization?.();

    await wait(reducedMotion ? 120 : 350);
    await (window.JarvisAudio?.voice(systemsVoice) || Promise.resolve(false)).catch(() => {});

    title.textContent = "WELCOME TO TURAN AHMADLI'S PORTFOLIO";
    status.textContent = 'ALL SYSTEMS OPERATIONAL';
    sessionStorage.setItem('jarvis-intro-complete', 'true');

    await wait(reducedMotion ? 250 : 700);
    intro.classList.add('is-exiting');
    document.body.classList.remove('intro-active');
  }

  function skipIntro() {
    sessionStorage.setItem('jarvis-intro-complete', 'true');
    window.JarvisAudio?.stopVoice();
    intro.classList.add('is-exiting');
    document.body.classList.remove('intro-active');
  }

  initiate.hidden = true;
  initiate.addEventListener('click', initiateAccess);
  skip.addEventListener('click', skipIntro);
  runInitialization();
})();