(() => {
  let context = null;
  let master = null;
  let thruster = null;
  let muted = localStorage.getItem('jarvis-audio-muted') === 'true';

  function ensureAudio() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.12;
    master.connect(context.destination);
    return true;
  }

  function tone(frequency, duration = .08, type = 'sine', volume = .25, delay = 0) {
    if (muted || !ensureAudio()) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    oscillator.connect(gain);gain.connect(master);
    oscillator.start(start);oscillator.stop(start + duration);
  }

  function sequence(notes) {
    notes.forEach((note, index) => tone(note.frequency, note.duration || .08, note.type || 'sine', note.volume || .2, index * (note.delay || .06)));
  }

  function thrusterStart() {
    if (muted || thruster || !ensureAudio()) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 48;
    gain.gain.value = .035;
    oscillator.connect(gain);gain.connect(master);
    oscillator.start();thruster = { oscillator, gain };
  }

  function thrusterStop() {
    if (!thruster || !context) return;
    thruster.gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .12);
    thruster.oscillator.stop(context.currentTime + .14);
    thruster = null;
  }

  const voiceCache = new Map();
  let activeVoice = null;

  function preloadVoice(file) {
    if (!voiceCache.has(file)) {
      const audio = new Audio(file);
      audio.preload = 'auto';
      voiceCache.set(file, audio);
    }
    return voiceCache.get(file);
  }

  function playVoice(file) {
    if (muted) return Promise.resolve(false);
    if (!file) return Promise.resolve(false);

    if (activeVoice && !activeVoice.paused) {
      activeVoice.pause();
      activeVoice.currentTime = 0;
    }

    const audio = preloadVoice(file);
    activeVoice = audio;
    audio.currentTime = 0;
    return new Promise(resolve => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve(true);
      };
      audio.onended = finish;
      audio.onerror = () => {
        if (settled) return;
        settled = true;
        resolve(false);
      };
      const started = audio.play();
      if (started?.catch) started.catch(() => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      });
    });
  }

  const api = {
    startup: () => sequence([{frequency:110,type:'triangle',duration:.18},{frequency:220,type:'sine',duration:.12,delay:.08},{frequency:440,type:'sine',duration:.08,delay:.05}]),
    navigation: () => tone(720,.055,'square',.12),
    tick: () => tone(520,.035,'sine',.08),
    activation: () => sequence([{frequency:180,type:'sawtooth',duration:.12},{frequency:360,type:'triangle',duration:.15,delay:.08},{frequency:720,type:'sine',duration:.12,delay:.06}]),
    hologram: () => sequence([{frequency:880,type:'sine',duration:.09},{frequency:1320,type:'sine',duration:.07,delay:.05}]),
    achievement: () => sequence([{frequency:660,type:'triangle',duration:.08},{frequency:880,type:'triangle',duration:.10,delay:.07},{frequency:1100,type:'triangle',duration:.12,delay:.07}]),
    success: () => sequence([{frequency:440,type:'triangle',duration:.14},{frequency:660,type:'triangle',duration:.14,delay:.10},{frequency:880,type:'triangle',duration:.16,delay:.10},{frequency:1320,type:'sine',duration:.22,delay:.10}]),
    scan: () => sequence([{frequency:520,type:'sine',duration:.10},{frequency:780,type:'sine',duration:.10,delay:.08},{frequency:1040,type:'triangle',duration:.12,delay:.08},{frequency:760,type:'sine',duration:.18,delay:.10},{frequency:1180,type:'sine',duration:.12,delay:.10}]),
    authorization: () => sequence([{frequency:330,type:'triangle',duration:.12},{frequency:660,type:'triangle',duration:.16,delay:.10},{frequency:990,type:'sine',duration:.18,delay:.10},{frequency:1320,type:'sine',duration:.28,delay:.12}]),
    preload(file) { return preloadVoice(file); },
    duration(file) {
      const audio = voiceCache.get(file);
      return Number.isFinite(audio?.duration) ? audio.duration : 0;
    },
    voice(file) { return playVoice(file); },
    stopVoice() { if (activeVoice && !activeVoice.paused) activeVoice.pause(); activeVoice = null; },
    thrusterStart,
    thrusterStop,
    setMuted(value) {
      muted = value;
      localStorage.setItem('jarvis-audio-muted', String(value));
      if (value) {
        if (activeVoice && !activeVoice.paused) activeVoice.pause();
      }
      if (master) master.gain.setTargetAtTime(value ? 0 : .12, context.currentTime, .02);
      if (!value) { ensureAudio(); this.navigation(); }
    },
    isMuted: () => muted
  };

  window.JarvisAudio = api;

  window.addEventListener('pointerdown', ensureAudio, { once:true });
  window.addEventListener('keydown', ensureAudio, { once:true });

  document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    let button = document.querySelector('.sound-toggle');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'sound-toggle';
      button.setAttribute('aria-label', muted ? 'Enable sound effects' : 'Mute sound effects');
      button.innerHTML = muted ? '♪ OFF' : '♪ ON';
      navLinks.appendChild(button);
    }

    button.addEventListener('click', () => {
      const nextMuted = !api.isMuted();
      api.setMuted(nextMuted);
      button.textContent = nextMuted ? '♪ OFF' : '♪ ON';
      button.setAttribute('aria-label', nextMuted ? 'Enable sound effects' : 'Mute sound effects');
    });

    document.querySelectorAll('a, button, summary').forEach((element) => {
      element.addEventListener('pointerenter', () => api.tick(), { passive:true });
      element.addEventListener('click', () => {
        if (!element.classList.contains('sound-toggle') && !element.classList.contains('initiate-access')) api.navigation();
      });
    });
  });
})();