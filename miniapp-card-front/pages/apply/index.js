const { request } = require('../../utils/request')
const { normalizeProfileFields, buildSubmitProfile, validateProfile, getProfileValue } = require('../../utils/profileFields')
const { resolveProfileMedia, isManagedMediaUrl } = require('../../utils/mediaUrl')

const EMPTY_PROFILE = { name: '', job: '', department: '', phone: '', email: '', wechat: '', bio: '', avatarUrl: '', extra: {} }

/** 作者：水漫金山工作室创作！！ */
function normalizeProfile(profile) {
  const p = { ...EMPTY_PROFILE, ...(profile || {}), extra: { ...(profile?.extra || {}) } }
  if (!p.avatarUrl && p.logoUrl) p.avatarUrl = p.logoUrl
  delete p.logoUrl
  if (p.avatarUrl && !isManagedMediaUrl(p.avatarUrl)) {
    p.avatarUrl = ''
  }
  return p
}

/** 作者：水漫金山工作室创作！！ */
function pickAvatarPreview(displayUrl, localPath) {
  const display = String(displayUrl || '').trim()
  if (localPath) return localPath
  if (display && /^https:\/\//i.test(display)) return display
  return display || localPath || ''
}
const { chooseCropCompressUpload } = require('../../utils/imageUpload')

const { bindPageLocale, statusText: mapStatusText, setNavTitle } = require('../../utils/localePage')
const { loadPageTheme } = require('../../utils/pageTheme')
const { t, withFieldLabels } = require('../../utils/i18n')

const LOCALE_KEYS = [
  'currentStatus', 'basicInfo', 'tapUpload', 'imageHint', 'inputPlaceholder',
  'submitting', 'resubmit', 'submitReview'
]

Page({
  data: {
    profile: { ...EMPTY_PROFILE },
    profileDisplay: { ...EMPTY_PROFILE },
    profileFields: [],
    status: '',
    statusText: '',
    rejectReason: '',
    pendingReview: false,
    submitting: false,
    profileDirty: false,
    pageBackgroundColor: '#f1f5f9',
    cardBackgroundColor: '#FFFFFF',
    cardShadow: '',
    accentColor: '#165DFF',
    titleColor: '#165DFF',
    submitButtonStyle: '',
    statusPendingStyle: '',
    sectionTitleStyle: '',
    contentPaddingRpx: 32,
    i18n: {}
  },

  /** 作者：水漫金山工作室创作！！ */
  async onLoad() {
    bindPageLocale(this, LOCALE_KEYS)
    await getApp().ensureSession()
    if (!wx.getStorageSync('token')) {
      wx.redirectTo({ url: '/pages/login/index' })
      return
    }
    await this.loadFieldConfig()
  },

  /** 作者：水漫金山工作室创作！！ */
  async onShow() {
    bindPageLocale(this, LOCALE_KEYS)
    setNavTitle('navMyCard')
    await loadPageTheme(this, { localeKeys: LOCALE_KEYS })
    if (!this.data.profileFields.length) {
      await this.loadFieldConfig()
    } else {
      this.syncFormFields()
    }
    await getApp().ensureSession()
    if (!wx.getStorageSync('token')) return
    if (!this.data.profileDirty) {
      this.loadCurrent()
    }
    this.loadStatus()
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadFieldConfig() {
    try {
      const data = await loadPageTheme(this, { localeKeys: LOCALE_KEYS })
      if (!data) return
      const fields = withFieldLabels(normalizeProfileFields(data.style?.profileFields))
      this.setData({ profileFields: fields }, () => this.syncFormFields())
    } catch {}
  },

  /** 作者：水漫金山工作室创作！！ */
  setProfileData(profile, options = {}) {
    const profileDisplay = resolveProfileMedia(profile)
    if (options.resetDirty) {
      this.setData({
        profile,
        profileDisplay,
        profileDirty: false
      }, () => this.syncFormFields())
      return
    }
    this.setData({
      profile,
      profileDisplay
    }, () => this.syncFormFields())
  },

  /** 作者：水漫金山工作室创作！！ */
  syncFormFields() {
    const { profile, profileFields } = this.data
    if (!profileFields.length) return
    this.setData({
      profileFields: withFieldLabels(profileFields).map(f => Object.assign({}, f, {
        value: getProfileValue(profile, f)
      }))
    })
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadCurrent() {
    try {
      const data = await request({ url: '/cards/me' })
      let profile = normalizeProfile(data.profile)

      try {
        const req = await request({ url: '/requests/latest' })
        if (req?.profile && (req.status === 'PENDING' || req.status === 'REJECTED')) {
          profile = normalizeProfile(req.profile)
        }
      } catch {}

      this.setProfileData(profile, { resetDirty: true })
    } catch (e) {
      wx.showToast({ title: e.message || t('loadFailed'), icon: 'none' })
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  async onImageFieldTap(e) {
    const fieldKey = e.currentTarget.dataset.field
    const field = this.data.profileFields.find(f => f.key === fieldKey)
    if (!field) return
    try {
      const { url: rawUrl, displayUrl, localPath } = await chooseCropCompressUpload(
        field.key === 'avatar' ? 'avatar' : 'profile-image'
      )
      const patch = field.key === 'avatar'
        ? { avatarUrl: rawUrl }
        : { extra: { ...(this.data.profile.extra || {}), [field.key]: rawUrl } }
      const profile = { ...this.data.profile, ...patch }
      const profileDisplay = resolveProfileMedia(profile)
      if (field.key === 'avatar') {
        profileDisplay.avatarUrl = pickAvatarPreview(displayUrl, localPath)
      } else if (displayUrl || localPath) {
        profileDisplay.extra = {
          ...(profileDisplay.extra || {}),
          [field.key]: pickAvatarPreview(displayUrl, localPath)
        }
      }
      this.setData({ profile, profileDisplay, profileDirty: true }, () => this.syncFormFields())
    } catch (err) {
      if (err.message !== t('cancelled')) {
        wx.showToast({ title: err.message || t('uploadFailed'), icon: 'none' })
      }
    }
  },

  /** 作者：水漫金山工作室创作！！ */
  onProfileInput(e) {
    const fieldKey = e.currentTarget.dataset.field
    const isSystem = e.currentTarget.dataset.system !== 'false'
    const value = e.detail.value
    if (!fieldKey) return

    if (isSystem) {
      this.setData({ [`profile.${fieldKey}`]: value, profileDirty: true }, () => this.syncFormFields())
      return
    }
    const extra = { ...(this.data.profile.extra || {}), [fieldKey]: value }
    this.setData({ 'profile.extra': extra, profileDirty: true }, () => this.syncFormFields())
  },

  /** 作者：水漫金山工作室创作！！ */
  async loadStatus() {
    let card = null
    let data = null
    try {
      card = await request({ url: '/cards/me' })
    } catch {}
    try {
      data = await request({ url: '/requests/latest' })
    } catch {}

    const cardPending = card?.status === 'PENDING_AUDIT'
    const requestPending = data?.status === 'PENDING'
    const pendingReview = cardPending || requestPending

    let status = ''
    let statusText = ''
    let rejectReason = ''

    if (pendingReview) {
      status = requestPending ? data.status : card.status
      statusText = requestPending
        ? mapStatusText(data.status)
        : mapStatusText(card.status)
      rejectReason = data?.rejectReason || ''
    } else if (data) {
      status = data.status
      statusText = mapStatusText(data.status)
      rejectReason = data.rejectReason || ''
    } else if (card?.status) {
      status = card.status
      statusText = mapStatusText(card.status)
    }

    this.setData({ status, statusText, rejectReason, pendingReview })
  },

  /** 作者：水漫金山工作室创作！！ */
  async submit() {
    const { profile, profileFields, submitting } = this.data
    if (submitting) return
    const check = validateProfile(profile, profileFields)
    if (!check.ok) {
      wx.showToast({ title: check.message, icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    try {
      await request({
        url: '/requests',
        method: 'POST',
        data: { profile: buildSubmitProfile(profile, profileFields) }
      })
      wx.showToast({ title: t('submitSuccess') })
      this.setData({ profileDirty: false })
      await this.loadCurrent()
      await this.loadStatus()
    } catch (e) {
      wx.showToast({ title: e.message || t('submitFailed'), icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  }
})
