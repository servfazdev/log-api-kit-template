const ExemploController = () => import('#controllers/exemplo_controller')
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

export default function exemploRouter() {
  router
    .group(() => {
      router
        .resource('/exemplos', ExemploController)
        .only(['index', 'store', 'show', 'update', 'destroy'])
    })
    .use([middleware.ensureAuthenticated()])
}
