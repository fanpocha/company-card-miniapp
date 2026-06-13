const { getApiBase } = require('./env')
const { t } = require('./i18n')

/**
 * 选择图片 → 裁剪 → 压缩 → 上传
 * @param {string} category 上传分类：avatar | logo | general
 * 作者：水漫金山工作室创作！！
 */
function chooseCropCompressUpload(category = 'general') {
  return new Promise((resolve, reject) => {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      /** 作者：水漫金山工作室创作！！ */
      success(res) {
        const tempPath = res.tempFiles[0].tempFilePath
        cropThenCompress(tempPath)
          .then(compressed => uploadImageFile(compressed, category).then(result => ({
            ...result,
            localPath: compressed
          })))
          .then(resolve)
          .catch(reject)
      },
      /** 作者：水漫金山工作室创作！！ */
      fail(err) {
        if (err.errMsg && err.errMsg.includes('cancel')) {
          reject(new Error(t('cancelled')))
        } else {
          reject(new Error(err.errMsg || t('chooseImageFailed')))
        }
      }
    })
  })
}

/** 作者：水漫金山工作室创作！！ */
function cropThenCompress(src) {
  return new Promise((resolve, reject) => {
    const doCompress = (path) => {
      wx.compressImage({
        src: path,
        quality: 80,
        /** 作者：水漫金山工作室创作！！ */
        success(r) {
          resolve(r.tempFilePath || path)
        },
        /** 作者：水漫金山工作室创作！！ */
        fail() {
          resolve(path)
        }
      })
    }
    if (wx.cropImage) {
      wx.cropImage({
        src,
        cropScale: '1:1',
        /** 作者：水漫金山工作室创作！！ */
        success(r) {
          doCompress(r.tempFilePath)
        },
        /** 作者：水漫金山工作室创作！！ */
        fail() {
          doCompress(src)
        }
      })
    } else {
      doCompress(src)
    }
  })
}

/** 作者：水漫金山工作室创作！！ */
function uploadImageFile(filePath, category) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    wx.uploadFile({
      url: `${getApiBase()}/files/upload`,
      filePath,
      name: 'file',
      formData: { category },
      header: token ? { Authorization: `Bearer ${token}` } : {},
      /** 作者：水漫金山工作室创作！！ */
      success(res) {
        try {
          const body = JSON.parse(res.data)
          if (body.code === 0 && body.data?.url) {
            resolve({
              url: body.data.url,
              displayUrl: body.data.displayUrl || body.data.url
            })
            return
          }
          reject(new Error(body.message || t('uploadFailed')))
        } catch (e) {
          reject(new Error(t('uploadResponseParseFailed')))
        }
      },
      /** 作者：水漫金山工作室创作！！ */
      fail(err) {
        reject(new Error(err.errMsg || t('uploadFailed')))
      }
    })
  })
}

module.exports = { chooseCropCompressUpload, uploadImageFile }
