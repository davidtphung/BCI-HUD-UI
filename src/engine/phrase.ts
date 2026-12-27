// Only pitches from the eight pads travel in the fragment. No samples, IDs or timing.
export function phraseHash(steps: readonly number[]) {
  if (
    !steps.length ||
    steps.length > 8 ||
    !Array.from(steps).every((n) => Number.isInteger(n) && n >= 0 && n < 8)
  ) {
    throw new Error('Choose one to eight notes from the studio pads.')
  }
  return '#music/' + steps.join('')
}

export function readPhrase(hash: string) {
  const digits = /^#music\/([0-7]{1,8})$/.exec(hash)?.[1]
  if (!digits) return null
  const steps = [...digits].map(Number)
  while (steps.length < 8) steps.push(-1)
  return steps
}
