# Clips for the tests

Made by us with ffmpeg 8 from its own test sources, so they belong to nobody else.

```sh
ffmpeg -f lavfi -i testsrc=size=320x180:rate=30 -t 2 -c:v libx264 -profile:v high -bf 2 -g 30 -crf 30 -pix_fmt yuv420p -an -map_metadata -1 -fflags +bitexact -flags:v +bitexact -movflags +frag_keyframe+empty_moov+default_base_moof colours.mp4
ffmpeg -f lavfi -i "sine=frequency=440:sample_rate=48000" -t 2 -ac 2 -b:a 64k -c:a aac -map_metadata -1 -fflags +bitexact -flags:a +bitexact -movflags +frag_keyframe+empty_moov+default_base_moof -frag_duration 1000000 tone.mp4
```
