/**
 * 厨房声学与语音播报模块（Web Audio API + Web Speech API）
 * - 倒计时结束温和风铃和弦（以及打卡完成欢快和弦）
 * - 3 种可选治愈下厨白噪音：窗外细雨 / 砂锅咕嘟 / 深夜炉火（支持音量调节与无爆音淡入淡出）
 * - 免动手语音播报当前烹饪步骤（支持点击暂停/停止）
 */

export const AMBIENT_MODES = [
  { id: 'rain', label: '窗外细雨', desc: '柔和雨声，隔绝下班后的喧嚣' },
  { id: 'simmer', label: '砂锅咕嘟', desc: '微沸热汤的温柔气泡感' },
  { id: 'hearth', label: '深夜炉火', desc: '暖灶木柴的轻柔微响' },
];

let audioCtx = null;
let ambientState = null; // { mode, volume, masterGain, sources, timers }
let isAmbientPlaying = false;
let currentMode = 'rain';
let currentVolume = 0.65;
let speakingActive = false;

function ensureContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * 温和风铃和弦（C5 - E5 - G5 - B5）
 */
export function playKitchenChime(variant = 'timer') {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes =
    variant === 'celebrate'
      ? [523.25, 659.25, 783.99, 1046.5]
      : [523.25, 659.25, 783.99, 987.77];

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + i * 0.13;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1.2);
  });
}

function createNoiseBuffer(ctx, seconds, color = 'pink') {
  const bufferSize = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (color === 'brown') {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.0;
      } else {
        // 轻柔粉红噪声（Paul Kellet 近似算法）
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
      }
    }
  }
  return buffer;
}

function scheduleSoftBubble(ctx, dest) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const baseFreq = 160 + Math.random() * 140;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 0.075);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.032 + Math.random() * 0.02, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + 0.1);
}

function scheduleSoftCrackle(ctx, dest) {
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.018);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.pow(1 - i / len, 2.2);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.setValueAtTime(2200 + Math.random() * 1800, now);
  hp.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.045 + Math.random() * 0.04, now);

  src.connect(hp);
  hp.connect(gain);
  gain.connect(dest);
  src.start(now);
}

/**
 * 启动指定模式的厨房治愈白噪音
 */
export function startKitchenAmbient(mode = currentMode, volume = currentVolume) {
  if (isAmbientPlaying) {
    stopKitchenAmbient({ immediate: true });
  }
  const ctx = ensureContext();
  if (!ctx) return false;

  currentMode = ['rain', 'simmer', 'hearth'].includes(mode) ? mode : 'rain';
  currentVolume = Math.max(0.1, Math.min(1, Number(volume) || 0.65));

  const masterGain = ctx.createGain();
  const targetGain = currentVolume * 0.14;
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, targetGain), ctx.currentTime + 0.55);
  masterGain.connect(ctx.destination);

  const sources = [];
  const timers = [];

  if (currentMode === 'rain') {
    // 底层细雨声 + 高频雨滴微光
    const bed = ctx.createBufferSource();
    bed.buffer = createNoiseBuffer(ctx, 4, 'pink');
    bed.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, ctx.currentTime);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(140, ctx.currentTime);

    bed.connect(lp);
    lp.connect(hp);
    hp.connect(masterGain);
    bed.start();
    sources.push(bed);
  } else if (currentMode === 'simmer') {
    // 砂锅微沸温暖低频 + 轻柔咕嘟气泡
    const bed = ctx.createBufferSource();
    bed.buffer = createNoiseBuffer(ctx, 4, 'brown');
    bed.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(380, ctx.currentTime);

    bed.connect(lp);
    lp.connect(masterGain);
    bed.start();
    sources.push(bed);

    const timer = setInterval(() => {
      if (!isAmbientPlaying || !audioCtx || !ambientState) return;
      if (Math.random() < 0.72) {
        scheduleSoftBubble(ctx, masterGain);
      }
    }, 340);
    timers.push(timer);
  } else {
    // 深夜炉火：温润底噪 + 轻柔木柴微响
    const bed = ctx.createBufferSource();
    bed.buffer = createNoiseBuffer(ctx, 4, 'brown');
    bed.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(290, ctx.currentTime);

    bed.connect(lp);
    lp.connect(masterGain);
    bed.start();
    sources.push(bed);

    const timer = setInterval(() => {
      if (!isAmbientPlaying || !audioCtx || !ambientState) return;
      if (Math.random() < 0.45) {
        scheduleSoftCrackle(ctx, masterGain);
      }
    }, 480);
    timers.push(timer);
  }

  ambientState = { mode: currentMode, volume: currentVolume, masterGain, sources, timers };
  isAmbientPlaying = true;
  return true;
}

export function stopKitchenAmbient({ immediate = false } = {}) {
  if (ambientState && audioCtx) {
    const { masterGain, sources, timers } = ambientState;
    timers.forEach((t) => clearInterval(t));
    try {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      const cur = Math.max(0.0001, masterGain.gain.value);
      masterGain.gain.setValueAtTime(cur, now);
      if (immediate) {
        masterGain.gain.setValueAtTime(0.0001, now + 0.03);
      } else {
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      }
      setTimeout(() => {
        sources.forEach((src) => {
          try {
            src.stop();
            src.disconnect();
          } catch {
            // ignore
          }
        });
        try {
          masterGain.disconnect();
        } catch {
          // ignore
        }
      }, immediate ? 50 : 290);
    } catch {
      // ignore
    }
  }
  ambientState = null;
  isAmbientPlaying = false;
}

export function toggleKitchenAmbient(mode = currentMode, volume = currentVolume) {
  if (isAmbientPlaying) {
    stopKitchenAmbient();
    return false;
  }
  return startKitchenAmbient(mode, volume);
}

export function setAmbientVolume(volume) {
  currentVolume = Math.max(0.1, Math.min(1, Number(volume) || 0.65));
  if (ambientState && audioCtx && isAmbientPlaying) {
    const now = audioCtx.currentTime;
    const g = ambientState.masterGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.exponentialRampToValueAtTime(Math.max(0.001, currentVolume * 0.14), now + 0.12);
    ambientState.volume = currentVolume;
  }
}

export function getAmbientStatus() {
  return {
    playing: isAmbientPlaying,
    mode: currentMode,
    volume: currentVolume,
  };
}

/**
 * 语音播报当前烹饪步骤（适合手上有油不便看屏时使用）
 */
export function speakStepText(text, { onStart, onEnd } = {}) {
  if (!('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.96;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const zhVoice =
      voices.find((v) => v.lang?.toLowerCase().startsWith('zh-cn')) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('zh'));
    if (zhVoice) utter.voice = zhVoice;

    utter.onstart = () => {
      speakingActive = true;
      onStart?.();
    };
    utter.onend = () => {
      speakingActive = false;
      onEnd?.();
    };
    utter.onerror = () => {
      speakingActive = false;
      onEnd?.();
    };

    speakingActive = true;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    speakingActive = false;
    return false;
  }
}

export function stopSpeech() {
  speakingActive = false;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeechActive() {
  return speakingActive || Boolean(window.speechSynthesis?.speaking);
}
