export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })

export const formatPrice = (value: number): string =>
  new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' }).format(value)
