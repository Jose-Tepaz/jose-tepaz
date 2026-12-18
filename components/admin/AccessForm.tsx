'use client'

import { useActionState, useRef } from 'react'
import { addAccess } from '@/app/admin/actions'

export default function AccessForm() {
  const ref = useRef<HTMLFormElement>(null)
  const [state, action, pending] = useActionState(async (prev: { error?: string }, form: FormData) => {
    const result = await addAccess(prev, form)
    if (!result.error) ref.current?.reset()
    return result
  }, {})
  return (
    <form ref={ref} action={action} className="ad-form ad-access-form">
      <label>
        Dar acceso a otro correo
        <input type="email" name="email" placeholder="persona@correo.com" required />
      </label>
      <button className="ad-btn" disabled={pending}>
        {pending ? 'Agregando…' : 'Agregar'}
      </button>
      {state.error && (
        <p className="ad-error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  )
}
