# Sounds

| File | What | Who | Licence |
| --- | --- | --- | --- |
| `seal-bark-original.m4a` | The seal's bark, as recorded (4.8 seconds, Voice Memos) | Stijn's own voice, recorded for Seal on 5 December 2026 | Seal's own, under the repository's licence |

`src/assets/seal-bark.mp3` is made from it: the two barks only (0.30 to 1.45 seconds), faded in
and out, levelled to −20 LUFS with peaks under −3 dB, and a second of quiet in front, so the bark
is heard as the seal is up (see `src/ui/SealPeek.svelte`):

```bash
ffmpeg -i art/sounds/seal-bark-original.m4a -af "atrim=0.30:1.45,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=1.03:d=0.12,loudnorm=I=-20:TP=-3:LRA=7,aresample=44100,adelay=1000:all=1" -ac 1 bark.wav
ffmpeg -i bark.wav -c:a libmp3lame -b:a 64k src/assets/seal-bark.mp3
```

No sound from a film, a cartoon or a broadcast goes here, recorded or not: only sounds that are
Seal's own or under a free licence, as with the art.
