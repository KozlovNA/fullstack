function Select({ children, ...props }) {
  return (
    <span className="select-control">
      <select {...props}>{children}</select>
      <img src="/images/dca04.svg" alt="" />
    </span>
  )
}

export default Select
