import { redirect } from 'next/navigation'
import LoginForm from '@/components/admin/LoginForm'
import { authConfigured, isAdmin } from '@/lib/auth'

export default async function Login() {
  if (await isAdmin()) redirect('/admin')
  if (!authConfigured()) return <p>Falta configurar ADMIN_PASSWORD (12+ caracteres) y ADMIN_SESSION_SECRET (24+).</p>
  return <LoginForm />
}
