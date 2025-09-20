// start file: start/kernel.ts
import Server from '@ioc:Adonis/Core/Server'
import VectorListener from 'App/Services/VectorListener'

/*
|--------------------------------------------------------------------------
| Global middleware
|--------------------------------------------------------------------------
*/
Server.middleware.register([
  () => import('@ioc:Adonis/Core/BodyParser'),
])

/*
|--------------------------------------------------------------------------
| Named middleware
|--------------------------------------------------------------------------
*/
Server.middleware.registerNamed({
  // contoh: auth: () => import('App/Middleware/Auth')
})

  /*
  |--------------------------------------------------------------------------
  | Start background services
  |--------------------------------------------------------------------------
  | Kita bisa panggil listener di sini, tetap non-blocking
  */
  ; (async () => {
    try {
      await VectorListener.start()
      console.log('[Kernel] ✅ VectorListener started successfully')
    } catch (err) {
      console.error('[Kernel] ❌ Failed to start VectorListener', err)
    }
  })()
