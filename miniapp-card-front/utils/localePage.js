const { t, setLocale, statusText } = require('./i18n')

/** 作者：水漫金山工作室创作！！ */
function applyLocaleFromContent(data) {
  if (data?.locale) setLocale(data.locale)
}

/** 作者：水漫金山工作室创作！！ */
function pageTexts(keys) {
  const texts = {}
  keys.forEach((key) => {
    texts[key] = t(key)
  })
  return texts
}

/** 作者：水漫金山工作室创作！！ */
function bindPageLocale(page, keys) {
  page.setData({ i18n: pageTexts(keys) })
}

/** 作者：水漫金山工作室创作！！ */
function setNavTitle(key) {
  wx.setNavigationBarTitle({ title: t(key) })
}

module.exports = { applyLocaleFromContent, pageTexts, bindPageLocale, setNavTitle, statusText }
