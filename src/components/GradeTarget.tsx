import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function GradeTarget() {
  const [values, setValues] = useState(['82', '40', '85'])
  const [current, weight, target] = values.map(Number)
  const valid = values.every((v) => v.trim() !== '' && Number(v) >= 0 && Number(v) <= 100) && weight > 0
  const needed = (target * 100 - current * (100 - weight)) / weight
  const result = !valid
    ? 'Enter percentages from 0 to 100. The final weight must be above zero.'
    : needed > 100 + 1e-9
      ? 'Above 100% required. Check the target or course weights.'
      : needed <= 1e-9
        ? 'Target already covered by coursework. Check minimum exam rules.'
        : 'You need at least ' + Math.ceil(needed * 100 - 1e-8) / 100 + '% on the final.'
  return (
    <section
      aria-label="Final grade calculator"
      className="rounded-2xl bg-neutral-50 border border-neutral-200 p-5 mb-8"
    >
      <div className="grid sm:grid-cols-3 gap-4">
        {['Current average (%)', 'Final weight (%)', 'Target grade (%)'].map((label, i) => (
          <label key={label} className="text-sm font-medium">
            {label}
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="any"
              className="mt-2 block w-full min-w-0 rounded-lg border border-neutral-300 p-3 text-base"
              value={values[i]}
              onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))}
            />
          </label>
        ))}
      </div>
      <output className="block text-lg font-semibold my-3" aria-live="polite">
        {result}
      </output>
      <Link className="underline text-sm" to="/blog/weighted-average-marks">
        Calculate your current weighted average
      </Link>
    </section>
  )
}
