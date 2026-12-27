export const offline =
  location.protocol === 'file:' || !!document.querySelector('meta[name="signal-lab-offline"]')
export const studio = offline ? 'https://linked.davidtphung.com/' : '../'
export const teachingRelease =
  'https://github.com/davidtphung/BCI-HUD-UI/releases/tag/ganglion-lab-v1.1.1'
export const setupGuide =
  'https://github.com/davidtphung/BCI-HUD-UI/blob/e0090ca208acdb0388c18e11ae21ed4a4226b776/Ganglion-Channel-Guide.pdf'
