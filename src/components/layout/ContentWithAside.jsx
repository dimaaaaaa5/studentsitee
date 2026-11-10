import { cn } from '@/utils/cn'

// Static class sets per breakpoint (Tailwind needs literal class names).
const LAYOUTS = {
  xl: {
    grid: 'xl:grid-cols-[minmax(0,1fr)_var(--spacing-aside)]',
    aside: 'xl:sticky xl:top-[calc(var(--spacing-header)+1rem)] xl:self-start',
  },
  '2xl': {
    grid: '2xl:grid-cols-[minmax(0,1fr)_var(--spacing-aside)]',
    aside: '2xl:sticky 2xl:top-[calc(var(--spacing-header)+1rem)] 2xl:self-start',
  },
}

/**
 * Main content + optional right column.
 * The aside sits to the right from `breakpoint` up and stacks below the content otherwise.
 * Both columns are container-query roots, so their contents adapt to the space they get.
 */
export function ContentWithAside({ aside, breakpoint = 'xl', className, children }) {
  if (!aside) return <div className={cn('@container', className)}>{children}</div>
  const layout = LAYOUTS[breakpoint]

  return (
    <div className={cn('grid gap-5', layout.grid, className)}>
      <div className="@container min-w-0">{children}</div>
      <aside className={cn('@container flex min-w-0 flex-col gap-5', layout.aside)}>{aside}</aside>
    </div>
  )
}
