import router from '@adonisjs/core/services/router'
import exemploRouter from './exemplo_router.js'

// Rota de teste
router.get('/', async () => {
  return {
    hello: 'Servfaz API',
    version: '1.0.0',
  }
})

// Agrupando todas as rotas da API
router
  .group(() => {
    router.group(exemploRouter)
  })
  .prefix('/api/v1')
