# Reporting a security concern · 安全报告

Please use [GitHub private reporting](https://github.com/zzgtylor/WordCut/security/advisories/new). The [maintainers](./MAINTAINERS.md) review the latest stable release and the main branch. Include the affected version, component, impact and a small example using invented content. We can check older versions to understand a regression. There is no separate long-term support branch.

Keep confidential details out of public issues and discussions. Never include a real API key, private recording, client name, raw project, personal file path or unredacted log. Say if you can coordinate a fix and whether you would like public credit. Please wait for the maintainer to agree on the disclosure timing.

A maintainer acknowledges the report privately, confirms the affected versions, prepares a fix and regression check, and coordinates a release note or advisory. If a report is a general usage question, the maintainer can ask for a separate sanitized public question.

## Handling media and backups

- Keep an original copy of every recording. Local drafts depend on browser storage and can disappear if that data is cleared.
- A WordCut job, plan or project can include removed words, original records, speaker labels, file names and content hashes. XML can contain absolute paths. Review before sharing.
- Local transcription and cloud transcription are different workflows. Check the [privacy notes](./README.md#storage-and-privacy) before using cloud features. Check your MCP client's data settings before passing a transcript to a model.

## 中文

安全问题请通过 [GitHub 私密报告](https://github.com/zzgtylor/WordCut/security/advisories/new) 提交。请写明版本、影响范围和使用虚构素材的最小复现步骤。维护者会私下确认范围、准备修复和回归检查，并协商公开时间和署名。普通功能问题请使用[问题模板](https://github.com/zzgtylor/WordCut/issues/new/choose)。

请勿分享密钥、客户录音、未脱敏日志或真实工程。备份中可能保留已删除的台词，XML 可能带有原片路径。保留原片和离线备份，清空浏览器数据会影响本机草稿。
