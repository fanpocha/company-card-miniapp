const { getApiBase } = require('./env')
const { t } = require('./i18n')

/** 作者：水漫金山工作室创作！！ */
function loginWithCode(code) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${getApiBase()}/auth/login`,
      method: 'POST',
      data: { code },
      header: { 'Content-Type': 'application/json' },
      /** 作者：水漫金山工作室创作！！ */
      success(res) {
        if (res.data && res.data.code === 0 && res.data.data?.token) {
          const data = res.data.data
          wx.setStorageSync('token', data.token)
          if (data.cardId) wx.setStorageSync('cardId', data.cardId)
          resolve(data)
        } else {
          reject(new Error(res.data?.message || t('loginFailed')))
        }
      },
      fail: reject
    })
  })
}

/** 作者：水漫金山工作室创作！！ */
function wxLoginCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => resolve(res.code || 'demo'),
      fail: reject
    })
  })
}

/**
 * 静默登录：wx.login → 后端按 openid 关联历史账号 → 更新本地 token
 * @returns {Promise<object|null>} 登录成功返回用户信息，失败返回 null
 * 作者：水漫金山工作室创作！！
 */
async function ensureSession() {
  try {
    const code = await wxLoginCode()
    return await loginWithCode(code)
  } catch {
    return null
  }
}

module.exports = { loginWithCode, wxLoginCode, ensureSession }
