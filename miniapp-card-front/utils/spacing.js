const DEFAULT_BLOCK_PADDING = 12
const DEFAULT_BLOCK_MARGIN_BOTTOM = 16
const DEFAULT_CONTENT_PADDING = 16

/** 作者：水漫金山工作室创作！！ */
function resolvePx(value, defaultPx) {
  if (value === null || value === undefined || value === '') {
    return defaultPx
  }
  const n = Number(value)
  if (Number.isNaN(n)) {
    return defaultPx
  }
  return Math.max(0, Math.min(999, Math.round(n)))
}

/** 作者：水漫金山工作室创作！！ */
function pxToRpx(px) {
  return resolvePx(px, 0) * 2
}

module.exports = {
  DEFAULT_BLOCK_PADDING,
  DEFAULT_BLOCK_MARGIN_BOTTOM,
  DEFAULT_CONTENT_PADDING,
  resolvePx,
  pxToRpx
}
