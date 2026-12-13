const nodemailer = require('nodemailer')

function configured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_FROM)
}

function createSmtpTransport() {
  if (!configured()) throw new Error('SMTP_NOT_CONFIGURED')
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
  })
}

function deliveryMetadata(result) {
  return { delivered: true, mode: 'smtp', messageId: result.messageId, acceptedCount: result.accepted.length, rejectedCount: result.rejected.length }
}

async function sendWithTimeout(transporter, message) {
  let timer
  try {
    return await Promise.race([
      transporter.sendMail(message),
      new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('SMTP_SEND_TIMEOUT'), { code: 'SMTP_SEND_TIMEOUT' })), 60000) }),
    ])
  } finally { clearTimeout(timer) }
}

async function sendVerificationEmail(email, otp) {
  const transporter = createSmtpTransport()
  try {
    const result = await sendWithTimeout(transporter, {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Verify your MANIT Query Desk email',
    text: `Your MANIT Query Desk verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
    html: `<p><strong>MANIT Query Desk</strong></p><p>Use this six-digit code to verify your student email address:</p><p style="font-size:24px;letter-spacing:6px"><strong>${otp}</strong></p><p>This code expires in 5 minutes. Do not share it with anyone.</p>`,
    })
    if (!result.accepted.length || result.rejected.length) throw new Error('SMTP_RECIPIENT_REJECTED')
    return deliveryMetadata(result)
  } finally { transporter.close() }
}

async function sendDiagnosticEmail() {
  const transporter = createSmtpTransport()
  try {
    const result = await sendWithTimeout(transporter, { from: process.env.SMTP_FROM, to: process.env.SMTP_USER, subject: 'MANIT Query Desk SMTP diagnostic', text: 'This is a diagnostic message confirming MANIT Query Desk Gmail SMTP delivery.' })
    return deliveryMetadata(result)
  } finally { transporter.close() }
}

module.exports = { sendVerificationEmail, sendDiagnosticEmail, configured }
