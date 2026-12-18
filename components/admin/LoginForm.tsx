'use client'

import { useActionState } from 'react'
import { sendCode, verifyCode } from '@/app/admin/actions'

export default function LoginForm() {
  const [asked, ask, asking] = useActionState(sendCode, {})
  const [checked, check, checking] = useActionState(verifyCode, {})
  // el código ya se pidió: el paso 2 recuerda el correo aunque el código sea incorrecto
  const email = checked.email ?? asked.email
  const step = checked.step ?? asked.step

  return (
    <div className="ad-auth">
      <div className="ad-form ad-login">
        <span className="ad-mark" aria-hidden="true">
          JT
        </span>
        <div>
          <h1>Panel de recursos</h1>
          <p className="ad-sub">{step === 'code' ? `Te mandamos un código de 6 dígitos a ${email}. Si ese correo tiene acceso, llegará en un momento.` : 'Escribe tu correo y te mandamos un código para entrar.'}</p>
        </div>

        {step === 'code' ? (
          <form action={check} className="ad-login-step">
            <input type="hidden" name="email" value={email} />
            <label>
              Código
              <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} placeholder="000000" className="ad-code" required autoFocus />
            </label>
            {checked.error && (
              <p className="ad-error" role="alert">
                {checked.error}
              </p>
            )}
            {asked.error && (
              <p className="ad-error" role="alert">
                {asked.error}
              </p>
            )}
            <button className="ad-btn" disabled={checking}>
              {checking ? 'Entrando…' : 'Entrar'}
            </button>
            {/* mismo formulario: reutiliza el correo oculto y no exige escribir el código */}
            <button type="submit" formAction={ask} formNoValidate className="ad-btn ad-btn--ghost" disabled={asking}>
              {asking ? 'Enviando…' : 'Reenviar código'}
            </button>
            <p className="ad-small ad-note">El código nuevo reemplaza al anterior. Revisa también spam.</p>
            <a className="ad-link ad-small" href="/admin/login">
              Usar otro correo
            </a>
          </form>
        ) : (
          <form action={ask} className="ad-login-step">
            <label>
              Correo
              <input type="email" name="email" autoComplete="email" placeholder="tu@correo.com" required autoFocus />
            </label>
            {asked.error && (
              <p className="ad-error" role="alert">
                {asked.error}
              </p>
            )}
            <button className="ad-btn" disabled={asking}>
              {asking ? 'Enviando…' : 'Enviarme el código'}
            </button>
          </form>
        )}
      </div>
      {/* <a> a propósito: la portada necesita una carga completa para sus animaciones */}
      <a className="ad-home" href="/">
        ← Volver al sitio
      </a>
    </div>
  )
}
