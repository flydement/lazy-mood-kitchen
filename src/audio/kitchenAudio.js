/**
 * 厨房声学与语音播报模块（Web Audio API + Web Speech API）
 * - 倒计时结束温和风铃和弦
 * - 可选下厨专注白噪音（轻柔雨夜/灶台咕嘟低通粉红噪声）
 * - 免动手语音播报当前烹饪步骤
 */

let audioCtx = null;
let ambientNodes = null;
let isAmbientPlaying = false;

function ensureContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * 温和风铃和弦（C5 - E5 - G5 - B5）
 */
export function playKitchenChime() {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 987.77];

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);

    gain.gain.setValueAtTime(0.0001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.13, now + i * 0.14 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 1.2);
  });
}

/**
 * 切换轻柔治愈厨房雨夜白噪音（完整清理 AudioNode）
 */
export function toggleKitchenAmbient() {
  if (isAmbientPlaying) {
    stopKitchenAmbient();
    return false;
  }
  const ctx = ensureContext();
  if (!ctx) return false;

  const bufferSize = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.025 * white) / 1.025;
    lastOut = data[i];
    data[i] *= 2.8;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.6);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();

  ambientNodes = { source, filter, gain };
  isAmbientPlaying = true;
  return true;
}

export function stopKitchenAmbient() {
  if (ambientNodes && audioCtx) {
    try {
      ambientNodes.gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
      const src = ambientNodes.source;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      }, 280);
    } catch {
      // ignore
    }
  }
  ambientNodes = null;
  isAmbientPlaying = false;
}

export function getAmbientStatus() {
  return isAmbientPlaying;
}

/**
 * 语音播报当前烹饪步骤（适合手上有油不便看屏时使用）
 */
export function speakStepText(text) {
  if (!('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.98;
    utter.pitch = 1.02;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
