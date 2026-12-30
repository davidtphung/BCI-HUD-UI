"""Lossless framed feature transport. Independent 15 ms bins, CRC32, strict expiry."""
from struct import Struct
from zlib import crc32
import numpy as np

BIN = 300
STREAM = Struct('<4sHI')  # magic, channel count, number of frames
FRAME = Struct('<IHI')   # index, number of events, payload bytes
FEATURES = Struct('<hhhB')
CRC = Struct('<I')

def varint(x):
    if not 0 <= x < 1 << 21:
        raise ValueError('delta exceeds three bytes')
    out = bytearray()
    while x >= 128:
        out.append(128 | (x & 127))
        x >>= 7
    out.append(x)
    return out

def read_delta(data, i):
    value = 0
    for shift in (0, 7, 14):
        if i >= len(data):
            raise ValueError('short delta')
        byte = data[i]
        i += 1
        value |= (byte & 127) << shift
        if byte < 128:
            if shift and not byte:
                raise ValueError('overlong delta')
            return value, i
    raise ValueError('bad delta')

def encode(events, channels, bins, keep=None):
    events = np.asarray(events)
    if events.ndim != 2 or events.shape[1] != 8 or events.dtype.kind != 'i':
        raise ValueError('expected signed integer event table')
    if not 1 <= channels <= 1024 or not 1 <= bins < 2**32:
        raise ValueError('invalid stream bounds')
    if keep is not None and (np.asarray(keep).dtype != bool or np.shape(keep) != (len(events),)):
        raise ValueError('need a boolean decision per event')
    header = STREAM.pack(b'SSK1' if keep is None else b'SSK2', channels, bins)
    stream = bytearray(header + CRC.pack(crc32(header)))
    cursor = 0
    for index in range(bins):
        body = bytearray()
        start, previous = cursor, -1
        while cursor < len(events) and events[cursor, 0] < (index+1)*BIN:
            s,c,a,b,d,t,u,v = map(int, events[cursor])
            pos = (s-index*BIN)*channels+c
            if not (0 <= c < channels and previous < pos and
                    -8 <= t < 0 and u == 0 and 0 < v <= 12 and
                    max(abs(a), abs(b), abs(d)) <= 1023 and b < 0):
                raise ValueError('bad feature, duplicate or reversed time')
            body += varint(pos-previous)
            body += FEATURES.pack(a, b, d, (-t << 4) | v)
            previous = pos
            cursor += 1
        if cursor-start > 65535:
            raise ValueError('frame overflow')
        if keep is not None:
            body.extend(np.packbits(keep[start:cursor],bitorder='little').tobytes())
        packet = FRAME.pack(index, cursor-start, len(body)) + body
        stream += packet + CRC.pack(crc32(packet))
    if cursor != len(events):
        raise ValueError('event outside session')
    return bytes(stream)

def frames(data, *, with_mask=False):
    data = memoryview(data)
    i = STREAM.size + CRC.size
    if len(data)<i or CRC.unpack_from(data,STREAM.size)[0]!=crc32(data[:STREAM.size]):
        raise ValueError('header checksum')
    magic, channels, n = STREAM.unpack_from(data)
    expected = b'SSK2' if with_mask else b'SSK1'
    if magic != expected or not (1 <= channels <= 1024 and 0 < n <= (len(data)-i)//14):
        raise ValueError('bad session bounds')
    for seq in range(n):
        if i+14 > len(data):
            raise ValueError('frame lost')
        index,count,size = FRAME.unpack_from(data,i)
        lo = i+FRAME.size
        hi = lo+size
        mask_size = (count+7)//8 if with_mask else 0
        if index!=seq or hi+4>len(data) or not 8*count<=size-mask_size<=10*count:
            raise ValueError('sequence or size mismatch')
        if CRC.unpack_from(data,hi)[0] != crc32(data[i:hi]):
            raise ValueError('frame checksum')
        body = data[lo:hi-mask_size]
        size -= mask_size
        pos, offset = -1, 0
        table = np.empty((count,8), dtype=np.int64)
        for k in range(count):
            delta, offset = read_delta(body,offset)
            pos += delta
            if not delta or pos>=BIN*channels or offset+FEATURES.size>size:
                raise ValueError('invalid event position')
            a,b,d,times = FEATURES.unpack_from(body,offset)
            offset += FEATURES.size
            t,v=-(times>>4),times&15
            if not (-8<=t<0 and 0<v<=12 and max(abs(a),abs(b),abs(d))<=1023 and b<0):
                raise ValueError('invalid feature')
            table[k]=[seq*BIN+pos//channels,pos%channels,a,b,d,t,0,v]
        if offset!=size:
            raise ValueError('trailing event bytes')
        i=hi+4
        if seq==n-1 and i!=len(data):
            raise ValueError('trailing frames')
        if with_mask:
            bits = np.unpackbits(np.frombuffer(data[hi-mask_size:hi], dtype=np.uint8), bitorder='little')
            if bits[count:].any():
                raise ValueError('non-canonical padding')
            yield table, bits[:count].astype(bool)
        else:
            yield table

def decode_screened(data):
    tables, masks = zip(*frames(data, with_mask=True))
    return np.concatenate(tables), np.concatenate(masks)

def decode(data):
    return np.concatenate(list(frames(data)))

def hits(events, start, stop):
    """Half-open lookup in a validated table, O(log n + k)."""
    if start<0 or stop<start:
        raise ValueError('time window')
    a,b=np.searchsorted(events[:,0], [start,stop], side='left')
    return events[a:b]
