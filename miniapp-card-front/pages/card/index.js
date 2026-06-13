const { request } = require('../../utils/request')
const {
  applyCompanyContent,
  buildContactItems,
  buildShareTitle,
  wrapShareHandler,
  trackShareMetrics,
  normalizeProfile,
  navigateContentLink,
  resolvePageState,
  onContactTap,
  onProfileFieldTap,
  saveToContacts,
  onCallTap,
  onVideoLoadedMetadata
} = require('../../utils/cardPage')
const { refreshShareCover } = require('../../utils/shareCover')
const { bindPageLocale, applyLocaleFromContent, setNavTitle } = require('../../utils/localePage')
const { t } = require('../../utils/i18n')

const LOCALE_KEYS = [
  'loginNow', 'loginToViewCard', 'applyCard', 'applyCardDesc',
  'pendingReview', 'pendingReviewDesc', 'pendingUpdateTip',
  'share', 'saveContact', 'contact', 'loading', 'viewDetail'
]

/** 作者：水漫金山工作室创作！！ */
function buildFooterText(companyName) {
  return t('footerCopyright', { name: companyName || t('companyFallback') })
}

Page({
  data: {
    pageState: 'loading',
    hasPendingUpdate: false,
    profile: {},
    blocks: [],
    headerStyle: '',
    contentPaddingRpx: 32,
    contentFullBleed: false,
    cardBackgroundColor: '#FFFFFF',
    accentColor: '#165DFF',
    titleColor: '#165DFF',
    headerTextColor: '#FFFFFF',
    headerTextSecondaryColor: 'rgba(255,255,255,0.8)',
    pageBackgroundColor: '#f1f5f9',
    cardShadow: '',
    companyName: '',
    companyLogoUrl: '',
    headerGradientStart: '#165DFF',
    headerGradientEnd: '#4080FF',
    contactItems: [],
    actionButtonStyle: '',
    shareCoverUrl: '',
    i18n: {},
    footerText: buildFooterText('')
  },

  /** 作者：水漫金山工作室创作！！ */
  onLoad() {
    bindPageLocale(this, LOCALE_KEYS)
    wx.showShareMenu({ menus: ['shareAppMessage'] })
  },

  /** 作者：水漫金山工作室创作！！ */
  onReady() {
    if (this.data.pageState === 'published' && this.data.profile) {
      this._refreshShareCover(this.data.profile)
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  onShow() {
    bindPageLocale(this, LOCALE_KEYS)
    setNavTitle('navHome')
    this.setData({ footerText: buildFooterText(this.data.companyName) })
    this._syncTabBar(0)
    this.loadPage({ reloadCompany: !this._hasCompanyContent })
  },

  /** 作者：水漫金山工作室创作！！ */
  _syncTabBar(index) {
    if (typeof this.getTabBar !== 'function') return
    const tabBar = this.getTabBar()
    if (!tabBar) return
    if (typeof tabBar.setSelected === 'function') {
      tabBar.setSelected(index)
    } else {
      tabBar.setData({ selected: index })
    }
    if (typeof tabBar.applyLocale === 'function') tabBar.applyLocale()
  },

  /** 作者：水漫金山工作室创作！！ */
  onPullDownRefresh() {
    this.loadPage({ reloadCompany: true }).finally(() => wx.stopPullDownRefresh())
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadPage(options = {}) {
    const { reloadCompany = true } = options
    if (reloadCompany) {
      await this.loadCompanyContent()
      this._hasCompanyContent = true
    }
    await getApp().ensureSession()

    const token = wx.getStorageSync('token')
    if (!token) {
      this.setData({ pageState: 'guest', profile: {}, contactItems: [], hasPendingUpdate: false })
      return
    }

    try {
      const card = await request({ url: '/cards/me' })
      let requestStatus = ''
      try {
        const req = await request({ url: '/requests/latest' })
        requestStatus = req?.status || ''
      } catch {}

      const pageState = resolvePageState(card.status, requestStatus)
      const hasPendingUpdate = card.status === 'PUBLISHED' && requestStatus === 'PENDING'
      if (card.id) wx.setStorageSync('cardId', card.id)

      const profile = pageState === 'published' ? normalizeProfile(card.profile) : {}
      this.setData({
        pageState,
        hasPendingUpdate,
        profile,
        contactItems: pageState === 'published' ? buildContactItems(profile) : []
      })
      if (pageState === 'published') {
        this._refreshShareCover(profile)
      }
    } catch (e) {
      wx.removeStorageSync('token')
      this.setData({ pageState: 'guest', profile: {}, hasPendingUpdate: false })
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadCompanyContent() {
    try {
      const data = await request({ url: '/company/content' })
      applyLocaleFromContent(data)
      bindPageLocale(this, LOCALE_KEYS)
      const next = applyCompanyContent(data)
      const snapshot = JSON.stringify({
        blocks: next.blocks,
        headerStyle: next.headerStyle,
        companyName: next.companyName,
        pageBackgroundColor: next.pageBackgroundColor,
        actionButtonStyle: next.actionButtonStyle
      })
      if (snapshot === this._companyContentSnapshot) {
        getApp()._syncTabBarLocale?.()
        return
      }
      this._companyContentSnapshot = snapshot
      this.setData({ ...next, footerText: buildFooterText(next.companyName) })
      getApp()._syncTabBarLocale?.()
      if (this.data.pageState === 'published') {
        this._refreshShareCover(this.data.profile)
      }
    } catch (e) {
      wx.showToast({ title: e.message || t('contentLoadFailed'), icon: 'none' })
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  _refreshShareCover(profile) {
    const p = profile || this.data.profile || {}
    refreshShareCover(this, {
      name: p.name,
      job: p.job,
      companyName: this.data.companyName || p.company,
      phone: p.phone,
      email: p.email,
      companyLogoUrl: this.data.companyLogoUrl,
      avatarUrl: p.avatarUrl,
      logoUrl: p.logoUrl,
      gradientStart: this.data.headerGradientStart,
      gradientEnd: this.data.headerGradientEnd
    })
  },

  /** 作者：水漫金山工作室创作！！ */
  goLogin() {
    wx.navigateTo({ url: '/pages/login/index' })
  },

  /** 作者：水漫金山工作室创作！！ */
  goApply() {
    wx.navigateTo({ url: '/pages/apply/index' })
  },

  /** 作者：水漫金山工作室创作！！ */
  onDetailTap(e) {
    const link = (e.currentTarget.dataset.link || '').trim()
    if (!link) return
    if (navigateContentLink(link)) return
    wx.showToast({ title: t('invalidLink'), icon: 'none' })
  },

  /** 作者：水漫金山工作室创作！！ */
  onContentTap(e) {
    const index = e.currentTarget.dataset.index
    const block = this.data.blocks[index]
    if (!block || !block.contentCopyable) return
    const text = (block.contentPlain || '').trim()
    if (!text) {
      wx.showToast({ title: t('noCopyContent'), icon: 'none' })
      return
    }
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: t('contentCopied'), icon: 'none' })
    })
  },

  onContactTap,
  onProfileFieldTap,
  onVideoLoadedMetadata,

  /** 作者：水漫金山工作室创作！！ */
  onSaveContact() {
    saveToContacts(this.data.profile, this.data.companyName)
  },

  /** 作者：水漫金山工作室创作！！ */
  onCall() {
    onCallTap(this.data.profile)
  },

  /** 作者：水漫金山工作室创作！！ */
  onShareTap() {
    if (this.data.pageState === 'published' && !this.data.shareCoverUrl) {
      this._refreshShareCover(this.data.profile)
    }
    const cardId = wx.getStorageSync('cardId')
    if (this.data.pageState === 'published' && cardId) trackShareMetrics(cardId)
  },

  onShareAppMessage: wrapShareHandler(function () {
    const cardId = wx.getStorageSync('cardId')
    if (this.data.pageState === 'published' && cardId) {
      const profile = this.data.profile || {}
      return {
        title: buildShareTitle(profile, this.data.companyName),
        path: `/pages/share/index?id=${cardId}`,
        imageUrl: this.data.shareCoverUrl
      }
    }
    return { title: t('navHome'), path: '/pages/card/index' }
  })
})
