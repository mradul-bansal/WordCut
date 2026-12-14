# Long sessions in Chrome and Node.js

## Chrome with a local, disk-backed profile

Run `npm run build` followed by `node scripts/benchmark-browser.mjs 1:wav`. Use `3:mp3`, `8:wav` or omit arguments for the full matrix. This requires Node 24, local Chrome or `WORDCUT_CHROME`, FFmpeg with libmp3lame, ffprobe, a free loopback port 4297 and at least 7 GiB available for the longest test. The [script](../scripts/benchmark-browser.mjs) creates and removes a fresh browser profile and synthetic file for each case.

Each input consists of a 220 Hz tone ending with the last 30 s of the [bundled English demo](../public/demo-en.mp3). All inputs are mono at 24 kHz. WAV uses 16-bit PCM, MP3 uses 48 kb/s. We imported word timings, sought on the waveform to 10%, 50% and 99%, played each location, removed the final “cat”, waited for the draft, reloaded and undid the edit. We cancelled a WAV write after progress began, checked that zero bytes were committed, then exported again. The automated picker returned a real browser-private file handle. The operating system's save dialog was outside this check.

One run per case on an Apple silicon Mac with macOS 27.3, 16 GiB of RAM, 57.8–61.2 GiB free disk at test start and a 10 GiB reported origin quota. Chrome 158.0.8127.108 ran headless with WebGPU disabled. Other work ran on the machine. Timings vary with other activity and hardware.

| Input | First waveform (s) | Seek + play at 10 / 50 / 99% (s) | Reload (s) | Renderer RSS / JS heap (MiB) | WAV retry (s) | Output (s) | Storage (MiB) |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1 h WAV | 3.72 | 2.56 / 0.47 / 0.39 | 0.54 | 304 / 18 | 15.81 | 3600 | 330 |
| 1 h MP3 | 6.29 | 2.40 / 4.45 / 3.31 | 4.28 | 363 / 41 | 38.21 | 3600.024 | 185 |
| 3 h WAV | 18.96 | 8.87 / 0.75 / 1.33 | 3.40 | 287 / 19 | 54.05 | 10800 | 989 |
| 3 h MP3 | 10.00 | 3.34 / 0.67 / 2.92 | 3.97 | 343 / 90 | 185.24 | 10800.024 | 556 |
| 8 h WAV | 34.73 | 3.33 / 0.61 / 1.31 | 0.72 | 292 / 26 | 77.39 | 28800 | 2637 |
| 8 h MP3 | 3.37 | 1.23 / 0.46 / 0.43 | 2.53 | 465 / 139 | 349.73 | 28800.024 | 1483 |

The waveform timer starts at **Open project** and ends at the first non-placeholder amplitude bar, while the background scan continues. Seek measurements include UI input, at least 200 ms of playback-clock movement and pause. Renderer RSS sums the dedicated browser's renderer processes. The main-page heap and RSS are sampled once per second, so peaks can fall between samples. They exclude GPU and OS cache. Storage is the browser's estimate after the retry, including the draft and output.

All six disk-backed cases recovered the cut and then restored the final cue. Each WAV's frame count equalled the rounded decoded duration × 24,000. The last word matched the original demo with normalized correlation 1.000 for WAV and 0.965 for MP3, searching ±100 ms. MP3 decoded 24 ms longer than the nominal input in this fixture. A separate ephemeral Playwright context timed out after ten minutes waiting for the 8 h WAV to show “Saved”. Its trace did not identify a cause. Keep the original media and back up the edit as JSON before closing a tab if storage is slow or unavailable.

