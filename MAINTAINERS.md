# Maintaining WordCut · 维护指南

[Issues](https://github.com/zzgtylor/WordCut/issues) · [Discussions](https://github.com/zzgtylor/WordCut/discussions) · [Contributing](./CONTRIBUTING.md) · [Private reports](./SECURITY.md) · [Changes](./CHANGELOG.md)

The current release maintainer is [@zzgtylor](https://github.com/zzgtylor). The project accepts English and Chinese. Anyone can reproduce an issue, review a patch, improve a test fixture or explain a workflow. Write access and release decisions stay with the repository maintainers. This is a volunteer project. There is no guaranteed response time.

## Triage

1. Check privacy first. For exposed private content, avoid quoting it, help the reporter remove it and follow [the private process](./SECURITY.md) when appropriate. Direct usage questions to Discussions. Link duplicates to the original report.
2. Prioritize lost edits, exposure of private media, incorrect exports and incompatible backups. Mark confirmed regressions with `bug` and `regression`. Add `needs reproduction` if the version or steps are missing. Ask for an invented example, a public sample or a synthetic clock.
3. Record the affected release, last known working version and a safe recovery step. Use a failing test or measurable repro for behavior changes. Give new contributors a small target, file names and a way to check their work before assigning `good first issue`. Apply `help wanted` where other equipment, languages or listeners are useful.
4. Link the resolving patch and the exact retest. Leave broader compatibility work open until a check has run on each claimed platform. Explain why a contribution is declined or deferred. Reopen when a minimal example still fails.

## Review and merge

- Review the diff, including lockfiles, license and recording permissions. Keep pull request jobs read-only. Do not give fork code publishing credentials. Never ask for an API key in a public report.
- State the user-visible change, reproduce the previous behavior and examine the new test. Follow the [test matrix](./CONTRIBUTING.md#choose-the-checks). Inspect decoded media when a change affects timing. Check a saved project from an earlier version when changing the document format.
- Verify the latest commit has successful `build`, `packages` and `containers` jobs. Re-review after changes. Request another reviewer for changes that affect storage or output whenever available. When working alone, record the independent test evidence and untested platforms in the PR.
- Merge through a pull request. Preserve contributor authorship, link the issue and include credit in the release notes. Verify the main branch jobs and the published page. A green pull request build alone does not verify the deployed editor.

## Release and recovery

Use [the release checklist](./docs/releasing.md) for every public tag. A stable tag identifies one tested commit. Use a patch for compatible fixes, a minor version for new capabilities and a separate schema version for incompatible document changes. Document migration and rollback before shipping.

When an update loses edits or produces incorrect media, pause publishing, add a warning and a recovery path to the issue or release, and preserve the original recording and JSON backup. Reproduce with synthetic media. Revert only the responsible change through a reviewed PR or prepare a focused fix. Verify recovery with the affected backup shape, publish a new version and cross-link the affected release. Do not move a public tag or silently replace its downloads.

## 中文

当前版本由 [@zzgtylor](https://github.com/zzgtylor) 维护。优先处理草稿丢失、隐私问题、误剪和导出错误。复现时请说明版本、操作、预期结果和临时恢复办法。需要原始素材时优先使用公开演示或合成素材。缺少证据时保留问题，说明还要验证什么。

合并前核对最新提交的测试、界面、旧工程兼容性和素材授权。保留贡献者署名。发布后检查主分支、线上试剪和下载包。如果出现严重回归，先公布影响与恢复方法，再通过修复或回退补丁发布新版。已经公开的标签和附件保持不变。
