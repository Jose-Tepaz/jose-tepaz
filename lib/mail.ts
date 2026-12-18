import 'server-only'

/** Correo con la identidad del sitio: tarjeta oscura, sello azul «JT» y el código grande. Estilos en línea y tablas, que es lo que entienden todos los clientes de correo. */
export function loginCodeHtml(code: string, minutes = 10) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>Tu código para entrar</title></head>
<body style="margin:0;padding:0;background:#0b0e13;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Tu código para entrar es ${code}. Caduca en ${minutes} minutos.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0e13;"><tr><td align="center" style="padding:40px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#14181f;border:1px solid #262b34;border-radius:24px;">
    <tr><td align="center" style="padding:36px 32px 8px;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" width="56" height="56" style="width:56px;height:56px;border-radius:28px;background:#0080ff;color:#ffffff;font:800 20px/56px Arial,Helvetica,sans-serif;letter-spacing:-1px;">JT</td></tr></table>
    </td></tr>
    <tr><td align="center" style="padding:16px 32px 0;font:700 24px/1.2 Arial,Helvetica,sans-serif;color:#ffffff;letter-spacing:-.5px;">Tu código para entrar</td></tr>
    <tr><td align="center" style="padding:10px 32px 0;font:400 15px/1.5 Arial,Helvetica,sans-serif;color:#a8b0bc;">Escríbelo en el panel de recursos para continuar.</td></tr>
    <tr><td align="center" style="padding:26px 32px 0;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#0b0e13;border:1px solid #0080ff;border-radius:16px;padding:16px 28px;font:700 36px/1 'Courier New',Courier,monospace;letter-spacing:6px;color:#ffffff;">${code}</td></tr></table>
    </td></tr>
    <tr><td align="center" style="padding:22px 32px 36px;font:400 13px/1.5 Arial,Helvetica,sans-serif;color:#7d8694;">Caduca en ${minutes} minutos y solo sirve una vez.<br>Si no lo pediste, ignora este correo.</td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;"><tr><td align="center" style="padding:18px 0 0;font:400 12px/1.5 Arial,Helvetica,sans-serif;color:#5b6370;">José Tepáz · josetepaz.com</td></tr></table>
</td></tr></table>
</body></html>`
}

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
          html: loginCodeHtml(code),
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
