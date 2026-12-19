#!/usr/bin/env python3
"""Add the SUBSCRIBE call-to-action animation (red pill, bell wobble, tap ring) to a finished daily short.
Also mixes a soft bell ding-ding (about -12 dBFS) at the button pop. The rest of the video and its voice/music are unchanged (re-encoded once).
  python3 shorts-out/subscribe_cta.py IN.mp4 [OUT.mp4]     YouTube copy: SUBSCRIBE button; OUT defaults to IN (replaced atomically)
  python3 shorts-out/subscribe_cta.py IN.mp4 --follow      Instagram copy: FOLLOW button, same bell sound, written to IN-ig.mp4
                                                           (IN itself is untouched; run this on the raw video BEFORE the YouTube copy)
  options: --at SECONDS   start time (default: last 4.2 s of the video)
           --test         self-check: animation timing and the ffmpeg filter for a fake 10 s clip
Runs on every new solo and fin daily video before upload (FACTORY.md DELIVER)."""
import sys, os, math, json, shutil, subprocess, tempfile, pathlib, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
CW, CH = 900, 230                 # overlay canvas (pill + ring)
X, Y = (W - CW) // 2, 1625        # bottom-centre, below the caption lines (solo ~y1400-1500, fin ~y1590) and above the app's title bar
FPS = 30
DUR = 3.6                         # animation length in seconds
POP, TAP, OUT_T = 0.35, 0.35, 0.35
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def ease_out_back(t):
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2


def state(t):
    """(scale, alpha, wobble_deg, ring_radius_or_None) at time t seconds into the animation."""
    if t < POP:
        k = t / POP
        scale, alpha = 0.3 + 0.7 * ease_out_back(k), min(1.0, k * 2.5)
    else:
        scale, alpha = 1.0, 1.0
    if t > DUR - OUT_T:
        k = (t - (DUR - OUT_T)) / OUT_T
        scale, alpha = scale * (1 - 0.1 * k), 1 - k
    wobble = 0.0
    if POP < t < DUR - OUT_T:
        wobble = 22 * math.exp(-(t - POP) * 2.2) * math.sin((t - POP) * 2 * math.pi * 3.0)
    ring = None
    if TAP <= t < TAP + 0.6:
        ring = 0.5 + 0.5 * (t - TAP) / 0.6
    return scale, alpha, wobble, ring


def draw_bell(d, cx, cy, s, colour):
    """Bell silhouette centred on (cx, cy), size s (pixels)."""
    d.ellipse([cx - s * .30, cy - s * .48, cx + s * .30, cy + s * .14], fill=colour)
    d.polygon([(cx - s * .30, cy - s * .08), (cx + s * .30, cy - s * .08),
               (cx + s * .42, cy + s * .30), (cx - s * .42, cy + s * .30)], fill=colour)
    d.rounded_rectangle([cx - s * .48, cy + s * .26, cx + s * .48, cy + s * .36], radius=s * .05, fill=colour)
    d.ellipse([cx - s * .10, cy + s * .34, cx + s * .10, cy + s * .50], fill=colour)


