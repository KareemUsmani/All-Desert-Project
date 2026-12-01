function CommonButton({
  text,
  children,
  onClick,
  type = 'button',
  variant,
  direction,
  className,
  ...props
}) {
  const variants = {
    categoryArrow:
      `absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#F7CF21] text-2xl text-black shadow transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:hidden ${
        direction === 'next' ? 'right-0' : 'left-0'
      }`,
  }

  const buttonClassName =
    className ??
    variants[variant] ??
    'rounded-full bg-[#F7CF21] px-6 py-3 text-black shadow transition-colors hover:bg-yellow-400'

  return (
    <button type={type} onClick={onClick} className={buttonClassName} {...props}>
      {children ?? text}
    </button>
  )
}

export default CommonButton
