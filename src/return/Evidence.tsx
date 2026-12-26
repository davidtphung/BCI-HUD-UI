import { ArrowUpRight, Plus } from 'lucide-react'

const sources = [
  [
    'Mullen, Warp & Jansch · 2011',
    'EEG-driven acoustic instruments',
    'https://doi.org/10.5281/zenodo.1178117',
  ],
  [
    'Wolpaw et al. · 2002',
    'Brain–computer interfaces for communication and control',
    'https://doi.org/10.1016/S1388-2457(02)00057-3',
  ],
  ['Frid · 2019', 'Accessible digital musical instruments', 'https://doi.org/10.3390/mti3030057'],
  [
    'Downey et al. · 2016',
    'Shared control during robotic grasping',
    'https://doi.org/10.1186/s12984-016-0134-9',
  ],
  [
    'Amershi et al. · 2019',
    'Guidelines for human–AI interaction',
    'https://doi.org/10.1145/3290605.3300233',
  ],
  [
    'Choi & Kuchenbecker · 2013',
    'Vibrotactile displays and perception',
    'https://doi.org/10.1109/JPROC.2012.2221071',
  ],
  [
    'Flesher et al. · 2021',
    'Intracortical tactile feedback in robotic arm control',
    'https://doi.org/10.1126/science.abd0380',
  ],
  [
    'Banville et al.',
    'Universal Brain Model architecture',
    'https://github.com/facebookresearch/universal-brain/blob/8bb91c7dfe6336eb3839436aee4568d4b9bad0ed/paper/universal_brain_model.pdf',
  ],
]

export function Evidence() {
  return (
    <section id="research" className="wrap content">
      <div className="side">
        <span className="section-label">02 &nbsp; / &nbsp; Research</span>
        <h2>Can a player trust the tap?</h2>
        <a className="inline" href="../preview/?file=research" target="_blank" rel="noopener noreferrer">
          Read the proposal <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="narrative">
        <h3>What the software verified</h3>
        <p>
          All 20 scripted checks passed in a separate model of the proposed controller. A matching report
          at 799 ms requested one tap with touch enabled. At 800 ms the controller locked. A duplicate
          report produced no extra tap.
        </p>
        <a
          href="https://github.com/davidtphung/BCI-HUD-UI/tree/claw/docs/return/bench"
          target="_blank"
          rel="noopener noreferrer"
          className="inline"
        >
          Inspect the tests and results <ArrowUpRight size={17} />
        </a>
        <h3>What a musician could tell us</h3>
        <p>
          First, verify the physical sensor and a comfortable, perceptible cue. Then ask each musician to
          teach a phrase with a pause. Can they still leave that beat silent? Can they tell when contact
          was confirmed?
        </p>
        <div className="conditions">
          <p>
            <b>A</b>Sound and visual status
          </p>
          <p>
            <b>B</b>The same cues plus a tap on confirmed contact
          </p>
        </div>
        <p>
          Reverse the order for half the group. Compare correct answers on matched and missing reports,
          then review repeated attempts, effort and discomfort. This pilot is proposed. No participant or
          physical device outcomes have been collected.
        </p>
        <details>
          <summary>
            Research sources <span>08</span>
            <Plus size={20} />
          </summary>
          <p>
            The references inform separate parts of the design. Findings about implanted stimulation
            cannot establish how a vibration on the skin would feel.
          </p>
          <ol>
            {sources.map(([who, subject, url]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <div>
                    <small>{who}</small>
                    {subject}
                  </div>
                  <ArrowUpRight size={17} />
                </a>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  )
}
