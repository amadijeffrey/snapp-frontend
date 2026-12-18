import { AlertIcon } from './Icons'

export function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span id={id} className="field-error">
      <AlertIcon />
      {children}
    </span>
  )
}
