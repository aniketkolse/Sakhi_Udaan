import type { Server as HttpServer } from 'http';
import { Modality, type LiveServerMessage } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';
import type { LanguageCode } from '../../shared/types';
import { getGeminiBetaClient } from './geminiClient';

const LIVE_MODEL = 'gemini-3.8-live';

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

export function attachLiveVoiceServer(httpServer: HttpServer): void {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    const pathname = (request.url || '').split('?')[0];
    if (pathname !== '/api/live-voice') {
      return;
    }
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  });

  wss.on('connection', async (clientWs, request) => {
    const language = parseLanguage(request.url);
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
        safeSend({ type: 'ready', model: LIVE_MODEL, language });
      }
    };

    try {
      liveSession = await ai.live.connect({
        model: LIVE_MODEL,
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
            // Setup handshake starts now; wait for setupComplete message (or emit shortly after connect resolves)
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
            console.warn('[SakhiUdaan Live API error]:', msg);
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

      // Ensure client transitions to ready once connect() resolves
      emitReadyOnce();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not start live voice session.';
      console.warn('[SakhiUdaan Live API connect failed]:', msg);
      safeSend({ type: 'error', message: msg });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (closed || !liveSession) return;
      try {
        const parsed = JSON.parse(raw.toString()) as {
          audio?: string;
          text?: string;
        };
        if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
          liveSession.sendRealtimeInput({
            audio: {
              data: parsed.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (typeof parsed.text === 'string' && parsed.text.trim().length > 0) {
          liveSession.sendRealtimeInput({
            text: parsed.text.trim(),
          });
        }
      } catch {
        // Ignore malformed client frames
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
  });
}
