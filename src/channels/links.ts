export const offline =
  location.protocol === 'file:' || !!document.querySelector('meta[name="signal-lab-offline"]')
export const studio = offline ? 'https://linked.davidtphung.com/' : '../'
