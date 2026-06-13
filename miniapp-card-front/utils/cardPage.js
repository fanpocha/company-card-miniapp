const {
  DEFAULT_BLOCK_PADDING,
  DEFAULT_BLOCK_MARGIN_BOTTOM,
  DEFAULT_CONTENT_PADDING,
  resolvePx,
  pxToRpx
} = require('./spacing')
const { buildThemeStyle } = require('./theme')
const {
  buildShellTheme,
  applyShellTheme,
  resolveActionButtonBackground,
  resolveActionButtonTextColor
} = require('./shellTheme')
const { plainToHtml, stripHtml } = require('./profileFields')
const { resolveMediaUrl, resolveProfileMedia } = require('./mediaUrl')
const { canUseShareImageUrl, DEFAULT_SHARE_IMAGE } = require('./env')
const { t } = require('./i18n')

const TAB_PAGE_PATHS = new Set(['/pages/card/index', '/pages/mine/index'])

const CONTACT_FIELDS = [
  { key: 'phone', icon: '📞', field: 'phone' },
  { key: 'email', icon: '✉️', field: 'email' },
  { key: 'department', icon: '🏢', field: 'department' },
  { key: 'wechat', icon: '💬', field: 'wechat' },
  { key: 'company', icon: '🏛️', field: 'company' },
  { key: 'location', icon: '📍', field: 'location' }
]

/** 作者：水漫金山工作室创作！！ */
function buildHeaderStyle(style) {
  const start = style?.headerGradientStart || '#165DFF'
  const end = style?.headerGradientEnd || '#4080FF'
  return `background: linear-gradient(135deg, ${start}, ${end});`
}

/** 作者：水漫金山工作室创作！！ */
function mapBlocks(blocks) {
  return (blocks || []).map(b => {
    const padding = resolvePx(b.padding, DEFAULT_BLOCK_PADDING)
    const marginBottom = resolvePx(b.marginBottom, DEFAULT_BLOCK_MARGIN_BOTTOM)
    const mapped = {
      ...b,
      paddingRpx: pxToRpx(padding),
      marginBottomRpx: pxToRpx(marginBottom),
      labelMarginRpx: padding > 0 ? Math.min(padding, 8) * 2 : 0
    }
    if (b.type === 'text') {
      mapped.contentHtml = plainToHtml(b.content)
      mapped.contentPlain = stripHtml(b.content)
      mapped.contentCopyable = !!b.contentCopyable
    } else if (b.type === 'image' || b.type === 'video') {
      mapped.content = b.content || ''
    }
    return mapped
  })
}

/** 作者：水漫金山工作室创作！！ */
function normalizeProfile(profile) {
  const p = { ...(profile || {}) }
  if (!p.avatarUrl && p.logoUrl) p.avatarUrl = p.logoUrl
  return resolveProfileMedia(p)
}

/** 作者：水漫金山工作室创作！！ */
function buildContactItems(profile) {
  const p = normalizeProfile(profile)
  return CONTACT_FIELDS
    .map(c => ({ key: c.key, icon: c.icon, value: String(p[c.field] || '').trim() }))
    .filter(c => c.value)
}

/** 作者：水漫金山工作室创作！！ */
function resolvePageState(cardStatus, requestStatus) {
  if (cardStatus === 'PUBLISHED') return 'published'
  if (cardStatus === 'PENDING_AUDIT') return 'pending'
  return 'draft'
}

