/**
 * Financial intelligence: goals, forecasts, risk, etc.
 * See docs/04_AI_ALGORITHMS.md for specs.
 */

/** Required monthly contribution to reach a goal (simplified PMT). */
export function requiredMonthly(
  currentAmount: number,
  targetAmount: number,
  monthsLeft: number,
  monthlyRate: number = 0
): number {
  if (monthsLeft <= 0) return 0
  const fv = targetAmount
  const pv = currentAmount
  const r = monthlyRate
  const n = monthsLeft
  if (Math.abs(r) < 1e-9) return (fv - pv) / n
  const factor = Math.pow(1 + r, n)
  return (fv - pv * factor) / ((factor - 1) / r)
}

/** Future value of monthly contributions. */
export function futureValue(
  initial: number,
  monthlyContribution: number,
  annualReturn: number,
  years: number
): number {
  const r = Math.pow(1 + annualReturn, 1 / 12) - 1
  const n = years * 12
  const fvInitial = initial * Math.pow(1 + r, n)
  const fvContrib = monthlyContribution * ((Math.pow(1 + r, n) - 1) / r)
  return fvInitial + fvContrib
}
