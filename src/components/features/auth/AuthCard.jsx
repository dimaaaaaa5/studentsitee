import { cn } from '@/utils/cn'

/** Dark translucent card used for registration / login (slide 1). */
export function AuthCard({ className, children }) {
  return (
    <div
      className={cn(
        'rounded-panel border border-white/10 bg-[#0d1440]/85 p-6 text-white shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl sm:p-8',
        className,
      )}
    >
      {children}
    </div>
  )
}
