import type { LanguageCode } from '../../../shared/types';

interface VoiceWaveformIndicatorProps {
  active: boolean;
  bars: number[];
  language: LanguageCode;
  detectedLanguage?: LanguageCode;
  retryCount?: number;
  interimPreview?: string;
  compact?: boolean;
  onStop?: () => void;
}

const LABELS: Record<
  LanguageCode,
  {
    listening: string;
    retrying: string;
    langName: Record<LanguageCode, string>;
    stopSend: string;
  }
> = {
  en: {
    listening: 'Listening… speak clearly',
    retrying: 'Reconnecting mic stream…',
    langName: { en: 'English', mr: 'मराठी', hi: 'हिन्दी' },
    stopSend: 'Send',
  },
  mr: {
    listening: 'ऐकत आहे… स्पष्ट बोला',
    retrying: 'माईक पुन्हा जोडत आहे…',
    langName: { en: 'English', mr: 'मराठी', hi: 'हिन्दी' },
    stopSend: 'पाठवा',
  },
  hi: {
    listening: 'सुन रही हूँ… साफ बोलें',
    retrying: 'माइक फिर से जुड़ रहा है…',
    langName: { en: 'English', mr: 'मराठी', hi: 'हिन्दी' },
    stopSend: 'भेजें',
  },
};

export function VoiceWaveformIndicator({
  active,
  bars,
  language,
  detectedLanguage,
  retryCount = 0,
  interimPreview,
  compact = false,
  onStop,
}: VoiceWaveformIndicatorProps) {
  if (!active) return null;

  const copy = LABELS[language];
  const displayLang = detectedLanguage || language;
  const normalizedBars = bars.length > 0 ? bars : [0.22, 0.45, 0.72, 0.55, 0.88, 0.62, 0.94, 0.48, 0.76, 0.4, 0.64, 0.3];

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="voice-waveform-indicator"
      className={`rounded-[8px] border border-forest-canopy/20 bg-[#f0fdf4] text-forest-canopy transition-calm ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
          </span>

          <span className="text-xs font-medium truncate">
            {retryCount > 0 ? `${copy.retrying} (${retryCount}/3)` : copy.listening}
          </span>

          <span
            data-testid="detected-language-badge"
            className="px-1.5 py-0.5 rounded-[4px] bg-forest-canopy text-[#58eda2] text-[10px] font-semibold tracking-wide shrink-0"
          >
            {copy.langName[displayLang]}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* 12-Bar Real-Time Visual Waveform */}
          <div
            className="inline-flex items-center gap-[3px] h-5"
            aria-label="Live microphone audio waveform"
          >
            {normalizedBars.slice(0, 12).map((value, idx) => {
              const clamped = Math.max(0.14, Math.min(1, value));
              const pxHeight = Math.round(4 + clamped * 16);
              return (
                <span
                  key={idx}
                  className="w-[3px] rounded-full bg-clinic-teal transition-all duration-75"
                  style={{ height: `${pxHeight}px` }}
                />
              );
            })}
          </div>

          {onStop && (
            <button
              type="button"
              onClick={onStop}
              className="px-2 py-1 rounded-[4px] bg-red-600 text-white text-[11px] font-medium hover:bg-red-700 transition-calm cursor-pointer"
            >
              {copy.stopSend}
            </button>
          )}
        </div>
      </div>

      {interimPreview && !compact && (
        <p className="mt-1.5 text-xs text-moss-ink truncate border-t border-forest-canopy/10 pt-1">
          “{interimPreview}”
        </p>
      )}
    </div>
  );
}
