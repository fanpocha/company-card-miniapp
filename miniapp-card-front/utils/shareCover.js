const { DEFAULT_SHARE_IMAGE } = require('./env')
const { resolveMediaUrl } = require('./mediaUrl')

const CANVAS_WIDTH = 500
const CANVAS_HEIGHT = 400
const CANVAS_SELECTOR = '#shareCoverCanvas'

const DEFAULT_GRADIENT_START = '#165DFF'
const DEFAULT_GRADIENT_END = '#4080FF'

/** 作者：水漫金山工作室创作！！ */
function isLocalImagePath(url) {
  const u = String(url || '').trim()
  if (!u) return false
  if (u.startsWith('wxfile://')) return true
  if (/^https?:\/\/(tmp|usr)\//i.test(u)) return true
  return u.includes('tmp_') || u.includes('TEMP')
}

/** Canvas 绘制需本地路径；网络图统一先 downloadFile；作者：水漫金山工作室创作！！ */
function loadImagePath(src) {
  const url = resolveMediaUrl(String(src || '').trim())
  if (!url) return Promise.reject(new Error('empty image'))

  if (isLocalImagePath(url)) {
    return Promise.resolve(url)
  }

  if (/^https?:\/\//i.test(url)) {
    return new Promise((resolve, reject) => {
      wx.downloadFile({
        url,
        success: res => {
          if (res.statusCode === 200 && res.tempFilePath) {
            resolve(res.tempFilePath)
            return
          }
          reject(new Error(`download status ${res.statusCode}`))
        },
        fail: err => {
          wx.getImageInfo({
            src: url,
            success: info => resolve(info.path || info.tempFilePath || url),
            fail: () => reject(err)
          })
        }
      })
    })
  }

  return new Promise((resolve, reject) => {
    wx.getImageInfo({
      src: url,
      success: res => resolve(res.path || res.tempFilePath || url),
      fail: reject
    })
  })
}

/** 作者：水漫金山工作室创作！！ */
function resolveAvatarSource(avatarUrl, logoUrl) {
  return String(avatarUrl || logoUrl || '').trim()
}

/** 作者：水漫金山工作室创作！！ */
function fitText(ctx, text, maxWidth) {
  let value = String(text || '').trim()
  if (!value) return ''
  if (ctx.measureText(value).width <= maxWidth) return value
  while (value.length > 1 && ctx.measureText(value + '…').width > maxWidth) {
    value = value.slice(0, -1)
  }
  return value.length < String(text).trim().length ? `${value}…` : value
}

/** 作者：水漫金山工作室创作！！ */
function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

/** 作者：水漫金山工作室创作！！ */
function drawGradientBackground(ctx, startHex, endHex) {
  const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
  gradient.addColorStop(0, startHex || DEFAULT_GRADIENT_START)
  gradient.addColorStop(1, endHex || DEFAULT_GRADIENT_END)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
}

/** 作者：水漫金山工作室创作！！ */
function drawDecorations(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  ctx.beginPath()
  ctx.arc(CANVAS_WIDTH - 40, 50, 110, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.beginPath()
  ctx.arc(30, CANVAS_HEIGHT - 30, 80, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.beginPath()
  ctx.arc(CANVAS_WIDTH * 0.55, CANVAS_HEIGHT * 0.35, 60, 0, Math.PI * 2)
  ctx.fill()
}

/** 作者：水漫金山工作室创作！！ */
function drawBrandBadge(ctx) {
  const x = 28
  const y = 28
  const w = 108
  const h = 32
  drawRoundedRect(ctx, x, y, w, h, 16)
  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '600 18px PingFang SC, Microsoft YaHei, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('电子名片', x + w / 2, y + h / 2 + 1)
}

/** 作者：水漫金山工作室创作！！ */
function drawInitialAvatar(ctx, name, cx, cy, radius) {
  const initial = String(name || '名').trim().charAt(0) || '名'
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `bold ${Math.round(radius * 0.9)}px PingFang SC, Microsoft YaHei, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(initial, cx, cy + 1)
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 3
  ctx.stroke()
}

/** 作者：水漫金山工作室创作！！ */
function createCanvasImage(canvas) {
  if (canvas && typeof canvas.createImage === 'function') {
    return canvas.createImage()
  }
  throw new Error('canvas.createImage not supported')
}

/** 作者：水漫金山工作室创作！！ */
function drawAvatarImage(canvas, ctx, path, cx, cy, radius) {
  return loadImagePath(path).then(localPath => new Promise((resolve, reject) => {
    const img = createCanvasImage(canvas)
    img.onload = () => {
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.closePath()
      ctx.clip()
      const size = radius * 2
      const ratio = Math.max(size / img.width, size / img.height)
      const dw = img.width * ratio
      const dh = img.height * ratio
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh)
      ctx.restore()
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.stroke()
      resolve()
    }
    img.onerror = reject
    img.src = localPath
  }))
}

/** 作者：水漫金山工作室创作！！ */
function drawLogoThumb(canvas, ctx, path, x, y, size) {
  return loadImagePath(path).then(localPath => new Promise((resolve, reject) => {
    const img = createCanvasImage(canvas)
    img.onload = () => {
      drawRoundedRect(ctx, x, y, size, size, 8)
      ctx.save()
      ctx.clip()
      const ratio = Math.min(size / img.width, size / img.height)
      const dw = img.width * ratio
      const dh = img.height * ratio
      ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh)
      ctx.restore()
      resolve()
    }
    img.onerror = reject
    img.src = localPath
  }))
}

const CONTACT_FONT = '22px PingFang SC, Microsoft YaHei, sans-serif'

/** 作者：水漫金山工作室创作！！ */
function measureContactLabelWidth(ctx) {
  ctx.font = CONTACT_FONT
  return Math.max(
    ctx.measureText('手机：').width,
    ctx.measureText('邮箱：').width
  )
}

/** 作者：水漫金山工作室创作！！ */
function drawContactRow(ctx, label, value, x, y, labelWidth, valueMaxWidth) {
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.fillText(label, x, y)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(fitText(ctx, value, valueMaxWidth), x + labelWidth, y)
}

/** 作者：水漫金山工作室创作！！ */
function drawFooterContact(ctx, footerY, footerH, phone, email) {
  const phoneText = String(phone || '').trim()
  const emailText = String(email || '').trim()
  const hasPhone = !!phoneText
  const hasEmail = !!emailText
  const padX = 44
  const maxW = CANVAS_WIDTH - 120

  drawRoundedRect(ctx, 24, footerY, CANVAS_WIDTH - 48, footerH, 14)
  ctx.fillStyle = 'rgba(255,255,255,0.16)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.textAlign = 'left'
  ctx.font = CONTACT_FONT

  if (!hasPhone && !hasEmail) {
    ctx.fillStyle = 'rgba(255,255,255,0.88)'
    ctx.textBaseline = 'middle'
    ctx.fillText('点击查看名片详情', padX, footerY + footerH / 2)
    return
  }

  const labelWidth = measureContactLabelWidth(ctx)
  const valueMaxWidth = maxW - labelWidth

  if (hasPhone && hasEmail) {
    const lineHeight = 32
    const blockHeight = lineHeight * 2
    const startY = footerY + (footerH - blockHeight) / 2
    ctx.textBaseline = 'top'
    drawContactRow(ctx, '手机：', phoneText, padX, startY, labelWidth, valueMaxWidth)
    drawContactRow(ctx, '邮箱：', emailText, padX, startY + lineHeight, labelWidth, valueMaxWidth)
    return
  }

  ctx.textBaseline = 'middle'
  const label = hasPhone ? '手机：' : '邮箱：'
  const value = hasPhone ? phoneText : emailText
  const rowY = footerY + footerH / 2
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.fillText(label, padX, rowY)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(fitText(ctx, value, valueMaxWidth), padX + labelWidth, rowY)
}

/** 作者：水漫金山工作室创作！！ */
function drawShareCardContent(canvas, ctx, options = {}) {
  const {
    name = '',
    job = '',
    companyName = '',
    phone = '',
    email = '',
    gradientStart = DEFAULT_GRADIENT_START,
    gradientEnd = DEFAULT_GRADIENT_END,
    avatarUrl = '',
    logoUrl = '',
    companyLogoUrl = ''
  } = options

  drawGradientBackground(ctx, gradientStart, gradientEnd)
  drawDecorations(ctx)
  drawBrandBadge(ctx)

  const avatarCx = 88
  const avatarCy = 168
  const avatarR = 52
  const textX = 164
  const textMaxW = CANVAS_WIDTH - textX - 28

  const avatarSource = resolveAvatarSource(avatarUrl, logoUrl)
  const avatarTask = avatarSource
    ? drawAvatarImage(canvas, ctx, avatarSource, avatarCx, avatarCy, avatarR).catch(err => {
      console.warn('[shareCover] avatar load failed', avatarSource, err)
      drawInitialAvatar(ctx, name, avatarCx, avatarCy, avatarR)
    })
    : Promise.resolve().then(() => drawInitialAvatar(ctx, name, avatarCx, avatarCy, avatarR))

  return avatarTask.then(() => {
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillStyle = '#FFFFFF'

    const displayName = String(name || '').trim() || '电子名片'
    ctx.font = 'bold 40px PingFang SC, Microsoft YaHei, sans-serif'
    ctx.fillText(fitText(ctx, displayName, textMaxW), textX, 118)

    let lineY = 168
    const jobText = String(job || '').trim()
    if (jobText) {
      ctx.font = '24px PingFang SC, Microsoft YaHei, sans-serif'
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      ctx.fillText(fitText(ctx, jobText, textMaxW), textX, lineY)
      lineY += 36
    }

    const companyText = String(companyName || '').trim()
    const logoSource = String(companyLogoUrl || '').trim()
    const companyLogoSize = 28
    const companyLogoGap = 10

    const drawCompanyRow = () => {
      if (!companyText && !logoSource) return Promise.resolve()

      let companyTextX = textX
      const logoTask = logoSource
        ? drawLogoThumb(canvas, ctx, logoSource, textX, lineY, companyLogoSize)
          .then(() => { companyTextX = textX + companyLogoSize + companyLogoGap })
          .catch(() => {})
        : Promise.resolve()

      return logoTask.then(() => {
        if (!companyText) return
        ctx.font = '22px PingFang SC, Microsoft YaHei, sans-serif'
        ctx.fillStyle = 'rgba(255,255,255,0.82)'
        ctx.textBaseline = 'top'
        const companyMaxW = CANVAS_WIDTH - companyTextX - 28
        ctx.fillText(fitText(ctx, companyText, companyMaxW), companyTextX, lineY + 3)
      })
    }

    return drawCompanyRow().then(() => {
      const phoneText = String(phone || '').trim()
      const emailText = String(email || '').trim()
      const footerH = phoneText && emailText ? 80 : 64
      const footerY = CANVAS_HEIGHT - footerH - 24
      drawFooterContact(ctx, footerY, footerH, phoneText, emailText)
    })
  })
}

/** 作者：水漫金山工作室创作！！ */
function getCanvasNode(page) {
  return new Promise((resolve, reject) => {
    const query = wx.createSelectorQuery().in(page)
    query.select(CANVAS_SELECTOR)
      .fields({ node: true, size: true })
      .exec(res => {
        const item = res && res[0]
        if (!item || !item.node) {
          reject(new Error('canvas not found'))
          return
        }
        resolve(item.node)
      })
  })
}

/** 作者：水漫金山工作室创作！！ */
function exportCanvas(canvas) {
  return new Promise((resolve, reject) => {
    wx.canvasToTempFilePath({
      canvas,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      destWidth: CANVAS_WIDTH * 2,
      destHeight: CANVAS_HEIGHT * 2,
      fileType: 'png',
      success: res => resolve(res.tempFilePath),
      fail: reject
    })
  })
}

/** 生成 5:4 名片式分享封面（渐变 + 头像 + 信息），返回本地临时路径；作者：水漫金山工作室创作！！ */
function generateShareCover(page, options = {}) {
  return getCanvasNode(page).then(canvas => {
    const ctx = canvas.getContext('2d')
    const dpr = wx.getSystemInfoSync().pixelRatio || 2
    canvas.width = CANVAS_WIDTH * dpr
    canvas.height = CANVAS_HEIGHT * dpr
    ctx.scale(dpr, dpr)
    return drawShareCardContent(canvas, ctx, options).then(() => exportCanvas(canvas))
  })
}

/** 作者：水漫金山工作室创作！！ */
function buildShareCoverPayload(options = {}) {
  return {
    name: options.name,
    job: options.job,
    companyName: options.companyName,
    phone: options.phone,
    email: options.email,
    avatarUrl: options.avatarUrl,
    logoUrl: options.logoUrl,
    companyLogoUrl: options.companyLogoUrl,
    gradientStart: options.gradientStart || DEFAULT_GRADIENT_START,
    gradientEnd: options.gradientEnd || DEFAULT_GRADIENT_END
  }
}

/** 页面数据变更后刷新分享封面，写入 shareCoverUrl；作者：水漫金山工作室创作！！ */
function refreshShareCover(page, options = {}, attempt = 0) {
  if (!page || typeof page.setData !== 'function') {
    return Promise.resolve(DEFAULT_SHARE_IMAGE)
  }

  const payload = buildShareCoverPayload(options)

  return generateShareCover(page, payload)
    .then(tempFilePath => {
      page.setData({ shareCoverUrl: tempFilePath })
      return tempFilePath
    })
    .catch(err => {
      const msg = String(err && err.message || err || '')
      if (attempt < 4 && /canvas not found/i.test(msg)) {
        return new Promise(resolve => {
          setTimeout(() => resolve(refreshShareCover(page, options, attempt + 1)), 150)
        })
      }
      console.warn('[shareCover]', err)
      page.setData({ shareCoverUrl: DEFAULT_SHARE_IMAGE })
      return DEFAULT_SHARE_IMAGE
    })
}

module.exports = {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  CANVAS_SELECTOR,
  resolveAvatarSource,
  generateShareCover,
  refreshShareCover
}
