import React, { forwardRef } from 'react';
import { PerkId } from '../types';

interface Props {
  perkId: PerkId;
  size?: number;
  flipped?: boolean;
  className?: string;
}

// 24×32 pixel grid — rendered at 64×85px (maintains ratio)
// Each character = 1 pixel. '_' = transparent
type Sprite = { grid: string[]; pal: Record<string, string> };

const SPRITES: Record<PerkId, Sprite> = {
  sniper: {
    pal: {
      '_': 'transparent',
      'H': '#2d3a1e', // dark helmet
      'G': '#4a6030', // ghillie green
      'g': '#3d5228', // dark ghillie
      'S': '#c8a882', // skin
      'B': '#5a7040', // body uniform
      'b': '#4a5c32', // dark uniform
      'R': '#1a1a1a', // rifle
      'r': '#333',    // rifle detail
      'L': '#8a6020', // leather/strap
      'e': '#2a1a08', // dark shadow
      'w': '#c8a040', // scope glass
      'x': '#8a8060', // scope body
      'O': '#c0a060', // olive detail
    },
    grid: [
      '________________________',
      '________GGGGGGG_________',
      '_______GgGGGGGgG________',
      '_______GGHHHHHgG________',
      '_______GHSSSSHgG________',
      '_______GHSeSHGG_________',
      '_______GHBBBBHG_________',
      '______GGBBbBBGGG________',
      '______GBBBbBBBGG________',
      '_____GGBBBbBBBBG________',
      '_____GBBBBbBBBBGL_______',
      '____GGBBBBbBBBBGGL______',
      '____GBBBBBbBBBBGGGRRRRRr',
      '____GBBbBBbBBBBGGGxxxxxxw',
      '_____GBbBBbBBBGGGRRRRRRr',
      '_____GGBBBbBBGGG________',
      '______GGGGGGGGe_________',
      '______GeGGGGeG__________',
      '_______GBBbBBG__________',
      '_______GBBbBBG__________',
      '______GGBBbBBGG_________',
      '______GBBBbBBBG_________',
      '_____GeBBBbBBBeG________',
      '_____GeGGGGGGGeG________',
      '______GBB_BBG___________',
      '______GBB_BBG___________',
      '_____GGBB_BBGG__________',
      '____GeGBB_BBGeG_________',
      '____GeeBB_BBeeG_________',
      '_____eeee_eeee__________',
      '________________________',
      '________________________',
    ],
  },
  demo: {
    pal: {
      '_': 'transparent',
      'H': '#1a1a1a', // dark helmet
      'h': '#2a2a2a', // helmet shade
      'S': '#c8a882', // skin
      's': '#a08060', // skin shadow
      'B': '#5a4a30', // brown uniform
      'b': '#3a3020', // dark uniform
      'O': '#e67e22', // orange vest
      'o': '#c05010', // dark orange
      'Y': '#f0c040', // yellow explosive
      'y': '#c09010', // dark yellow
      'R': '#cc2200', // red indicator
      'G': '#3a3a3a', // grey equipment
      'g': '#555',    // light grey
      'e': '#0a0a0a', // deep shadow
      'w': '#888',    // wire
      'L': '#2a1a0a', // dark leather
    },
    grid: [
      '________________________',
      '_________HHHHHH_________',
      '________HhHHHHhH________',
      '________HhHHHHhH________',
      '________HHSSSSHHe_______',
      '________HHSssHHHe_______',
      '_______eHHBBBBHHe_______',
      '_______eHBBbBBBHe_______',
      '_______eOOBbBOOOe_______',
      '_______eOOObOOOOe_______',
      '______eeOOOOOOOOee______',
      '______eOOOYYYOOOOe______',
      '______eOOOYyYOOOOe______',
      '______eOOOYRYOOOOe______',
      '______eOGOOOOOGOOe______',
      '_______eGGGGGGGGe_______',
      '_______eGGBbBGGGe_______',
      '________eBBbBBBe________',
      '________eBBbBBBe________',
      '_______eeGBbBGee________',
      '_______GGGBbBGGG________',
      '______eGGGBbBGGGe_______',
      '______eGBBBbBBBGe_______',
      '_______eBBBbBBBe________',
      '_______eBBB_BBBe________',
      '_______eBBB_BBBe________',
      '______eeBBB_BBBee_______',
      '______eBBBB_BBBBe_______',
      '_____eeBBBe_eBBBee______',
      '_____eeeee___eeeee______',
      '________________________',
      '________________________',
    ],
  },
  heavy: {
    pal: {
      '_': 'transparent',
      'H': '#1a2a4a', // dark navy helmet
      'h': '#0a1828', // darker helmet
      'A': '#2855a0', // armor blue
      'a': '#1a3570', // dark armor
      'S': '#c8a882', // skin
      's': '#a08060', // skin shadow
      'B': '#1e3060', // dark blue body
      'b': '#0e1838', // very dark
      'G': '#c0c0c0', // grey metal
      'g': '#888',    // dark metal
      'Y': '#f0c040', // gold trim
      'y': '#c09010', // dark gold
      'R': '#cc2200', // red detail
      'W': '#e8e8e8', // white
      'e': '#050810', // deep shadow
      'L': '#606060', // light metal
    },
    grid: [
      '________________________',
      '______YHHHHHHHHY________',
      '_____YHhHHHHHHhHY_______',
      '_____YHhHHHHHHhHY_______',
      '_____YHHSSSSSSHHe_______',
      '_____YHHSssSSsHHe_______',
      '_____eHHAAAAAAAAHe______',
      '_____eAAAAAAAAAAAAe_____',
      '____eAAAAAAAAAAAAAe_____',
      '____eAAAAbBbBBAAAAe_____',
      '____eAAABBbBBBAABe______',
      '___eGAAABBBBBBAAGe______',
      '___eGGAABBBBBBAAGGe_____',
      '___eGGGABBBBBBAGGGe_____',
      '___eAGGGBBBBBBGGGAe_____',
      '___eAAGGBBBBBBGGAAe_____',
      '____eAAAAAAAAAAAe_______',
      '____eAAAAAAAAAAAe_______',
      '____eAAAbBABAAe_________',
      '_____eAAAAAAAAe_________',
      '_____eAABbBAAAe_________',
      '____eeAABbBAAeee________',
      '___eAAABBbBBAAe_________',
      '___eABBBBbBBBBe_________',
      '___eABBBe_eBBBe_________',
      '___eABBBe_eBBBe_________',
      '___eAAAAe_eAAAAe________',
      '__eeAAAAe_eAAAAee_______',
      '__eAAAAe___eAAAAe_______',
      '__eeeee_____eeeee_______',
      '________________________',
      '________________________',
    ],
  },
  medic: {
    pal: {
      '_': 'transparent',
      'H': '#222',    // dark helmet
      'h': '#111',    // darker
      'S': '#c8a882', // skin
      's': '#a08060', // skin shadow
      'W': '#e8e8e8', // white uniform
      'w': '#c0c0c0', // white shadow
      'R': '#dc0000', // red cross
      'r': '#aa0000', // dark red
      'B': '#d0d0d0', // light grey
      'b': '#a0a0a0', // grey shadow
      'G': '#888',    // dark grey equip
      'g': '#555',    // very dark
      'P': '#c8a040', // pouch/tan
      'p': '#8a6020', // dark pouch
      'e': '#0a0a0a', // deep shadow
      'L': '#e0d0b0', // light tan
    },
    grid: [
      '________________________',
      '_________HHHHHH_________',
      '________HhHHHHhH________',
      '________HhHHHHhH________',
      '________HHSSSSHHe_______',
      '________HHSssHHHe_______',
      '_______eHHWWWWHHe_______',
      '_______eHWWwWWWHe_______',
      '_______eWWWRRWWWe_______',
      '_______eWWRRRRWWe_______',
      '_______eWWWRRWWWe_______',
      '______eeWWWwWWWWee______',
      '______eWWWWwWWWWWe______',
      '______ePPWWwWWPPPe______',
      '______ePPGWwWGPPPe______',
      '_______eGGGGGGGGe_______',
      '_______eGWWwWWWGe_______',
      '________eWWwWWBe________',
      '________eWWwWWBe________',
      '_______eeGWwWGee________',
      '_______GGGWwWGGG________',
      '______eGGGWwWGGGe_______',
      '______eGWWWwWWWGe_______',
      '_______eBWWwWWBe________',
      '_______eBWWe_WWBe_______',
      '_______eBBBe_BBBe_______',
      '______eeBBB___BBee______',
      '______eBBBBe_eBBBe______',
      '_____eeBBBe___eBBee_____',
      '_____eeeee_____eeeee____',
      '________________________',
      '________________________',
    ],
  },
  scout: {
    pal: {
      '_': 'transparent',
      'H': '#111',    // black beanie
      'h': '#222',    // dark beanie
      'S': '#c8a882', // skin
      's': '#a08060', // skin shadow
      'B': '#3d5a2d', // dark green uniform
      'b': '#2d4a1d', // darker green
      'G': '#4a6a38', // medium green
      'g': '#5a8040', // light green
      'K': '#1a1a1a', // knife/weapon
      'k': '#333',    // knife detail
      'L': '#2a1a0a', // dark leather
      'l': '#4a3020', // leather
      'e': '#080808', // deep shadow
      'O': '#c8a040', // ochre/tan detail
      'P': '#8a6a30', // pouch
    },
    grid: [
      '________________________',
      '__________HHHH__________',
      '_________HhHHhH_________',
      '_________HhHHhH_________',
      '_________HSSSSSH________',
      '_________HSssSH_________',
      '________eHBBBBBHe_______',
      '________eBBbBBBBe_______',
      '________eBBbBBBBe_______',
      '________eBGbBGBBe_______',
      '_______eeBBbBBBBee______',
      '_______eBBBbBBBBle______',
      '______eeBBBbBBBBlee_____',
      '______eBBBBbBBBBllee____',
      '______eBBPBbBBPBBlee____',
      '_______eBBBbBBBBBe______',
      '_______eBBBbBBBBBe______',
      '________eBBbBBBe________',
      '________eBBbBBBe________',
      '_______eeBBbBBee________',
      '_______eBBBbBBBe________',
      '______eeBBBbBBBee_______',
      '____KKeeBBBbBBBeeKK_____',
      '____KkeBBBBbBBBBeKk_____',
      '____KkeBBBe_BBBBeKk_____',
      '_____keBBBe_eBBBek______',
      '_____eeBBe___eBBee______',
      '_____eBBBBe_eBBBBe______',
      '____eeBBBe___eBBBee_____',
      '____eeeee_____eeeee_____',
      '________________________',
      '________________________',
    ],
  },
  commander: {
    pal: {
      '_': 'transparent',
      'H': '#5a1010', // dark red peaked cap
      'h': '#3a0808', // darker cap
      'C': '#cc2200', // red uniform
      'c': '#881500', // dark red
      'S': '#c8a882', // skin
      's': '#a08060', // skin shadow
      'G': '#d4af37', // gold trim
      'g': '#a07820', // dark gold
      'B': '#8a1a1a', // medium red body
      'b': '#6a1010', // dark red body
      'W': '#e8e8e8', // white shirt
      'M': '#c8a040', // medal gold
      'm': '#8a6010', // dark medal
      'e': '#0a0505', // deep shadow
      'R': '#ff2200', // bright red detail
      'L': '#2a1a1a', // dark leather boots
    },
    grid: [
      '________________________',
      '_______GGGHHHHGGG_______',
      '______GHhHHHHHhHGG______',
      '______GHhHHHHHhHGG______',
      '______GGHSSSSSSHGe______',
      '______GGHSSssSSHGe______',
      '_______eHCCCCCCHGe______',
      '_______eCCcCCcCCGe______',
      '_______eCCcCCcCCGe______',
      '______eGCCcCCcCCGGe_____',
      '______eGCCMcCMCCGGe_____',
      '______eGCCMmCMCCGGe_____',
      '_____eGGCCCcCCCCGGGe____',
      '_____eGCCCCcCCCCCGGe____',
      '_____eGBBCCcCCCBBGGe____',
      '______eBBBCcCCBBBBe_____',
      '______eBBBCcCCBBBBe_____',
      '_______eBBCcCCBBBe______',
      '_______eBBBcBBBBBe______',
      '______eeBBBcBBBBee______',
      '______eBBBBcBBBBBe______',
      '_____eeBBBBcBBBBBee_____',
      '_____eBBBBBcBBBBBBe_____',
      '______eBBBBcBBBBBe______',
      '______eLBBe_eBBLe_______',
      '_______LBBe_eBBL________',
      '_______LLBe_eBLL________',
      '______eLLBe_eBLLe_______',
      '______eLLee_eeLLe_______',
      '_______eee___eee________',
      '________________________',
      '________________________',
    ],
  },
};

