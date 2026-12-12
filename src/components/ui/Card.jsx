import { cn } from '../../lib/cn.js'

// Anything else passed in reaches the element, so a card can carry an id or an
// aria attribute without a wrapper around it.
export default function Card({ as: Tag = 'div', className, children, tone = 'plain', ...rest }) {
  return (
    <Tag
      className={cn(
        'rounded-brand border border-line',
        tone === 'alt' ? 'bg-surface-alt' : 'bg-surface',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function CardHeader({ children, className }) {
  return <div className={cn('border-b border-line px-5 py-3.5', className)}>{children}</div>
}

export function CardBody({ children, className }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>
}
