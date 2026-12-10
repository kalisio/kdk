import _ from 'lodash'
import logger from 'loglevel'
import { Quasar } from 'quasar'
import { createI18n } from 'vue-i18n'
import { getLocale, getFallbackLocale } from './utils/utils.locale.js'

// Helper function to load a translation file
// @i18n alias should be added in the quasar.config build section
async function loadTranslationBundles (bundles, locale, fallbackLocale) {
  const translations = {}
  translations[locale] = {}
  translations[fallbackLocale] = {}
  for (let i = 0; i < bundles.length; i++) {
    try {
      const localeTranslationsModule = await import(`@i18n/${bundles[i]}_${locale}.json`)
      _.merge(translations[locale], localeTranslationsModule.default)
    } catch (error) {
      logger.warn(`[KDK] unable to load translation file ${bundles[i]}_${locale}.json`)
    }
    try {
      const fallbackTranslationModule = await import(`@i18n/${bundles[i]}_${fallbackLocale}.json`)
      _.merge(translations[fallbackLocale], fallbackTranslationModule.default)
    } catch (error) {
      logger.error(`[KDK] unable to load translation file ${bundles[i]}_${fallbackLocale}.json`)
    }
  }
  return translations
}

// Helper function to install a Quasar language pack
// It first tries to install the language pack for the full locale (e.g. en-US) and, if unavailable,
// falls back to the 2-letter language code (e.g. en)
async function installQuasarLanguage (fullLocale, locale) {
  let languagePack
  try {
    languagePack = await import(`quasar/lang/${fullLocale}.js`)
  } catch (error) {
    try {
      if (locale !== fullLocale) languagePack = await import(`quasar/lang/${locale}.js`)
      else logger.error(`[KDK]  Could not load Quasar lang for locale: ${fullLocale}`)
    } catch (error) {
      logger.error(`[KDK] Could not load Quasar lang for locale: ${fullLocale}`)
    }
  }
  if (!languagePack) return false
  Quasar.lang.set(languagePack.default)
  return true
}

export const i18n = {
  async initialize (app, bundles) {
    // Create i18n instance using the translation bundles
    const fallbackLocale = getFallbackLocale()
    const locale = getLocale()
    this.i18n = createI18n({
      legacy: false,
      globalInjection: true,
      locale,
      fallbackLocale,
      escapeParameter: true,
      messages: await loadTranslationBundles(bundles, locale, fallbackLocale),
      fallbackWarn: false
    })
    app.use(this.i18n)
    app.config.globalProperties.$te = this.i18n.global.te
    app.config.globalProperties.$tie = this.tie.bind(this)
    app.config.globalProperties.$tc = this.tc.bind(this)
    // Install Quasar langage pack
    const languagePackInstalled = await installQuasarLanguage(getLocale(false), locale)
    if (!languagePackInstalled) await installQuasarLanguage(getFallbackLocale(false), fallbackLocale)
  },
  registerTranslation (translation) {
    if (!this.i18n) {
      logger.error('[KDK] i18n instance is not existing. Did you initialize it ?')
      return
    }
    const locale = this.i18n.global.locale.value
    let messages = translation[locale]
    if (messages) this.i18n.global.mergeLocaleMessage(locale, messages)
    const fallbackLocale = this.i18n.global.fallbackLocale.value
    messages = translation[fallbackLocale]
    if (messages) this.i18n.global.mergeLocaleMessage(fallbackLocale, messages)
  },
  t (key, params = {}, options = {}) {
    if (!this.i18n) {
      logger.error('[KDK] i18n instance is not existing. Did you initialize it ?')
      return key
    }
    return this.i18n.global.t(key, params, options)
  },
  tc (key, choice, options = {}) {
    if (!this.i18n) {
      logger.error('[KDK] i18n instance is not existing. Did you initialize it ?')
      return key
    }
    const { global } = this.i18n
    const locale = options.locale ?? global.locale.value
    const fallbackLocale = global.fallbackLocale.value
    if (global.te(key, locale)) {
      return global.t(key, choice, options)
    }
    if (global.te(key, fallbackLocale)) {
      return global.t(key, choice, { ...options, locale: fallbackLocale })
    }
  },
  tie (key, params = {}, options = {}) {
    if (!this.i18n) {
      logger.error('[KDK] i18n instance is not existing. Did you initialize it ?')
      return key
    }
    if (_.isEmpty(key)) return key
    const { global } = this.i18n
    const locale = options.locale ?? global.locale.value
    const fallbackLocale = global.fallbackLocale.value
    if (global.te(key, locale)) {
      return global.t(key, params, options)
    }
    if (global.te(key, fallbackLocale)) {
      return global.t(key, params, { ...options, locale: fallbackLocale })
    }
    return key
  },
  localize (path) {
    if (!this.i18n) {
      logger.error('[KDK] i18n instance is not existing. Did you initialize it ?')
      return path
    }
    const { global } = this.i18n
    const index = path.lastIndexOf('.')
    const baseName = index > 0 ? path.substring(0, index) : path
    const extName = index > 0 ? path.substring(index, path.length) : ''
    return [
      `${baseName}_${global.locale.value}${extName}`,
      `${baseName}_${global.fallbackLocale.value}${extName}`,
      path
    ]
  }
}
