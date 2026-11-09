export const telegramLink = (username: string | null, phone: string | null): string | null => {
  if (username) return `https://t.me/${username.replace(/^@/, '')}`
  const digits = phone?.replace(/\D/g, '')
  return digits ? `https://t.me/+${digits}` : null
}
