const { request } = require('../../utils/request')
const { resolveProfileMedia } = require('../../utils/mediaUrl')
const { statusText, setNavTitle } = require('../../utils/localePage')
const { loadPageTheme } = require('../../utils/pageTheme')
const { t } = require('../../utils/i18n')

const LOCALE_KEYS = [
  'notLoggedIn', 'tapToLogin', 'notFilled', 'noJob', 'myCard',
  'rejectReason', 'statusDraft', 'statusPending', 'statusRejected'
]

Page({
  data: {
    loggedIn: false,
    profile: {},
    status: '',
    statusText: '',
    rejectReason: '',
    headerStyle: '',
    contentPaddingRpx: 32,
    cardBackgroundColor: '#FFFFFF',
    accentColor: '#165DFF',
    titleColor: '#165DFF',
    headerTextColor: '#FFFFFF',
    headerTextSecondaryColor: 'rgba(255,255,255,0.8)',
    pageBackgroundColor: '#f1f5f9',
    cardShadow: '',
    badgeStyle: 'color: #165DFF; background: rgba(22, 93, 255, 0.1);',
    i18n: {}
  },

  /** 作者：水漫金山工作室创作！！ */
  async onShow() {
    await loadPageTheme(this, { localeKeys: LOCALE_KEYS })
    setNavTitle('navMine')
    await getApp().ensureSession()
    this._syncTabBar(1)
    const loggedIn = !!wx.getStorageSync('token')
    this.setData({ loggedIn })
    if (loggedIn) {
      this.loadProfile()
      this.loadStatus()
    } else {
      this.setData({ profile: {}, status: '', statusText: '', rejectReason: '' })
    }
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
  async loadProfile() {
    try {
      const data = await request({ url: '/cards/me' })
      this.setData({ profile: resolveProfileMedia(data.profile || {}) })
    } catch (e) {
      wx.showToast({ title: e.message || t('loadFailed'), icon: 'none' })
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadStatus() {
    try {
      const card = await request({ url: '/cards/me' })
      const data = await request({ url: '/requests/latest' })
      if (data) {
        this.setData({
          status: data.status,
          statusText: statusText(data.status),
          rejectReason: data.rejectReason || ''
        })
      } else if (card?.status) {
        this.setData({
          status: card.status,
          statusText: statusText(card.status),
          rejectReason: ''
        })
      }
    } catch {}
  },

  /** 作者：水漫金山工作室创作！！ */
  goLogin() {
    wx.navigateTo({ url: '/pages/login/index' })
  },

  /** 作者：水漫金山工作室创作！！ */
  goMyCard() {
    if (!this.data.loggedIn) {
      this.goLogin()
      return
    }
    wx.navigateTo({ url: '/pages/apply/index' })
  }
})
