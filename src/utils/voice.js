// AI Voice Welcome — full name, smooth, per-user daily once only

// Key is per user ID — har user ka alag track
function getDailyKey(userId) {
  return `edu_voice_${userId}`;
}

// Check karo kya is user ne aaj pehli baar visit kiya hai
export function shouldSpeakToday(userId) {
  if (!userId) return false;
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local timezone
  const last = localStorage.getItem(getDailyKey(userId));
  return last !== today;
}

// Mark karo ke is user ne aaj sun liya
export function markSpokenToday(userId) {
  if (!userId) return;
  const today = new Date().toLocaleDateString('en-CA');
  localStorage.setItem(getDailyKey(userId), today);
}

// Main function — userId pass karna zaroori hai
export function speakWelcome(fullName, userId) {
  if (!window.speechSynthesis) return;
  if (!shouldSpeakToday(userId)) return;

  // Pehle mark kar do — taake double trigger na ho
  markSpokenToday(userId);

  window.speechSynthesis.cancel();

  // Pehle chime bajao
  playWelcomeChime();

  // Thoda delay de ke voice smooth lage
  setTimeout(() => {
    const msg = new SpeechSynthesisUtterance(`Welcome, ${fullName}`);
    msg.rate = 0.82;
    msg.pitch = 1.15;
    msg.volume = 0.9;

    const trySpeak = () => {
      const voices = window.speechSynthesis.getVoices();

      // Smooth female voices priority list
      const preferred = [
        'Google UK English Female',
        'Microsoft Zira Desktop',
        'Microsoft Zira',
        'Samantha',
        'Karen',
        'Moira',
        'Tessa',
        'Victoria',
        'Fiona',
        'Google US English',
      ];

      let chosen = null;
      for (const name of preferred) {
        chosen = voices.find(v => v.name.includes(name));
        if (chosen) break;
      }
      if (!chosen) {
        chosen = voices.find(v =>
          v.lang.startsWith('en') &&
          (v.name.toLowerCase().includes('female') ||
           v.name.toLowerCase().includes('woman'))
        );
      }
      if (!chosen) {
        chosen = voices.find(v => v.lang === 'en-US') || voices[0];
      }
      if (chosen) msg.voice = chosen;
      window.speechSynthesis.speak(msg);
    };

    if (window.speechSynthesis.getVoices().length > 0) {
      trySpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = trySpeak;
    }
  }, 700);
}

// Soft musical chime — C E G C scale
function playWelcomeChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes  = [523.25, 659.25, 783.99, 1046.5];
    const times  = [0, 0.18, 0.36, 0.58];
    const vols   = [0.07, 0.08, 0.08, 0.1];

    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + times[i]);
      gain.gain.setValueAtTime(0, ctx.currentTime + times[i]);
      gain.gain.linearRampToValueAtTime(vols[i], ctx.currentTime + times[i] + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + times[i] + 1.4);
      osc.start(ctx.currentTime + times[i]);
      osc.stop(ctx.currentTime + times[i] + 1.4);
    });
  } catch (e) {
    // Audio API not supported — skip silently
  }
}

// Real-time greeting jo minute ke hisaab se update hoti hai
export function getGreeting() {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return { text: 'Good Morning',   emoji: '🌅' };
  if (h >= 12 && h < 17) return { text: 'Good Afternoon', emoji: '☀️' };
  if (h >= 17 && h < 21) return { text: 'Good Evening',   emoji: '🌆' };
  return { text: 'Good Night', emoji: '🌙' };
}
