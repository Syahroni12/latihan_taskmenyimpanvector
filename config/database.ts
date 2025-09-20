import Env from '@ioc:Adonis/Core/Env'
import { DatabaseConfig } from '@ioc:Adonis/Lucid/Database'

const databaseConfig: DatabaseConfig = {
  connection: 'app_db', // default connection

  connections: {
    app_db: {
      client: 'pg',
      connection: {
        host: Env.get('PG_HOST'),
        port: Env.get('PG_PORT'),
        user: Env.get('PG_USER'),
        password: Env.get('PG_PASSWORD'),
        database: Env.get('PG_DB_NAME'),
      },
    },

    vector_db: {
      client: 'pg',
      connection: {
        host: Env.get('VECTOR_PG_HOST'),
        port: Env.get('VECTOR_PG_PORT'),
        user: Env.get('VECTOR_PG_USER'),
        password: Env.get('VECTOR_PG_PASSWORD'),
        database: Env.get('VECTOR_PG_DB_NAME'),
      },
    },
  },
}

export default databaseConfig
