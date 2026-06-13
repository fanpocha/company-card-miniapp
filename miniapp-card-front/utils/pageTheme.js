const { request } = require('./request')
const { applyCompanyContent } = require('./cardPage')
const { bindPageLocale, applyLocaleFromContent } = require('./localePage')
const { parseHex } = require('./theme')

/** 作者：水漫金山工作室创作！！ */
function accentBackground(hex, alpha = 0.1) {
  const rgb = parseHex(hex)
  if (!rgb) return 'rgba(22, 93, 255, 0.1)'
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

/** 作者：水漫金山工作室创作！！ */
function buildPageThemeStyles(theme) {
  const accent = theme.accentColor || '#165DFF'
  const title = theme.titleColor || accent
  return {
    submitButtonStyle: `background: ${accent}; color: #fff;`,
    loginButtonStyle: `background: ${accent}; color: #fff;`,
    statusPendingStyle: `background: ${accentBackground(accent, 0.08)}; color: ${title};`,
    badgeStyle: `color: ${title}; background: ${accentBackground(accent)};`,
    sectionTitleStyle: `color: ${title};`
  }
}

/** 作者：水漫金山工作室创作！！ */
function pickThemeData(content) {
  const next = applyCompanyContent(content)
  const base = {
    headerStyle: next.headerStyle,
    contentPaddingRpx: next.contentPaddingRpx,
    cardBackgroundColor: next.cardBackgroundColor,
    accentColor: next.accentColor,
    titleColor: next.titleColor,
    headerTextColor: next.headerTextColor,
    headerTextSecondaryColor: next.headerTextSecondaryColor,
    pageBackgroundColor: next.pageBackgroundColor,
    cardShadow: next.cardShadow,
    actionButtonStyle: next.actionButtonStyle,
    companyName: next.companyName
  }
  return { ...base, ...buildPageThemeStyles(base) }
}

async function loadPageTheme(page, options = {}) {
  const { localeKeys } = options
  try {
    const data = await request({ url: '/company/content' })
    applyLocaleFromContent(data)
    if (localeKeys?.length) bindPageLocale(page, localeKeys)
    const next = pickThemeData(data)
    const snapshot = JSON.stringify({
      pageBackgroundColor: next.pageBackgroundColor,
      accentColor: next.accentColor,
      titleColor: next.titleColor,
      cardBackgroundColor: next.cardBackgroundColor
    })
    if (page._pageThemeSnapshot === snapshot) return data
    page._pageThemeSnapshot = snapshot
    page.setData(next)
    getApp()._syncTabBarLocale?.()
    return data
  } catch (_) {
    return null
  }
}

module.exports = {
  loadPageTheme,
  pickThemeData,
  buildPageThemeStyles,
  accentBackground
}
