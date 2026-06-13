const { loginWithCode, wxLoginCode } = require('../../utils/auth')
const { bindPageLocale, setNavTitle } = require('../../utils/localePage')
const { loadPageTheme } = require('../../utils/pageTheme')
const { t } = require('../../utils/i18n')

const LOCALE_KEYS = ['loginTitle', 'loginSubtitle', 'wechatLogin', 'loginTip']

Page({
  data: {
    loading: false,
    pageBackgroundColor: '#f1f5f9',
    loginButtonStyle: '',
    i18n: {}
  },

  /** 作者：水漫金山工作室创作！！ */
  async onShow() {
    await loadPageTheme(this, { localeKeys: LOCALE_KEYS })
    setNavTitle('navLogin')
  },

  /** 作者：水漫金山工作室创作！！ */
  async onLogin() {
    if (this.data.loading) return
    this.setData({ loading: true })

    try {
      const code = await wxLoginCode()
      const { cardId, cardStatus } = await loginWithCode(code)
      wx.showToast({ title: t('loginSuccess'), icon: 'success' })
      setTimeout(() => {
        if (cardStatus === 'DRAFT') {
          wx.redirectTo({ url: '/pages/apply/index' })
        } else {
          wx.navigateBack()
        }
      }, 500)
    } catch (e) {
      wx.showToast({ title: e.message || t('loginFailed'), icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  }
})
