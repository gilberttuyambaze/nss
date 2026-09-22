import { Check, CircleAlert } from 'lucide-react'
import { type ReactNode } from 'react'
import { Button, type ButtonProps } from './button'

type OptimisticButtonProps = ButtonProps & {
  pending?: boolean
  succeeded?: boolean
  failed?: boolean
  pendingLabel?: ReactNode
  successLabel?: ReactNode
  failureLabel?: ReactNode
}

/**
 * A button that acknowledges an accepted action immediately, while the caller
 * retains ownership of the request and can surface a recoverable failure.
 */
export function OptimisticButton({
  children,
  pending = false,
  succeeded = false,
  failed = false,
  pendingLabel = 'Saving…',
  successLabel = 'Saved',
  failureLabel = 'Try again',
  disabled,
  ...props
}: OptimisticButtonProps) {
  const label = succeeded
    ? <><Check className="h-4 w-4" aria-hidden="true" />{successLabel}</>
    : failed
      ? <><CircleAlert className="h-4 w-4" aria-hidden="true" />{failureLabel}</>
      : pending
        ? <><span aria-hidden="true" className="inline-flex gap-0.5"><i className="h-1 w-1 animate-pulse rounded-full bg-current" /><i className="h-1 w-1 animate-pulse rounded-full bg-current [animation-delay:150ms]" /><i className="h-1 w-1 animate-pulse rounded-full bg-current [animation-delay:300ms]" /></span>{pendingLabel}</>
        : children

  return <Button {...props} disabled={disabled || pending} aria-busy={pending || undefined}>{label}</Button>
}
