#!/usr/bin/env python3
"""Maakt build_episode-specs voor afl. 1 en 2 (lang formaat).
A = Omni-stemmen (eigen geluid van de shot). B = ElevenLabs-stemmen op de Omni-inzet, Omni-geluid weg bij spraakshots.
Tijden per shot = gemeten met faster-whisper (run/transcripts.json)."""
import json, os, wave
import numpy as np

R = 'loveke/films/tiktok-s1/lang/run/'
V = 'loveke/films/tiktok-s1/lang/vo/'
VO_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vo')
_ON = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'onsets.json')
ONSETS = json.load(open(_ON)) if os.path.exists(_ON) else {}  # gemeten spraakinzet (energie), nauwkeuriger dan whisper

# shot, from, dur, [(tekst, start, end, vo-id)] met tijden in de bron
E1 = [
    ('e01-s01', 0.0, 3.4, [('Hello?! Is anyone out there?!', 0.0, 3.1, 'e01-n01')]),
    ('e01-s02', 2.5, 3.6, [('...Is someone stuck in there?', 4.0, 5.6, 'e01-a02')]),
    ('e01-s03', 0.0, 3.75, [('This is not happening. This is NOT happening.', 0.0, 3.7, 'e01-n03')]),
    ('e01-s04', 0.0, 5.8, [('Hey! Try pushing, not pulling.', 0.0, 3.4, 'e01-a04'), ('I AM pushing!', 4.0, 5.5, 'e01-n04')]),
    ('e01-s05', 0.6, 4.8, [('Okay. On three. One... two...', 1.0, 5.2, 'e01-a05')]),
    ('e01-s06', 0.0, 4.0, []),
    ('e01-s07a-v3', 1.6, 2.0, [('...Who are you?', 1.32, 2.84, 'e01-n07')]),
    ('e01-s07b', 0.0, 4.6, [('The guy who saved you. Barefoot.', 0.0, 3.8, 'e01-a07')]),
    ('e01-s08', 1.6, 5.4, [('So... where are you heading?', 2.2, 3.6, 'e01-a08'), ('Home. Kyiv.', 5.2, 6.5, 'e01-n08')]),
    ('e01-s09', 0.0, 5.6, [('Kyiv... never been.', 0.0, 3.4, 'e01-a09'), ('Then come.', 4.0, 4.7, 'e01-n09')]),
    ('e01-s10', 0.5, 5.5, [('Train leaves at noon.', 1.14, 2.34, 'e01-n10')]),
]
E2 = [
    ('e02-s01', 0.9, 3.2, [('So... noon, huh?', 1.1, 2.6, 'e02-a01')]),
    ('e02-s02', 0.0, 5.2, [('Becherovka. At noon. Welcome to Slovakia.', 0.0, 4.6, 'e02-n02')]),
    ('e02-s03', 2.5, 4.5, []),
    ('e02-s04-v3', 0.9, 4.6, [('You could always come along...', 0.86, 2.6, 'e02-n04'), ("...I'm joking.", 4.2, 5.28, None)]),
    ('e02-s05', 0.5, 4.0, [('Sure you are.', 1.5, 2.9, 'e02-a05')]),
    ('e02-s06', 0.0, 4.5, []),
    ('e02-s07', 0.0, 5.6, []),
    ('e02-s08', 0.4, 3.0, [('Is this seat taken?', 1.1, 2.24, 'e02-a08')]),
    ('e02-s09', 0.0, 6.6, [("You're crazy.", 0.6, 2.2, 'e02-n09'), ('You invited me.', 2.8, 3.9, 'e02-a09')]),
    ('e02-s10-v2', 0.0, 3.4, [('Tickets, please.', 0.0, 0.86, 'e02-c10')]),
]


def level(shot, frm, dur):
    w = wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'run', 'wav', shot + '.wav'))
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    a = a[int(frm * 16000):int((frm + dur) * 16000)]
    db = [20 * np.log10(np.sqrt(np.mean(a[i:i + 1600] ** 2)) + 1e-6) for i in range(0, len(a) - 1600, 1600)]
    return float(np.percentile(db, 90))


