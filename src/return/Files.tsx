import { ArrowUpRight, Box, FileText, Figma, Microscope, Play, Sheet } from 'lucide-react'

const views = [
  [
    '../preview/?file=return',
    Figma,
    'Figma preview',
    'Explore the interface, components and one-switch studies.',
    '35 frames',
  ],
  [
    '../preview/?file=case',
    FileText,
    'Design case study',
    'Follow the gesture from first press to physical feedback.',
    '15 slides',
  ],
  [
    '../preview/?file=research',
    Microscope,
    'Research proposal',
    'Read the rationale, facilitator protocol and measurement plan.',
    '7 pages',
  ],
  [
    '../preview/?file=session',
    Sheet,
    'Session workbook',
    'Inspect the blank session record and trial log.',
    '2 sheets',
  ],
  [
    './?view=3d#product',
    Box,
    '3D model',
    'Rotate the instrument and see how the parts fit together.',
    '4 views',
  ],
  [
    './play/',
    Play,
    'Interactive prototype',
    'Stage a note, play it and recover from a missed signal.',
    'Live demo',
  ],
] as const

export function Files() {
  return (
    <section className="wrap content" id="previews">
      <div className="side">
        <span className="section-label">03 &nbsp; / &nbsp; Design archive</span>
        <h2>Project previews</h2>
        <p>Browse the original design frames and research, or try the instrument in your browser.</p>
      </div>
      <div className="files">
        {views.map(([href, Icon, name, detail, count]) => (
          <a key={href} href={href} aria-label={name}>
            <Icon className="file-icon" aria-hidden="true" />
            <div>
              <b>{name}</b>
              <span>{detail}</span>
            </div>
            <small>{count}</small>
            <ArrowUpRight aria-hidden="true" size={18} />
          </a>
        ))}
      </div>
    </section>
  )
}
