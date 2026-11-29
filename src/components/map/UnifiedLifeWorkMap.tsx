import { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Baby,
  Briefcase,
  Building2,
  GraduationCap,
  List,
  Map as MapIcon,
  MapPin,
  Pill,
  Search,
} from 'lucide-react';
import type {
  BarrierReducedType,
  LanguageCode,
  MapLayerCategory,
  VerifiedMapPin,
} from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { COST_TIER_LABELS, localizePin } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import type { MapCategoryFilter } from '../layout/FloatingNavCard';
import { MapPinDrawer } from './MapPinDrawer';
import { PincodeDeliveryBox } from './PincodeDeliveryBox';

interface UnifiedLifeWorkMapProps {
  pins: VerifiedMapPin[];
  language: LanguageCode;
  liteMode: boolean;
  mapsApiKey: string;
  mapsQuotaExceeded: boolean;
  selectedCategory: MapCategoryFilter;
  onChangeCategory: (category: MapCategoryFilter) => void;
  selectedPinIdFromNav?: string;
  defaultPincode?: string;
  onLogReferralCompleted: (pin: VerifiedMapPin, barrier: BarrierReducedType) => void;
  onLogServiceAccessed: (category: string) => void;
}

type AreaFilter = 'all' | 'pcmc' | 'pune' | 'rural';

const LAYER_ICONS: Record<MapLayerCategory, typeof Building2> = {
  clinic_aam: Building2,
  pharmacy_generic: Pill,
  local_work: Briefcase,
  childcare_palna: Baby,
  skilling_hub: GraduationCap,
};

const ALL_LAYERS: MapLayerCategory[] = [
  'clinic_aam',
  'pharmacy_generic',
  'local_work',
  'childcare_palna',
  'skilling_hub',
];

const DEFAULT_CENTER = { lat: 18.568, lng: 73.79 };

// Light Green for unselected nearby pins, Dark Green for the selected pin
const PIN_LIGHT_BG = '#86efac';
const PIN_LIGHT_BORDER = '#15803d';
const PIN_LIGHT_GLYPH = '#064e3b';

const PIN_DARK_BG = '#013126';
const PIN_DARK_BORDER = '#ffffff';
const PIN_DARK_GLYPH = '#ffffff';

function MapCameraSync({ selectedPin }: { selectedPin: VerifiedMapPin | null }) {
  const map = useMap();

  useEffect(() => {
    if (map && selectedPin) {
      map.panTo({ lat: selectedPin.lat, lng: selectedPin.lng });
    }
  }, [map, selectedPin]);

  return null;
}

