import _ from 'lodash'
import { Service, getObject } from '@kalisio/feathers-s3/server'
import { authenticate } from '@feathersjs/express'
import makeDebug from 'debug'
import { extractJwtFromQuery } from '../../authentication.js'

const debug = makeDebug('kdk:storage:service')

export default function (name, app, options) {
  // Keep track of config, read from the app config key inferred from the service name unless provided,
  // eg. 'storage' for the default storage service or 'weatherDataStorage' for a 'weather-data-storage' service
  const config = Object.assign({}, app.get(options.configKey || _.camelCase(name)), options)
  // for context we don't need the actual object, just the ID
  if (typeof config.context === 'object') config.context = config.context._id
  // Check for context as prefix
  if (config.context) config.prefix = config.prefix ? config.prefix + `/${config.context}` : `${config.context}`

  debug('Creating storage service with config ', config)
  const service = new Service(config)

  // Get object route, which is actually a proxy to object storage
  let getObjectPath = app.get('apiPath')
  if (config.context) getObjectPath += `/${config.context}`
  // Default route is based on service name, eg storage-objects for the default storage service
  getObjectPath += config.getObjectPath || `/${name}-objects`
  debug('Installing storage object route at ' + getObjectPath)
  // We'd like this route to be authenticated and to works as well with jwt as a query param
  // Ueeful for some clients when it is not easy to customize headers
  app.get(getObjectPath + '/*', extractJwtFromQuery, authenticate('jwt'), getObject(service))

  return service
}
