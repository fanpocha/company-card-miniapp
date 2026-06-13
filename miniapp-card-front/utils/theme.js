const DEFAULT_ACCENT = '#165DFF'
const DEFAULT_PAGE_BG = '#f1f5f9'
const DEFAULT_HEADER_TEXT = '#FFFFFF'

/** 作者：水漫金山工作室创作！！ */
function parseHex(hex) {
  const raw = (hex || DEFAULT_ACCENT).replace('#', '')
  const normalized = raw.length === 3 ? raw.split('').map(c => c + c).join('') : raw
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null
  const n = parseInt(normalized, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

/** 作者：水漫金山工作室创作！！ */
function rgbaFromHex(hex, alpha) {
  const rgb = parseHex(hex)
  if (!rgb) return `rgba(22, 93, 255, ${alpha})`
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

/** 作者：水漫金山工作室创作！！ */
function mixHex(hexA, hexB, weightA) {
  const a = parseHex(hexA)
  const b = parseHex(hexB)
  if (!a || !b) return DEFAULT_PAGE_BG
  const w = Math.min(1, Math.max(0, weightA))
  const r = Math.round(a.r * w + b.r * (1 - w))
  const g = Math.round(a.g * w + b.g * (1 - w))
  const bl = Math.round(a.b * w + b.b * (1 - w))
  return `#${[r, g, bl].map(v => v.toString(16).padStart(2, '0')).join('')}`
}

/** 作者：水漫金山工作室创作！！ */
function resolveAccentColor(style) {
  return style?.headerGradientStart || DEFAULT_ACCENT
}

/** 作者：水漫金山工作室创作！！ */
function resolveTitleColor(style) {
  return style?.titleColor || resolveAccentColor(style)
}

/** 作者：水漫金山工作室创作！！ */
function resolveHeaderTextColor(style) {
  return style?.headerTextColor || DEFAULT_HEADER_TEXT
}

/** 作者：水漫金山工作室创作！！ */
function resolvePageBackgroundColor(style) {
  const configured = (style?.pageBackgroundColor || '').trim()
  if (configured) return configured
  return mixHex(resolveAccentColor(style), DEFAULT_PAGE_BG, 0.08)
}

/** 作者：水漫金山工作室创作！！ */
function buildThemeStyle(style) {
  const accent = resolveAccentColor(style)
  const headerTextColor = resolveHeaderTextColor(style)
  return {
    accentColor: accent,
    titleColor: resolveTitleColor(style),
    headerTextColor,
    headerTextSecondaryColor: rgbaFromHex(headerTextColor, 0.8),
    pageBackgroundColor: resolvePageBackgroundColor(style),
    cardShadow: `0 8rpx 48rpx ${rgbaFromHex(accent, 0.15)}`
  }
}

module.exports = {
  buildThemeStyle,
  resolvePageBackgroundColor,
  resolveAccentColor,
  resolveTitleColor,
  resolveHeaderTextColor,
  parseHex
}
