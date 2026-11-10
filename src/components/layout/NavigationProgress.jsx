import { useNavigation } from 'react-router-dom'

/** Thin top bar shown while a lazy route chunk is loading. */
export function NavigationProgress() {
  const navigation = useNavigation()
  if (navigation.state === 'idle') return null

  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden bg-primary/20" role="progressbar" aria-label="Завантаження сторінки">
      <div className="h-full w-full origin-left bg-primary animate-progress" />
    </div>
  )
}
