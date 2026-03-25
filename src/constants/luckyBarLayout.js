// Lucky bar segment positions from Figma design
// Container: 168x48 luckyBarBg, segments offset at (6, 5) from container origin
// Positions are percentage-based relative to a 168x48 container

const W = 168;
const H = 48;
const OX = 6;
const OY = 5;

function pct(x, y, w, h) {
  return {
    left: `${((OX + x) / W * 100).toFixed(2)}%`,
    top: `${((OY + y) / H * 100).toFixed(2)}%`,
    width: `${(w / W * 100).toFixed(2)}%`,
    height: `${(h / H * 100).toFixed(2)}%`,
  };
}

export const LUCKY_BAR_POSITIONS_PASSIVE = [
  pct(0, 23.99, 12.734, 13.513),
  pct(9.39, 18.13, 11.954, 13.773),
  pct(19.81, 12.43, 11.174, 13.773),
  pct(30.23, 7.76, 10.395, 13.773),
  pct(40.79, 4.11, 9.615, 13.773),
  pct(51.8, 1.72, 8.576, 13.513),
  pct(62.84, 0, 7.796, 13.253),
  pct(74.14, 0.34, 7.016, 12.993),
  pct(84.34, 0.35, 8.056, 13.253),
  pct(94.51, 1.45, 9.095, 13.513),
  pct(104.53, 3.85, 10.135, 13.773),
  pct(114.32, 7.41, 10.915, 13.773),
  pct(123.79, 11.98, 11.694, 13.773),
  pct(133.51, 17.57, 12.214, 13.773),
  pct(142.27, 24.34, 12.734, 13.513),
];

export const LUCKY_BAR_POSITIONS_ACTIVE = [
  pct(0, 24.13, 12.734, 13.513),
  pct(8.87, 17.55, 12.474, 14.033),
  pct(19.2, 12.21, 11.434, 13.773),
  pct(29.64, 7.65, 10.395, 13.773),
  pct(40.28, 4.11, 9.615, 13.773),
  pct(51.16, 1.72, 8.836, 13.513),
  pct(62.34, 0, 7.796, 13.253),
  pct(73.6, 0.34, 7.016, 12.993),
  pct(83.83, 0.35, 7.796, 13.253),
  pct(93.95, 1.72, 8.836, 13.513),
  pct(104.05, 4.11, 9.615, 13.773),
  pct(113.92, 7.65, 10.395, 13.773),
  pct(123.33, 12.21, 11.434, 13.773),
  pct(132.6, 17.78, 11.954, 13.773),
  pct(141.29, 24.49, 12.734, 13.513),
];
