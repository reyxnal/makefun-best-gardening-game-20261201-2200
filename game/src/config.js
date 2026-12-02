// Seasonfall Beds: shared constants for the garden layout and rules.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_W = 150;
export const BED_H = 104;
export const BED_GAP_X = 18;
export const BED_GAP_Y = 16;
export const BED_ORIGIN_X = 268;
export const BED_ORIGIN_Y = 196;

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT;

export const SEASONS = [
  { id: 'spring', name: 'SPRING', skyTop: '#8fd0f2', skyBottom: '#dff5c8', ground: '#7fae56', grass: '#8fc464', temp: '8-18C', evaporation: 16 },
  { id: 'summer', name: 'SUMMER', skyTop: '#5fb8ee', skyBottom: '#cdeffb', ground: '#6da34a', grass: '#7cb857', temp: '20-32C', evaporation: 26 },
  { id: 'autumn', name: 'AUTUMN', skyTop: '#f0b27a', skyBottom: '#f7e3b0', ground: '#8a9a4e', grass: '#a3a85a', temp: '8-18C', evaporation: 15 },
  { id: 'winter', name: 'WINTER', skyTop: '#a9c6de', skyBottom: '#eef6fb', ground: '#a9bfae', grass: '#b9cfbc', temp: '-4-6C FROST', evaporation: 10 },
];

// Real relative timing scaled to 28 days: snow pea 55-85d, carrot
// 60-80d, tomato 70-90d, pumpkin 85-120d in the field.
export const CROPS = {
  carrot:  { id: 'carrot',  name: 'Carrot',   best: ['spring', 'autumn'], growDays: 6,  price: 7,  seedCost: 2, frostHardy: true },
  tomato:  { id: 'tomato',  name: 'Tomato',   best: ['summer'],           growDays: 8,  price: 16, seedCost: 4, frostHardy: false },
  pumpkin: { id: 'pumpkin', name: 'Pumpkin',  best: ['summer', 'autumn'], growDays: 11, price: 36, seedCost: 6, frostHardy: false },
  snowpea: { id: 'snowpea', name: 'Snow Pea', best: ['spring', 'autumn', 'winter'], growDays: 5, price: 9, seedCost: 3, frostHardy: true },
};
export const CROP_IDS = ['carrot', 'tomato', 'pumpkin', 'snowpea'];

export const CAN_CAPACITY = 6;
export const MOISTURE_LOSS = 16;
export const DRY_EXTRA_LOSS = 16;
export const RAIN_GAIN = 55;
export const WATER_GAIN = 45;
export const FERTILITY_LOSS = 14;
export const COMPOST_GAIN = 36;
export const COMPOST_PER_DAY = 12;
export const GERMINATE_MIN = 40;
export const WET_MIN = 30;
export const ADULT_WET_MIN = 18;
export const SOGGY_MIN = 92;
export const MULCH_EVAP_FACTOR = 0.45;

export const TOOLS = ['carrot', 'tomato', 'pumpkin', 'snowpea', 'water', 'harvest', 'compost', 'mulch'];
export const TOOL_LABELS = {
  carrot: 'Carrot seed', tomato: 'Tomato seed', pumpkin: 'Pumpkin seed',
  snowpea: 'Pea seed', water: 'Water can', harvest: 'Harvest', compost: 'Compost', mulch: 'Mulch',
};
