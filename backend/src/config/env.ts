export function configuration() {
  const jwtSecret = process.env.JWT_SECRET || ''
  const origins = (process.env.APP_ORIGINS || 'http://localhost:5173').split(',').map(s => s.trim())
  const production = process.env.NODE_ENV === 'production'
  if (jwtSecret.length < 32 || jwtSecret.startsWith('REPLACE')) throw new Error('Configure JWT_SECRET aleatório (mínimo 32 caracteres)')
  if (production && origins.some(o => !o.startsWith('https://'))) throw new Error('Produção exige origens HTTPS')
  return { jwtSecret, origins, production }
}