export function UnifiedLifeWorkMap({
  pins,
  language,
  liteMode,
  mapsApiKey,
  mapsQuotaExceeded,
  selectedCategory,
  onChangeCategory,
  selectedPinIdFromNav,
  defaultPincode,
  onLogReferralCompleted,
  onLogServiceAccessed,
}: UnifiedLifeWorkMapProps) {
  const t = UI_STRINGS[language];
  const tm = TABS_STRINGS[language].map;
  const costLabels = COST_TIER_LABELS[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [selectedPinId, setSelectedPinId] = useState<string>(
    selectedPinIdFromNav ||
      pins.find((p) => p.id === 'pcmc-ycm-hospital-pimpri')?.id ||
      pins[0]?.id ||
      ''
  );
  const [preferListView, setPreferListView] = useState(false);

  useEffect(() => {
    if (selectedPinIdFromNav) {
      setSelectedPinId(selectedPinIdFromNav);
      setAreaFilter('all');
      setSearchQuery('');
    }
  }, [selectedPinIdFromNav]);

  const localizedPins = useMemo(
    () => pins.map((pin) => localizePin(pin, language)),
    [pins, language]
  );

  const matchesArea = (rawDistrict: string, area: AreaFilter) => {
    if (area === 'all') return true;
    const d = rawDistrict.toLowerCase();
    if (area === 'pcmc') return d.includes('pimpri') || d.includes('pcmc');
    if (area === 'pune') return d.includes('pune city');
    if (area === 'rural') return d.includes('mulshi') || d.includes('rural');
    return true;
  };

  const filteredPins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localizedPins.filter((pin, idx) => {
      const rawPin = pins[idx];
      if (selectedCategory !== 'all' && pin.layer !== selectedCategory) return false;
      if (rawPin && !matchesArea(rawPin.district, areaFilter)) return false;
      if (!q) return true;
      return (
        pin.name.toLowerCase().includes(q) ||
        pin.district.toLowerCase().includes(q) ||
        pin.pincode.includes(q) ||
        pin.subCategory.toLowerCase().includes(q) ||
        pin.address.toLowerCase().includes(q) ||
        (rawPin
          ? rawPin.name.toLowerCase().includes(q) ||
            rawPin.district.toLowerCase().includes(q) ||
            rawPin.address.toLowerCase().includes(q)
          : false)
      );
    });
  }, [localizedPins, pins, selectedCategory, areaFilter, searchQuery]);

  const selectedPin = useMemo(
    () => filteredPins.find((p) => p.id === selectedPinId) || filteredPins[0] || null,
    [filteredPins, selectedPinId]
  );

  const canRenderGoogleMap =
    Boolean(mapsApiKey) && !liteMode && !mapsQuotaExceeded && !preferListView;

  const svgBounds = useMemo(() => {
    const lats = filteredPins.map((p) => p.lat);
    const lngs = filteredPins.map((p) => p.lng);
    const minLat = Math.min(...lats, 18.485);
    const maxLat = Math.max(...lats, 18.735);
    const minLng = Math.min(...lngs, 73.6);
    const maxLng = Math.max(...lngs, 73.94);
    return { minLat, maxLat, minLng, maxLng };
  }, [filteredPins]);

  const handleSelectPin = (pin: VerifiedMapPin) => {
    setSelectedPinId(pin.id);
    onLogServiceAccessed(pin.layer);
  };

  return (
    <div className="max-w-[1340px] mx-auto px-3 sm:px-6 py-6 pb-24 lg:pb-12 space-y-6">
      <section className="bg-paper-white text-forest-canopy rounded-[12px] border border-forest-canopy/10 p-5 sm:p-8 space-y-6">
        {/* Clean Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-forest-canopy/10 pb-5">
          <div className="space-y-1">
            <h1 className="text-[28px] sm:text-[38px] font-light leading-[1.08] text-forest-canopy">
              {tm.titleStart}
              <span className="editorial-accent text-clinic-teal">{tm.titleAccent}</span>
            </h1>
            <p className="text-sm sm:text-base text-moss-ink max-w-2xl">{tm.subtitle}</p>
          </div>

          <div className="inline-flex items-center rounded-[4px] border border-forest-canopy/15 overflow-hidden shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setPreferListView(false)}
              disabled={liteMode || !mapsApiKey || mapsQuotaExceeded}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium transition-calm cursor-pointer disabled:opacity-45 ${
                canRenderGoogleMap
                  ? 'bg-forest-canopy text-paper-white'
                  : 'bg-paper-white text-moss-ink hover:bg-canvas-ivory'
              }`}
            >
              <MapIcon className="w-4 h-4" aria-hidden="true" />
              <span>{tm.googleMapBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setPreferListView(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium transition-calm cursor-pointer ${
                !canRenderGoogleMap
                  ? 'bg-forest-canopy text-paper-white'
                  : 'bg-paper-white text-moss-ink hover:bg-canvas-ivory'
              }`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
              <span>{tm.liteListBtn}</span>
            </button>
          </div>
        </div>

        {/* Simple Single-Tap Category Tabs + Search */}
        <div className="space-y-3">
          {/* Simple 1-Tap Area Filter: All | Pimpri-Chinchwad | Pune City | Mulshi / Rural */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: t.mapAreaAll },
                { id: 'pcmc', label: t.mapAreaPcmc },
                { id: 'pune', label: t.mapAreaPune },
                { id: 'rural', label: t.mapAreaRural },
              ] as Array<{ id: AreaFilter; label: string }>
            ).map((area) => {
              const isSelected = areaFilter === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setAreaFilter(area.id)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 min-h-[38px] rounded-[4px] text-xs font-medium border transition-calm cursor-pointer ${
                    isSelected
                      ? 'bg-jade-fill text-paper-white border-jade-fill'
                      : 'bg-paper-white text-moss-ink border-forest-canopy/15 hover:border-forest-canopy/40'
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={`px-3.5 py-2 min-h-[42px] rounded-[4px] text-xs sm:text-sm font-medium border transition-calm cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                  : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35'
              }`}
            >
              {tm.allLayersBtn} ({pins.length})
            </button>

            {ALL_LAYERS.map((layer) => {
              const Icon = LAYER_ICONS[layer];
              const labels = tm.layers[layer];
              const isSelected = selectedCategory === layer;
              const count = pins.filter((p) => p.layer === layer).length;
              return (
                <button
                  key={layer}
                  type="button"
                  onClick={() => onChangeCategory(layer)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] text-xs sm:text-sm font-medium border transition-calm cursor-pointer ${
                    isSelected
                      ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                      : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? 'text-paper-white' : 'text-clinic-teal'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{labels.shortLabel}</span>
                  <span className="tabular-nums text-[11px] opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Search + Clear Map Pin Color Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-quiet-gray absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tm.searchPlaceholder}
                aria-label={tm.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] bg-canvas-ivory border border-forest-canopy/15 rounded-[4px] text-sm text-forest-canopy focus:bg-paper-white focus:outline-none focus:border-forest-canopy"
              />
            </div>

            {/* Pin Color Legend: Light Green = Nearby, Dark Green = Selected */}
            <div className="inline-flex items-center gap-4 text-xs text-moss-ink bg-canvas-ivory px-3.5 py-2 rounded-[4px] border border-forest-canopy/10 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-full border shrink-0"
                  style={{ backgroundColor: PIN_LIGHT_BG, borderColor: PIN_LIGHT_BORDER }}
                  aria-hidden="true"
                />
                <span>{t.mapLegendNearby}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-forest-canopy">
                <span
                  className="w-3.5 h-3.5 rounded-full border-2 border-paper-white ring-1 ring-forest-canopy shrink-0"
                  style={{ backgroundColor: PIN_DARK_BG }}
                  aria-hidden="true"
                />
                <span>{t.mapLegendSelected}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Map Canvas + Clean Scannable Place Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            {canRenderGoogleMap ? (
              <div className="rounded-[10px] overflow-hidden border border-forest-canopy/15 bg-linen h-[460px] w-full">
                <APIProvider apiKey={mapsApiKey} region="IN">
                  <GoogleMap
                    defaultCenter={DEFAULT_CENTER}
                    defaultZoom={11}
                    mapId="DEMO_MAP_ID"
                    gestureHandling="greedy"
                    disableDefaultUI={false}
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <MapCameraSync selectedPin={selectedPin} />
                    {filteredPins.map((pin) => {
                      const isSelected = selectedPin?.id === pin.id;
                      return (
                        <AdvancedMarker
                          key={pin.id}
                          position={{ lat: pin.lat, lng: pin.lng }}
                          title={pin.name}
                          onClick={() => handleSelectPin(pin)}
                          zIndex={isSelected ? 50 : 10}
                        >
                          <Pin
                            background={isSelected ? PIN_DARK_BG : PIN_LIGHT_BG}
                            borderColor={isSelected ? PIN_DARK_BORDER : PIN_LIGHT_BORDER}
                            glyphColor={isSelected ? PIN_DARK_GLYPH : PIN_LIGHT_GLYPH}
                            scale={isSelected ? 1.32 : 1}
                          />
                        </AdvancedMarker>
                      );
                    })}
                  </GoogleMap>
                </APIProvider>
              </div>
            ) : (
              /* Low-Data / Fallback Village Map using Light Green & Dark Green Pins */
              <div className="rounded-[10px] border border-forest-canopy/15 bg-canvas-ivory p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-moss-ink">
                  <span className="font-medium text-forest-canopy">{tm.lowDataMapTitle}</span>
                  <span>{liteMode ? tm.liteActiveTag : tm.offlineReadyTag}</span>
                </div>
                <div className="relative w-full h-[360px] bg-paper-white rounded-[8px] border border-forest-canopy/10 overflow-hidden">
                  <svg
                    viewBox="0 0 640 340"
                    className="w-full h-full"
                    role="img"
                    aria-label={tm.lowDataMapTitle}
                  >
                    <path
                      d="M 45 145 Q 190 190, 320 205 T 595 160"
                      fill="none"
                      stroke="#ede9e3"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 45 145 Q 190 190, 320 205 T 595 160"
                      fill="none"
                      stroke="#9ca3af"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                      opacity="0.55"
                    />
                    <text x="36" y="316" fontSize="11" fill="#5f6663">
                      {language === 'mr'
                        ? 'मुळशी / पौड (412108)'
                        : language === 'hi'
                          ? 'मुलशी / पौड (412108)'
                          : 'Mulshi / Paud (412108)'}
                    </text>
                    <text x="235" y="316" fontSize="11" fill="#5f6663">
                      {language === 'mr'
                        ? 'पिंपरी-चिंचवड / भोसरी (411018)'
                        : language === 'hi'
                          ? 'पिंपरी-चिंचवड / भोसरी (411018)'
                          : 'Pimpri-Chinchwad / Bhosari (411018)'}
                    </text>
                    <text x="480" y="316" fontSize="11" fill="#5f6663">
                      {language === 'mr'
                        ? 'पुणे शहर / कोथरूड (411001)'
                        : language === 'hi'
                          ? 'पुणे शहर / कोथरूड (411001)'
                          : 'Pune City / Kothrud (411001)'}
                    </text>

                    {filteredPins.map((pin) => {
                      const xRatio =
                        (pin.lng - svgBounds.minLng) /
                        Math.max(0.01, svgBounds.maxLng - svgBounds.minLng);
                      const yRatio =
                        1 -
                        (pin.lat - svgBounds.minLat) /
                          Math.max(0.01, svgBounds.maxLat - svgBounds.minLat);
                      const cx = 48 + xRatio * 540;
                      const cy = 42 + yRatio * 235;
                      const isSelected = selectedPin?.id === pin.id;
                      return (
                        <g
                          key={pin.id}
                          onClick={() => handleSelectPin(pin)}
                          className="cursor-pointer"
                        >
                          {isSelected && (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={17}
                              fill={PIN_LIGHT_BG}
                              opacity={0.55}
                            />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isSelected ? 10.5 : 8}
                            fill={isSelected ? PIN_DARK_BG : PIN_LIGHT_BG}
                            stroke={isSelected ? PIN_DARK_BORDER : PIN_LIGHT_BORDER}
                            strokeWidth={isSelected ? '2.5' : '1.75'}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <p className="text-xs text-quiet-gray">{tm.svgHint}</p>
              </div>
            )}
          </div>

          {/* Right Column: Clean, Scannable Place List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredPins.length === 0 ? (
              <div className="bg-canvas-ivory rounded-[8px] p-6 border border-forest-canopy/12 text-sm text-moss-ink">
                {tm.noResults}
              </div>
            ) : (
              filteredPins.map((pin) => {
                const layerLabel = tm.layers[pin.layer];
                const isSelected = selectedPin?.id === pin.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => handleSelectPin(pin)}
                    className={`w-full text-left rounded-[8px] p-4 border transition-calm cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'bg-canvas-ivory border-2 border-forest-canopy text-forest-canopy'
                        : 'bg-paper-white border-forest-canopy/12 text-forest-canopy hover:border-forest-canopy/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-moss-ink">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: isSelected ? PIN_DARK_BG : PIN_LIGHT_BG,
                            border: `1px solid ${isSelected ? PIN_DARK_BG : PIN_LIGHT_BORDER}`,
                          }}
                          aria-hidden="true"
                        />
                        <span>{layerLabel.shortLabel}</span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-clinic-teal">
                        {pin.monthlyPayINR
                          ? `₹${pin.monthlyPayINR.toLocaleString('en-IN')}${tm.perMonthSuffix}`
                          : costLabels[pin.costTier]}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base font-medium leading-snug text-forest-canopy">
                      {pin.name}
                    </p>

                    <p className="text-xs flex items-center gap-1.5 text-quiet-gray">
                      <MapPin className="w-3.5 h-3.5 text-clinic-teal shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {pin.district} · {pin.pincode} · {pin.openHours}
                      </span>
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Place Details */}
        {selectedPin && (
          <MapPinDrawer
            key={selectedPin.id}
            pin={selectedPin}
            language={language}
            onClose={() => setSelectedPinId('')}
            onMarkReferralCompleted={onLogReferralCompleted}
          />
        )}
      </section>

      {/* Honest 6-Digit Village Pincode Medicine Delivery Check */}
      <PincodeDeliveryBox
        defaultPincode={defaultPincode}
        language={language}
        onLogMedicineCheck={() => onLogServiceAccessed('pincode_delivery_check')}
      />
    </div>
  );
}
