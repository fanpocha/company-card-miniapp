const { request } = require('../../utils/request')
const {
  applyCompanyContent,
  buildContactItems,
  buildShareTitle,
  wrapShareHandler,
  trackShareMetrics,
  normalizeProfile,
  navigateContentLink,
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
  'loading', 'share', 'saveContact', 'contact', 'viewDetail', 'companyFallback'
]

/** 作者：水漫金山工作室创作！！ */
function buildFooterText(companyName) {
  return t('footerCopyright', { name: companyName || t('companyFallback') })
}

Page({
  data: {
    cardId: '',
    loading: true,
    error: '',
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
  onLoad(options) {
    bindPageLocale(this, LOCALE_KEYS)
    setNavTitle('navShareCard')
    wx.showShareMenu({ menus: ['shareAppMessage'] })
    const cardId = (options.id || options.cardId || '').trim()
    if (!cardId) {
      this.setData({ loading: false, error: t('cardNotFound') })
      return
    }
    this.setData({ cardId })
    this.loadPage()
  },

  /** 作者：水漫金山工作室创作！！ */
  onShow() {
    bindPageLocale(this, LOCALE_KEYS)
    setNavTitle('navShareCard')
    this.setData({ footerText: buildFooterText(this.data.companyName) })
  },

  /** 作者：水漫金山工作室创作！！ */
  onReady() {
    if (!this.data.loading && !this.data.error && this.data.profile) {
      this._refreshShareCover(this.data.profile)
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  onPullDownRefresh() {
    this.loadPage().finally(() => wx.stopPullDownRefresh())
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadPage() {
    this.setData({ loading: true, error: '' })
    try {
      await this.loadCompanyContent()
      const card = await request({ url: `/cards/${this.data.cardId}` })
      const profile = normalizeProfile(card.profile)
      this.setData({
        loading: false,
        profile,
        contactItems: buildContactItems(profile),
        footerText: buildFooterText(this.data.companyName)
      })
      this._refreshShareCover(profile)
    } catch (e) {
      this.setData({ loading: false, error: e.message || t('cardLoadFailed') })
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadCompanyContent() {
    try {
      const data = await request({ url: '/company/content' })
      applyLocaleFromContent(data)
      bindPageLocale(this, LOCALE_KEYS)
      this.setData(applyCompanyContent(data))
      this.setData({ footerText: buildFooterText(this.data.companyName) })
      if (!this.data.loading && !this.data.error) {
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
    if (this.data.cardId) trackShareMetrics(this.data.cardId)
  },

  onShareAppMessage: wrapShareHandler(function () {
    const { cardId, profile, companyName, shareCoverUrl } = this.data
    return {
      title: buildShareTitle(profile, companyName),
      path: cardId ? `/pages/share/index?id=${cardId}` : '/pages/card/index',
      imageUrl: shareCoverUrl
    }
  })
})
