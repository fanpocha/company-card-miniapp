const { setNavTitle } = require('../../utils/localePage')
const { loadPageTheme } = require('../../utils/pageTheme')
const { t } = require('../../utils/i18n')

Page({
  data: {
    url: '',
    pageBackgroundColor: '#f1f5f9'
  },

  /** 作者：水漫金山工作室创作！！ */
  async onShow() {
    await loadPageTheme(this)
    setNavTitle('navDetail')
  },

  /** 作者：水漫金山工作室创作！！ */
  onLoad(options) {
    setNavTitle('navDetail')
    const url = decodeURIComponent(options.url || '').trim()
    if (!url || !/^https?:\/\//i.test(url)) {
      wx.showToast({ title: t('invalidUrl'), icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
      return
    }
    this.setData({ url })
  }
})
