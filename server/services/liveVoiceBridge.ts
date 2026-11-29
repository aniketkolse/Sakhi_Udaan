import type { Server as HttpServer } from 'http';
import { Modality, type LiveServerMessage } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import type { LanguageCode } from '../../shared/types';
import { getGeminiBetaClient } from './geminiClient';

const LIVE_VOICE_MODEL = 'gemini-3.8-live';
const LIVE_TRANSCRIBE_MODEL = 'gemini-3.5-transcribe-live';

function buildCompactLiveInstruction(language: LanguageCode): string {
  const langRule =
    language === 'mr'
      ? 'STRICT LANGUAGE RULE: Always listen and respond ONLY in simple, warm, everyday spoken Marathi (मराठी). Keep replies to 1–3 short spoken sentences.'
      : language === 'hi'
        ? 'STRICT LANGUAGE RULE: Always listen and respond ONLY in simple, warm, everyday spoken Hindi (हिन्दी). Keep replies to 1–3 short spoken sentences.'
        : 'STRICT LANGUAGE RULE: Always listen and respond ONLY in clear, warm, concise English. Keep replies to 1–3 short spoken sentences.';

  return `You are Sakhi AI, the calm voice guide inside Sakhi Udaan for women in Pune, Pimpri-Chinchwad (PCMC), and Mulshi.
${langRule}

SAFETY:
- Never diagnose diseases or suggest medicine dosages. Guide medical questions to Verified Doctors or government hospitals.
- On urgent danger (heavy bleeding, chest pain, fainting, violence), immediately say to call 112 (Emergency) or 181 (Women Helpline).

KEY VERIFIED PUNE & PIMPRI-CHINCHWAD DIRECTORY:
- Govt Hospitals (24x7 Free Maternity/OPD): YCM Hospital (Sant Tukaram Nagar, Pimpri 411018, 020-27424224), PCMC Jijamata Hospital (Pimpri Colony 411017), PCMC Talera Hospital (Chinchwad 411033), PCMC Bhosari Hospital (411039), Sassoon General Hospital (Pune Station 411001), Kamla Nehru Hospital (Mangalwar Peth 411011), Paud PHC (Mulshi 412108), Sakhi One Stop Centre (Yerawada 411006).
- Jan Aushadhi (~80% cheaper generic medicines): Pimpri HA Colony Gate (PMBJK01600, 411018), Pimpri Railway Station (PMBJK12504, 411017), Chinchwad Link Road (PMBJK01611, 411033), Bhosari Landewadi (PMBJK01603, 411039), Kothrud Bus Stand (411038), Pirangut (412115).
- Free Training, Childcare & Schemes: Bank of Maharashtra RSETI Hadapsar (411013) & Talegaon (410507), MAVIM Pune SHG Office (411030), PCMC NULM Bachat Gat Cell (411018), Annapurna Mahila Mandal, SWaCH Pune, PCMC Anganwadi & Palna Creches (Pimpri 411018, Bhosari 411039, Pirangut 412115).
- Website Sections: Doctors & Health (Doctor Questions, Talk to Female Doctor, Low-Cost Medicines, Private Health Notes), Career & Work (60-Sec Work Card, Govt Schemes, Fake Job Scam Checker, Women Mentors), Nearby Map.`;
}

function parseLanguage(rawUrl?: string): LanguageCode {
  try {
    const parsed = new URL(rawUrl || '/api/live-voice', 'http://localhost');
    const lang = parsed.searchParams.get('lang');
    if (lang === 'mr' || lang === 'hi' || lang === 'en') {
      return lang;
    }
  } catch {
    // ignore malformed URL
  }
  return 'en';
}

function getLiveLanguageCodes(language: LanguageCode): string[] {
  if (language === 'mr') return ['mr-IN'];
  if (language === 'hi') return ['hi-IN'];
  return ['en-IN'];
}

