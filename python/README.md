# WordCut for Python

Install the wheel from [WordCut releases](https://github.com/zzgtylor/WordCut/releases) using Python 3.9+ and place Node.js 22.12+ on PATH. The wheel bundles the same JavaScript command engine as the editor package. No global npm installation or cloud service is needed.

```python
import json
from pathlib import Path
import wordcut

job = json.loads(Path("two-takes.json").read_text(encoding="utf-8"))
print(wordcut.plan(job)["clips"])
print(wordcut.export(job, "srt"))
```

For media, also install FFmpeg and ffprobe. Use `job = wordcut.init("words.json", ["talk.mp4"])` then inspect `wordcut.plan(job)["tokens"]`. Add operations in `job["edits"]` and call `wordcut.render(job, ["talk.mp4"], "edited.mp4")`. Output paths must be new.

From a source checkout, build a wheel with `npm ci`, then `npm run build:python` with Python, pip, setuptools 68+ and wheel available. This creates a staging directory with the compiled engine and version under `build/python` before invoking pip. Install the resulting wheel from `build/release`. See the [job format](https://github.com/zzgtylor/WordCut/blob/main/docs/developers.md).
