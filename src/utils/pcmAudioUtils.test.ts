import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeRmsLevel,
  concatFloat32Arrays,
  downsampleTo16k,
  encodePcm16Wav,
} from './pcmAudioUtils';

test('downsampleTo16k accurately converts 48kHz hardware mic buffer to exact 16kHz length', () => {
  const input48k = new Float32Array(4800); // 100ms at 48kHz
  for (let i = 0; i < input48k.length; i += 1) {
    input48k[i] = Math.sin((2 * Math.PI * 440 * i) / 48000);
  }
  const out16k = downsampleTo16k(input48k, 48000);
  assert.equal(out16k.length, 1600);
  assert.ok(computeRmsLevel(out16k) > 0.5);
});

test('encodePcm16Wav writes valid RIFF/WAVE 16kHz mono PCM header and sample payload', () => {
  const merged = concatFloat32Arrays([
    new Float32Array([0, 0.5, -0.5]),
    new Float32Array([0.25, -0.25]),
  ]);
  const wav = encodePcm16Wav(merged, 16000);
  assert.equal(wav.byteLength, 44 + 5 * 2);

  const view = new DataView(wav);
  const riff = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3)
  );
  const wave = String.fromCharCode(
    view.getUint8(8),
    view.getUint8(9),
    view.getUint8(10),
    view.getUint8(11)
  );
  assert.equal(riff, 'RIFF');
  assert.equal(wave, 'WAVE');
  assert.equal(view.getUint32(24, true), 16000);
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint16(34, true), 16);
});
