import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CheckCircle2, LogIn, LogOut, PlusCircle, ShieldCheck } from 'lucide-react';
import type { LanguageCode, MapLayerCategory, VerifiedMapPin } from '../../../shared/types';
import { COST_TIER_LABELS } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import {
  auth,
  publishVerifiedResourceToFirestore,
  signInPartnerWithGoogle,
  signOutPartner,
} from '../../lib/firebase';

interface SubmitResourceFormProps {
  language: LanguageCode;
  onResourcePublished: (newPin: VerifiedMapPin) => void;
}

export function SubmitResourceForm({ language, onResourcePublished }: SubmitResourceFormProps) {
  const tp = TABS_STRINGS[language].partner;
  const tmLayers = TABS_STRINGS[language].map.layers;
  const costLabels = COST_TIER_LABELS[language];

  const [partnerUser, setPartnerUser] = useState<User | null>(() => auth.currentUser);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [name, setName] = useState('');
  const [layer, setLayer] = useState<MapLayerCategory>('local_work');
  const [subCategory, setSubCategory] = useState('Verified Daytime Women Role');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Pune (Mulshi)');
  const [pincode, setPincode] = useState('412108');
  const [phone, setPhone] = useState('');
  const [openHours, setOpenHours] = useState('Mon–Sat · 9:30 AM – 3:30 PM');
  const [costTier, setCostTier] = useState<VerifiedMapPin['costTier']>('Paid Role');
  const [verifiedSource, setVerifiedSource] = useState('');
  const [monthlyPayINR, setMonthlyPayINR] = useState('11000');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setPartnerUser(user);
    });
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInPartnerWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google Sign-In popup was cancelled or blocked by the browser.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOutPartner();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccessMsg('');

    if (!name.trim() || !address.trim() || !verifiedSource.trim()) {
      setSubmitError(tp.errRequired);
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setSubmitError(tp.errPincode);
      return;
    }

    setSubmitting(true);
    try {
      const todayISO = new Date().toISOString().slice(0, 10);
      const newPinPayload: Omit<VerifiedMapPin, 'id'> = {
        name: name.trim(),
        layer,
        subCategory: subCategory.trim() || 'Verified Community Listing',
        address: address.trim(),
        district: district.trim() || 'Pune Rural',
        pincode: pincode.trim(),
        lat: 18.518 + (Math.random() - 0.5) * 0.04,
        lng: 73.67 + (Math.random() - 0.5) * 0.08,
        phone: phone.trim() || undefined,
        openHours: openHours.trim() || 'Mon–Sat · 9:00 AM – 5:00 PM',
        costTier,
        verifiedSource: verifiedSource.trim(),
        lastUpdatedISO: todayISO,
        ...(layer === 'local_work' && Number(monthlyPayINR) > 0
          ? {
              monthlyPayINR: Number(monthlyPayINR),
              daytimeOnly: true,
              defaultCommuteCostINR: 30,
              nearestPalnaKm: 0.7,
              nearestPalnaName: 'Nearest Village Anganwadi / Palna Wing',
            }
          : {}),
      };

      const saved = await publishVerifiedResourceToFirestore(newPinPayload);
      onResourcePublished(saved);
      setSuccessMsg(
        `"${saved.name}" published (${saved.verifiedSource} · ${saved.lastUpdatedISO}).`
      );
      setName('');
      setAddress('');
      setPhone('');
      setVerifiedSource('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not publish listing. Please verify your Partner sign-in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-forest-canopy/10 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tp.submitBadge}</span>
          </div>
          <h2 className="text-xl font-medium text-forest-canopy">
            {tp.submitTitle}
          </h2>
          <p className="text-xs text-moss-ink">
            {tp.submitDesc}
          </p>
        </div>

        <div className="shrink-0">
          {partnerUser ? (
            <div className="flex items-center gap-2 bg-linen px-3 py-2 rounded-[4px] border border-forest-canopy/15">
              <div className="text-xs">
                <p className="font-medium text-forest-canopy">{partnerUser.displayName || 'Verified Partner'}</p>
                <p className="text-quiet-gray">{partnerUser.email}</p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] border border-forest-canopy/20 bg-paper-white text-xs font-medium text-forest-canopy hover:bg-oat-paper cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                {tp.signOutBtn}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{tp.googleSignInBtn}</span>
            </button>
          )}
        </div>
      </div>

      {authError && <p className="text-sm text-emergency-red">{authError}</p>}

      {!partnerUser ? (
        <div className="bg-linen rounded-[8px] p-4 border border-forest-canopy/12 text-sm text-moss-ink">
          {tp.signInPrompt}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldName}</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Pirangut SHG Tailoring Cooperative"
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldLayer}</span>
              <select
                value={layer}
                onChange={(e) => setLayer(e.target.value as MapLayerCategory)}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              >
                <option value="clinic_aam">{tmLayers.clinic_aam.label}</option>
                <option value="pharmacy_generic">{tmLayers.pharmacy_generic.label}</option>
                <option value="local_work">{tmLayers.local_work.label}</option>
                <option value="childcare_palna">{tmLayers.childcare_palna.label}</option>
                <option value="skilling_hub">{tmLayers.skilling_hub.label}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldSubCat}</span>
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldAddress}</span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Near Gram Panchayat Office, Pirangut, Mulshi"
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldPincode}</span>
              <input
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy tabular-nums"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldDistrict}</span>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldOpenHours}</span>
              <input
                type="text"
                value={openHours}
                onChange={(e) => setOpenHours(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldCostTier}</span>
              <select
                value={costTier}
                onChange={(e) => setCostTier(e.target.value as VerifiedMapPin['costTier'])}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              >
                <option value="Free">{costLabels.Free}</option>
                <option value="Govt">{costLabels.Govt}</option>
                <option value="Subsidized">{costLabels.Subsidized}</option>
                <option value="Paid Role">{costLabels['Paid Role']}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldSource}</span>
              <input
                type="text"
                required
                value={verifiedSource}
                onChange={(e) => setVerifiedSource(e.target.value)}
                placeholder="e.g. MSRLM Umed Block Verification"
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-moss-ink">{tp.fieldPhone}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91..."
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy"
              />
            </label>

            {layer === 'local_work' && (
              <label className="space-y-1">
                <span className="text-xs font-medium text-moss-ink">{tp.fieldMonthlyPay}</span>
                <input
                  type="number"
                  min={0}
                  value={monthlyPayINR}
                  onChange={(e) => setMonthlyPayINR(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-linen border border-forest-canopy/20 rounded-[4px] text-forest-canopy tabular-nums"
                />
              </label>
            )}
          </div>

          {submitError && <p className="text-sm text-emergency-red">{submitError}</p>}
          {successMsg && (
            <p className="text-sm text-clinic-teal font-medium flex items-center gap-1.5 bg-linen p-3 rounded-[4px] border border-clinic-teal/25">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? tp.publishingBtn : tp.publishBtn}</span>
          </button>
        </form>
      )}
    </section>
  );
}
