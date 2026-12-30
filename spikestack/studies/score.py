"""Score a frozen, unassisted review offline. Never modifies the review or key."""
import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def unique(fields):
    result = {}
    for name, value in fields:
        if name in result:
            raise ValueError('duplicate JSON field')
        result[name] = value
    return result


def read(path):
    with path.open('rb') as stream:
        data = stream.read(262145)
    if len(data) > 262144:
        raise ValueError('oversized review input')
    return json.loads(data, object_pairs_hook=unique)


def validate(review, packet):
    if (not isinstance(review, dict) or review.get('profile') != 'spikestack.blind-review/1'
            or review.get('flag') != 'SIMULATED' or not isinstance(review.get('entries'), list)):
        raise ValueError('expected a simulated blind review export')
    decisions = {}
    for row in review['entries']:
        if (not isinstance(row, dict) or row.get('assisted') is not False
                or row.get('truth_ever_shown') is not False):
            raise ValueError('explicit unassisted and unrevealed status required')
        name = row.get('trial_id')
        if not isinstance(name, str) or name not in packet or name in decisions:
            raise ValueError('unknown or duplicate trial ID')
        cue = row.get('original_cue')
        if type(cue) is not int or packet[name]['cue'] != cue:
            raise ValueError('original cue mismatch')
        d = row.get('decision')
        if d == 'uncertain':
            decisions[name] = None
        elif d == 'keep':
            decisions[name] = cue
        elif isinstance(d, str) and len(d) == 1 and d in '01234567':
            decisions[name] = int(d)
        else:
            raise ValueError('invalid decision')
    return decisions


def detection(wrong, flagged):
    tp = len(wrong & flagged)
    return dict(tp=tp, fp=len(flagged-wrong), fn=len(wrong-flagged),
                precision=tp/len(flagged) if flagged else None,
                recall=tp/len(wrong) if wrong else None)


def score(review):
    packet = {r['trial_id']: r for r in read(HERE/'blind.json')['items']}
    decisions = validate(review, packet)
    key = read(HERE/'key.json')['answers']
    if len(packet) != 80 or key.keys() != packet.keys():
        raise ValueError('answer inventory mismatch')
    for name, row in key.items():
        if (type(row['target']) is not int or row['target'] not in range(8)
                or row['wrong'] is not (row['target'] != packet[name]['cue'])):
            raise ValueError('invalid answer key')
    decided = {i for i, value in decisions.items() if value is not None}
    wrong = {i for i in decided if key[i]['wrong']}
    revised = {i for i in decided if decisions[i] != packet[i]['cue']}
    flagged = {i for i in decided if packet[i]['flagged']}
    correct = sum(decisions[i] == key[i]['target'] for i in decided)
    return dict(flag='SIMULATED', total=len(packet), submitted=len(decisions),
                unreviewed=len(packet)-len(decisions), abstentions=len(decisions)-len(decided),
                decided=len(decided), coverage=len(decided)/len(packet), wrong_on_decided=len(wrong),
                reviewer_changes=detection(wrong, revised), model_flags=detection(wrong, flagged),
                exact_heading_correct=correct, exact_accuracy=correct/len(decided) if decided else None,
                unchanged_accuracy=1-len(wrong)/len(decided) if decided else None)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('review', type=Path)
    try:
        report = score(read(parser.parse_args().review))
    except (KeyError, OSError, RecursionError, TypeError, ValueError) as exc:
        parser.error(str(exc))
    print(json.dumps(report, allow_nan=False, indent=2))
