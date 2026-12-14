import { plan, exportEdit } from '@zzgtylor/wordcut'
import example from './two-takes.json' with { type: 'json' }

const edited = plan(example)
console.log(edited.clips)
console.log(exportEdit(example, 'srt'))
