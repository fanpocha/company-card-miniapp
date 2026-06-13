/**
 * 多环境 API 与分享图配置（按实际部署修改 ENV_MAP）
 * - develop：开发者工具 / 开发版
 * - trial：体验版
 * - release：正式版
 */
/** 本地分享封面（5:4），避免基础库去下载 HTTP 网络图导致 env 报错 / timeout */
const DEFAULT_SHARE_IMAGE = '/assets/share-cover.png'

const ENV_MAP = {
  develop: {
    apiBase: 'http://192.168.1.109:8081/api/v1',
    allowShareNetworkImage: false
  },
  trial: {
    apiBase: 'http://192.168.1.109:8081/api/v1',
    allowShareNetworkImage: false
  },
  release: {
    apiBase: 'http://192.168.1.109:8081/api/v1',
    allowShareNetworkImage: false,
    /** 启用分享网络封面时，填写已在小程序后台配置的 download 合法域名 */
    shareImageHosts: []
  }
}

/** 作者：水漫金山工作室创作！！ */
function getEnvVersion() {
  try {
    if (typeof wx !== 'undefined' && wx.getAccountInfoSync) {
      const account = wx.getAccountInfoSync()
      if (account && account.miniProgram && account.miniProgram.envVersion) {
        return account.miniProgram.envVersion
      }
    }
  } catch (_) {}
  return 'develop'
}

/** 作者：水漫金山工作室创作！！ */
function getEnvConfig() {
  const ver = getEnvVersion()
  return ENV_MAP[ver] || ENV_MAP.develop
}

/** 作者：水漫金山工作室创作！！ */
function initApiBase(appInstance) {
  const base = getEnvConfig().apiBase
  if (appInstance && appInstance.globalData) {
    appInstance.globalData.apiBase = base
    appInstance.globalData.envVersion = getEnvVersion()
  }
  return base
}

/** 作者：水漫金山工作室创作！！ */
function getApiBase() {
  try {
    const app = typeof getApp === 'function' ? getApp() : null
    if (app && app.globalData && app.globalData.apiBase) {
      return app.globalData.apiBase
    }
  } catch (_) {}
  return getEnvConfig().apiBase
}

/** 仅当环境允许且 URL 在合法域名白名单内时，才作为分享封面（避免基础库下载超时 / env 报错）；作者：水漫金山工作室创作！！ */
function canUseShareImageUrl(url) {
  const cfg = getEnvConfig()
  if (!cfg.allowShareNetworkImage) return false
  const trimmed = String(url || '').trim()
  if (!trimmed || !/^https:\/\//i.test(trimmed)) return false
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(trimmed)) return false
  const hosts = cfg.shareImageHosts || []
  if (!hosts.length) return false
  try {
    const host = trimmed
      .replace(/^https:\/\//i, '')
      .split('/')[0]
      .split(':')[0]
      .toLowerCase()
    return hosts.some(h => {
      const allowed = String(h).toLowerCase()
      return host === allowed || host.endsWith('.' + allowed)
    })
  } catch (_) {
    return false
  }
}

module.exports = {
  ENV_MAP,
  DEFAULT_SHARE_IMAGE,
  getEnvVersion,
  getEnvConfig,
  initApiBase,
  getApiBase,
  canUseShareImageUrl
}
