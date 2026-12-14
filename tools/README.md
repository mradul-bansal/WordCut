# WordCut for developers

Use the same edit decisions as [WordCut Studio](https://zzgtylor.github.io/WordCut/) in a local app, batch job or assistant. Node.js 22.12+ is required. Install the npm tarball from the [GitHub release](https://github.com/zzgtylor/WordCut/releases) or run `npm ci && npm run build:tools` in the source tree.

```js
import { plan, exportEdit } from '@zzgtylor/wordcut'

const job = {
  version: 1,
  sources: [{
    name: 'take.wav', duration: 2,
    words: [
      {text: 'um,', start: 0, end: 1},
      {text: 'Hello!', start: 1, end: 2},
    ],
  }],
  edits: [{op: 'cut', indices: [0]}],
}
console.log(plan(job).clips)
console.log(exportEdit(job, 'srt'))
```

Use seconds for timestamps. Inspect `plan(job).tokens` before editing. Indices are zero-based and include pauses. Deleting or restoring a token keeps its index stable. Reordering paragraphs creates a new order. A project backup and a plan both contain deleted text. Share a clean export instead.

[Full guide and format definitions](https://github.com/zzgtylor/WordCut/blob/main/docs/developers.md) · [License](https://github.com/zzgtylor/WordCut/blob/main/LICENSE)
