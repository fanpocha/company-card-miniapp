const DEFAULT_PROFILE_FIELDS = [
  { key: 'avatar', label: '头像', type: 'image', maxLength: 0, required: false, visible: true, system: true, sortOrder: 0 },
  { key: 'name', label: '姓名', type: 'text', maxLength: 10, required: true, visible: true, system: true, sortOrder: 1 },
  { key: 'job', label: '职位', type: 'text', maxLength: 20, required: false, visible: true, system: true, sortOrder: 2 },
  { key: 'department', label: '部门', type: 'text', maxLength: 50, required: false, visible: true, system: true, sortOrder: 3 },
  { key: 'phone', label: '手机号', type: 'text', maxLength: 20, required: true, visible: true, system: true, sortOrder: 4 },
  { key: 'email', label: '邮箱', type: 'text', maxLength: 100, required: false, visible: true, system: true, sortOrder: 5 },
  { key: 'wechat', label: '微信号', type: 'text', maxLength: 30, required: false, visible: true, system: true, sortOrder: 6 },
  { key: 'company', label: '公司', type: 'text', maxLength: 100, required: false, visible: true, system: true, sortOrder: 7 },
  { key: 'location', label: '地址', type: 'text', maxLength: 200, required: false, visible: true, system: true, sortOrder: 8 },
  { key: 'bio', label: '个人简介', type: 'textarea', maxLength: 500, required: false, visible: true, system: true, sortOrder: 9 },
]

const DEPRECATED_FIELD_KEYS = new Set(['logo'])
const DEFAULT_SYSTEM_KEYS = new Set(DEFAULT_PROFILE_FIELDS.map(f => f.key))

/** 作者：水漫金山工作室创作！！ */
function isSystemField(f) {
  if (DEFAULT_SYSTEM_KEYS.has(f.key)) return true
  return f.system === true
}

/** 作者：水漫金山工作室创作！！ */
function mapField(f, i) {
  return {
    key: f.key,
    label: f.label || '',
    labelEn: f.labelEn || '',
    type: f.type || 'text',
    maxLength: f.maxLength ?? 100,
    required: !!f.required,
    visible: f.visible !== false,
    system: isSystemField(f),
    sortOrder: f.sortOrder ?? i
  }
}

/** 作者：水漫金山工作室创作！！ */
function mergeSystemFields(fields, hiddenKeys = new Set()) {
  const mapped = fields.filter(f => !DEPRECATED_FIELD_KEYS.has(f.key)).map(mapField)
  const byKey = new Map()
  for (const f of mapped) {
    const prev = byKey.get(f.key)
    if (!prev || (f.system && !prev.system)) byKey.set(f.key, f)
  }
  const merged = [...byKey.values()]
  const existingKeys = new Set(merged.filter(f => f.system).map(f => f.key))
  for (const def of DEFAULT_PROFILE_FIELDS) {
    if (!existingKeys.has(def.key) && !hiddenKeys.has(def.key)) {
      merged.push({ ...def, sortOrder: merged.length })
    } else if (existingKeys.has(def.key)) {
      const idx = merged.findIndex(f => f.key === def.key)
      if (idx >= 0) merged[idx] = { ...def, ...merged[idx], system: true }
    }
  }
  const sorted = merged.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
  const avatarIdx = sorted.findIndex(f => f.key === 'avatar')
  if (avatarIdx > 0) {
    const [avatar] = sorted.splice(avatarIdx, 1)
    sorted.unshift(avatar)
    sorted.forEach((f, i) => { f.sortOrder = i })
  }
  return sorted
}

/** 作者：水漫金山工作室创作！！ */
function normalizeProfileFields(fields) {
  if (!fields || !fields.length) {
    return DEFAULT_PROFILE_FIELDS.map(f => Object.assign({}, f))
  }
  const hiddenKeys = new Set(fields.filter(f => f.visible === false).map(f => f.key))
  const merged = mergeSystemFields(fields.filter(f => f.visible !== false), hiddenKeys)
  if (merged.length) return merged
  return DEFAULT_PROFILE_FIELDS.map(f => Object.assign({}, f)).filter(f => !hiddenKeys.has(f.key))
}

/** 作者：水漫金山工作室创作！！ */
function buildSubmitProfile(profile, fields) {
  const result = { extra: {} }
  for (const field of fields) {
    if (field.visible === false) continue
    const value = getProfileValue(profile, field)
    if (field.system) {
      if (field.key === 'avatar') result.avatarUrl = value || ''
      else result[field.key] = value || ''
    } else if (value) {
      result.extra[field.key] = value
    }
  }
  if (!Object.keys(result.extra).length) delete result.extra
  return result
}

/** 作者：水漫金山工作室创作！！ */
function getProfileValue(profile, field) {
  if (!profile || !field) return ''
  if (field.system) {
    if (field.key === 'avatar') return profile.avatarUrl || profile.logoUrl || ''
    return profile[field.key] || ''
  }
  return (profile.extra && profile.extra[field.key]) || ''
}

/** 作者：水漫金山工作室创作！！ */
function setProfilePatch(profile, field, value) {
  if (field.system) {
    if (field.key === 'avatar') return { avatarUrl: value, logoUrl: '' }
    return { [field.key]: value }
  }
  return { extra: { ...(profile.extra || {}), [field.key]: value } }
}

/** 作者：水漫金山工作室创作！！ */
function validateProfile(profile, fields) {
  const { t, fieldLabel } = require('./i18n')
  for (const field of fields) {
    if (field.visible === false) continue
    const value = String(getProfileValue(profile, field) || '').trim()
    const label = fieldLabel(field)
    if (field.required && !value) {
      return { ok: false, message: t('fieldRequired', { name: label }) }
    }
    if (value && field.maxLength && value.length > field.maxLength) {
      return { ok: false, message: t('fieldMaxLength', { name: label, max: field.maxLength }) }
    }
  }
  return { ok: true }
}

/** 作者：水漫金山工作室创作！！ */
function isHtmlContent(content) {
  return content && /<[a-z][\s\S]*>/i.test(content)
}

/** 作者：水漫金山工作室创作！！ */
function plainToHtml(content) {
  if (!content) return ''
  if (isHtmlContent(content)) return content.replace(/<script[\s\S]*?<\/script>/gi, '')
  return content.split('\n').map(line => `<p>${line.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`).join('')
}

/** 作者：水漫金山工作室创作！！ */
function stripHtml(html) {
  if (!html) return ''
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
}

module.exports = {
  DEFAULT_PROFILE_FIELDS,
  normalizeProfileFields,
  buildSubmitProfile,
  getProfileValue,
  setProfilePatch,
  validateProfile,
  plainToHtml,
  stripHtml
}
