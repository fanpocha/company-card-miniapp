const { resolveAccentColor, parseHex } = require('./theme')

const DEFAULT_TAB_INACTIVE = '#64748b'
const DEFAULT_TAB_BG = '#ffffff'
const DEFAULT_ACTION_BTN_BG = 'rgba(255, 255, 255, 0.92)'

/** 作者：水漫金山工作室创作！！ */
function isLightHex(hex) {
  const rgb = parseHex(hex)
  if (!rgb) return false
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
  return lum > 0.6
}

/** 作者：水漫金山工作室创作！！ */
function resolveNavigationBarBackground(style) {
  return (style?.navigationBarBackgroundColor || style?.headerGradientStart || '#165DFF').trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveNavigationBarTextStyle(style) {
  const explicit = (style?.navigationBarTextStyle || '').toLowerCase()
  if (explicit === 'white' || explicit === 'black') return explicit
  return isLightHex(resolveNavigationBarBackground(style)) ? 'black' : 'white'
}

/** 作者：水漫金山工作室创作！！ */
function resolveActionButtonBackground(style) {
  const v = (style?.actionButtonBackgroundColor || '').trim()
  return v || DEFAULT_ACTION_BTN_BG
}

/** 作者：水漫金山工作室创作！！ */
function resolveActionButtonTextColor(style) {
  return (style?.actionButtonTextColor || resolveAccentColor(style) || '#165DFF').trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarColor(style) {
  return (style?.tabBarColor || DEFAULT_TAB_INACTIVE).trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarSelectedColor(style) {
  return (style?.tabBarSelectedColor || resolveAccentColor(style) || '#165DFF').trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarBackgroundColor(style) {
  return (style?.tabBarBackgroundColor || DEFAULT_TAB_BG).trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarHomeIconUrl(style) {
  return (style?.tabBarHomeIconUrl || '').trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarHomeIconSelectedUrl(style) {
  const selected = (style?.tabBarHomeIconSelectedUrl || '').trim()
  return selected || resolveTabBarHomeIconUrl(style)
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarMineIconUrl(style) {
  return (style?.tabBarMineIconUrl || '').trim()
}

/** 作者：水漫金山工作室创作！！ */
function resolveTabBarMineIconSelectedUrl(style) {
  const selected = (style?.tabBarMineIconSelectedUrl || '').trim()
  return selected || resolveTabBarMineIconUrl(style)
}

/** 作者：水漫金山工作室创作！！ */
function buildShellTheme(style) {
  return {
    navigationBarBackgroundColor: resolveNavigationBarBackground(style),
    navigationBarTextStyle: resolveNavigationBarTextStyle(style),
    actionButtonBackgroundColor: resolveActionButtonBackground(style),
    actionButtonTextColor: resolveActionButtonTextColor(style),
    tabBarColor: resolveTabBarColor(style),
    tabBarSelectedColor: resolveTabBarSelectedColor(style),
    tabBarBackgroundColor: resolveTabBarBackgroundColor(style),
    tabBarHomeIconUrl: resolveTabBarHomeIconUrl(style),
    tabBarHomeIconSelectedUrl: resolveTabBarHomeIconSelectedUrl(style),
    tabBarMineIconUrl: resolveTabBarMineIconUrl(style),
    tabBarMineIconSelectedUrl: resolveTabBarMineIconSelectedUrl(style)
  }
}

/** 作者：水漫金山工作室创作！！ */
function isSameShellTheme(prev, next) {
  if (!prev || !next) return false
  const keys = [
    'navigationBarBackgroundColor',
    'navigationBarTextStyle',
    'tabBarColor',
    'tabBarSelectedColor',
    'tabBarBackgroundColor',
    'tabBarHomeIconUrl',
    'tabBarHomeIconSelectedUrl',
    'tabBarMineIconUrl',
    'tabBarMineIconSelectedUrl'
  ]
  return keys.every(key => (prev[key] || '') === (next[key] || ''))
}

/** 作者：水漫金山工作室创作！！ */
function notifyCustomTabBar(theme) {
  try {
    const pages = getCurrentPages()
    for (let i = pages.length - 1; i >= 0; i--) {
      const page = pages[i]
      if (typeof page.getTabBar !== 'function') continue
      const tabBar = page.getTabBar()
      if (tabBar && typeof tabBar.applyTheme === 'function') {
        tabBar.applyTheme(theme)
        return
      }
    }
  } catch (_) {}
}

/** 作者：水漫金山工作室创作！！ */
function applyShellTheme(style) {
  const theme = buildShellTheme(style || {})
  const app = getApp()
  const prev = app?.globalData?.shellTheme
  if (app) {
    app.globalData = app.globalData || {}
    app.globalData.shellTheme = theme
  }
  if (isSameShellTheme(prev, theme)) return theme
  wx.setNavigationBarColor({
    frontColor: theme.navigationBarTextStyle === 'white' ? '#ffffff' : '#000000',
    backgroundColor: theme.navigationBarBackgroundColor,
    animation: { duration: 0, timingFunc: 'easeIn' }
  })
  notifyCustomTabBar(theme)
  return theme
}

module.exports = {
  buildShellTheme,
  applyShellTheme,
  resolveNavigationBarBackground,
  resolveNavigationBarTextStyle,
  resolveActionButtonBackground,
  resolveActionButtonTextColor,
  resolveTabBarColor,
  resolveTabBarSelectedColor,
  resolveTabBarBackgroundColor,
  resolveTabBarHomeIconUrl,
  resolveTabBarHomeIconSelectedUrl,
  resolveTabBarMineIconUrl,
  resolveTabBarMineIconSelectedUrl
}
