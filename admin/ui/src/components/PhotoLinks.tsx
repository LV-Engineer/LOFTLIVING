type PhotoLinksProps = {
  urls: string[]
}

export const PhotoLinks = ({ urls }: PhotoLinksProps) => {
  const links = urls.filter((url) => url.startsWith('https://'))

  return (
    <span className="flex flex-col gap-1">
      {links.map((url, index) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline underline-offset-2"
        >
          {links.length === 1 ? 'Посилання' : `Посилання ${index + 1}`}
        </a>
      ))}
    </span>
  )
}
