import type { LanguageCode } from '../../shared/types';

// Warm, clear ElevenLabs multilingual female voice ("Sarah") that speaks Marathi, Hindi & Indian English naturally
const DEFAULT_ELEVENLABS_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL';
const ELEVENLABS_MODEL_ID = 'eleven_multilingual_v2';
const SAFE_VOICE_ID_RE = /^[A-Za-z0-9]{10,40}$/;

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
      model_id: ELEVENLABS_MODEL_ID,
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
    model: `elevenlabs:${ELEVENLABS_MODEL_ID}`,
    provider: 'elevenlabs',
  };
}
