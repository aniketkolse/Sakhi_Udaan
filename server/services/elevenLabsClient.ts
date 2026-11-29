import type { LanguageCode } from '../../shared/types';

// Warm, clear ElevenLabs multilingual female voice ("Sarah") that speaks Marathi, Hindi & Indian English naturally
const DEFAULT_ELEVENLABS_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL';
const DEFAULT_ELEVENLABS_MODEL_ID = 'eleven_multilingual_v2';
const DEFAULT_ELEVENLABS_STT_MODEL = 'scribe_v1';
const SAFE_VOICE_ID_RE = /^[A-Za-z0-9]{10,40}$/;

function readElevenLabsTtsModel(): string {
  const configured = process.env.ELEVENLABS_TTS_MODEL?.trim();
  return configured || DEFAULT_ELEVENLABS_MODEL_ID;
}

function readElevenLabsSttModel(): string {
  const configured = process.env.ELEVENLABS_STT_MODEL?.trim();
  return configured || DEFAULT_ELEVENLABS_STT_MODEL;
}

function mimeToExtension(mimeType: string): string {
  const base = mimeType.split(';')[0].trim().toLowerCase();
  if (base.includes('webm')) return 'webm';
  if (base.includes('mp4') || base.includes('m4a')) return 'mp4';
  if (base.includes('ogg')) return 'ogg';
  if (base.includes('wav')) return 'wav';
  if (base.includes('aac')) return 'aac';
  return 'mp3';
}

function cleanTranscript(raw: string): string {
  return raw
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/\[(?:silence|inaudible|no speech|background noise|music)\]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readElevenLabsApiKey(): string | null {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key || key === 'MY_ELEVENLABS_API_KEY' || key === 'your_elevenlabs_api_key_here') {
    return null;
  }
  return key;
}

function readElevenLabsVoiceId(): string {
  const configured = process.env.ELEVENLABS_VOICE_ID?.trim();
  if (configured && SAFE_VOICE_ID_RE.test(configured)) {
    return configured;
  }
  return DEFAULT_ELEVENLABS_VOICE_ID;
}

export function isElevenLabsConfigured(): boolean {
  return readElevenLabsApiKey() !== null;
}

/**
 * Generates natural spoken audio via ElevenLabs Multilingual v2 strictly on the Node.js backend.
 * Keeps ELEVENLABS_API_KEY completely server-side and validates all request parameters.
 */
export async function synthesizeSpeechWithElevenLabs(options: {
  text: string;
  language: LanguageCode;
}): Promise<{ audioBase64: string; mimeType: string; model: string; provider: 'elevenlabs' }> {
  const apiKey = readElevenLabsApiKey();
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY_MISSING');
  }

  const voiceId = readElevenLabsVoiceId();
  const ttsModel = readElevenLabsTtsModel();
  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: options.text.trim().slice(0, 600),
      model_id: ttsModel,
      voice_settings: {
        stability: 0.52,
        similarity_boost: 0.78,
        style: 0.18,
        use_speaker_boost: true,
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`ElevenLabs HTTP ${response.status}: ${errText.slice(0, 180)}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength < 100) {
    throw new Error('ElevenLabs returned empty audio buffer.');
  }

  return {
    audioBase64: Buffer.from(arrayBuffer).toString('base64'),
    mimeType: 'audio/mpeg',
    model: `elevenlabs:${ttsModel}`,
    provider: 'elevenlabs',
  };
}

/**
 * Speech-to-text via ElevenLabs Scribe. Keeps ELEVENLABS_API_KEY server-side and lets
 * voice dictation work in browsers without the native Web Speech API (Firefox/Safari),
 * and in English, Marathi and Hindi.
 */
export async function transcribeWithElevenLabs(options: {
  base64Audio: string;
  mimeType: string;
  language: LanguageCode;
}): Promise<{ transcript: string; model: string }> {
  const apiKey = readElevenLabsApiKey();
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY_MISSING');
  }
  if (!options.base64Audio || options.base64Audio.length < 40) {
    throw new Error('Audio clip is empty.');
  }

  const sttModel = readElevenLabsSttModel();
  const buffer = Buffer.from(options.base64Audio, 'base64');
  const extension = mimeToExtension(options.mimeType);

  const form = new FormData();
  form.append(
    'file',
    new Blob([new Uint8Array(buffer)], { type: options.mimeType || 'audio/webm' }),
    `clip.${extension}`
  );
  form.append('model_id', sttModel);
  // Scribe auto-detects language; the hint below improves short Marathi/Hindi clips.
  if (options.language === 'mr') form.append('language_code', 'mar');
  else if (options.language === 'hi') form.append('language_code', 'hin');
  else form.append('language_code', 'eng');

  const response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
    method: 'POST',
    headers: { 'xi-api-key': apiKey },
    body: form,
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`ElevenLabs STT HTTP ${response.status}: ${errText.slice(0, 180)}`);
  }

  const payload = (await response.json()) as { text?: string; language_code?: string };
  return {
    transcript: cleanTranscript(payload.text || ''),
    model: `elevenlabs:${sttModel}`,
  };
}
