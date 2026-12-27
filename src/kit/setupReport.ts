// Accept exactly the redacted last line emitted by Start.command doctor. No
// device IDs, usernames, arbitrary Terminal output or shell commands are valid.
const report =
  /^Ganglion kit \| files=(ok|incomplete) \| python=(3\.1[12]|missing|broken) \| packages=(ready|install|repair|unknown) \| 4173=(free|busy|unknown) \| 8765=(free|busy|unknown) \| serial=(unknown|0|[1-9]\d{0,5})$/
export const example =
  'Ganglion kit | files=ok | python=3.12 | packages=ready | 4173=free | 8765=busy | serial=1'

export function interpret(summary: string) {
  const fields = summary.length <= 160 && report.exec(summary.trim())
  if (!fields) return null
  const [, files, python, packages, studio, bridge, serial] = fields
  const fixes: string[] = []
  const complete = files === 'ok'
  const supported = python.startsWith('3.')
  if (!complete)
    fixes.push(
      'Unzip the entire Mac kit again in a writable folder. Keep Start.command, bridge and dist together.',
    )
  if (!supported)
    fixes.push(
      python === 'broken'
        ? 'The Python environment in this copy is damaged. Start with a fresh copy of the kit and Python 3.11 or 3.12.'
        : 'Install Python 3.11 or 3.12 on your Mac, then reopen Terminal.',
    )
  if (complete && supported) {
    if (packages === 'repair')
      fixes.push('Run Software check with internet access to repair the local packages.')
    if (packages === 'unknown')
      fixes.push('The kit could not read its package list. Try a fresh copy in a writable folder.')
  }
  const busy = [studio === 'busy' && '4173', bridge === 'busy' && '8765'].filter(Boolean)
  if (busy.length)
    fixes.push(
      'Port' +
        (busy.length > 1 ? 's ' : ' ') +
        busy.join(' and ') +
        (busy.length > 1 ? ' are' : ' is') +
        ' in use. If you already started this kit, use its open page. To restart, press Control+C in its Terminal window first.',
    )
  if (studio === 'unknown' || bridge === 'unknown')
    fixes.push('Check local network permissions on your Mac and run diagnostics again.')
  if (serial === 'unknown')
    fixes.push(
      'The serial device list was unavailable. For USB, check the receiver in OpenBCI GUI and quit it before connecting.',
    )
  return {
    fixes,
    summary: [
      complete ? 'Kit complete' : 'Missing files',
      'Python ' + python,
      'Packages ' + packages,
      '4173 ' + studio,
      '8765 ' + bridge,
    ],
    next: fixes.length ? 'Review your setup' : 'Ready for a software check',
    installation: packages === 'install',
    usb:
      serial === 'unknown'
        ? null
        : serial === '0'
          ? 'No serial candidates. Plug in the BLED112 for USB. Practice and compatible native Bluetooth work without a dongle.'
          : serial +
            ' serial candidate' +
            (serial === '1' ? '' : 's') +
            '. Compare the list before and after plugging in your BLED112 to identify its port. This check cannot confirm a board connection.',
  }
}