The test covers long media with sparse labels and a short spoken ending. The [scripted transcript checks below](#local-rough-cut-stress-check) exercise many more tokens. Device capture, long multi-speaker recordings, OS file-picker interactions and Safari still need independent testing.

### 中文实测说明

在使用独立磁盘配置的 Chrome 中，1、3 和 8 小时的 WAV 与 MP3 均已完成拖动播放、末尾剪辑、刷新、撤销、取消导出和重试。8 小时 WAV 的草稿及导出文件合计约 2.58 GiB。另一轮临时浏览器会话等待 8 小时 WAV 保存超时，未确认根因。看到“正在保存”时请保留原片，先导出 JSON 备份，等写入完成再关闭。测试使用生成的音频及末尾 30 秒人声，未验证整段长访谈的转写质量。

## Node WAV checks

WordCut processed one-, three- and eight-hour PCM files on disk, from incremental hashing to a streamed WAV export. The inputs contain generated tones and scripted word timings. These checks address audio I/O, edit timing and splice math. A listening panel, a browser memory trace and a transcription accuracy test answer different questions.

### Reproduce

From the repository root with Node.js 24 and npm, run one duration at a time. The script writes temporary input and output files, checks them and removes them in a `finally` block. It exits with an error if any assertion fails. No API key, additional codec or network access is needed after installation.

```sh
npm ci
node --import tsx scripts/benchmark.mjs 1
node --import tsx scripts/benchmark.mjs 3
node --import tsx scripts/benchmark.mjs 8
```

Allow at least 1 GiB, 3 GiB or 5 GiB of free temporary disk space, respectively. On Linux or macOS, set `TMPDIR` to an existing local disk directory if the default temporary volume is small or memory-backed. On Windows, use `TEMP`. Keep large files out of your checkout.

## Measured runs

Each row is one run on Linux x86-64, Node.js 24.24.0, Intel Xeon Platinum 8573C. Jobs overlapped on shared hardware. Device performance will vary.

| Input | Input bytes | Timed words | Edited duration | Output bytes | Internal joins | Max absolute error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 h · 48 kHz stereo | 691,200,044 | 9,720 | 53:28.8 | 154,022,444 | 719 | 0.00052451 |
| 3 h · 44.1 kHz stereo | 1,905,120,044 | 29,160 | 2:40:26.4 | 462,067,244 | 2,159 | 0.00052451 |
| 8 h · 48 kHz mono | 2,764,800,044 | 77,760 | 7:07:50.4 | 1,232,179,244 | 5,759 | 0.00053235 |

| Input | Prepare | Render | Total | Peak process RSS |
| --- | ---: | ---: | ---: | ---: |
| 1 h | 5.72 s | 20.41 s | 27.59 s | 187 MiB |
| 3 h | 19.12 s | 62.65 s | 85.70 s | 233 MiB |
| 8 h | 30.72 s | 127.20 s | 164.87 s | 248 MiB |

Preparation includes opening, hashing, five seeks, project serialization, reopening the edit list against the same track and computing the plan. Render time covers the streaming WAV write. Total time includes fixture generation and output verification. RSS includes Node, the TypeScript loader, fixture generation and verification. The OS file cache is separate.

## What passes

1. [The script](../scripts/benchmark.mjs) writes every sample of a 16-bit RIFF/WAV file. A 17-second cycle of tones changes frequency each second and uses distinct channels. The eight-hour test uses mono so the source fits within the RIFF size limit.
2. [Media import](../src/media.ts) uses a disk-backed Blob, the paged PCM decoder and 24 kHz mono output. The streaming SHA-256 must match an independent hash computed while generating the input. Five out-of-order reads, including page boundaries, must agree with the source equations.
3. Each ten seconds contains 27 scripted words. The [editor](../src/edl.ts) deletes one word, leaving 30 ms of available lead-in, and shortens one pause to 300 ms. [Saving and reopening](../src/project.ts) must preserve all token fields. Each cycle must contribute exactly 213,920 output frames on average.
4. [WAV export](../src/wav.ts) must write the expected byte count and header to a file stream and return an empty Blob. The final gap ends at the recording boundary, so there is one fewer internal join than cuts.
5. For every internal join, the script reads all 720 frames spanning 15 ms before and after the cut. It compares the samples with the known source tones weighted by cosine and sine. The largest absolute error must stay below 0.005 of full scale, allowing for input quantization, resampling and output quantization. The reference uses the plan’s clip positions and a separate signal calculation.

## Local rough-cut stress check

```sh
node --import tsx scripts/benchmark.rough.mjs
```

This separate [transcript-only check](../scripts/benchmark.rough.mjs) places 77,274 timed words on an eight-hour clock, leaving the last three minutes untranscribed. Each turn deliberately repeats an identical three-word phrase and includes one filler.

The local detector returned 2,862 repeats, 2,862 fillers and 2,861 gaps. The script applied all 8,585 suggestions in a single history step, verified that the protected tail remained in the plan, reran detection with zero additional matches, and checked that undo and redo restored the complete token arrays. This is a regression check on a predictable pattern. Natural conversations need independent review for false positives.

## Still to verify

- **Browser coverage.** Please repeat with a full transcript, multiple sources, private storage limits and Safari. Include storage warnings and the exported duration.
- **Real speech.** Measure alignment and tail coverage from a live Gemini request with consented material. The scripted tokens do not measure recognition accuracy, diarization or retake detection.
- **Listening and picture sync.** Audition consonants, room tone and overlapping talkers against the original. Check the first and last cuts after relinking an actual camera source in each target editor. Tone errors alone cannot establish how natural a cut sounds.
