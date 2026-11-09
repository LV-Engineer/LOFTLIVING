type TelegramWebApp = {
  initData: string
  colorScheme: 'light' | 'dark'
  ready: () => void
  expand: () => void
  close: () => void
}

interface Window {
  Telegram?: { WebApp: TelegramWebApp }
}
