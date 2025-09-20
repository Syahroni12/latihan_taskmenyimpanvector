// start file: app/Listeners/VectorListener.ts
import Database from '@ioc:Adonis/Lucid/Database'
import { Client } from 'pg'
import Env from '@ioc:Adonis/Core/Env'
import { generateEmbedding } from 'App/Services/EmbeddingServices'

export default class VectorListener {
  private static started = false
  private static client: Client

  public static async start() {
    if (this.started) return
    this.started = true

    console.log('[VectorListener] 🚀 Starting listener...')
    await this.connect()
  }

  private static async connect() {
    const host = Env.get('PG_HOST')
    const port = Number(Env.get('PG_PORT'))
    const user = Env.get('PG_USER')
    const password = Env.get('PG_PASSWORD') || ''
    const database = Env.get('PG_DB_NAME')

    this.client = new Client({ host, port, user, password, database })

    this.client.on('error', async (err) => {
      console.error('[VectorListener] PG Client error', err)
      await this.reconnect()
    })

    try {
      await this.client.connect()
      await this.client.query('LISTEN new_data_channel')
      console.log('[VectorListener] ✅ Listening to new_data_channel ...')

      this.client.on('notification', async (msg) => {
        console.log('[VectorListener] 🔔 Notification received:', msg.payload)
        await this.handleNotification(msg).catch(err => {
          console.error('[VectorListener] Notification handler error', err)
        })
      })
    } catch (err) {
      console.error('[VectorListener] Connect error', err)
      await this.reconnect()
    }
  }

  private static async reconnect() {
    console.log('[VectorListener] 🔄 Attempting reconnect in 5s...')
    try { await this.client.end().catch(() => { }) } catch { }
    setTimeout(() => this.connect(), 5000)
  }

  private static async handleNotification(msg: any) {
    let payload: any
    try {
      payload = JSON.parse(msg.payload || '{}')
    } catch {
      return console.warn('[VectorListener] Invalid payload:', msg.payload)
    }

    if (!payload.id) return console.warn('[VectorListener] Missing id in payload')

    try {
      const vectorDb = Database.connection('vector_db')

      // DELETE
      if (payload.action === 'DELETE') {
        await vectorDb.from('layanan_embeddings').where('id', payload.id).delete()
        console.log(`[VectorListener] 🗑 Deleted id=${payload.id}`)
        return
      }

      // INSERT / UPDATE
      const textToEmbed = `${payload.nama ?? ''} ${payload.deskripsi ?? ''}`
      console.log(`[VectorListener] 🔄 Generating embedding for id=${payload.id}`)
      const embedding = await generateEmbedding(textToEmbed)

      const embeddingVector = `[${embedding.join(',')}]`


      // Gunakan rawQuery supaya .insert().onConflict() tidak error
      await vectorDb.rawQuery(
        `INSERT INTO layanan_embeddings(id, nama, deskripsi, embedding)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE
         SET nama = EXCLUDED.nama,
             deskripsi = EXCLUDED.deskripsi,
             embedding = EXCLUDED.embedding`,
        [payload.id, payload.nama, payload.deskripsi, embeddingVector]
      )

      console.log(`[VectorListener] ✅ Upserted id=${payload.id}, nama=${payload.nama}`)
    } catch (err) {
      console.error('[VectorListener] Failed processing payload', payload, err)
    }
  }
}
