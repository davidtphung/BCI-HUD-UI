import unittest
import random
import numpy as np
import control, sorter, packets
from sim import CH, BIN, N, STEPS, TRIAL, CAL, N_TRAIN, simulate, extract, quality

class WireTests(unittest.TestCase):
    def setUp(self):
        self.events=np.array([[0,0,4,-42,21,-2,0,2],
                              [299,1023,30,-900,33,-8,0,12],
                              [300,0,20,-60,13,-3,0,7]])
        self.data=packets.encode(self.events,1024,3)

    def test_boundaries(self):
        frames=list(packets.frames(self.data))
        self.assertEqual([len(x) for x in frames],[2,1,0])
        table=packets.decode(self.data)
        np.testing.assert_array_equal(table,self.events)
        np.testing.assert_array_equal(packets.hits(table,299,300),table[1:2])
        self.assertFalse(len(packets.hits(table,300,300)))

    def test_quality_wire(self):
        mask=np.array([True,False,True])
        wire=packets.encode(self.events,1024,3,mask)
        events,screen=packets.decode_screened(wire)
        np.testing.assert_array_equal(events,self.events)
        np.testing.assert_array_equal(screen,mask)
        for row in range(len(wire)):
            changed=bytearray(wire)
            changed[row]^=1
            with self.assertRaises(ValueError):
                packets.decode_screened(changed)
        with self.assertRaises(ValueError):
            packets.decode(wire)
        with self.assertRaises(ValueError):
            packets.decode_screened(self.data)

    def test_damage(self):
        for i in range(len(self.data)):
            bad=bytearray(self.data)
            bad[i]^=1
            with self.assertRaises(ValueError):
                packets.decode(bad)
            with self.assertRaises(ValueError):
                packets.decode(self.data[:i])
        for bad in [self.data+b'x',self.data[:14]+self.data[-14:]+self.data[14:-14]]:
            with self.assertRaises(ValueError):
                packets.decode(bad)

    def test_invalid_feature(self):
        for col,val in enumerate([-1,1024,1024,1,-1024,0,1,13]):
            bad=self.events.copy()
            bad[0,col]=val
            with self.assertRaises(ValueError):
                packets.encode(bad,1024,3)
        with self.assertRaises(ValueError):
            packets.encode(self.events[::-1],1024,3)
        for raw in [b'\x80\x00', b'\x80',b'\xff\xff\xff']:
            with self.assertRaises(ValueError):
                packets.read_delta(raw,0)

    def test_fuzz(self):
        r=random.Random(15)
        for _ in range(300):
            rows=sorted(r.sample(range(3*BIN*CH), r.randrange(64)))
            table=np.array([[x//CH,x%CH,0,-r.randrange(1,1024),0,-8,0,2] for x in rows],dtype=int).reshape(-1,8)
            np.testing.assert_array_equal(table,packets.decode(packets.encode(table,CH,3)))
            with self.assertRaises(ValueError):
                packets.decode(r.randbytes(r.randrange(64)))

class SignalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.s=simulate(11)
        cls.e=extract(cls.s.raw)
        cls.q=quality(cls.s.raw,cls.e)

    def test_mask_before_join(self):
        with self.assertRaises(ValueError):
            control.bin_events(self.e[:1],np.array([-1]))
        with self.assertRaises(ValueError):
            control.bin_events(-self.e)

    def test_no_truth(self):
        e=np.array([[N_TRAIN*TRIAL,0]])
        t=np.empty((0,3),int)
        score=sorter.evaluate(e,t,sorter.match(e,t))
        self.assertIsNone(score['recall'])
        self.assertEqual(score['false_alarms'],1)

    def test_one_to_one(self):
        ev=np.array([[10,0],[11,0],[12,0],[12,1],[20,0]])
        truth=np.array([[10,0,0],[12,0,1],[14,1,0]])
        np.testing.assert_array_equal(sorter.match(ev,truth),[0,1,-1,2,-1])

    def test_clipping_support(self):
        _,usable,rail,keep=self.q
        self.assertEqual(np.where(~usable)[0].tolist(),[7])
        np.testing.assert_array_equal(rail,self.s.saturation)
        self.assertFalse((self.e[keep,1]==7).any())
        raw=self.s.raw.copy()
        at=TRIAL*40+BIN-2
        raw[at-BIN+2:at+BIN+2,0]=0
        event=np.array([[at,0,4,-61,9,-4,0,4]])
        raw[at+13,0]=-512
        self.assertTrue(quality(raw,event)[-1][0])
        raw[at+12,0]=-512
        self.assertFalse(quality(raw,event)[-1][0])

    def test_prefix(self):
        stop=TRIAL*N_TRAIN
        _,usable,_,keep=self.q
        clean=self.e[keep]
        prefix=clean[clean[:,0]<stop-12]
        np.testing.assert_array_equal(sorter.sort(clean,'online',usable)[0][:len(prefix)],
                                      sorter.sort(prefix,'online',usable)[0])
        e=extract(self.s.raw[:stop])
        np.testing.assert_array_equal(e,self.e[self.e[:,0]<stop-12])

    def test_integrated(self):
        s=self.s
        _,usable,_,keep=self.q
        ev=self.e[keep]
        units=sorter.sort(ev,'online',usable)[0]
        x=control.bin_events(ev,units)
        self.assertEqual(x.sum(),len(ev))
        self.assertEqual(x.shape,(N,STEPS,2*CH))
        flags,estimate=control.audit(x,s.cue)
        altered=x.copy()
        altered[N_TRAIN:]=0
        new_cues=s.cue.copy()
        new_cues[N_TRAIN:]=0
        f2,p2=control.audit(altered,new_cues)
        base=control.assess(s.cue,s.target,x,x,x)[1]
        self.assertEqual(base,control.assess(new_cues,s.target,x,x,x)[1])
        np.testing.assert_array_equal(flags,f2)
        np.testing.assert_array_equal(estimate,p2)
        self.assertFalse(flags[N_TRAIN:].any())
        model=control.fit(x[:N_TRAIN].sum(1),np.zeros((N_TRAIN,2)))
        both,paths=control.cursor(11,x,model,s.target,False)
        self.assertEqual(both['hits'],0)
        self.assertEqual(both['bits_s'],0)
        self.assertEqual(both['total_seconds'],32*120*.015)
        self.assertTrue(all(p['bins']==120 for p in paths))

if __name__=='__main__':
    unittest.main()
