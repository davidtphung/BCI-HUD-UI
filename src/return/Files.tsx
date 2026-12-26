import { Archive, Box, Download, FileText, Figma, Microscope, Sheet } from 'lucide-react'

const files = [
  [
    'Return.fig',
    Figma,
    'Figma design file',
    '15 slides, 46 components and 10 interaction studies',
    'FIG',
    '7.1 MB',
  ],
  [
    'Return-Case-Study.pdf',
    FileText,
    'Design case study',
    'The gesture, the instrument and the tradeoffs in 15 slides',
    'PDF',
    '4.5 MB',
  ],
  [
    'Return-Research.pdf',
    Microscope,
    'Research proposal',
    'Seven pages of methods, study prompts and sources',
    'PDF',
    '2 MB',
  ],
  [
    'Return-Session.xlsx',
    Sheet,
    'Session workbook',
    'A blank score sheet for a future two-condition pilot',
    'XLSX',
    '12 KB',
  ],
  [
    'Return.blend',
    Box,
    'Blender model',
    'Editable product concept with packed fonts',
    'BLEND',
    '713 KB',
  ],
  [
    'Return-Studio.zip',
    Archive,
    'Complete project',
    'Includes the offline prototype, source assets and test scripts',
    'ZIP',
    '24 MB',
  ],
] as const

export function Files() {
  return (
    <section className="wrap content" id="downloads">
      <div className="side">
        <span className="section-label">03 &nbsp; / &nbsp; Project files</span>
        <h2>Downloads</h2>
        <p>
          Import the design file into Figma with Inter and JetBrains Mono installed. The browser
          prototype runs the live interactions.
        </p>
      </div>
      <div className="files">
        {files.map(([file, Icon, name, detail, format, size]) => (
          <a
            key={file}
            href={'./' + file}
            download={file}
            aria-label={'Download ' + name + ', ' + format + ', ' + size}
          >
            <Icon className="file-icon" aria-hidden="true" />
            <div>
              <b>{name}</b>
              <span>{detail}</span>
            </div>
            <small>
              {format} · {size}
            </small>
            <Download aria-hidden="true" size={18} />
          </a>
        ))}
      </div>
    </section>
  )
}
