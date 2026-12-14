# Changelog · 更新记录

See [GitHub Releases](https://github.com/zzgtylor/WordCut/releases) for versioned downloads. Changes on `main` can precede a release.

## v0.5.0 · 2026-12-14

### Edit and recover

- Rearrange phrases, insert another take, refine word boundaries and preview local edits in [Studio](./docs/studio-preview.md). Overlapping voices on a shared track stay linked.
- Keep quoted speech, repeated warnings and meaningful Mandarin connectors during cleanup. Wrap mixed Chinese, Latin text and emoji without splitting a grapheme. Reload wrapped SRT or WebVTT without adding spaces inside a word.
- Show cuts under one second in milliseconds, including a 20 ms waveform edit that used to display as zero. Hover over the summary clocks for millisecond precision.
- Keep verified clip timings when relinking renamed files. Offer a JSON backup while storage is slow or full. A project backup contains the transcript, including deleted words. Keep the original media separately.
- Align FFmpeg cuts across variable frame intervals. Give Final Cut its own SDR sequence format. [The native round trip](./docs/edit-safety.md#final-cut-pro-round-trip) verified every frame of a short portrait clip. [Browser measurements](./docs/benchmarks.md) cover six disk-backed WAV and MP3 sessions. [Blind listening](https://zzgtylor.github.io/WordCut/listening.html) is open for volunteer feedback.

### Integrate

- The [developer kit](./docs/developers.md) includes the TypeScript and JavaScript package, command line editor, Python wheel, read-only MCP tools and two Docker targets. Use a [job v1](./schemas/job-v1.schema.json) for scripted edits and [EDL v5](./schemas/edl-v5.schema.json) for Studio interchange.
- The package and the Python wrapper both need Node.js 22.12 or later. Local media import and rendering also need FFmpeg and ffprobe. Start with the [three-second example](./examples/two-takes.json).
- Use the [new report forms](https://github.com/zzgtylor/WordCut/issues/new/choose), [Discussions](https://github.com/zzgtylor/WordCut/discussions) or [private channel](./SECURITY.md). The [maintenance guide](./MAINTAINERS.md) records how to reproduce, review, release and recover.

### Contributors and scope

Thank you to [Flavio Martil](https://github.com/flaviomartil) for the [word timing import walkthrough](https://github.com/zzgtylor/WordCut/pull/9) and [English and Mandarin retake fixtures](https://github.com/zzgtylor/WordCut/pull/10). See [the measured results](./docs/evaluate-retakes.md) before relying on automatic retake detection.

Native Premiere and Resolve, actual phone VFR footage and Safari long sessions still need independent checks. Keep a copy of the original project and media before editing with a newer version. Test relinking and export on a short sample first.

### 中文

0.5.0 增加多素材文稿剪辑、剪口微调、混排字幕换行、毫秒级剪辑统计、原片重连和草稿备份保护。可在浏览器里做随机盲听，也可通过 SDK、CLI、Python、MCP 和 Docker 接入同一套剪辑逻辑。下载包、依赖和用法见[开发者指南](./docs/developers.md)。感谢 Flavio Martil 提交导入教程与双语重录测试样例。

## v0.4.2 · 2026-12-13

[Release notes](./docs/v0.4.2.md) cover overlapping voices, word correction, decoder duration checks and recovery for older drafts. [Downloads](https://github.com/zzgtylor/WordCut/releases/tag/v0.4.2)

## Earlier versions

[0.4.1 recovery notes](./docs/v0.4.1.md) cover MP3 tails, long pauses, copying text and restoring edits.
