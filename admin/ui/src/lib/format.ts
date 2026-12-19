export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })

export const formatPrice = (value: number): string =>
  new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' }).format(value)

const pad = (value: number): string => String(value).padStart(2, '0')

export const toDateTimeLocal = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