export const SoldierAvatar = forwardRef<SVGSVGElement, Props>(
  ({ perkId, size = 64, flipped = false, className = '' }, ref) => {
    const sprite = SPRITES[perkId];
    if (!sprite) return null;
    const rows = sprite.grid.length;   // 32
    const cols = sprite.grid[0].length; // 24
    const displayH = Math.round(size * rows / cols);

    return (
      <svg
        ref={ref}
        width={size}
        height={displayH}
        viewBox={`0 0 ${cols} ${rows}`}
        className={className}
        style={{
          imageRendering: 'pixelated',
          transform: flipped ? 'scaleX(-1)' : undefined,
          display: 'block',
        }}
      >
        {sprite.grid.map((row, y) =>
          row.split('').map((ch, x) => {
            const color = sprite.pal[ch];
            if (!color || color === 'transparent') return null;
            return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} />;
          })
        )}
      </svg>
    );
  }
);
SoldierAvatar.displayName = 'SoldierAvatar';

// SVG class icons — clean military symbols
export const ClassIcon: React.FC<{ perkId: PerkId; size?: number; color?: string }> = ({
  perkId, size = 18, color,
}) => {
  const clr = color ?? CLASS_COLORS[perkId] ?? '#c9a227';
  const icons: Record<PerkId, JSX.Element> = {
    sniper: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <circle cx="12" cy="12" r="9" stroke={clr} strokeWidth="1.5"/>
        <line x1="12" y1="3" x2="12" y2="21" stroke={clr} strokeWidth="1.5"/>
        <line x1="3" y1="12" x2="21" y2="12" stroke={clr} strokeWidth="1.5"/>
        <circle cx="12" cy="12" r="2.5" fill={clr}/>
        <circle cx="12" cy="12" r="1" fill="#0d1208"/>
      </svg>
    ),
    demo: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <ellipse cx="10" cy="14" rx="6" ry="7" fill={clr} opacity="0.9"/>
        <rect x="9" y="6" width="2" height="5" fill="#888" rx="1"/>
        <line x1="11" y1="6" x2="17" y2="3" stroke="#888" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="17" cy="3" r="2" fill="#f0c040"/>
        <line x1="7" y1="16" x2="13" y2="16" stroke="#0d1208" strokeWidth="1.5"/>
        <line x1="10" y1="13" x2="10" y2="19" stroke="#0d1208" strokeWidth="1.5"/>
      </svg>
    ),
    heavy: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <rect x="3" y="6" width="18" height="13" rx="2" fill={clr} opacity="0.9"/>
        <rect x="1" y="9" width="5" height="7" rx="1" fill={clr}/>
        <rect x="18" y="9" width="5" height="7" rx="1" fill={clr}/>
        <rect x="8" y="9" width="8" height="7" rx="1" fill="#0d1208" opacity="0.4"/>
        <line x1="3" y1="6" x2="21" y2="6" stroke="#f0c040" strokeWidth="1"/>
        <line x1="3" y1="19" x2="21" y2="19" stroke="#f0c040" strokeWidth="1"/>
      </svg>
    ),
    medic: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <rect x="3" y="3" width="18" height="18" rx="3" fill={clr} opacity="0.9"/>
        <rect x="10" y="6" width="4" height="12" fill="white"/>
        <rect x="6" y="10" width="12" height="4" fill="white"/>
      </svg>
    ),
    scout: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <path d="M5 19 L12 5 L19 19" stroke={clr} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="7.5" y1="14" x2="16.5" y2="14" stroke={clr} strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M10 5 L12 9 L14 5" fill={clr}/>
        <line x1="17" y1="17" x2="21" y2="13" stroke={clr} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    commander: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <polygon points="12,2 14.5,9 22,9 16,14 18.5,21 12,17 5.5,21 8,14 2,9 9.5,9"
          fill={clr} stroke="#8a6010" strokeWidth="0.5"/>
        <circle cx="12" cy="12" r="2.5" fill="#0d1208"/>
        <circle cx="12" cy="12" r="1.2" fill={clr}/>
      </svg>
    ),
  };
  return icons[perkId] ?? null;
};

export const CLASS_COLORS: Record<PerkId, string> = {
  sniper:    '#8a9467',
  demo:      '#e67e22',
  heavy:     '#4a8adc',
  medic:     '#dc2222',
  scout:     '#4a9a4a',
  commander: '#d4af37',
};
