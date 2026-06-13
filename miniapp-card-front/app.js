const { ensureSession } = require('./utils/auth')
const { initApiBase } = require('./utils/env')
const { request } = require('./utils/request')
const { applyShellTheme } = require('./utils/shellTheme')
const { applyLocaleFromContent } = require('./utils/localePage')
const { t } = require('./utils/i18n')

App({
  globalData: {
    apiBase: 'http://localhost:8081/api/v1',
    envVersion: 'develop',
    cardId: 1
  },

  /** 作者：水漫金山工作室创作！！ */
  onLaunch() {
    console.log('水漫金山工作室创作~~~~!')
    initApiBase(this)
    wx.showShareMenu({ menus: ['shareAppMessage'] })
    this._startSessionCheck()
    this._loadShellTheme()
  },

  /** 作者：水漫金山工作室创作！！ */
  async _loadShellTheme() {
    try {
      const data = await request({ url: '/company/content' })
      applyLocaleFromContent(data)
      applyShellTheme(data?.style || {})
      this._syncTabBarLocale()
    } catch (_) {}
  },

  /** 作者：水漫金山工作室创作！！ */
  _syncTabBarLocale() {
    const pages = getCurrentPages()
    const page = pages[pages.length - 1]
    if (!page || typeof page.getTabBar !== 'function') return
    const tabBar = page.getTabBar()
    if (tabBar && typeof tabBar.applyLocale === 'function') tabBar.applyLocale()
  },

  /** 作者：水漫金山工作室创作！！ */
  t(key, params) {
    return t(key, params)
  },

  /** 作者：水漫金山工作室创作！！ */
  onShow() {
    this._startSessionCheck()
  },

  /** 每次进入小程序时通过 openid 静默关联历史账号；作者：水漫金山工作室创作！！ */
  _startSessionCheck() {
    if (this._sessionPromise) return this._sessionPromise
    this._sessionPromise = ensureSession().finally(() => {
      this._sessionPromise = null
    })
    return this._sessionPromise
  },

  /** 作者：水漫金山工作室创作！！ */
  ensureSession() {
    return this._startSessionCheck()
  },

  /** 作者：水漫金山工作室创作！！ */
  isLoggedIn() {
    return !!wx.getStorageSync('token')
  }
})
