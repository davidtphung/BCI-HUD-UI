// A receipt identifies one strike. Timers can arrive out of order when a tab stalls.
export const impactMs = 180
export const contactMs = 240
export const deadlineMs = 800
export const touchMs = 35

export interface RequestKey {
  id: number
  index: number
}

export interface Strike extends RequestKey {
  start: number
  impacted: boolean
  park: boolean
  timers: number[]
}

export function routeReceipt(pending: Strike | null, report: RequestKey, now: number) {
  if (!pending || pending.id !== report.id || pending.index !== report.index || !pending.impacted)
    return 'ignore'
  return now - pending.start >= deadlineMs ? 'expire' : 'accept'
}
