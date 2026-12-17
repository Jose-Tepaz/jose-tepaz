import 'server-only'
import { neon } from '@neondatabase/serverless'
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http'
import * as schema from './schema'

let instance: NeonHttpDatabase<typeof schema> | null = null

export const hasDb = () => Boolean(process.env.DATABASE_URL)

export function db() {
  if (!instance) {
    if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL')
    instance = drizzle(neon(process.env.DATABASE_URL), { schema })
  }
  return instance
}
