# Edit safety and media checks

## Language and cut decisions

WordCut edits complete timestamps. In the [Mandarin fixture](../tests/roughLocal.test.ts), timestamps are 350 ms apart. The words are 到 / 那个 / 路口， / 嗯， / 就是 / 这家店， / 然后 / 右转。. Quick edits and Rough Cut propose only 嗯， by default. Enabling just 然后 additionally selects the single timestamp 然后. It cannot match 然 / 后 or 然后右转。 inside separate or longer timestamps. Correct segmentation before editing if a recognizer supplied a single timestamp for a whole clause.

Quoted interjections, questions, speaker changes and repeated negative instructions get extra protection in the local detector. Explicit restart cues are separate. Negation detection relies on a short list of words. Other phrases, languages and model suggestions still need a listen. A shared recording cannot separate simultaneous voices. Overlapping words are locked together. Audition a join and undo if it changes the meaning.

字幕预览、烧录和 SRT / WebVTT 文件使用相同的字素边界规则。文件导出以每行约 42 个显示列为目标，计入说话人名字，优先保留完整的拉丁单词和组合表情，尽量避免标点出现在行首。播放器仍可按自己的屏幕宽度重新排版。换行不增加时间戳，真实的重叠发言可以保留同时显示的字幕。

## Reproduce the picture and sound check

Use Node 24, Chrome, FFmpeg and ffprobe on PATH. Run from the repository root. No API key or personal media is required.

```sh
npm ci
npm run build
node --import tsx scripts/check-video.mjs
```

Set `WORDCUT_CHROME` to an alternate Chromium executable. To keep results, point `WORDCUT_VIDEO_RESULTS` at an existing directory. The script creates a unique subdirectory. Its XML contains the absolute test-file path, so redact it before sharing. On macOS, setting `WORDCUT_FCP_DTD` to a readable copy of Apple's FCPXML 1.10 DTD also runs `xmllint` locally.

The generated 12.012 s H.264/AAC clips have a nine-bit frame number across the top, an orientation stripe at the bottom, and five white flashes paired with 800 Hz tones. Two text deletions remove two of those pairs. The script decodes the resulting video and sound independently and checks the three remaining markers, including the first and last retained pictures and an interior sample in each clip. The intended audio runs 9.009 s. The test rejects skew over one output frame plus 1 ms for sampling and audio onset drift over 25 ms.

| Source | Export | Frames | Effective fps | Maximum A/V skew |
| --- | --- | ---: | ---: | ---: |
| 180 × 320 portrait | Studio | 270 | 29.970 | 0.09 ms |
| 180 × 320 portrait | CLI | 270 | 29.970 | 0.13 ms |
| 320 × 180 with 90° rotation | Studio | 270 | 29.970 | 0.09 ms |
| 320 × 180 with 90° rotation | CLI | 270 | 29.970 | 0.13 ms |
| Variable frame intervals | Studio | 206 | 22.834 | 31.27 ms |
| Variable frame intervals | CLI | 204 | 22.666 | 25.58 ms |

These are measurements on synthetic fixtures. The variable-rate example alternates full and half cadence, including a missing source frame at the second clip's start. It exposed a 45.29 ms early flash in the CLI. Keeping presentation timestamps after the first picture and accounting for the rounded cut position brought that marker within 1.17 ms. Studio samples the first 240 packets for its default rate. The CLI reads the container's reported average. Use a fixed-rate intermediate for frame-critical interchange.

Both constant-rate paths start at frame 0 and end at frame 359. The variable-rate input ends at source frame 358. The FCPXML and legacy FCP 7 XML checks compare three source ranges and offsets at 30000/1001 fps. Media relinking and capture on real devices need separate checks in the receiving editor. Report a native result in [#3](https://github.com/zzgtylor/WordCut/issues/3).

## Other checks

- [Long browser sessions and the streaming Node benchmark](benchmarks.md)
- [Offline retake labels and scoring](evaluate-retakes.md)
- [Blind listening and splice measurements](listening.md)
- [Developer packages and exchange formats](developers.md)
