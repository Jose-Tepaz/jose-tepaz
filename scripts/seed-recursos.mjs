// Recursos de prueba para la rama `dev` de Neon:  node scripts/seed-recursos.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'

process.loadEnvFile('.env.local')
const sql = neon(process.env.DATABASE_URL)

mkdirSync('.data/uploads', { recursive: true })
writeFileSync('.data/uploads/demo-guia.txt', 'Archivo de prueba de la biblioteca de recursos.\n')

const demo = [
  { slug: 'prompt-reuniones', type: 'prompt', title: 'Prompt para resumir reuniones', summary: 'Convierte tus notas en decisiones, tareas y responsables.', prompt: 'Resume estas notas en tres bloques: decisiones, tareas (con responsable) y dudas abiertas.\n\nNotas:\n', status: 'published' },
  { slug: 'guia-demo', type: 'file', title: 'Guía de prueba', summary: 'Un archivo de ejemplo para probar la descarga.', file: '/api/files/demo-guia.txt', status: 'published' },
  { slug: 'claude-code', type: 'link', title: 'Claude Code', summary: 'La herramienta con la que trabajo a diario.', link: 'https://claude.com/claude-code', status: 'published' },
  { slug: 'skill-borrador', type: 'skill', title: 'Skill en borrador', summary: 'No debe verse en el sitio público.', file: '/api/files/demo-guia.txt', status: 'draft' },
]

for (const r of demo) {
  await sql`insert into resources (slug, type, title, summary, prompt_text, file_url, external_url, status, published_at)
    values (${r.slug}, ${r.type}, ${r.title}, ${r.summary}, ${r.prompt ?? null}, ${r.file ?? null}, ${r.link ?? null}, ${r.status}, ${r.status === 'published' ? new Date() : null})
    on conflict (slug) do nothing`
}
console.log('Listo')