def frame(t, font, label='SUBSCRIBE'):
    scale, alpha, wobble, ring = state(t)
    img = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if ring is not None:                       # tap ring around the pill, fades as it grows
        r = 110 + 60 * ring
        a = int(255 * (1 - ring) * alpha)
        d.ellipse([CW / 2 - r * 1.9, CH / 2 - r * .8, CW / 2 + r * 1.9, CH / 2 + r * .8],
                  outline=(255, 255, 255, a), width=8)
    pill = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill)
    half = 330 if label == 'SUBSCRIBE' else 255      # FOLLOW is a shorter word, so a shorter pill
    px0, py0, px1, py1 = CW / 2 - half, CH / 2 - 72, CW / 2 + half, CH / 2 + 72
    pd.rounded_rectangle([px0 + 6, py0 + 12, px1 + 6, py1 + 12], radius=72, fill=(0, 0, 0, 120))   # shadow
    pd.rounded_rectangle([px0, py0, px1, py1], radius=72, fill=(230, 0, 30, 255), outline=(255, 255, 255, 255), width=8)
    draw_bell(pd, px0 + 88, CH / 2 - 4, 80, (255, 255, 255, 255))
    pd.text((px0 + 170, CH / 2), label, font=font, fill=(255, 255, 255, 255), anchor='lm')
    # rotate the whole pill slightly for the bell wobble, then scale around its centre
    pill = pill.rotate(wobble * 0.25, resample=Image.BICUBIC, center=(CW / 2, CH / 2))
    sw, sh = max(1, int(CW * scale)), max(1, int(CH * scale))
    pill = pill.resize((sw, sh), Image.LANCZOS)
    img.alpha_composite(pill, ((CW - sw) // 2, (CH - sh) // 2))
    if alpha < 1:
        a = img.getchannel('A').point(lambda v: int(v * alpha))
        img.putalpha(a)
    return img


SR = 44100
BELL_PEAK_DB = -12                # clearly audible over the voice (voice peaks about -2 dBFS), never clipping


def bell_wav(path, start):
    """Notification-bell ding-ding (inharmonic partials, exponential decay) placed `start` s into a silent track."""
    def ding(f0, gain):
        t = np.arange(int(1.5 * SR)) / SR
        y = np.zeros_like(t)
        for ratio, tau, a in ((1.0, 0.55, 1.0), (2.76, 0.30, 0.55), (5.40, 0.18, 0.30), (8.93, 0.10, 0.15)):
            y += a * np.exp(-t / tau) * np.sin(2 * np.pi * f0 * ratio * t)
        y *= np.minimum(1, t / 0.004)             # 4 ms attack, no click
        return gain * y
    total = start + TAP + 1.9
    buf = np.zeros(int(total * SR))
    for at, f0, g in ((start + TAP, 1318.5, 1.0), (start + TAP + 0.22, 1568.0, 0.8)):   # E6 then G6
        i = int(at * SR)
        d = ding(f0, g)
        buf[i:i + len(d)] += d[:len(buf) - i]
    buf *= 10 ** (BELL_PEAK_DB / 20) / np.abs(buf).max()
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((buf * 32767).astype('<i2').tobytes())


def render_frames(out_dir, label='SUBSCRIBE'):
    font = ImageFont.truetype(BOLD, 68)
    n = round(DUR * FPS)
    for i in range(n):
        frame(i / FPS, font, label).save(os.path.join(out_dir, f'{i + 1:04d}.png'))
    return n


def duration_of(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', path],
                         capture_output=True, text=True, check=True).stdout
    return float(json.loads(out)['format']['duration'])


def has_audio(path):
    return bool(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', path],
                               capture_output=True, text=True).stdout.strip())


def build(inp, out, start, label='SUBSCRIBE'):
    tmp = tempfile.mkdtemp(prefix='subcta-')
    try:
        render_frames(tmp, label)
        bell = os.path.join(tmp, 'bell.wav')
        bell_wav(bell, start)
        # a clip without an audio track gets the bell alone (padded to the video length), instead of an ffmpeg error
        mix = ('[0:a][2:a]amix=inputs=2:duration=first:normalize=0[a]' if has_audio(inp)
               else f'[2:a]apad,atrim=0:{duration_of(inp):.3f}[a]')
        vf = (f'[1:v]format=rgba,setpts=PTS+{start:.3f}/TB[ov];'
              f'[0:v][ov]overlay={X}:{Y}:eof_action=pass:format=auto[v];' + mix)
        tmp_out = out + '.part.mp4'
        cmd = ['ffmpeg', '-v', 'error', '-y', '-i', inp,
               '-framerate', str(FPS), '-i', os.path.join(tmp, '%04d.png'), '-i', bell,
               '-filter_complex', vf, '-map', '[v]', '-map', '[a]',
               '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
               '-c:a', 'aac', '-b:a', '192k', '-metadata', 'comment=subscribe-cta', '-movflags', '+faststart', tmp_out]
        subprocess.run(cmd, check=True)
        os.replace(tmp_out, out)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        if os.path.exists(out + '.part.mp4'): os.remove(out + '.part.mp4')   # failed ffmpeg must not leave a half file in the repo


def already_done(path):
    """True when this file already carries the animation (so a re-run never stacks a second button)."""
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format_tags=comment', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout
    return 'subscribe-cta' in out


def start_time(dur, at=None):
    """Start of the animation: explicit --at, else the last 4.2 s of the clip (never before 0)."""
    return max(0.0, dur - 4.2) if at is None else at


def self_test():
    # animation: starts hidden, is fully visible during the hold, fades out at the end
    assert state(0)[1] == 0 and state(DUR - OUT_T)[1] > 0.99 and abs(state(DUR)[1]) < 1e-6
    assert 0.3 <= state(0)[0] <= 0.31
    assert len(range(round(DUR * FPS))) == round(DUR * FPS) == 108
    assert start_time(10) == 5.8 and start_time(2) == 0.0 and start_time(10, 3) == 3
    with tempfile.TemporaryDirectory() as td:        # bell: right level, silent before the pop
        wv = os.path.join(td, 'b.wav'); bell_wav(wv, 2.0)
        with wave.open(wv) as w:
            y = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32767
        assert abs(20 * math.log10(np.abs(y).max()) - BELL_PEAK_DB) < 0.3
        assert np.abs(y[:int(2.3 * SR)]).max() < 1e-4 and np.abs(y[int(2.4 * SR):int(2.6 * SR)]).max() > 0.02
    # the filter timeline: overlay shifted to start time, audio mapped as-is
    with tempfile.TemporaryDirectory() as td:
        clip = os.path.join(td, 'clip.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x1e3c72:s=1080x1920:d=10:r=30',
                        '-f', 'lavfi', '-i', 'sine=f=440:d=10', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                        '-c:a', 'aac', clip], check=True)
        out = os.path.join(td, 'out.mp4')
        build(clip, out, start_time(duration_of(clip)))
        d = duration_of(out)
        assert abs(d - 10) < 0.2, d
        assert already_done(out) and not already_done(clip)
        ig = os.path.join(td, 'clip-ig.mp4')
        build(clip, ig, 5.8, 'FOLLOW')
        assert already_done(ig) and abs(duration_of(ig) - 10) < 0.2
        probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_name',
                                '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip()
        assert probe == 'aac', probe
    print('subscribe_cta self-test OK')


def main(argv):
    if '--test' in argv:
        return self_test()
    follow = '--follow' in argv
    if follow: argv.remove('--follow')
    at = None
    if '--at' in argv:
        i = argv.index('--at'); at = float(argv[i + 1]); del argv[i:i + 2]
    if not argv or len(argv) > 2:
        sys.exit(__doc__)
    inp = argv[0]
    out = argv[1] if len(argv) == 2 else (inp[:-4] + '-ig.mp4' if follow else inp)
    if already_done(inp):
        return print('subscribe CTA already on this file, nothing changed')
    start = start_time(duration_of(inp), at)
    build(inp, out, start, 'FOLLOW' if follow else 'SUBSCRIBE')
    print(f'{"follow" if follow else "subscribe"} CTA added at {start:.2f}s -> {out}')


if __name__ == '__main__':
    main(sys.argv[1:])
