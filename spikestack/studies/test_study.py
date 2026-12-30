"""Fast offline checks over the implementation and saved review artifacts."""
import json
from pathlib import Path
import sys
import unittest
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import study
import score
import control
import sim


def read(name):
    return json.loads((HERE / (name + '.json')).read_bytes())


class Validation(unittest.TestCase):
    def test_holds_own_cue_out(self):
        counts = np.random.default_rng(5).poisson(1, (80, 16, 16))
        cue = np.arange(80) % 8
        corrupted = study.perturb(cue, 58, 12, 1)
        self.assertEqual(int(np.sum(corrupted != cue)), 12)
        self.assertTrue(set((corrupted-cue) % 8) <= {0, 1, 7})
        original = control.audit(counts, cue)[1]
        cue[::5] = (cue[::5] + 1) % 8
        altered = control.audit(counts, cue)[1]
        np.testing.assert_array_equal(original[::5], altered[::5])

    def test_truth_does_not_change_packet(self):
        args = (23, np.arange(8), sim.DIRECTIONS, np.arange(8), np.ones(8)/2)
        blind, key = study.packet(*args, np.arange(8))
        other, changes = study.packet(*args, (np.arange(8)+1) % 8)
        self.assertEqual(blind, other)
        self.assertNotEqual(key, changes)

    def test_review_records(self):
        blind, key = read('blind'), read('key')['answers']
        self.assertEqual(set(blind), {'schema', 'flag', 'items'})
        ids = [r['trial_id'] for r in blind['items']]
        self.assertEqual((len(ids), len(set(ids))), (80, 80))
        self.assertEqual(set(ids), set(key))
        self.assertEqual(sum(r['wrong'] for r in key.values()), 12)
        fit = read('results')['calibration']
        for item in blind['items']:
            self.assertEqual(set(item), {'trial_id', 'cue', 'forecast', 'disagreement_deg',
                                        'confidence', 'flagged'})
            truth = key[item['trial_id']]
            self.assertEqual(truth['wrong'], item['cue'] != truth['target'])
            b = int(np.digitize(item['disagreement_deg'], fit['cuts']))
            self.assertEqual(item['confidence'], (1+fit['wrong'][b])/(2+fit['n'][b]))
            self.assertEqual(item['flagged'], item['confidence'] >= .5)

    def test_dropout_changes_only_shifted_observations(self):
        counts = np.ones((sim.N, 16, 16))
        usable = np.array([True] * 7 + [False])
        after, indices = study.dropout(counts, usable, 415)
        self.assertTrue(np.all(indices < 14))
        self.assertEqual(len(set(indices)), 4)
        self.assertTrue(counts.all() and after[:104].all())
        self.assertEqual(int((after == 0).sum()), 32*16*4)

    def test_sessions_and_pairs(self):
        runs = read('runs')['sessions']
        self.assertEqual([r['seed'] for r in runs], list(study.EVALUATION))
        self.assertFalse(set(study.EVALUATION) & set(study.CALIBRATION))
        results = read('results')
        self.assertEqual((results['cue']['n'], results['cue']['wrong']), (800, 120))
        for key in study.CONDITIONS:
            for arm in study.ARMS:
                report = results['cursor'][key][arm]
                values = [s['cursor'][key][arm] for s in runs]
                self.assertEqual(report['hits'], sum(v[0] for v in values))
                self.assertEqual(report['attempts'], 320)
                self.assertAlmostEqual(report['bits_s'], sum(v[1] for v in values)/10)
        diff = [s['cursor']['stress']['both'][1] - s['cursor']['stress']['frozen'][1]
                for s in runs]
        self.assertEqual(study.summary(diff), results['cursor']['both_minus_frozen_stress'])

    def test_empty_flags_have_no_precision(self):
        truth = np.zeros((10, 80), bool)
        result = study.cue_metrics(truth, np.zeros_like(truth, float), truth.copy(), 0.)
        self.assertIsNone(result['precision'])
        self.assertIsNone(result['recall'])
        self.assertEqual(result['brier'], 0.)
        self.assertIsNone(result['reliability'][1]['observed'])


class Review(unittest.TestCase):
    def setUp(self):
        self.cue = read('blind')['items'][0]['cue']
        self.entry = dict(trial_id='Q001', original_cue=self.cue, decision='keep',
                          truth_ever_shown=False, assisted=False)
        self.review = dict(profile='spikestack.blind-review/1', flag='SIMULATED', entries=[self.entry])

    def test_omitted_and_abstained(self):
        self.entry['decision'] = 'uncertain'
        report = score.score(self.review)
        self.assertEqual((report['unreviewed'], report['abstentions'], report['decided']), (79, 1, 0))
        self.assertIsNone(report['exact_accuracy'])
        self.assertIsNone(report['model_flags']['precision'])
        self.entry['decision'] = str(self.cue)
        self.assertEqual(score.score(self.review)['reviewer_changes']['fp'], 0)

    def test_review_must_be_unassisted(self):
        for bad in (dict(assisted=True), dict(truth_ever_shown=True), dict(assisted=0),
                    dict(truth_ever_shown=None), dict(original_cue=(self.cue+1) % 8),
                    dict(decision='8'), dict(trial_id='Q000')):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                score.score(dict(self.review, entries=[dict(self.entry, **bad)]))
        with self.assertRaises(ValueError):
            score.score(dict(self.review, entries=[self.entry, self.entry]))
        with self.assertRaises(ValueError):
            score.unique([('decision','keep'), ('decision','uncertain')])

    def test_synthetic_fixture_scores(self):
        # Artificial decisions for scorer coverage only. No human outcomes.
        items = read('blind')['items']
        self.review['entries'] = [dict(self.entry, trial_id=r['trial_id'], original_cue=r['cue'])
                                  for r in items]
        result = score.score(self.review)
        self.assertEqual((result['decided'], result['exact_heading_correct']), (80, 68))
        self.assertEqual(result['reviewer_changes']['fn'], 12)
        self.assertEqual(result['model_flags']['fn'] + result['model_flags']['tp'], 12)

    def test_separate_count_packet(self):
        p = read('profiles')
        self.assertEqual(list(p['trial_counts']), [x['trial_id'] for x in read('blind')['items']])
        self.assertEqual(set(p), {'schema', 'flag', 'columns', 'duration_ms',
                                  'calibration_trials_per_heading', 'trial_counts', 'references'})
        self.assertEqual(p['calibration_trials_per_heading'], 100)
        self.assertEqual(np.shape(p['references']), (8, 16))
        self.assertEqual(np.shape(list(p['trial_counts'].values())), (80, 16))


if __name__ == '__main__':
    unittest.main()
