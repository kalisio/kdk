import _ from 'lodash'
import { utils as kdkCoreUtils } from '../../../../core/client/index.js'

export function getHtmlTable (properties) {
  properties = kdkCoreUtils.dotify(properties)
  properties = _.pickBy(properties, value => !_.isNil(value))
  const keys = _.keys(properties)
  let html
  if (keys.length === 0) return null
  // Property names and values are displayed as text, not interpreted as HTML
  else if (keys.length === 1) html = _.escape(_.get(properties, keys[0]))
  else {
    const borderStyle = ' style="border: 1px solid black; border-collapse: collapse;"'
    html = '<table' + borderStyle + '>'
    html += keys
      .map(key => '<tr' + borderStyle + '><th' +
        borderStyle + '>' + _.escape(key) + '</th><th>' + _.escape(_.get(properties, key)) + '</th></tr>')
      .join('')
    html += '</table>'
  }
  return html
}
