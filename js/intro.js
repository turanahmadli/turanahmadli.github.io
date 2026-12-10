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
  const muted = () => localStorage.getItem('jarvis-audio-muted') === 'true';
  let sequenceStarted = false;

  document.body.classList.add('intro-active');

  const diagnosticMessages = [
    'CORE SYSTEMS ........',
    'NEURAL INTERFACE ....',
    'PORTFOLIO DATABASE ..',
    'SECURITY PROTOCOL ...',
    'AUTHORIZATION NODE ..'
  ];

  const speak = (message) => {
    if (muted() || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => /en-(GB|US)/.test(v.lang) && /male|david|mark|james|george/i.test(v.name))
      || voices.find(v => /^en/i.test(v.lang));
    if (preferred) utterance.voice = preferred;
    utterance.rate = 0.88;
    utterance.pitch = 0.72;
    utterance.volume = 0.72;
    window.speechSynthesis.speak(utterance);
  };

  const wait = (ms) => new Promise(resolve => setTimeout(resolve, reducedMotion ? Math.min(ms, 80) : ms));

  const addDiagnostic = (text, index) => {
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

    for (let i = 0; i < diagnosticMessages.length; i++) {
      await wait(reducedMotion ? 70 : 430);
      addDiagnostic(diagnosticMessages[i], i);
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
    speak('Initializing authorization protocol.');

    let value = 0;
    const duration = reducedMotion ? 40 : 160;
    const timer = window.setInterval(() => {
      value = Math.min(100, value + (reducedMotion ? 10 : 2));
      progress.style.width = `${value}%`;
      if (value >= 100) {
        window.clearInterval(timer);
        completeAuthorization();
      }
    }, duration);
  }

  async function completeAuthorization() {
    intro.classList.remove('scanning');
    intro.classList.add('authorized');
    title.textContent = 'ACCESS ACCEPTED';
    status.textContent = 'SECURITY CLEARANCE GRANTED';
    window.JarvisAudio?.authorization?.();

    await wait(reducedMotion ? 100 : 650);
    title.textContent = "WELCOME TO TURAN AHMADLI'S PORTFOLIO";
    status.textContent = 'ALL SYSTEMS OPERATIONAL';
    speak('Access granted.');

    await wait(reducedMotion ? 120 : 900);
    speak("Welcome to Turan Ahmadli's portfolio. All systems operational.");
    sessionStorage.setItem('jarvis-intro-complete', 'true');

    await wait(reducedMotion ? 250 : 1100);
    intro.classList.add('is-exiting');
    document.body.classList.remove('intro-active');
  }

  function skipIntro() {
    sessionStorage.setItem('jarvis-intro-complete', 'true');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    intro.classList.add('is-exiting');
    document.body.classList.remove('intro-active');
  }

  initiate.hidden = true;
  initiate.addEventListener('click', initiateAccess);
  skip.addEventListener('click', skipIntro);
  runInitialization();
})();