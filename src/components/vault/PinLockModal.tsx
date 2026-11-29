import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';

interface PinLockModalProps {
  mode: 'setup' | 'unlock';
  language?: LanguageCode;
  onSubmitPin: (pin: string) => Promise<boolean>;
  onClose: () => void;
}

export function PinLockModal({ mode, language = 'en', onSubmitPin, onClose }: PinLockModalProps) {
  const tv = TABS_STRINGS[language].vault;
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{4}$/.test(pin)) {
      setError(tv.pinErrDigits);
      return;
    }
    if (mode === 'setup' && pin !== confirmPin) {
      setError(tv.pinErrMismatch);
      return;
    }

    setBusy(true);
    const ok = await onSubmitPin(pin);
    setBusy(false);

    if (!ok) {
      setError(tv.pinErrWrong);
      setPin('');
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      className="fixed inset-0 z-50 bg-forest-canopy/80 flex items-center justify-center p-4"
    >
      <div className="bg-paper-white text-forest-canopy rounded-[12px] max-w-md w-full border border-forest-canopy/15 overflow-hidden shadow-dropdown">
        <div className="bg-forest-canopy text-paper-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-paper-white" aria-hidden="true" />
            <h2 id="pin-modal-title" className="text-base font-medium">
              {mode === 'setup' ? tv.pinModalSetupTitle : tv.pinModalUnlockTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tv.cancelBtn}
            className="p-1.5 rounded-[4px] hover:bg-paper-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-moss-ink leading-relaxed">
            {mode === 'setup' ? tv.pinModalSetupDesc : tv.pinModalUnlockDesc}
          </p>

          <div className="space-y-1.5">
            <label htmlFor="vault-pin-input" className="block text-sm font-medium text-forest-canopy">
              {tv.pinLabel}
            </label>
            <input
              id="vault-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="••••"
              className="w-full px-3 py-3 bg-paper-white border border-forest-canopy/25 rounded-[4px] text-center text-xl tracking-[0.5em]"
              autoFocus
            />
          </div>

          {mode === 'setup' && (
            <div className="space-y-1.5">
              <label htmlFor="vault-pin-confirm" className="block text-sm font-medium text-forest-canopy">
                {tv.pinConfirmLabel}
              </label>
              <input
                id="vault-pin-confirm"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="••••"
                className="w-full px-3 py-3 bg-paper-white border border-forest-canopy/25 rounded-[4px] text-center text-xl tracking-[0.5em]"
              />
            </div>
          )}

          {error && <p className="text-sm text-emergency-red">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white font-medium text-sm hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {busy ? tv.pinBusy : mode === 'setup' ? tv.pinEnableBtn : tv.pinUnlockBtn}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 min-h-[48px] rounded-[4px] border border-forest-canopy/20 bg-paper-white text-forest-canopy text-sm cursor-pointer"
            >
              {tv.cancelBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
