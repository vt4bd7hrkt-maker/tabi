"""Erzeugt die Sprachaufnahmen der App (public/audio/*.mp3) mit Open JTalk.

    npx tsx scripts/audio/lines.ts > /tmp/lines.json
    python scripts/audio/make_audio.py /tmp/lines.json      # braucht: pip install pyopenjtalk pykakasi numpy; ffmpeg

Weicht die Lesung von Open JTalk von der Umschrift in der App ab (z. B. 入れます
als „iremasu“ statt „hairemasu“), wird aus der Umschrift (Kana) gesprochen –
die Umschrift in der App ist maßgeblich.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, wave

import numpy as np
import pykakasi
import pyopenjtalk

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'public', 'audio')
MANIFEST = os.path.join(ROOT, 'src', 'data', 'audio.json')


_kks = pykakasi.kakasi()


def norm(kana):
    """Grobe Lautform zum Vergleich: Vokallänge, Partikel-Schreibung und Satzzeichen ignorieren."""
    r = ''.join(t['hepburn'] for t in _kks.convert(kana))
    r = re.sub(r'[^a-z]', '', r.lower())
    r = r.replace('ou', 'o').replace('ei', 'e').replace('wo', 'o')
    r = re.sub(r'([aeiou])\1+', r'\1', r)
    return r


def main(lines_path):
    lines = json.load(open(lines_path, encoding='utf8'))
    os.makedirs(OUT, exist_ok=True)
    manifest, from_kana = {}, []
    for x in lines:
        text = x['text']
        fid = hashlib.sha1(text.encode('utf8')).hexdigest()[:10]
        manifest[text] = fid
        path = os.path.join(OUT, fid + '.mp3')
        reading = pyopenjtalk.g2p(text, kana=True)
        source = text
        if norm(reading) != norm(x['kana']):
            source = x['kana']
            from_kana.append(f"{text} | {x['romaji']} | OpenJTalk: {reading}")
        if os.path.exists(path):
            continue
        wav, sr = pyopenjtalk.tts(source)
        wav = np.clip(wav, -32768, 32767).astype(np.int16)
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            with wave.open(tmp.name, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(wav.tobytes())
            subprocess.run(
                ['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name,
                 '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5',
                 '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', path],
                check=True)
    # nicht mehr benötigte Dateien entfernen
    keep = set(v + '.mp3' for v in manifest.values())
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f not in keep:
            os.remove(os.path.join(OUT, f))
    with open(MANIFEST, 'w', encoding='utf8') as f:
        json.dump(dict(sorted(manifest.items())), f, ensure_ascii=False, indent=0)
        f.write('\n')
    print(f'{len(manifest)} Zeilen, {len(from_kana)} aus der Umschrift gesprochen:')
    print('\n'.join(from_kana))


if __name__ == '__main__':
    main(sys.argv[1])
