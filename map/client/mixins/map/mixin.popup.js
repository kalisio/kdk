import L from 'leaflet'
import _ from 'lodash'
import moment from 'moment'
import { Time, Units } from '../../../../core/client/index.js'
import { getHtmlTable } from '../../utils.map.js'
import { sanitizeFeatureHtml } from '../../../common/index.js'

export const popup = {
  methods: {
    getDefaultPopup (feature, layer, options) {
      let properties = feature.properties
      let popup
      if (properties) {
        const leafletOptions = options.leaflet || options
        // Check if explicitely disabled first
        if (_.has(leafletOptions, 'popup') && !_.get(leafletOptions, 'popup')) return
        if (_.has(properties, 'popup') && !_.get(properties, 'popup')) return
        // Otherwise merge options
        const popupStyle = Object.assign({}, _.get(this, 'activityOptions.engine.popup'),
          leafletOptions.popup, properties.popup)
        // The compiler is built from the layer template only, a template given by a feature is ignored as it is evaluated as code
        const compiler = _.get(leafletOptions, 'popup.compiler')
        // Default content, HTML content given by features is sanitized upfront, eg by the API when they are stored
        let html = popupStyle.html
        // Custom list given ?
        if (!html) {
          if (compiler) {
            // Templates might output property values as HTML, eg <%= properties.name %>
            html = sanitizeFeatureHtml(compiler({ properties, feature, $t: this.$t, Units, Time, moment }))
          } else if (popupStyle.pick) {
            properties = _.pick(properties, popupStyle.pick)
          } else if (popupStyle.omit) {
            properties = _.omit(properties, popupStyle.omit)
          }
        }
        // Default HTML table if no template, property values are escaped
        if (!html) html = getHtmlTable(properties)
        if (!html) return null // Nothing to be displayed
        // Configured or default style
        if (popupStyle.options) {
          popup = L.popup(popupStyle.options, layer)
        } else {
          popup = L.popup({
            maxHeight: 400,
            maxWidth: 400,
            autoPan: false
          }, layer)
        }
        popup.setContent(html)
      }
      return popup
    }
  },
  created () {
    this.registerStyle('popup', this.getDefaultPopup)
  }
}
