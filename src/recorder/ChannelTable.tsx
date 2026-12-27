import { phases, type CheckResult } from './Rehearsal'
import './channel-table.css'

export function ChannelTable({ result, channel }: { result: CheckResult; channel: number }) {
  return (
    <table className="channel-table" aria-label="All four channels, median RMS in microvolts">
      <thead>
        <tr>
          <th scope="col">µV</th>
          {phases.map((name) => (
            <th scope="col" key={name}>
              {name}
            </th>
          ))}
          <th scope="col">Response</th>
        </tr>
      </thead>
      <tbody>
        {result.channels.map(({ levels, outcome, flat }, i) => (
          <tr
            key={i}
            data-selected={i + 1 === channel}
            aria-current={i + 1 === channel ? 'true' : undefined}
          >
            <th scope="row">CH{i + 1}</th>
            {levels.map((n, k) => (
              <td key={k}>{n.toFixed(1)}</td>
            ))}
            <td>
              {flat
                ? 'Flat'
                : outcome === 'released'
                  ? 'Released'
                  : outcome === 'held'
                    ? 'Still high'
                    : 'No clear rise'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
