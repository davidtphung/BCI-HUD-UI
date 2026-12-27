"""Local, script-free check of live notes and offline predictions on the same cues."""
from recording import COLUMNS, WIDTH


def compare(batch, takes, predictions):
    """Read recorded note decisions only after training. No note is a target."""
    held = batch["held_out"]
    labels = batch["y"][held][::3]
    starts = batch["start"][held].reshape(-1, 3)
    sessions = batch["session"][held][::3]
    rows = []

    def mask(bits):
        return sum(int(bit) << i for i, bit in enumerate(bits))

    for session, windows, target, estimate in zip(sessions, starts, labels, predictions, strict=True):
        data = takes[session]
        time = windows[0]
        # A vote per lead at the end of each matching window. Holding two of
        # three samples suffices. These are decisions, independent of volume.
        a, b, c = (int(value) for value in data["voice_mask"][windows + WIDTH - 1])
        rows.append(dict(
            round=int(data["round"][time]), trial=int(data["trial"][time]),
            prompt=mask(target), played=(a & b) | (b & c) | (a & c), estimate=mask(estimate),
        ))
    return dict(
        played_matches=sum(row["played"] == row["prompt"] for row in rows),
        played_false_rest_cues=sum(row["played"] != 0 and row["prompt"] == 0 for row in rows),
        cue_checks=rows,
    )


def render(metrics):
    """Only render known labels, bounded masks and aggregate numbers. No identifiers."""
    m = metrics
    source = "Generated practice" if m["source"] == "Practice" else "Ganglion"
    n = m["evaluated_cues"]
    rest = m["rest_cues"]
    split = "last take" if m["split"] == "last take" else "third round"
    if m["false_rest_cues"] or m["exact_fraction"] <= m["always_rest_fraction"]:
        next_step = ("Review the mismatches below. Check rest levels, channel order and missed gestures. "
                     "Repeat the exercise before using the model.")
    elif m["source"] == "Practice":
        next_step = ("Use this model in Practice only. Generated signals check the software. "
                     "They cannot measure performance on your body.")
    else:
        next_step = ("Try voice-model.json at low volume with the same inputs and line frequency. "
                     "Check for silence at rest, then try notes and pairs on a new take.")

    def label(value):
        return " + ".join(name for i, name in enumerate(COLUMNS) if value & (1 << i)) or "Rest"

    def result(value, expected):
        matched = value == expected
        return (f'<td class="{"match" if matched else "error"}">{label(value)}'
                f'<span>{"Match" if matched else "Check"}</span></td>')

    details = "".join(
        f'<tr><th scope="row">{row["round"]} / {row["trial"]}</th><td>{label(row["prompt"])}</td>'
        + result(row["played"], row["prompt"]) + result(row["estimate"], row["prompt"]) + '</tr>'
        for row in m["cue_checks"])
    channels = "".join(
        f'<li><b>{name}</b><strong>{c["hits"]} hit · {c["missed"]} missed</strong>'
        f'<span>{c["extras"]} extra</span></li>'
        for name, c in m["channels"].items())
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ganglion Live · Cue report</title>
<style>
*{{box-sizing:border-box}} body{{max-width:880px;margin:auto;padding:4% 20px;color:#17192c;font:16px/1.55 system-ui,sans-serif}}
header,footer{{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid #d6d8e3;padding:14px 0;font-size:13px}}
header b,article:first-child strong{{color:#5431bc}} h1,h2,strong{{letter-spacing:-.04em;line-height:1.2}}
h1{{font-size:clamp(32px,5vw,52px);margin:26px 0 6px}} h2{{margin:28px 0 12px;font-size:23px}}
p{{color:#464b62;margin:10px 0}} section,ul{{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0;margin:22px 0 12px}}
article,li{{border-radius:14px;border:1px solid #dce0ef;padding:18px}} article:first-child{{background:#f5f3ff}}
article strong{{display:block;font-size:36px;margin:7px 0}} span,footer,small{{color:#565c73;font-size:14px}}
aside{{border-left:3px solid #6043da;padding:4px 14px;margin:22px 0}} ul{{list-style:none;grid-template-columns:repeat(4,1fr);margin-top:10px}}
li{{display:grid;gap:5px;padding:13px}} li strong{{font-size:15px}} li b{{color:#5836b0}}
table{{border-collapse:collapse;width:100%;font-size:14px;line-height:1.35}} th,td{{text-align:left;padding:10px;border-bottom:1px solid #dce0ef}}
thead{{background:#f5f6fa}} td span{{display:block;font-size:12px}} .match span{{color:#146b57}} .error{{background:#fff3e4}} .error span{{color:#9c3916;font-weight:700}}
footer{{border-top:1px solid #dce0ef;border-bottom:0;margin-top:35px;font-size:12px}}
@media(max-width:650px){{body{{font-size:14px;padding:12px}} ul{{grid-template-columns:1fr 1fr}} article{{padding:10px}} article strong{{font-size:27px}}
th,td{{font-size:12px;padding:7px 4px;overflow-wrap:anywhere}} td span{{font-size:11px}}}}
@media print{{tr,article,li{{break-inside:avoid}} body{{padding:0}}}}
</style></head><body>
<header><b>GANGLION LIVE</b><span>{source} · Held out {split}</span></header>
<h1>Which notes matched?</h1>
<p>Each cue counts once. A match means all four channels agreed with the prompt.</p>
<section>
<article>Offline PyTorch model<strong>{m["exact_matches"]} / {n}</strong>
<span>Extra notes on {m["false_rest_cues"]} of {rest} rest cues</span></article>
<article>Recorded note gates<strong>{m["played_matches"]} / {n}</strong>
<span>Extra notes on {m["played_false_rest_cues"]} of {rest} rest cues</span></article>
</section>
<small>Always choosing rest would match {rest} of {n} cues. Skipped {m["skipped_phases"]} cues across the supplied takes.</small>
<aside>{next_step}</aside>
<h2>Model by channel</h2><ul>{channels}</ul>
<h2>Check the held-out cues</h2>
<table><thead><tr><th>Round / trial</th><th>Prompt</th><th>Recorded</th><th>Model</th></tr></thead>
<tbody>{details}</tbody></table>
<h2>How to read this</h2>
<p>For each channel the recorded column uses the majority of three note gate readings.
It includes mutes and release timing. The model column thresholds the average score of three
overlapping 500 ms windows at 50%. It estimates the cue offline before live gate timing or muting.</p>
<p>These prompts are proxy labels. This comparison cannot confirm whether a gesture occurred
or predict performance on another day. Use a separate recording to check a new setup.</p>
<footer><b>NLT143 RESEARCH</b> Private · {m["train_windows"]} training windows · {m["held_out_windows"]} held out</footer>
</body></html>
"""
