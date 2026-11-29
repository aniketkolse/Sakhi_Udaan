import { useState } from 'react';
import {
  Bookmark,
  Check,
  ChefHat,
  Clock,
  Flame,
  Printer,
  Search,
  Share2,
  Star,
  Users,
} from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';

interface DecoyScreenProps {
  language: LanguageCode;
  pinRequired: boolean;
  onVerifyPinAndRestore: (pin: string) => Promise<boolean>;
  onRestoreDirect: () => void;
}

type DishTab = 'methi' | 'chapati' | 'dal_rice';

const THALI_PHOTO = '/src/assets/images/decoy_methi_bhaji_thali_1795941324339.jpg';
const PREP_PHOTO = '/src/assets/images/decoy_methi_prep_board_1795941321705.jpg';

const RECIPE_DATA = {
  siteName: 'Gharghuti Ruchkar',
  siteTag: 'Everyday Maharashtrian & Indian Home Kitchen',
  navItems: ['Daily Thali', 'Sabzi & Bhaji', 'Dal & Rice', 'Roti & Bhakri', 'Tiffin Ideas'],
  title: 'Homestyle Methi Bhaji Thali — Garlic Fenugreek, Soft Chapatis, Tadka Dal & Steamed Rice',
  subtitle:
    'A comforting 40-minute everyday Maharashtrian lunch thali featuring non-bitter Lasooni Methi with yellow moong dal, phulka chapatis that stay soft in tiffins, golden toor varan tadka, and fluffy Indrayani rice.',
  author: 'Meera Kulkarni · Pune Home Kitchen',
  updated: 'Updated Nov 2026',
  rating: '4.9 (284 home cooks)',
  prepMin: 15,
  cookMin: 25,
  ingredientsByTab: {
    methi: [
      { id: 'm1', qtyPer2: 1, unit: 'medium bunch', name: 'Fresh Methi (fenugreek leaves), plucked & washed twice' },
      { id: 'm2', qtyPer2: 2, unit: 'tbsp', name: 'Yellow Moong Dal (soaked 20 min & drained)' },
      { id: 'm3', qtyPer2: 6, unit: 'cloves', name: 'Fresh Garlic, coarsely crushed (lasoon)' },
      { id: 'm4', qtyPer2: 2, unit: 'nos', name: 'Green Chilies, finely slit' },
      { id: 'm5', qtyPer2: 1, unit: 'tbsp', name: 'Roasted crushed peanuts (shengdana koot)' },
      { id: 'm6', qtyPer2: 1.5, unit: 'tbsp', name: 'Groundnut oil, 1/2 tsp cumin seeds, pinch of hing & turmeric' },
    ],
    chapati: [
      { id: 'c1', qtyPer2: 1.5, unit: 'cups', name: 'Chakki fresh whole-wheat flour (gehu atta)' },
      { id: 'c2', qtyPer2: 0.75, unit: 'cup', name: 'Lukewarm water (for soft, pliable dough)' },
      { id: 'c3', qtyPer2: 1, unit: 'tsp', name: 'Oil or melted ghee for layering (ghadichi poli)' },
      { id: 'c4', qtyPer2: 0.25, unit: 'tsp', name: 'Salt & dry atta for dusting' },
    ],
    dal_rice: [
      { id: 'd1', qtyPer2: 0.5, unit: 'cup', name: 'Toor Dal (split pigeon peas), rinsed well' },
      { id: 'd2', qtyPer2: 0.75, unit: 'cup', name: 'Indrayani or Sona Masoori rice, soaked 15 min' },
      { id: 'd3', qtyPer2: 1, unit: 'tbsp', name: 'Desi ghee (for tadka & finishing over hot rice)' },
      { id: 'd4', qtyPer2: 1, unit: 'tsp', name: 'Mustard seeds, cumin, 8 curry leaves, 1 dried red chili & hing' },
      { id: 'd5', qtyPer2: 0.5, unit: 'tsp', name: 'Turmeric, 1 small chopped tomato, fresh coriander & lemon' },
    ],
  },
  stepsByTab: {
    methi: [
      'Pluck tender methi leaves and thin stems. Wash thoroughly in a wide bowl of water twice so no grit stays behind, then drain in a colander for 5 minutes before chopping roughly.',
      'Heat groundnut oil in an iron kadhai on medium flame. Add cumin seeds and a pinch of hing, followed immediately by crushed garlic and green chilies. Saute 30 seconds until garlic turns light golden.',
      'Stir in the drained soaked yellow moong dal and a pinch of turmeric. Cook covered for 2 minutes with 2 tablespoons of water so the dal softens slightly while holding its shape.',
      'Add the chopped methi leaves and salt. Do NOT cover the pan after adding methi — cooking uncovered on medium heat keeps the leaves bright green and removes bitterness naturally.',
      'Once moisture evaporates (5–6 minutes), sprinkle roasted peanut koot, toss for 1 minute, and switch off the flame. Serve hot beside chapati.',
    ],
    chapati: [
      'Mix whole-wheat flour and salt in a parat. Add lukewarm water gradually and knead for 5 minutes until smooth and springy. Coat lightly with oil and rest covered for 15 minutes.',
      'Divide into equal lemon-sized balls. Roll a small disc, brush a tiny drop of oil, sprinkle dry flour, fold into a half-moon and then a triangle (traditional Maharashtrian ghadichi poli).',
      'Roll evenly into a thin circle without pressing hard on the edges. Place onto a medium-hot iron tawa.',
      'Flip as soon as tiny bubbles appear (about 20 seconds). Cook the second side 30 seconds, then press gently with a clean cotton cloth until it puffs up with light golden spots.',
      'Brush lightly with homemade ghee and stack inside a cotton-lined casserole so they stay pillow-soft for lunch or tiffin.',
    ],
    dal_rice: [
      'Wash toor dal and rice in separate steel dabbas (or cook dal with turmeric, 1.5 cups water, and a drop of oil for 3 whistles in a pressure cooker; cook rice with 1.75 cups water for 2 whistles).',
      'Whisk the cooked toor dal until velvety smooth. Add warm water to adjust consistency, chopped tomato, salt, and simmer gently for 5 minutes.',
      'Prepare the tadka: warm 1 tbsp ghee in a small tadka pan. Pop mustard seeds and cumin, then add hing, curry leaves, crushed garlic, and a whole dried red chili.',
      'Pour the sizzling tadka directly over the simmering dal, garnish with fresh coriander, and squeeze a few drops of lemon right before serving.',
      'Fluff the steamed rice with a fork, mould neatly on the steel thali, top with a spoonful of warm ghee, and serve alongside Methi Bhaji, hot chapatis, and cucumber koshimbir.',
    ],
  },
  tips: [
    'Never cover methi bhaji after adding the leaves — trapped steam turns fenugreek dull and slightly bitter.',
    'Soaking yellow moong dal for 20 minutes adds gentle sweetness and protein while keeping the bhaji light.',
    'Resting chapati dough for 15 minutes relaxes the wheat gluten so rotis stay soft even 5 hours later in a lunchbox.',
  ],
  relatedRecipes: [
    { name: 'Kanda Batata Poha (15 Min Breakfast)', time: '15 min', category: 'Breakfast' },
    { name: 'Bharli Vangi & Jowar Bhakri', time: '35 min', category: 'Daily Thali' },
    { name: 'Pithla Bhakri with Thecha', time: '25 min', category: 'Village Classic' },
    { name: 'Cucumber Peanut Koshimbir', time: '10 min', category: 'Side Salad' },
  ],
};

