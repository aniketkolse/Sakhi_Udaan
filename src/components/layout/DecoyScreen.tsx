import { useState } from 'react';
import { BookOpen, CheckSquare, Lock, Utensils } from 'lucide-react';

interface DecoyScreenProps {
  pinRequired: boolean;
  onVerifyPinAndRestore: (pin: string) => Promise<boolean>;
  onRestoreDirect: () => void;
}

export function DecoyScreen({
  pinRequired,
  onVerifyPinAndRestore,
  onRestoreDirect,
}: DecoyScreenProps) {
  const [showUnlockPrompt, setShowUnlockPrompt] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRestoreClick = () => {
    if (!pinRequired) {
      onRestoreDirect();
      return;
    }
    setShowUnlockPrompt(true);
    setErrorMsg('');
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onVerifyPinAndRestore(pinInput.trim());
    if (!ok) {
      setErrorMsg('Incorrect 4-digit PIN. Please try again.');
      setPinInput('');
    }
  };

  return (
    <div className="min-h-screen bg-linen text-forest-canopy flex flex-col">
      <header className="bg-paper-white border-b border-forest-canopy/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-clinic-teal" aria-hidden="true" />
          <h1 className="text-xl font-medium text-forest-canopy">
            Daily Recipes & Household Study Notes
          </h1>
        </div>
        <button
          type="button"
          onClick={handleRestoreClick}
          aria-label="Restore Sakhi Udaan"
          title="Restore previous session"
          className="p-2.5 rounded-[4px] text-quiet-gray hover:text-forest-canopy hover:bg-linen transition-calm cursor-pointer"
        >
          <Lock className="w-4 h-4" />
        </button>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-start content-start flex-1">
        <section className="bg-paper-white rounded-[8px] p-6 border border-forest-canopy/12 space-y-4">
          <div className="flex items-center gap-2 text-clinic-teal font-medium">
            <Utensils className="w-4 h-4" aria-hidden="true" />
            <h2>Quick Morning Kanda Poha & Nachni Bhakri</h2>
          </div>
          <ol className="list-decimal list-inside space-y-2 text-sm text-moss-ink leading-relaxed">
            <li>Rinse 2 cups thick poha in a strainer and keep aside for 5 minutes with a pinch of salt and turmeric.</li>
            <li>Heat 2 tsp oil, temper mustard seeds, curry leaves, green chili, peanuts, and chopped onion until soft.</li>
            <li>Fold in poha, cover on low heat for 2 minutes, finish with fresh coriander and lemon juice.</li>
            <li>For Nachni (Ragi) Bhakri: knead warm water into sifted nachni flour, pat gently, and roast on medium tawa.</li>
          </ol>
        </section>

        <section className="bg-paper-white rounded-[8px] p-6 border border-forest-canopy/12 space-y-4">
          <div className="flex items-center gap-2 text-clinic-teal font-medium">
            <CheckSquare className="w-4 h-4" aria-hidden="true" />
            <h2>Monthly Household & School Checklist</h2>
          </div>
          <ul className="space-y-2.5 text-sm text-moss-ink">
            <li className="flex items-center justify-between border-b border-forest-canopy/10 pb-2">
              <span>Wheat flour, Jowar & Toor Dal refill</span>
              <span className="text-quiet-gray">Saturday</span>
            </li>
            <li className="flex items-center justify-between border-b border-forest-canopy/10 pb-2">
              <span>Electricity meter reading & receipt</span>
              <span className="text-quiet-gray">5th of month</span>
            </li>
            <li className="flex items-center justify-between border-b border-forest-canopy/10 pb-2">
              <span>Children’s Maths & Marathi notebook covers</span>
              <span className="text-quiet-gray">Done</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Dry spice jar cleaning & sunlight drying</span>
              <span className="text-quiet-gray">Sunday</span>
            </li>
          </ul>
        </section>
      </main>

      {showUnlockPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="decoy-unlock-title"
          className="fixed inset-0 z-50 bg-forest-canopy/75 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleUnlockSubmit}
            className="bg-paper-white rounded-[8px] p-6 max-w-sm w-full border border-forest-canopy/15 space-y-4"
          >
            <h2 id="decoy-unlock-title" className="text-lg font-medium text-forest-canopy">
              Enter 4-Digit Vault PIN
            </h2>
            <p className="text-sm text-moss-ink">
              Enter your local PIN to decrypt and return to Sakhi Udaan.
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="4-digit PIN"
              aria-label="4-digit PIN"
              className="w-full px-3 py-3 border border-forest-canopy/30 rounded-[4px] text-lg tracking-widest text-center"
              autoFocus
            />
            {errorMsg && <p className="text-sm text-emergency-red">{errorMsg}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-[4px] bg-jade-fill text-paper-white font-medium text-sm cursor-pointer"
              >
                Unlock
              </button>
              <button
                type="button"
                onClick={() => setShowUnlockPrompt(false)}
                className="px-4 py-3 rounded-[4px] border border-forest-canopy/20 text-forest-canopy text-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
