/**
 * Deliberately a no-op for now.
 *
 * Lenis was trialled as an enhancement, but it interfered with native scrolling
 * on this site (notably touchpads and nested interactive surfaces). Keeping this
 * component inert prevents an accidental reintroduction while preserving the
 * public component API for a future, opt-in trial.
 */
export function SmoothScroll() {
  return null
}

export default SmoothScroll