LIFT = {'e01-s08': 1050}  # ondertitel boven het hoodielogo


def build(name, rows, hook, music, end_sub, end_bg, mode, texts=None):
    shots, lines, voices, t = [], [], [], 0.0
    lv = {r[0]: level(r[0], r[1], r[2]) for r in rows}
    target = float(np.median(list(lv.values())))
    for shot, frm, dur, ls in rows:
        speaks = bool(ls)
        vol = round(min(1.0, max(0.35, 10 ** ((target - lv[shot]) / 20))), 2)  # shots gelijk trekken
        if mode == 'B' and speaks:
            vol = 0.0
        shots.append({'src': R + shot + '.mp4', 'from': frm, 'dur': dur, 'volume': vol})
        for text, s, e, vo in ls:
            s = ONSETS.get(text) or s
            vat = round(t + max(0.0, s - frm), 2)
            at = round(t + max(0.0, s - 0.3 - frm), 2)
            end = round(min(t + dur, t + e - frm + 0.25), 2)
            if mode == 'B' and vo and os.path.exists(os.path.join(VO_DIR, vo + '.mp3')):
                d = json.load(open(os.path.join(VO_DIR, vo + '.json')))['duration']
                voices.append({'src': V + vo + '.mp3', 'words': [], 'at': vat, 'volume': 1.0, 'caption': False})
                end = round(min(t + dur, vat + d + 0.25), 2)
            ln = {'text': text, 'start': at, 'end': end}
            if shot in LIFT:
                ln['bottom'] = LIFT[shot]
            lines.append(ln)
        t += dur
    for x in texts or []:
        lines.append(x)
    props = {'brand': 'loveke', 'shots': shots, 'lines': sorted(lines, key=lambda l: l['start']),
             'hook': {'text': hook, 'dur': 2.8}, 'music': music, 'musicVolume': 0.22, 'musicFrom': 0.5, 'duck': 0.45,
             'subBottom': 620,
             'end': {'title': 'One More Minute', 'sub': end_sub, 'dur': 2.0, 'logo': False, 'bg': end_bg, 'pos': 'bottom'}}
    if voices:
        props['voices'] = voices
    return {'name': name, 'pings': [], 'props': props}, t


if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'specs')
    os.makedirs(out, exist_ok=True)
    base = 'loveke/films/tiktok-s1/'
    s, t1 = build('e01-A', E1, 'Bratislava. Summer. 25 minutes locked in.', 'loveke/music/lo-fi-late-bus.mp3', 'Part 2 tomorrow', base + 'lang/end-e01.jpg', 'A')
    json.dump(s, open(f'{out}/e01-A.json', 'w'), indent=1)
    s, _ = build('e01-B', E1, 'Bratislava. Summer. 25 minutes locked in.', 'loveke/music/lo-fi-late-bus.mp3', 'Part 2 tomorrow', base + 'lang/end-e01.jpg', 'B')
    json.dump(s, open(f'{out}/e01-B.json', 'w'), indent=1)
    s6 = sum(r[2] for r in E2[:5])
    s, t2 = build('e02-A', E2, '11:40. Her train leaves at noon.', 'loveke/music/folk-balkan-trein.mp3', 'Part 3 tomorrow', base + 'lang/end-e02.jpg', 'A',
                  texts=[{'text': '*cough*', 'start': round(sum(r[2] for r in E2[:2]) + 1.0, 2), 'end': round(sum(r[2] for r in E2[:2]) + 2.6, 2), 'kind': 'text', 'top': 320},
                         {'text': '11:52', 'start': round(s6 + 0.3, 2), 'end': round(s6 + 2.6, 2), 'kind': 'text', 'top': 320}])
    json.dump(s, open(f'{out}/e02-A.json', 'w'), indent=1)
    print('e01', round(t1, 2), 'e02', round(t2, 2))
