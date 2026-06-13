const { t } = require('../utils/i18n')

/** 作者：水漫金山工作室创作！！ */
function buildTabList(current = []) {
  const home = current[0] || {}
  const mine = current[1] || {}
  return [
    { ...home, pagePath: '/pages/card/index', text: t('tabHome'), icon: 'home' },
    { ...mine, pagePath: '/pages/mine/index', text: t('tabMine'), icon: 'user' }
  ]
}

Component({
  data: {
    selected: 0,
    color: '#64748b',
    selectedColor: '#165DFF',
    backgroundColor: '#ffffff',
    list: buildTabList()
  },

  lifetimes: {
    /** 作者：水漫金山工作室创作！！ */
    attached() {
      const app = getApp()
      const theme = app?.globalData?.shellTheme
      if (theme) this.applyTheme(theme)
      this.applyLocale()
    }
  },

  methods: {
    /** 作者：水漫金山工作室创作！！ */
    applyLocale() {
      this.setData({ list: buildTabList(this.data.list) })
    },

    /** 作者：水漫金山工作室创作！！ */
    setSelected(index) {
      const idx = Number(index)
      if (this.data.selected === idx) return
      this.setData({ selected: idx })
    },

    /** 作者：水漫金山工作室创作！！ */
    applyTheme(theme) {
      if (!theme) return
      const nextColor = theme.tabBarColor || '#64748b'
      const nextSelectedColor = theme.tabBarSelectedColor || '#165DFF'
      const nextBackgroundColor = theme.tabBarBackgroundColor || '#ffffff'
      const homeIconUrl = theme.tabBarHomeIconUrl || ''
      const homeIconSelectedUrl = theme.tabBarHomeIconSelectedUrl || theme.tabBarHomeIconUrl || ''
      const mineIconUrl = theme.tabBarMineIconUrl || ''
      const mineIconSelectedUrl = theme.tabBarMineIconSelectedUrl || theme.tabBarMineIconUrl || ''

      const list = this.data.list
      const home = list[0] || {}
      const mine = list[1] || {}
      const iconsChanged =
        home.iconUrl !== homeIconUrl ||
        home.iconSelectedUrl !== homeIconSelectedUrl ||
        mine.iconUrl !== mineIconUrl ||
        mine.iconSelectedUrl !== mineIconSelectedUrl

      const updates = {}
      if (this.data.color !== nextColor) updates.color = nextColor
      if (this.data.selectedColor !== nextSelectedColor) updates.selectedColor = nextSelectedColor
      if (this.data.backgroundColor !== nextBackgroundColor) updates.backgroundColor = nextBackgroundColor
      if (iconsChanged) {
        updates.list = [
          { ...home, iconUrl: homeIconUrl, iconSelectedUrl: homeIconSelectedUrl },
          { ...mine, iconUrl: mineIconUrl, iconSelectedUrl: mineIconSelectedUrl }
        ]
      }
      if (Object.keys(updates).length) this.setData(updates)
    },

    /** 作者：水漫金山工作室创作！！ */
    switchTab(e) {
      const { path } = e.currentTarget.dataset
      wx.switchTab({ url: path })
    }
  }
})
