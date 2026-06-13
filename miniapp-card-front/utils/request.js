const { getApiBase } = require('./env')
const { t } = require('./i18n')

/** 作者：水漫金山工作室创作！！ */
function request(options) {
  const apiBase = getApiBase()
  const token = wx.getStorageSync('token')
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${apiBase}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      /** 作者：水漫金山工作室创作！！ */
      success(res) {
        if (res.data && res.data.code === 0) resolve(res.data.data)
        else reject(new Error(res.data?.message || t('requestFailed')))
      },
      fail: reject
    })
  })
}

module.exports = { request }