function formatScaledQty(qtyPer2: number, servings: number): string {
  const val = (qtyPer2 * servings) / 2;
  if (Math.abs(val - 0.25) < 0.01) return '¼';
  if (Math.abs(val - 0.5) < 0.01) return '½';
  if (Math.abs(val - 0.75) < 0.01) return '¾';
  if (Math.abs(val - 1.25) < 0.01) return '1¼';
  if (Math.abs(val - 1.5) < 0.01) return '1½';
  if (Math.abs(val - 2.25) < 0.01) return '2¼';
  if (Math.abs(val - 2.5) < 0.01) return '2½';
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export function DecoyScreen({
  language,
  pinRequired,
  onVerifyPinAndRestore,
  onRestoreDirect,
}: DecoyScreenProps) {
  const [activeDish, setActiveDish] = useState<DishTab>('methi');
  const [servings, setServings] = useState<number>(4);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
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

  const toggleIngredient = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const ingredients = RECIPE_DATA.ingredientsByTab[activeDish];
  const steps = RECIPE_DATA.stepsByTab[activeDish];

  const dishTabLabels: Record<DishTab, string> =
    language === 'mr'
      ? { methi: 'मेथीची भाजी', chapati: 'मऊ चपाती', dal_rice: 'वरण-भात (डाळ व भात)' }
      : language === 'hi'
        ? { methi: 'मेथी की सब्ज़ी', chapati: 'नरम चपाती', dal_rice: 'तड़का दाल और चावल' }
        : { methi: 'Methi Bhaji', chapati: 'Soft Chapatis', dal_rice: 'Tadka Dal & Rice' };

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#26221e] flex flex-col">
      {/* Authentic Indian Food Blog Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#e8e2d9]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#b45309] text-white flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="leading-tight truncate">
              <p className="text-base sm:text-lg font-semibold tracking-tight text-[#26221e]">
                {RECIPE_DATA.siteName}
              </p>
              <p className="hidden sm:block text-[11px] text-[#78716c]">{RECIPE_DATA.siteTag}</p>
            </div>
          </div>

          <nav aria-label="Recipe categories" className="hidden lg:flex items-center gap-6 text-sm text-[#57534e]">
            {RECIPE_DATA.navItems.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  if (idx === 1) setActiveDish('methi');
                  else if (idx === 2) setActiveDish('dal_rice');
                  else if (idx === 3) setActiveDish('chapati');
                }}
                className={`whitespace-nowrap transition-colors cursor-pointer ${
                  idx === 0
                    ? 'text-[#9a3412] font-medium'
                    : 'hover:text-[#26221e]'
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center bg-[#f5f1ea] border border-[#e7e0d6] rounded-md px-2.5 h-9 w-44">
              <Search className="w-3.5 h-3.5 text-[#78716c] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search recipes..."
                aria-label="Search recipes"
                className="bg-transparent border-0 text-xs px-2 w-full focus:outline-none text-[#26221e]"
              />
            </div>

            {/* Discreet Bookmark button looks like normal Save Recipe, while subtle icon in top-right restores session */}
            <button
              type="button"
              onClick={handleRestoreClick}
              aria-label="Restore Sakhi Udaan"
              title="Saved recipe collection"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#e7e0d6] bg-[#faf8f4] text-xs font-medium text-[#57534e] hover:text-[#26221e] hover:border-[#c7bfb4] cursor-pointer whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
              <span>Saved</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Recipe Layout */}
      <main className="max-w-[1180px] w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        {/* Left / Center Recipe Article (8 columns) */}
        <article className="lg:col-span-8 space-y-6">
          {/* Breadcrumb & Title */}
          <div className="space-y-3">
            <p className="text-xs text-[#78716c]">
              Home <span className="mx-1.5">/</span> Daily Thali <span className="mx-1.5">/</span>{' '}
              <span className="text-[#9a3412] font-medium">Methi Bhaji, Chapati, Dal &amp; Rice</span>
            </p>
            <h1 className="text-[28px] sm:text-[38px] font-semibold leading-[1.14] tracking-tight text-[#1c1917]">
              {RECIPE_DATA.title}
            </h1>
            <p className="text-[15px] sm:text-base text-[#57534e] leading-relaxed">
              {RECIPE_DATA.subtitle}
            </p>

            {/* Author & Rating Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#e8e2d9]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57534e] pt-3">
                <span className="font-medium text-[#1c1917]">{RECIPE_DATA.author}</span>
                <span>·</span>
                <span>{RECIPE_DATA.updated}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-[#b45309] font-medium">
                  <Star className="w-3.5 h-3.5 fill-[#b45309]" aria-hidden="true" />
                  {RECIPE_DATA.rating}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#e7e0d6] bg-white text-xs text-[#44403c] hover:bg-[#f5f1ea] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Print Recipe
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2200);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#e7e0d6] bg-white text-xs text-[#44403c] hover:bg-[#f5f1ea] cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {savedNotice ? 'Link Copied' : 'Share'}
                </button>
              </div>
            </div>
          </div>

          {/* Hero Thali Food Photography */}
          <figure className="space-y-2">
            <div className="rounded-xl overflow-hidden border border-[#e8e2d9] bg-[#f3ede4] aspect-[16/9]">
              <img
                src={THALI_PHOTO}
                alt="Traditional Maharashtrian stainless steel thali with green Methi Bhaji with moong dal, soft folded whole-wheat chapatis, steamed white rice with ghee, golden tadka dal, and cucumber koshimbir"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-xs text-[#78716c]">
              Freshly prepared Lasooni Methi Bhaji served in a stainless steel thali with warm phulka chapatis, steamed Indrayani rice with ghee, and mustard-curry leaf toor varan dal.
            </figcaption>
          </figure>

          {/* Compact Timing & Serving Strip */}
          <div className="bg-white rounded-xl border border-[#e8e2d9] p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="space-y-0.5">
              <p className="text-xs text-[#78716c] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
                Prep Time
              </p>
              <p className="font-semibold text-[#1c1917] tabular-nums">{RECIPE_DATA.prepMin} mins</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#78716c] flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
                Cook Time
              </p>
              <p className="font-semibold text-[#1c1917] tabular-nums">{RECIPE_DATA.cookMin} mins</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#78716c] flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
                Servings
              </p>
              <div className="inline-flex items-center gap-1 pt-0.5">
                {[2, 4, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setServings(n)}
                    className={`px-2 py-0.5 rounded text-xs font-medium tabular-nums cursor-pointer ${
                      servings === n
                        ? 'bg-[#b45309] text-white'
                        : 'bg-[#f5f1ea] text-[#57534e] hover:bg-[#e7e0d6]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-[#78716c]">Course</p>
              <p className="font-semibold text-[#1c1917]">Everyday Lunch</p>
            </div>
          </div>

          {/* Dish Component Switcher: Methi Bhaji | Soft Chapatis | Tadka Dal & Rice */}
          <div className="bg-white rounded-xl border border-[#e8e2d9] overflow-hidden">
            <div className="flex border-b border-[#e8e2d9] bg-[#faf8f4] p-1.5 gap-1.5 overflow-x-auto">
              {(['methi', 'chapati', 'dal_rice'] as DishTab[]).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveDish(tabKey)}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    activeDish === tabKey
                      ? 'bg-white text-[#9a3412] border border-[#e7e0d6]'
                      : 'text-[#57534e] hover:text-[#1c1917]'
                  }`}
                >
                  {dishTabLabels[tabKey]}
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-7 space-y-7">
              {/* Interactive Checkable Ingredients */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[#1c1917]">
                    Ingredients ({servings} servings)
                  </h2>
                  <span className="text-xs text-[#78716c]">Tap items as you prep</span>
                </div>

                <ul className="divide-y divide-[#f0ebe2]">
                  {ingredients.map((item) => {
                    const checked = Boolean(checkedIds[item.id]);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => toggleIngredient(item.id)}
                          className="w-full py-2.5 flex items-start gap-3 text-left cursor-pointer group"
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#15803d] border-[#15803d] text-white'
                                : 'border-[#c7bfb4] bg-white group-hover:border-[#9a3412]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          </span>
                          <span
                            className={`text-sm leading-relaxed ${
                              checked ? 'line-through text-[#a8a29e]' : 'text-[#292524]'
                            }`}
                          >
                            <strong className="font-semibold tabular-nums">
                              {formatScaledQty(item.qtyPer2, servings)} {item.unit}
                            </strong>{' '}
                            {item.name}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Step-by-Step Cooking Instructions */}
              <div className="space-y-3 pt-2 border-t border-[#f0ebe2]">
                <h2 className="text-lg font-semibold text-[#1c1917]">Method — Step by Step</h2>
                <ol className="space-y-4">
                  {steps.map((step, index) => (
                    <li key={step} className="flex items-start gap-3.5">
                      <span className="w-6 h-6 rounded-full bg-[#fef3c7] text-[#9a3412] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {index + 1}
                      </span>
                      <p className="text-sm sm:text-[15px] text-[#292524] leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </article>

        {/* Right Editorial Sidebar (4 columns) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Prep Ingredients Photo Card */}
          <div className="bg-white rounded-xl border border-[#e8e2d9] overflow-hidden">
            <div className="aspect-[4/3] bg-[#f3ede4]">
              <img
                src={PREP_PHOTO}
                alt="Fresh washed green methi leaves in a steel colander beside chopped garlic, green chilies, yellow moong dal, turmeric, and cumin seeds"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 space-y-2">
              <h3 className="text-sm font-semibold text-[#1c1917]">Kitchen Tips for Non-Bitter Methi</h3>
              <ul className="space-y-2 text-xs text-[#57534e] leading-relaxed">
                {RECIPE_DATA.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="text-[#b45309] font-bold">·</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Popular Everyday Recipes */}
          <div className="bg-white rounded-xl border border-[#e8e2d9] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#1c1917]">More Everyday Thali Ideas</h3>
            <div className="divide-y divide-[#f0ebe2]">
              {RECIPE_DATA.relatedRecipes.map((rec) => (
                <div key={rec.name} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-[#292524]">{rec.name}</p>
                    <p className="text-xs text-[#78716c]">{rec.category}</p>
                  </div>
                  <span className="text-xs text-[#78716c] tabular-nums shrink-0">{rec.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Nutrition Per Thali Note */}
          <div className="bg-[#f5f1ea] rounded-xl border border-[#e7e0d6] p-4 space-y-1.5 text-xs text-[#57534e]">
            <p className="font-semibold text-[#1c1917]">Approx. Nutrition (1 Thali Serving)</p>
            <p className="tabular-nums">Energy: 540 kcal · Protein: 17g · Dietary Fiber: 11g · Natural Iron &amp; Folate from fresh methi leaves</p>
          </div>
        </aside>
      </main>

      {/* Authentic Quiet Food Blog Footer (Clicking Copyright also quietly restores session) */}
      <footer className="bg-white border-t border-[#e8e2d9] py-6 px-4 sm:px-6 text-xs text-[#78716c]">
        <div className="max-w-[1180px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <p>© 2026 {RECIPE_DATA.siteName} · Home-Tested Maharashtrian &amp; Everyday Indian Recipes</p>
          <button
            type="button"
            onClick={handleRestoreClick}
            className="text-[#78716c] hover:text-[#26221e] underline-offset-2 hover:underline cursor-pointer"
          >
            Back to Reading List
          </button>
        </div>
      </footer>

      {showUnlockPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="decoy-unlock-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleUnlockSubmit}
            className="bg-white rounded-xl p-6 max-w-sm w-full border border-[#e7e0d6] space-y-4"
          >
            <h2 id="decoy-unlock-title" className="text-lg font-semibold text-[#1c1917]">
              Enter 4-Digit Vault PIN
            </h2>
            <p className="text-sm text-[#57534e]">
              Enter your local PIN to return to Sakhi Udaan.
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="4-digit PIN"
              aria-label="4-digit PIN"
              className="w-full px-3 py-3 border border-[#c7bfb4] rounded-md text-lg tracking-widest text-center"
              autoFocus
            />
            {errorMsg && <p className="text-sm text-red-700">{errorMsg}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-md bg-[#028c74] text-white font-medium text-sm cursor-pointer"
              >
                Unlock
              </button>
              <button
                type="button"
                onClick={() => setShowUnlockPrompt(false)}
                className="px-4 py-3 rounded-md border border-[#d6cfc4] text-[#26221e] text-sm cursor-pointer"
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
