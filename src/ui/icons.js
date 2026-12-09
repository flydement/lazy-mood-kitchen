/**
 * 轻量内联 SVG 图标集（1.85px 圆角线框，统一食谱工作室视觉语言）
 */

const PATHS = {
  pot: '<path d="M5 10h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-5Z"/><path d="M3 10h18"/><path d="M9 6c0-1.2.8-1.8.8-3M12 6c0-1.2.8-1.8.8-3M15 6c0-1.2.8-1.8.8-3"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/><path d="M9 8h6M9 12h4"/>',
  flask: '<path d="M9 3h6"/><path d="M10 3v5.2L5.3 16.6A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.2-3.4L14 8.2V3"/><path d="M7.5 15h9"/>',
  journal: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/><path d="M3.5 7.5h2M3.5 12h2M3.5 16.5h2"/>',
  bolt: '<path d="M13 2 4.5 13h6.5L10 22l9.5-11H13l0-9Z"/>',
  rain: '<path d="M7 15a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.3 8.2 3.5 3.5 0 0 1 17.5 15H7Z"/><path d="M9 18.5v2M12.5 19v2M16 18.5v2"/>',
  bowl: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M8 20h8"/><path d="M9 7c0-1.2.8-1.8.8-3M14 7c0-1.2.8-1.8.8-3"/>',
  moon: '<path d="M20 14.2A7.5 7.5 0 1 1 9.8 4a6 6 0 0 0 10.2 10.2Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  flame: '<path d="M12 2.5c2.2 3 6 5.8 6 10.2a6 6 0 1 1-12 0c0-2.5 1.3-4.6 2.8-6.4.4 1.6 1.5 2.4 2.4 2.4-.5-2.1-.1-4.3.8-6.2Z"/>',
  leaf: '<path d="M19 5c-6.5.5-11 4.2-12 11 6.8-1 11.5-5.5 12-11Z"/><path d="M5 19c1.5-2.5 4.2-5 8-7"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/>',
  heart: '<path d="M12 20.4 4.8 13.5a4.6 4.6 0 0 1 6.5-6.5l.7.7.7-.7a4.6 4.6 0 0 1 6.5 6.5L12 20.4Z"/>',
  heartFilled: '<path fill="currentColor" d="M12 20.4 4.8 13.5a4.6 4.6 0 0 1 6.5-6.5l.7.7.7-.7a4.6 4.6 0 0 1 6.5 6.5L12 20.4Z"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.4"/><path d="m20.5 15.5-4.5-4.5-6.5 6.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.8l3.2 1.9"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.8-5.2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
  download: '<path d="M12 4v11"/><path d="m7.5 11.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
  upload: '<path d="M12 16V5"/><path d="m7.5 9.5 4.5-4.5 4.5 4.5"/><path d="M4.5 19.5h15"/>',
  volume: '<path d="M4.5 9.5h4l5-4.5v14l-5-4.5h-4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"/><path d="M17 9a4.5 4.5 0 0 1 0 6"/><path d="M19.5 6.5a8 8 0 0 1 0 11"/>',
  bell: '<path d="M6.5 16h11l-1.3-2.2a6 6 0 0 1-.9-3.2V9.5a3.3 3.3 0 0 0-6.6 0v1.1a6 6 0 0 1-.9 3.2L6.5 16Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  swap: '<path d="M7 7h11l-3-3"/><path d="M17 17H6l3 3"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
  note: '<path d="M12 20h8"/><path d="m16.5 3.5 4 4L8 20H4v-4L16.5 3.5Z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  play: '<path fill="currentColor" d="m8 6 10 6-10 6V6Z"/>',
  pause: '<rect x="6.5" y="5.5" width="3.5" height="13" rx="1" fill="currentColor"/><rect x="14" y="5.5" width="3.5" height="13" rx="1" fill="currentColor"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrowRight: '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
  arrowLeft: '<path d="M19 12H5M10.5 6.5 5 12l5.5 5.5"/>',
  soundwave: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
  awake: '<circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 4h2.8l2.2 11a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1l1.8-7.1H6.2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.6L20 16"/><path d="M20 20v-4h-4"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  starFilled: '<path fill="currentColor" d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
};

export function svgIcon(name, { size = 16, className = '' } = {}) {
  const path = PATHS[name] || PATHS.sparkle;
  return `<svg class="ui-icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}
