export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`button button--${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}