/** 作者：水漫金山工作室创作！！ */
function applyCompanyContent(data) {
  const style = data.style || {}
  const theme = buildThemeStyle(style)
  applyShellTheme(style)
  const shell = buildShellTheme(style)
  return {
    blocks: mapBlocks(data.blocks),
    headerStyle: buildHeaderStyle(style),
    contentPaddingRpx: pxToRpx(resolvePx(style.contentPadding, DEFAULT_CONTENT_PADDING)),
    contentFullBleed: resolvePx(style.contentPadding, DEFAULT_CONTENT_PADDING) === 0,
    cardBackgroundColor: style.cardBackgroundColor || '#FFFFFF',
    accentColor: theme.accentColor,
    titleColor: theme.titleColor,
    headerTextColor: theme.headerTextColor,
    headerTextSecondaryColor: theme.headerTextSecondaryColor,
    pageBackgroundColor: theme.pageBackgroundColor,
    cardShadow: theme.cardShadow,
    companyName: (style.companyName || '').trim(),
    companyLogoUrl: resolveMediaUrl((style.companyLogoUrl || '').trim()),
    headerGradientStart: style.headerGradientStart || '#165DFF',
    headerGradientEnd: style.headerGradientEnd || '#4080FF',
    actionButtonStyle: `color: ${resolveActionButtonTextColor(style)}; background: ${resolveActionButtonBackground(style)};`,
    shellTheme: shell
  }
}

/** 分享标题：仅展示公司名；作者：水漫金山工作室创作！！ */
function buildShareTitle(profile, companyName) {
  const company = String(companyName || (profile && profile.company) || '').trim()
  return company || t('shareCardTitle')
}

