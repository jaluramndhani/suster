import sym1Img from '../assets/images/symbols/sym1.png';
import sym2Img from '../assets/images/symbols/sym2.png';
import sym3Img from '../assets/images/symbols/sym3.png';
import sym4Img from '../assets/images/symbols/sym4.png';
import sym5Img from '../assets/images/symbols/sym5.png';
import sym6Img from '../assets/images/symbols/sym6.png';
import sym7Img from '../assets/images/symbols/sym7.png';
import sym8Img from '../assets/images/symbols/sym8.png';
import sym9Img from '../assets/images/symbols/sym9.png';
import sym10Img from '../assets/images/symbols/sym10.png';
import sym11Img from '../assets/images/symbols/sym11.png';

export const SYMBOLS = [
  { id: 'sym1', src: sym1Img, value: 500, name: 'Infus' },
  { id: 'sym2', src: sym2Img, value: 400, name: 'Pil' },
  { id: 'sym3', src: sym3Img, value: 300, name: 'Suntikan' },
  { id: 'sym4', src: sym4Img, value: 250, name: 'Tensimeter' },
  { id: 'sym5', src: sym5Img, value: 200, name: 'Stetoskop' },
  { id: 'sym6', src: sym6Img, value: 150, name: 'Vaksin' },
  { id: 'sym7', src: sym7Img, value: 100, name: 'Papan Klip' },
  { id: 'sym8', src: sym8Img, value: 80, name: 'Gunting Bedah' },
  { id: 'sym9', src: sym9Img, value: 60, name: 'Antiseptik' },
  { id: 'sym10', src: sym10Img, value: 40, name: 'Termometer' },
  { id: 'sym11', src: sym11Img, value: 20, name: 'Plester' },
];

export const MULTIPLIERS = [
  { id: 'mult2x', multiplier: 2, label: '2x', src: sym11Img },
  { id: 'mult3x', multiplier: 3, label: '3x', src: sym11Img },
  { id: 'mult5x', multiplier: 5, label: '5x', src: sym11Img },
  { id: 'mult10x', multiplier: 10, label: '10x', src: sym11Img },
  { id: 'mult25x', multiplier: 25, label: '25x', src: sym11Img },
  { id: 'mult50x', multiplier: 50, label: '50x', src: sym11Img },
];

export const GRID_COLS = 6;
export const GRID_ROWS = 5;
export const TOTAL_CELLS = GRID_COLS * GRID_ROWS;

export const MIN_BET = 10;
export const MAX_BET = 50;
export const BET_STEP = 10;

export const MIN_WIN_COUNT = 8;
export const WIN_RATE = 0.30;
export const MULTIPLIER_CHANCE = 0;

export const getRandomSymbol = () => {
  if (Math.random() < MULTIPLIER_CHANCE) {
    const mult = MULTIPLIERS[Math.floor(Math.random() * MULTIPLIERS.length)];
    return { ...mult, isMultiplier: true, instanceId: Math.random() };
  }
  const sym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  return { ...sym, instanceId: Math.random() };
};