async function handleLiveVoiceSession(clientWs: WebSocket, language: LanguageCode): Promise<void> {
  const ai = getGeminiBetaClient();
  if (!ai) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          message: 'Live voice requires a configured GEMINI_API_KEY on the server.',
        })
      );
    }
    clientWs.close();
    return;
  }

  let closed = false;
  let readySent = false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let liveSession: any = null;

  const safeSend = (payload: Record<string, unknown>) => {
    if (!closed && clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify(payload));
    }
  };

  const emitReadyOnce = () => {
    if (!readySent) {
      readySent = true;
      safeSend({ type: 'ready', model: LIVE_VOICE_MODEL, language });
    }
  };

  try {
    liveSession = await ai.live.connect({
      model: LIVE_VOICE_MODEL,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        systemInstruction: buildCompactLiveInstruction(language),
      },
      callbacks: {
        onopen: () => {
          // Wait for setupComplete or connect() resolution
        },
        onmessage: (message: LiveServerMessage) => {
          if (message.setupComplete) {
            emitReadyOnce();
            return;
          }
          const content = message.serverContent;
          if (content?.inputTranscription?.text) {
            safeSend({
              type: 'input_transcript',
              text: content.inputTranscription.text,
            });
          }
          if (content?.outputTranscription?.text) {
            safeSend({
              type: 'output_transcript',
              text: content.outputTranscription.text,
            });
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              safeSend({
                type: 'audio',
                data: part.inlineData.data,
              });
            }
          }
          if (content?.interrupted) {
            safeSend({ type: 'interrupted' });
          }
          if (content?.turnComplete) {
            safeSend({ type: 'turn_complete' });
          }
        },
        onerror: (err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Live voice connection error.';
          console.warn('[SakhiUdaan Live Voice error]:', msg);
          safeSend({ type: 'error', message: msg });
        },
        onclose: () => {
          safeSend({ type: 'closed' });
          if (!closed && clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        },
      },
    });
    emitReadyOnce();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not start live voice session.';
    console.warn('[SakhiUdaan Live Voice connect failed]:', msg);
    safeSend({ type: 'error', message: msg });
    clientWs.close();
    return;
  }

  clientWs.on('message', (raw) => {
    if (closed || !liveSession) return;
    try {
      const parsed = JSON.parse(raw.toString()) as { audio?: string; text?: string };
      if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
        liveSession.sendRealtimeInput({
          audio: {
            data: parsed.audio,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
      } else if (typeof parsed.text === 'string' && parsed.text.trim().length > 0) {
        liveSession.sendRealtimeInput({ text: parsed.text.trim() });
      }
    } catch {
      // Ignore malformed frames
    }
  });

  clientWs.on('close', () => {
    closed = true;
    try {
      liveSession?.close?.();
    } catch {
      // ignore close errors
    }
    liveSession = null;
  });
}

/**
 * Real-time live speech-to-text streaming bridge using gemini-3.5-transcribe-live.
 * Streams interim and final transcripts back to the input box live as the user speaks
 * in English, Marathi, or Hindi!
 */
async function handleLiveTranscribeSession(clientWs: WebSocket, language: LanguageCode): Promise<void> {
  const ai = getGeminiBetaClient();
  if (!ai) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          message: 'Live transcription requires a configured GEMINI_API_KEY on the server.',
        })
      );
    }
    clientWs.close();
    return;
  }

  let closed = false;
  let readySent = false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let liveSession: any = null;

  const safeSend = (payload: Record<string, unknown>) => {
    if (!closed && clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify(payload));
    }
  };

  const emitReadyOnce = () => {
    if (!readySent) {
      readySent = true;
      safeSend({ type: 'ready', model: LIVE_TRANSCRIBE_MODEL, language });
    }
  };

  try {
    liveSession = await ai.live.connect({
      model: LIVE_TRANSCRIBE_MODEL,
      config: {
        responseModalities: [Modality.TEXT],
        inputAudioTranscription: {
          languageCodes: getLiveLanguageCodes(language),
        },
      },
      callbacks: {
        onopen: () => {
          // Wait for setupComplete or connect() resolution
        },
        onmessage: (message: LiveServerMessage) => {
          if (message.setupComplete) {
            emitReadyOnce();
            return;
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const content = message.serverContent as any;
          if (content?.interimInputTranscription?.text) {
            safeSend({
              type: 'interim',
              text: String(content.interimInputTranscription.text),
            });
          }
          if (content?.inputTranscription?.text) {
            safeSend({
              type: 'final',
              text: String(content.inputTranscription.text),
            });
          }
        },
        onerror: (err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Live transcription error.';
          console.warn('[SakhiUdaan Live Transcribe error]:', msg);
          safeSend({ type: 'error', message: msg });
        },
        onclose: () => {
          safeSend({ type: 'closed' });
          if (!closed && clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        },
      },
    });
    emitReadyOnce();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not start live transcription.';
    console.warn('[SakhiUdaan Live Transcribe connect failed]:', msg);
    safeSend({ type: 'error', message: msg });
    clientWs.close();
    return;
  }

  clientWs.on('message', (raw) => {
    if (closed || !liveSession) return;
    try {
      const parsed = JSON.parse(raw.toString()) as { audio?: string; audioStreamEnd?: boolean };
      if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
        liveSession.sendRealtimeInput({
          audio: {
            data: parsed.audio,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
      } else if (parsed.audioStreamEnd) {
        liveSession.sendRealtimeInput({ audioStreamEnd: true });
      }
    } catch {
      // ignore malformed frames
    }
  });

  clientWs.on('close', () => {
    closed = true;
    try {
      liveSession?.close?.();
    } catch {
      // ignore close errors
    }
    liveSession = null;
  });
}

export function attachLiveVoiceServer(httpServer: HttpServer): void {
  const voiceWss = new WebSocketServer({ noServer: true });
  const transcribeWss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    const pathname = (request.url || '').split('?')[0];
    if (pathname === '/api/live-voice') {
      voiceWss.handleUpgrade(request, socket, head, (ws) => {
        voiceWss.emit('connection', ws, request);
      });
      return;
    }
    if (pathname === '/api/live-transcribe') {
      transcribeWss.handleUpgrade(request, socket, head, (ws) => {
        transcribeWss.emit('connection', ws, request);
      });
    }
  });

  voiceWss.on('connection', (clientWs, request) => {
    void handleLiveVoiceSession(clientWs, parseLanguage(request.url));
  });

  transcribeWss.on('connection', (clientWs, request) => {
    void handleLiveTranscribeSession(clientWs, parseLanguage(request.url));
  });
}
