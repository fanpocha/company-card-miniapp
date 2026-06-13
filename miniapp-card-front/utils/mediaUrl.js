/** 本地上传对象 key 或已签名的展示链接；作者：水漫金山工作室创作！！ */
function isManagedMediaUrl(url) {
  const trimmed = String(url || '').trim()
  if (!trimmed) return false
  if (trimmed.includes('X-Amz-Algorithm=')) return true
  if (/\/api\/v1\/files\/tenant\//i.test(trimmed)) return true
  if (/\/miniapp-card\/tenant\//i.test(trimmed)) return true
  return /^tenant\/\d+\//i.test(trimmed)
}

/**
 * 展示用地址：保留预签名链接；勿转为无 exp/sig 的代理 URL（会 403 且 HTTP 无法用于 wx-image）。
 * 作者：水漫金山工作室创作！！
 */
function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (trimmed.includes('X-Amz-Algorithm=')) return trimmed
  if (trimmed.startsWith('wxfile://') || trimmed.startsWith('http://tmp/') || trimmed.startsWith('https://tmp/')) {
    return trimmed
  }
  return trimmed
}

/** 作者：水漫金山工作室创作！！ */
function resolveProfileMedia(profile) {
  if (!profile) return profile
  const p = { ...profile }
  if (p.avatarUrl) p.avatarUrl = resolveMediaUrl(p.avatarUrl)
  if (p.logoUrl) p.logoUrl = resolveMediaUrl(p.logoUrl)
  if (p.extra && typeof p.extra === 'object') {
    p.extra = { ...p.extra }
    Object.keys(p.extra).forEach(key => {
      const value = p.extra[key]
      if (typeof value === 'string' && /^https?:\/\//i.test(value)) {
        p.extra[key] = resolveMediaUrl(value)
      }
    })
  }
  return p
}

module.exports = { resolveMediaUrl, resolveProfileMedia, isManagedMediaUrl }
