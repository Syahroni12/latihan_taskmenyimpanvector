import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { generateEmbedding } from 'App/Services/EmbeddingServices'

export default class LayanansController {

  public async store({ request, response }: HttpContextContract) {
    const { nama, deskripsi } = request.only(['nama', 'deskripsi'])

    // 1️⃣ Simpan ke DB utama (app_db)
    const insertResult = await Database
      .connection('app_db')   // koneksi ke app_db
      .table('tbl_layanan')
      .insert({ nama, deskripsi })
      .returning(['id'])

    const id = insertResult[0].id

    // 2️⃣ Generate embedding
    const text = `${nama} ${deskripsi}`
    const embedding = await generateEmbedding(text)

    // 3️⃣ Simpan ke vector_db
    await Database
      .connection('vector')    // koneksi ke vector_db
      .table('layanan_embeddings')
      .insert({ id, nama, deskripsi, embedding })

    return response.created({ id, nama, deskripsi })
  }

  public async update({ params, request, response }: HttpContextContract) {
    const { nama, deskripsi } = request.only(['nama', 'deskripsi'])
    const id = params.id

    // 1️⃣ Update DB utama
    await Database.connection('app_db')
      .from('tbl_layanan')
      .where('id', id)
      .update({ nama, deskripsi })

    // 2️⃣ Update embedding
    const text = `${nama} ${deskripsi}`
    const embedding = await generateEmbedding(text)

    // 3️⃣ Update vector_db
    await Database.connection('vector')
      .from('layanan_embeddings')
      .where('id', id)
      .update({ nama, deskripsi, embedding })

    return response.ok({ id, nama, deskripsi })
  }

  public async destroy({ params, response }: HttpContextContract) {
    const id = params.id

    // Hapus dari kedua DB
    await Database.connection('app_db')
      .from('tbl_layanan')
      .where('id', id)
      .delete()

    await Database.connection('vector')
      .from('layanan_embeddings')
      .where('id', id)
      .delete()

    return response.ok({ message: 'Deleted' })
  }
}
