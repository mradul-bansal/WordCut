# Measuring retake suggestions · 评估重录建议

Run `npm ci` once and then `npm run --silent eval:rough` for a JSON report from the real local retake detector. Run `node --import tsx --test tests/eval.test.ts` to exercise scoring, mocked suggestions, rejection, apply, undo and redo. Neither evaluation sends media or needs an API key.

These are two synthetic conversations contributed by [Flavio Martil](https://github.com/flaviomartil) in [#10](https://github.com/zzgtylor/WordCut/pull/10). They test a few editorial decisions and cannot estimate performance on recordings in general. [English words](../src/eval-en.json) · [Chinese words](../src/eval.json) · [Labels and scorer](../src/eval.ts)

| Source | Language | Proposals | Exact matches | False positives | Misses |
| --- | --- | ---: | ---: | ---: | ---: |
| Local retake detector | English | 1 | 1 | 0 | 1 |
| Local retake detector | Chinese | 0 | 0 | 0 | 2 |
| Scripted mock response | English | 5 | 2 | 3 | 0 |
| Scripted mock response | Chinese | 5 | 2 | 3 | 0 |

A match uses both inclusive, zero-based token boundaries exactly once. Partial overlaps, duplicate suggestions, extra words and any overlap with a protected reference count as false positives. Each unmatched cut is a miss. The English restart includes the discarded Friday take and the cue before the corrected spring take. The Chinese speaker changes the wording after the cue, so the date is kept. Both one-word stutters require a judgment call. Review edits in context.

The mock deliberately proposes deleting a question echoed by the next speaker, emphasis, and quoted speech. The editor filters the quote before selection. Tests uncheck the other two false positives and compare every retained token before and after applying the other two. The mock tests how suggestions are handled. No live model was evaluated. Reference labels only test the scorer and are excluded from the table. To compare another source, call `measure(source, language, proposals)` once per language, with the original token indices and a distinct source name.

## 中文

执行 `npm run --silent eval:rough` 可以离线评估本地重复检测。表中按语言和来源分别列出提议数、精确命中、误报和漏检。每个标注只能命中一次，首尾都要一致。少剪、多剪、重复提议或波及保留内容都算误报。

英文样例中说话人把 Friday 改为 spring，标注包含第一次说错的内容和重录提示。中文样例后一句没有重复日期，因此保留日期，仅把重录提示标为可剪。两处单字口吃均留给用户判断。模拟模型的三处误报是刻意构造的测试输入，分别覆盖换人复述、强调和引用。编辑器先过滤引用，测试再取消勾选另外两项，核对保留内容，再执行整批撤销和重做。没有调用在线模型。只有两段合成对话，结果不能代表真实录音的总体准确率。
