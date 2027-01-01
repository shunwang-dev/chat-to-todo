<p align="center"><strong>拾句 · Chat to Todo</strong> turns Chinese chat messages into a checklist with separate labels for deadlines and prerequisites.</p>

<p align="center"><a href="./README.md">简体中文</a> · English</p>

<p align="center">
  <a href="https://shunwang-dev.github.io/chat-to-todo/">
    <img src="./preview.png" alt="Chinese chat messages on the left and four editable tasks with time and prerequisite labels on the right." width="80%" />
  </a>
</p>

[**Try it online**](https://shunwang-dev.github.io/chat-to-todo/) with the sample conversation. No account required.<br>
[**Download the offline app**](https://github.com/shunwang-dev/chat-to-todo/releases/latest/download/chat-to-todo-offline.zip), unzip it and open `index.html` in a browser. No installation required.

Both versions process text in your browser. They never upload your messages or call a language model. The interface and extraction rules are in Chinese.

---

## Quick start

### Turn one message into two tasks

Paste this line into **聊天原文** (chat text). Click **提取待办** (extract tasks) or press `Ctrl + Enter` (`⌘ + Enter` on Mac).

```text
周五前把新版海报发给小林，等小林确认后再更新首页。
```

Click **复制清单** (copy checklist) to get this Markdown:

```markdown
- [ ] 把新版海报发给小林（周五前）
- [ ] 更新首页（等小林确认后）
```

The first task is to send the new poster to Xiaolin before Friday. The second is to update the homepage once Xiaolin approves it. Only the first task has a deadline.

Try `不要忘记明天 15:00 前提交周报。` (don't forget to submit the weekly report by 3 pm tomorrow). The app keeps `明天 15:00 前` as the time label. In contrast, `明天不用提交周报。` (no need to submit the report tomorrow) produces no task.

### What if a plan changes?

Paste these four lines **together**, or use **换个示例** (next example) to find this conversation:

```text
小林：明天下午三点开会。
阿宁：周五前发海报。
小林：会议取消了。
阿宁：改到下周一发海报。
```

Only `- [ ] 发海报（下周一）` remains. The meeting was cancelled and the poster is now due next Monday.

Changes only apply within the same extraction. If the conversation mentions meetings today and tomorrow, then says only “the meeting is cancelled”, both meetings stay on the list for manual review. Identical tasks on different dates are not merged automatically.

### Review and save your checklist

- **Edit:** Click a task to change its text, time or prerequisite. Click **添加** to add a missing task.
- **Delete:** Click the trash icon. To undo a deletion, click **撤销** at the bottom of the page.
- **Save:** Check off finished tasks, then use **复制清单** to copy the list or **导出** to download `待办清单.md`. Both preserve checkbox states.

There is no autosave. **Copy or export your list before reloading, closing the page or extracting a new list.**

<details>
<summary>Which messages can be hard to parse?</summary>

The parser looks for action words and punctuation. It merges exact duplicates and skips common acknowledgements and cancellations. It can misread rhetorical questions, reported speech and complex conditions. For best results, separate tasks with a full stop (。) or a line break.

The input limit is 10,000 UTF-16 code units. Split longer conversations and export each batch separately. Relative dates such as “tomorrow” stay as written. The app does not assign tasks or schedule calendar reminders.

</details>

## Documentation and feedback

- [**Extraction rules**](./parser.js): See how the app detects tasks, times and prerequisites.
- [**Test cases**](./parser.test.js): Compare sample inputs with their expected results.
- [**Report a problem or suggest a feature**](https://github.com/shunwang-dev/chat-to-todo/issues/new/choose): Include fictional input and the actual and expected results. Never paste real chat logs.
- [**Roadmap**](./ROADMAP.md) · [**Contributing**](./CONTRIBUTING.md): See which cases need work and how to help.
- [**Security and privacy**](./SECURITY.md): Report sensitive concerns privately, not in a public issue.

<details>
<summary>Local development and tests</summary>

After editing `index.html`, [the interface logic](./app.js) or [the stylesheet](./style.css), refresh the page. The app itself does not require Node.js.

[GitHub Actions](https://github.com/shunwang-dev/chat-to-todo/actions/workflows/tests.yml) runs the following checks on pushes and pull requests. To run them locally, use Node.js 24 in the project directory. No npm packages are needed.

```sh
node --check app.js
node --check parser.js
node --test parser.test.js
```

</details>

Released under the [MIT License](./LICENSE).
