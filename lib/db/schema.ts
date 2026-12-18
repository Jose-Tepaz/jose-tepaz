import { sql } from 'drizzle-orm'
import { bigserial, check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const resources = pgTable(
  'resources',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    bodyMd: text('body_md'),
    type: text('type').notNull(),
    fileUrl: text('file_url'),
    promptText: text('prompt_text'),
    externalUrl: text('external_url'),
    installCommand: text('install_command'),
    coverImageUrl: text('cover_image_url'),
    tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
    status: text('status').notNull().default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('resources_type_check', sql`${t.type} in ('skill','file','prompt','link')`),
    check('resources_status_check', sql`${t.status} in ('draft','published')`),
    // cada tipo exige su contenido obligatorio
    check(
      'resources_payload_check',
      sql`(${t.type} in ('skill','file') and ${t.fileUrl} is not null)
        or (${t.type} = 'prompt' and ${t.promptText} is not null)
        or (${t.type} = 'link' and ${t.externalUrl} is not null)`,
    ),
  ],
)

export const resourceEvents = pgTable(
  'resource_events',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    resourceId: uuid('resource_id')
      .notNull()
      .references(() => resources.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    src: text('src'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('resource_events_kind_check', sql`${t.kind} in ('view','download','copy','click')`),
    index('resource_events_resource_idx').on(t.resourceId),
  ],
)

/** Correos con acceso al panel (además de los de ADMIN_EMAILS, que siempre entran). Siempre en minúsculas. */
export const adminUsers = pgTable('admin_users', {
  email: text('email').primaryKey(),
  addedBy: text('added_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

/** Códigos de un solo uso para entrar: se guarda solo su huella, caducan y tienen límite de intentos. */
export const adminCodes = pgTable(
  'admin_codes',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    email: text('email').notNull(),
    codeHash: text('code_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('admin_codes_email_idx').on(t.email, t.createdAt)],
)
