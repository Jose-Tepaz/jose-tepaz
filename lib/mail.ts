import 'server-only'

/**
 * Manda el código de acceso. Con RESEND_API_KEY y MAIL_FROM sale por Resend.
 * Sin ellos, solo en desarrollo, el código se imprime en la terminal del servidor.
 */
export async function sendLoginCode(email: string, code: string): Promise<boolean> {
  const { RESEND_API_KEY: key, MAIL_FROM: from } = process.env
  if (key && from) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'josetepaz-recursos/1.0' },
        body: JSON.stringify({
          from,
          to: [email],
          subject: `Tu código para entrar: ${code}`,
          text: `Tu código para entrar al panel de recursos es ${code}.\n\nCaduca en 10 minutos. Si no lo pediste, ignora este correo.`,
        }),
      })
      if (!res.ok) console.error('No se pudo mandar el código', res.status)
      return res.ok
    } catch (error) {
      console.error('No se pudo mandar el código', error)
      return false
    }
  }
  if (process.env.NODE_ENV !== 'production') {
    console.log(`\n[código de acceso] ${email}: ${code}\n`)
    return true
  }
  return false
}

export const mailConfigured = () => Boolean((process.env.RESEND_API_KEY && process.env.MAIL_FROM) || process.env.NODE_ENV !== 'production')