/** 作者：水漫金山工作室创作！！ */
function isLocalShareImage(url) {
  const u = String(url || '').trim()
  if (!u) return false
  if (u.startsWith('/')) return true
  if (u.startsWith('wxfile://')) return true
  if (/^https?:\/\/(tmp|usr)\//i.test(u)) return true
  return u.includes('tmp_') || u.includes('TEMP')
}

/** 作者：水漫金山工作室创作！！ */
function normalizeSharePath(path) {
  const p = String(path || '/pages/card/index').trim()
  return p.startsWith('/') ? p : `/${p}`
}

/** 构建 onShareAppMessage 返回值；develop 下用本地封面，避免基础库下载 HTTP 图；作者：水漫金山工作室创作！！ */
function buildShareMessage({ title, path, imageUrl }) {
  const payload = {
    title: String(title || t('shareCardTitle')).trim() || t('shareCardTitle'),
    path: normalizeSharePath(path),
    imageUrl: DEFAULT_SHARE_IMAGE
  }
  const url = String(imageUrl || '').trim()
  if (isLocalShareImage(url) || canUseShareImageUrl(url)) {
    payload.imageUrl = url
  }
  return payload
}

/** 包裹页面 onShareAppMessage，异常时仍返回可分享对象；作者：水漫金山工作室创作！！ */
function wrapShareHandler(handler) {
  /** 作者：水漫金山工作室创作！！ */
  return function onShareAppMessage() {
    try {
      const raw = handler.call(this)
      if (!raw || typeof raw !== 'object') {
        return buildShareMessage({ title: t('shareCardTitle'), path: '/pages/card/index' })
      }
      return buildShareMessage({
        title: raw.title,
        path: raw.path,
        imageUrl: raw.imageUrl
      })
    } catch (err) {
      console.warn('[onShareAppMessage]', err)
      return buildShareMessage({ title: t('shareCardTitle'), path: '/pages/card/index' })
    }
  }
}

/** 作者：水漫金山工作室创作！！ */
function trackShareMetrics(cardId) {
  if (!cardId) return
  try {
    const { request } = require('./request')
    request({ url: '/metrics/share', method: 'POST', data: { cardId } }).catch(() => {})
  } catch (_) {}
}

/** 作者：水漫金山工作室创作！！ */
function copyText(text) {
  const value = String(text || '').trim()
  if (!value) {
    wx.showToast({ title: t('noCopyContent'), icon: 'none' })
    return
  }
  wx.setClipboardData({
    data: value,
    success: () => wx.showToast({ title: t('copied'), icon: 'none' })
  })
}

/** 作者：水漫金山工作室创作！！ */
function callPhone(phone) {
  const number = String(phone || '').trim()
  if (!number) {
    wx.showToast({ title: t('noPhone'), icon: 'none' })
    return
  }
  wx.makePhoneCall({ phoneNumber: number })
}

/** 作者：水漫金山工作室创作！！ */
function navigateContentLink(link) {
  const normalized = String(link || '').trim()
  if (!normalized) return false
  if (normalized.startsWith('/pages/')) {
    if (TAB_PAGE_PATHS.has(normalized)) {
      wx.switchTab({ url: normalized })
    } else {
      wx.navigateTo({ url: normalized })
    }
    return true
  }
  if (/^https?:\/\//i.test(normalized)) {
    wx.navigateTo({ url: `/pages/webview/index?url=${encodeURIComponent(normalized)}` })
    return true
  }
  return false
}

/** 作者：水漫金山工作室创作！！ */
function onContactTap(e) {
  const { key, value } = e.currentTarget.dataset
  if (key === 'phone') {
    callPhone(value)
  } else {
    copyText(value)
  }
}

/** 作者：水漫金山工作室创作！！ */
function onProfileFieldTap(e) {
  const { value } = e.currentTarget.dataset
  copyText(value)
}

/** 作者：水漫金山工作室创作！！ */
function saveToContacts(profile, companyName) {
  const p = normalizeProfile(profile)
  if (!p.name && !p.phone) {
    wx.showToast({ title: t('contactIncomplete'), icon: 'none' })
    return
  }
  wx.addPhoneContact({
    firstName: p.name || t('contactFallback'),
    mobilePhoneNumber: p.phone || '',
    organization: companyName || p.company || '',
    title: p.job || '',
    email: p.email || '',
    success: () => wx.showToast({ title: t('savedToContacts'), icon: 'success' }),
    fail: () => wx.showToast({ title: t('saveContactFailed'), icon: 'none' })
  })
}

/** 作者：水漫金山工作室创作！！ */
function onCallTap(profile) {
  callPhone(normalizeProfile(profile).phone)
}

/** 作者：水漫金山工作室创作！！ */
function rpxToPx(rpx, windowWidth) {
  return (Number(rpx) / 750) * windowWidth
}

/** 作者：水漫金山工作室创作！！ */
function calcVideoContainerWidthPx({ windowWidth, contentPaddingRpx, contentFullBleed, blockPaddingRpx }) {
  const mainMaxRpx = contentFullBleed ? 750 : 700
  const mainWidthPx = Math.min(windowWidth, rpxToPx(mainMaxRpx, windowWidth))
  const contentPadPx = contentFullBleed ? 0 : rpxToPx(contentPaddingRpx || 0, windowWidth)
  const blockPadPx = rpxToPx(blockPaddingRpx || 0, windowWidth)
  return Math.max(1, mainWidthPx - 2 * contentPadPx - 2 * blockPadPx)
}

/** 作者：水漫金山工作室创作！！ */
function onVideoLoadedMetadata(e) {
  const index = Number(e.currentTarget.dataset.index)
  if (Number.isNaN(index)) return
  const { width, height } = e.detail || {}
  if (!width || !height) return

  const blocks = this.data.blocks
  const block = blocks && blocks[index]
  if (!block || block.type !== 'video' || block.videoHeightRpx) return

  const { windowWidth } = wx.getSystemInfoSync()
  const containerWidthPx = calcVideoContainerWidthPx({
    windowWidth,
    contentPaddingRpx: this.data.contentPaddingRpx,
    contentFullBleed: this.data.contentFullBleed,
    blockPaddingRpx: block.paddingRpx
  })
  const heightPx = (height / width) * containerWidthPx
  const videoHeightRpx = Math.round((heightPx / windowWidth) * 750)
  this.setData({ [`blocks[${index}].videoHeightRpx`]: videoHeightRpx })
}

module.exports = {
  CONTACT_FIELDS,
  buildHeaderStyle,
  mapBlocks,
  normalizeProfile,
  buildContactItems,
  resolvePageState,
  applyCompanyContent,
  applyShellTheme,
  buildShareTitle,
  buildShareMessage,
  wrapShareHandler,
  trackShareMetrics,
  copyText,
  callPhone,
  navigateContentLink,
  onContactTap,
  onProfileFieldTap,
  saveToContacts,
  onCallTap,
  onVideoLoadedMetadata
}
