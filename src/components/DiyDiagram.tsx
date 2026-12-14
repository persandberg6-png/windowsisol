import React, { useState } from 'react';
import { CategoryId, DiagramType, Language } from '../types/windowGuide';

interface DiyDiagramProps {
  type: DiagramType;
  caption?: string;
}

export const DiyDiagram: React.FC<DiyDiagramProps> = ({ type, caption }) => {
  return (
    <figure className="rounded-xl border border-stone-200 bg-white overflow-hidden">
      <div className="w-full overflow-hidden bg-[#F8FAFC]">
        <svg
          viewBox="0 0 520 220"
          className="w-full h-auto block"
          role="img"
          aria-label={caption || `DIY architectural cross-section diagram for ${type}`}
        >
          {/* Background zone split: Exterior Cold (Left) vs Interior Warm (Right) */}
          <rect x="0" y="0" width="240" height="220" fill="#EFF6FF" />
          <rect x="240" y="0" width="280" height="220" fill="#FFFBEB" opacity="0.55" />

          {/* Grid lines for architectural blueprint look */}
          <line x1="240" y1="0" x2="240" y2="220" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1" />

          {/* Exterior & Interior Labels */}
          <text x="16" y="22" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#1E40AF" fontWeight="600">
            OUTSIDE (-10°C / WIND)
          </text>
          <text x="352" y="22" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#9A3412" fontWeight="600">
            INDOORS (+21°C)
          </text>

          {/* Wall & Timber Frame Cross Section */}
          <rect x="200" y="34" width="80" height="28" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <text x="208" y="51" fontSize="9" fontFamily="DM Sans, sans-serif" fill="#334155">
            Upper Wall
          </text>

          {/* Fixed Window Frame (Top & Bottom) */}
          <rect x="215" y="62" width="50" height="24" fill="#D6D3D1" stroke="#57534E" strokeWidth="1.5" />
          <rect x="215" y="168" width="50" height="26" fill="#D6D3D1" stroke="#57534E" strokeWidth="1.5" />
          <rect x="200" y="194" width="110" height="16" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <text x="208" y="205" fontSize="9" fontFamily="DM Sans, sans-serif" fill="#334155">
            Window Sill
          </text>

          {/* Moving Sash & Existing Glass Pane */}
          <rect x="226" y="88" width="28" height="78" fill="#F5F5F4" stroke="#78716C" strokeWidth="1.5" />
          <rect x="236" y="92" width="7" height="70" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1" />
          <text x="155" y="132" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#0369A1">
            GLASS
          </text>

          {/* Specific Technique Overlays */}
          {type === 'diagnostic-smoke' && (
            <g>
              <path
                d="M 110 86 Q 175 86 226 86 Q 275 86 305 102"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />
              <polygon points="305,102 296,95 298,105" fill="#0284C7" />
              <circle cx="235" cy="86" r="8" fill="none" stroke="#DC2626" strokeWidth="2" />
              <path d="M 330 140 Q 320 118 335 100 Q 345 92 315 88" fill="none" stroke="#64748B" strokeWidth="2" />
              <text x="342" y="114" fontSize="10" fontWeight="600" fill="#0F172A">
                Smoke bends at leak
              </text>
              <text x="108" y="76" fontSize="9" fill="#1E40AF">
                Cold draft inflow
              </text>
            </g>
          )}

          {type === 'epdm-tape' && (
            <g>
              {/* EPDM D-profile seal in top and bottom rebate */}
              <path d="M 226 86 C 231 80, 239 80, 244 86 Z" fill="#134E4A" stroke="#0F172A" strokeWidth="1" />
              <path d="M 226 168 C 231 162, 239 162, 244 168 Z" fill="#134E4A" stroke="#0F172A" strokeWidth="1" />
              <line x1="252" y1="82" x2="310" y2="72" stroke="#134E4A" strokeWidth="1.2" />
              <text x="315" y="75" fontSize="10" fontWeight="600" fill="#134E4A">
                EPDM D-Profile Seal (3–6 mm)
              </text>
              <text x="315" y="89" fontSize="9" fill="#475569">
                Compressed inside clean sash rebate
              </text>
              <path d="M 140 85 L 210 85" stroke="#0284C7" strokeWidth="2" />
              <line x1="208" y1="77" x2="208" y2="93" stroke="#DC2626" strokeWidth="2" />
              <text x="115" y="76" fontSize="9" fill="#DC2626" fontWeight="600">
                Draft blocked
              </text>
            </g>
          )}

          {type === 'v-strip' && (
            <g>
              {/* V-strip flexing open toward interior */}
              <polyline
                points="250,86 225,84 250,80"
                fill="none"
                stroke="#B45309"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <polyline
                points="250,168 225,166 250,162"
                fill="none"
                stroke="#B45309"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <line x1="255" y1="82" x2="315" y2="72" stroke="#B45309" strokeWidth="1.2" />
              <text x="320" y="74" fontSize="10" fontWeight="600" fill="#92400E">
                Spring V-Strip (Open mouth inward)
              </text>
              <text x="320" y="88" fontSize="9" fill="#475569">
                Wind pressure pushes flap tighter
              </text>
            </g>
          )}

          {type === 'caulk-foam' && (
            <g>
              {/* Rough opening cavity & foam/backer rod */}
              <rect x="215" y="58" width="50" height="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
              <circle cx="272" cy="64" r="5" fill="#134E4A" />
              <path d="M 278 60 Q 285 64 278 68" fill="#0F766E" />
              <line x1="284" y1="64" x2="320" y2="55" stroke="#134E4A" strokeWidth="1.2" />
              <text x="324" y="56" fontSize="10" fontWeight="600" fill="#134E4A">
                Backer Rod + Acrylic Caulk
              </text>
              <text x="324" y="70" fontSize="9" fill="#475569">
                Low-expansion foam fills hidden frame void
              </text>
            </g>
          )}

          {type === 'shrink-film' && (
            <g>
              {/* Film on interior casing creating sealed air pocket */}
              <line x1="278" y1="66" x2="278" y2="188" stroke="#0D9488" strokeWidth="2.5" />
              <rect x="245" y="74" width="32" height="108" fill="#CCFBF1" opacity="0.55" />
              <text x="288" y="108" fontSize="10" fontWeight="600" fill="#134E4A">
                Taut Shrink-Film / Low-E Layer
              </text>
              <text x="288" y="122" fontSize="9" fill="#475569">
                Traps 15–30 mm still insulating air pocket
              </text>
              <text x="288" y="136" fontSize="9" fill="#475569">
                Mounted with double-sided frame tape
              </text>
            </g>
          )}

          {type === 'secondary-acrylic' && (
            <g>
              {/* Acrylic sheet + magnetic / aluminum U-channel frame */}
              <rect x="272" y="74" width="8" height="108" fill="#99F6E4" stroke="#0F766E" strokeWidth="1.5" />
              <rect x="266" y="70" width="14" height="8" fill="#334155" />
              <rect x="266" y="176" width="14" height="8" fill="#334155" />
              <rect x="244" y="88" width="27" height="78" fill="#E0F2FE" opacity="0.6" />
              <text x="292" y="102" fontSize="10" fontWeight="600" fill="#134E4A">
                4–6 mm Cast Acrylic / 3rd Pane
              </text>
              <text x="292" y="116" fontSize="9" fill="#475569">
                Held by magnetic strip or U-channel
              </text>
              <text x="292" y="130" fontSize="9" fill="#475569">
                Small bottom weep slot avoids fogging
              </text>
            </g>
          )}

          {type === 'curtain-pelmet' && (
            <g>
              {/* Pelmet box + heavy floor-length curtain */}
              <rect x="282" y="48" width="34" height="16" fill="#78350F" />
              <rect x="294" y="64" width="10" height="146" fill="#0F766E" opacity="0.85" />
              <path d="M 272 165 Q 256 150 256 115" fill="none" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="322" y="60" fontSize="10" fontWeight="600" fill="#78350F">
                Closed Pelmet Box
              </text>
              <text x="322" y="74" fontSize="9" fill="#475569">
                Stops warm air loop behind fabric
              </text>
              <text x="322" y="122" fontSize="10" fontWeight="600" fill="#134E4A">
                Thermal Curtain / Shade
              </text>
              <text x="322" y="136" fontSize="9" fill="#475569">
                Blocks nighttime glass radiation
              </text>
            </g>
          )}

          {type === 'hinge-adjust' && (
            <g>
              {/* Eccentric cam / compression adjustment */}
              <circle cx="256" cy="128" r="11" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
              <circle cx="252" cy="128" r="3" fill="#134E4A" />
              <path d="M 270 118 A 14 14 0 0 1 270 138" fill="none" stroke="#134E4A" strokeWidth="2" />
              <polygon points="270,138 265,131 274,132" fill="#134E4A" />
              <text x="290" y="122" fontSize="10" fontWeight="600" fill="#134E4A">
                1/4-Turn Eccentric Cam / Hinge
              </text>
              <text x="290" y="136" fontSize="9" fill="#475569">
                Pulls sash tighter onto perimeter gasket
              </text>
            </g>
          )}

          {type === 'radiator-foil' && (
            <g>
              {/* Wall, radiator, and reflective foil */}
              <rect x="275" y="154" width="6" height="58" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
              <rect x="292" y="158" width="28" height="50" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
              <path d="M 326 175 L 368 175" stroke="#EA580C" strokeWidth="2" />
              <polygon points="368,175 360,170 360,180" fill="#EA580C" />
              <text x="328" y="156" fontSize="10" fontWeight="600" fill="#B45309">
                Reflective Foil on Wall
              </text>
              <text x="328" y="192" fontSize="9" fill="#9A3412">
                Bounces radiant heat inward
              </text>
            </g>
          )}

          {type === 'exterior-storm' && (
            <g>
              {/* Exterior shutter/storm panel + drip flashing */}
              <rect x="190" y="70" width="12" height="114" fill="#92400E" stroke="#451A03" strokeWidth="1.5" />
              <rect x="202" y="88" width="23" height="78" fill="#DBEAFE" opacity="0.65" />
              <polyline points="205,194 185,194 178,200" fill="none" stroke="#475569" strokeWidth="2.5" />
              <text x="34" y="112" fontSize="10" fontWeight="600" fill="#78350F">
                Exterior Shutter / Storm Panel
              </text>
              <text x="34" y="126" fontSize="9" fill="#1E3A8A">
                Shields glass from wind chill & rain
              </text>
              <text x="34" y="202" fontSize="9" fill="#475569">
                Keep sill drip flashing & weep slots open
              </text>
            </g>
          )}
        </svg>
      </div>
      {caption && (
        <figcaption className="border-t border-stone-100 px-4 py-3 text-xs text-stone-600 leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

interface AnatomyHotspot {
  id: string;
  label: { en: string; sv: string };
  category: CategoryId;
  x: number;
  y: number;
  diagnosis: { en: string; sv: string };
  topFixes: { en: string; sv: string };
}

const ANATOMY_HOTSPOTS: AnatomyHotspot[] = [
  {
    id: 'sash-seals',
    label: { en: 'Sash Seals & Meeting Rail', sv: 'Båge & möteslist' },
    category: 'sealing',
    x: 240,
    y: 112,
    diagnosis: {
      en: 'Flattened gaskets or gaps along moving sash edges cause whistling wind drafts.',
      sv: 'Härdade lister eller springor vid möteslisten orsakar drag och vindbrus.',
    },
    topFixes: {
      en: 'EPDM D-profile tape (#8), Spring V-strip (#9), Removable rope caulk (#15)',
      sv: 'EPDM-tejp (#8), V-list (#9), Avtagbart kittsnöre (#15)',
    },
  },
  {
    id: 'glass-pane',
    label: { en: 'Cold Glass & Glazing', sv: 'Kallt glas & kittning' },
    category: 'glazing',
    x: 185,
    y: 165,
    diagnosis: {
      en: 'Even airtight single or old double glass radiates cold chill and collects condensation.',
      sv: 'Även ett helt tätt glas strålar ut kyla i rummet och får kondens.',
    },
    topFixes: {
      en: 'Shrink-film kit (#20), Magnetic acrylic (#23), Aluminum U-channel (#25)',
      sv: 'Krympfolie (#20), Magnetiskt mellanglas (#23), Aluminium-U-profil (#25)',
    },
  },
  {
    id: 'frame-wall',
    label: { en: 'Frame-to-Wall Cavity', sv: 'Karm mot vägg & nisch' },
    category: 'sealing',
    x: 325,
    y: 80,
    diagnosis: {
      en: 'Missing insulation behind interior trim lets cold exterior air leak straight into the room.',
      sv: 'Bristfällig drevning bakom foder släpper in kall luft runt hela karmen.',
    },
    topFixes: {
      en: 'Acrylic interior caulk (#11), Backer rod (#13), Low-expansion foam (#14)',
      sv: 'Akrylfogmassa (#11), Stödrulle (#13), Lågexpanderande skum (#14)',
    },
  },
  {
    id: 'hardware',
    label: { en: 'Hinges & Lock Cams', sv: 'Gångjärn & låsbeslag' },
    category: 'frames',
    x: 295,
    y: 182,
    diagnosis: {
      en: 'Loose latches or swollen timber prevent the sash from pressing tight onto its gaskets.',
      sv: 'Lösa beslag eller svullet trä hindrar bågen från att pressas mot listen.',
    },
    topFixes: {
      en: 'Adjust hinges & cams (#38), Replace strike plates (#39), Clear weep holes (#43)',
      sv: 'Justera gångjärn & lås (#38), Byt låslist (#39), Rensa avloppshål (#43)',
    },
  },
  {
    id: 'curtains-radiator',
    label: { en: 'Pelmet, Curtains & Radiator', sv: 'Gardinkappa & radiator' },
    category: 'coverings',
    x: 425,
    y: 145,
    diagnosis: {
      en: 'Unsealed curtain tops create cold air waterfalls, and radiators waste heat into exterior walls.',
      sv: 'Öppna gardiner skapar kalla luftströmmar och radiatorer värmer ytterväggen.',
    },
    topFixes: {
      en: 'Curtain pelmet (#32), Thermal curtains (#30), Radiator reflector foil (#44)',
      sv: 'Gardinkappa (#32), Termogardiner (#30), Radiatorfolie (#44)',
    },
  },
  {
    id: 'exterior',
    label: { en: 'Exterior Sill & Storm Shield', sv: 'Utvändig karm & luckor' },
    category: 'outdoor',
    x: 76,
    y: 235,
    diagnosis: {
      en: 'Cracked outdoor caulk lets rainwater rot the sill; exposed panes suffer heavy wind chill.',
      sv: 'Spruckna utomhusfogar ger vattenskador; oskyddat glas kyls snabbt av vind.',
    },
    topFixes: {
      en: 'Exterior caulk upkeep (#49), Wooden shutters (#48), Seasonal storm panel (#50)',
      sv: 'Underhåll utomhusfog (#49), Fönsterluckor (#48), Stormpanel (#50)',
    },
  },
];

interface WindowAnatomyExplorerProps {
  language: Language;
  onJumpToCategory: (category: CategoryId) => void;
}

export const WindowAnatomyExplorer: React.FC<WindowAnatomyExplorerProps> = ({
  language,
  onJumpToCategory,
}) => {
  const [activeId, setActiveId] = useState<string>('sash-seals');
  const active = ANATOMY_HOTSPOTS.find((h) => h.id === activeId) ?? ANATOMY_HOTSPOTS[0];

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row gap-6 items-stretch">
        <div className="flex-1 min-w-0">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-semibold text-stone-900">
              {language === 'sv'
                ? 'Interaktiv fönsteranatomi — klicka på en zon'
                : 'Interactive Window Anatomy — Click Any Zone'}
            </h3>
            <span className="font-mono-num text-xs text-stone-500">6 zones</span>
          </div>

          <div className="rounded-lg border border-stone-200 bg-[#F8FAFC] overflow-hidden">
            <svg viewBox="0 0 520 290" className="w-full h-auto block" role="img" aria-label="Interactive window insulation anatomy diagram">
              {/* Exterior / Interior Zones */}
              <rect x="0" y="0" width="140" height="290" fill="#EFF6FF" />
              <rect x="140" y="0" width="380" height="290" fill="#FFFDF7" />

              {/* Wall framing cutaway */}
              <rect x="115" y="18" width="225" height="24" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
              <rect x="115" y="232" width="250" height="36" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />

              {/* Window frame & sash */}
              <rect x="135" y="42" width="185" height="190" fill="#FFFFFF" stroke="#57534E" strokeWidth="2.5" />
              <rect x="148" y="55" width="159" height="164" fill="#E0F2FE" stroke="#78716C" strokeWidth="2" />
              {/* Center meeting rail */}
              <rect x="148" y="132" width="159" height="10" fill="#D6D3D1" stroke="#78716C" strokeWidth="1.5" />

              {/* Curtain pelmet + curtain on right */}
              <rect x="355" y="32" width="110" height="18" fill="#78350F" />
              <rect x="385" y="50" width="58" height="218" fill="#0F766E" opacity="0.22" stroke="#0F766E" strokeWidth="1.5" />

              {/* Radiator under right sill */}
              <rect x="380" y="198" width="76" height="58" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
              <line x1="373" y1="198" x2="373" y2="256" stroke="#D97706" strokeWidth="3" />

              {/* Exterior sill flashing */}
              <polyline points="118,232 82,232 72,244" fill="none" stroke="#475569" strokeWidth="3" />

              {/* Labels */}
              <text x="14" y="24" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#1E40AF" fontWeight="600">
                EXTERIOR
              </text>
              <text x="440" y="24" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#9A3412" fontWeight="600">
                INTERIOR
              </text>

              {/* Clickable Hotspots */}
              {ANATOMY_HOTSPOTS.map((spot, idx) => {
                const isSelected = spot.id === active.id;
                return (
                  <g
                    key={spot.id}
                    onClick={() => setActiveId(spot.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={spot.label[language]}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveId(spot.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={isSelected ? 17 : 14}
                      fill={isSelected ? '#134E4A' : '#FFFFFF'}
                      stroke={isSelected ? '#0F172A' : '#134E4A'}
                      strokeWidth={isSelected ? 2.5 : 2}
                    />
                    <text
                      x={spot.x}
                      y={spot.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                      fill={isSelected ? '#FFFFFF' : '#134E4A'}
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="w-full lg:w-[340px] flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-stone-200 pt-4 lg:pt-0 lg:pl-6">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {ANATOMY_HOTSPOTS.map((spot, idx) => {
                const isSelected = spot.id === active.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveId(spot.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#134E4A] text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {idx + 1}. {spot.label[language].split('&')[0].trim()}
                  </button>
                );
              })}
            </div>

            <p className="font-mono-num text-xs text-stone-500">
              {language === 'sv' ? 'Vald zon' : 'Selected Zone'}
            </p>
            <h4 className="mt-1 font-display text-lg font-semibold text-stone-900">
              {active.label[language]}
            </h4>
            <p className="mt-2 text-sm text-stone-700 leading-relaxed">
              {active.diagnosis[language]}
            </p>

            <div className="mt-4 pt-3 border-t border-stone-200">
              <p className="text-xs font-semibold text-stone-500">
                {language === 'sv' ? 'Rekommenderade DIY-åtgärder' : 'Recommended DIY Fixes'}
              </p>
              <p className="mt-1 text-sm font-medium text-stone-900 leading-relaxed">
                {active.topFixes[language]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJumpToCategory(active.category)}
            className="w-full rounded-lg border border-[#134E4A] bg-white px-4 py-2.5 text-xs font-semibold text-[#134E4A] hover:bg-[#134E4A] hover:text-white transition-colors cursor-pointer"
          >
            {language === 'sv'
              ? 'Visa metoder för denna zon'
              : 'Filter Methods for This Zone'}
          </button>
        </div>
      </div>
    </div>
  );
};
