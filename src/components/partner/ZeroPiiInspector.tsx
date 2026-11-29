import { useState } from 'react';
import { ChevronDown, ChevronUp, Code2, Lock, ShieldCheck } from 'lucide-react';
import type {
  EncryptedVaultEnvelope,
  LanguageCode,
  ZeroPiiImpactEvent,
} from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';

interface ZeroPiiInspectorProps {
  language: LanguageCode;
  lastSentPayload: Record<string, unknown>;
  recentEvents: ZeroPiiImpactEvent[];
  lastEncryptedEnvelope?: EncryptedVaultEnvelope | null;
}

export function ZeroPiiInspector({
  language,
  lastSentPayload,
  recentEvents,
  lastEncryptedEnvelope,
}: ZeroPiiInspectorProps) {
  const [expanded, setExpanded] = useState(true);
  const tp = TABS_STRINGS[language].partner;

  const encryptedPreview = lastEncryptedEnvelope
    ? {
        collection: 'user_encrypted_vaults/{userId}',
        cipher: 'AES-256-GCM (PBKDF2-SHA256 100k)',
        schemaVersion: lastEncryptedEnvelope.schemaVersion,
        iv: lastEncryptedEnvelope.iv,
        encryptedPayload:
          lastEncryptedEnvelope.encryptedPayload.length > 96
            ? `${lastEncryptedEnvelope.encryptedPayload.slice(0, 96)}... (${lastEncryptedEnvelope.encryptedPayload.length} chars)`
            : lastEncryptedEnvelope.encryptedPayload,
        updatedAtISO: lastEncryptedEnvelope.updatedAtISO,
        plaintextVisibleToServer: false,
      }
    : {
        collection: 'user_encrypted_vaults/{userId}',
        status: 'Guest mode active — zero account vault written',
        plaintextVisibleToServer: false,
      };

  return (
    <section className="bg-canvas-ivory text-forest-canopy rounded-[10px] border border-forest-canopy/12 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-linen/60 transition-calm cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-clinic-teal shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-base font-medium text-forest-canopy">{tp.inspectorTitle}</h3>
            <p className="text-xs text-moss-ink">{tp.inspectorDesc}</p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-forest-canopy shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-5 h-5 text-forest-canopy shrink-0" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-forest-canopy/10 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-clinic-teal flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                {tp.inspectorJsonTitle}
              </p>
              <pre className="bg-forest-canopy text-paper-white text-xs p-4 rounded-[8px] overflow-x-auto leading-relaxed">
                {JSON.stringify(lastSentPayload, null, 2)}
              </pre>
              <p className="text-[11px] text-quiet-gray">{tp.inspectorRuleNote}</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#035748] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'mr'
                  ? 'थेट एनक्रिप्टेड व्हॉल्ट एन्व्हलप (सर्व्हरवर फक्त सायफरटेक्स्ट)'
                  : language === 'hi'
                  ? 'लाइव एन्क्रिप्टेड वॉल्ट लिफाफा (सर्वर पर केवल सिफरटेक्स्ट)'
                  : 'Live Encrypted User Vault Envelope (Ciphertext Only on Server)'}
              </p>
              <pre className="bg-[#013126] text-[#58eda2] text-xs p-4 rounded-[8px] overflow-x-auto leading-relaxed">
                {JSON.stringify(encryptedPreview, null, 2)}
              </pre>
              <p className="text-[11px] text-quiet-gray">
                {language === 'mr'
                  ? 'आरोग्य नोंदी व काम परिचय ब्राउझरमध्ये AES-256-GCM ने एनक्रिप्ट होतात; सर्व्हरला कधीही साधा मजकूर दिसत नाही.'
                  : language === 'hi'
                  ? 'स्वास्थ्य नोट्स और काम परिचय ब्राउज़र में AES-256-GCM से एन्क्रिप्ट होते हैं; सर्वर कभी सादा टेक्स्ट नहीं देखता।'
                  : 'Health notes, doctor questions & Kaam Parichay are encrypted via AES-256-GCM in the browser; server never sees plaintext.'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-moss-ink">
              {tp.inspectorEventsTitle} ({recentEvents.length})
            </p>
            <div className="bg-paper-white rounded-[8px] border border-forest-canopy/12 divide-y divide-forest-canopy/8 max-h-48 overflow-y-auto">
              {recentEvents.slice(0, 8).map((ev, idx) => (
                <div
                  key={`${ev.timestampISO}-${idx}`}
                  className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-[4px] bg-linen text-forest-canopy font-medium">
                      {ev.eventType}
                    </span>
                    <span className="text-moss-ink">{ev.category}</span>
                  </div>
                  <span className="text-quiet-gray tabular-nums">
                    {ev.districtBucket} · {ev.monthBucket}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
