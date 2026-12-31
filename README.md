<p align="center"><strong>拾句 · Chat to Todo</strong> 把中文聊天记录整理成待办清单，分别标出时间和前置条件。</p>

<p align="center">简体中文 · <a href="./README.en.md">English</a></p>

<p align="center">
  <a href="https://shunwang-dev.github.io/chat-to-todo/">
    <img src="./preview.png" alt="拾句界面：左侧是聊天原文，右侧是四条可勾选的待办，分别标注时间和前置条件。" width="80%" />
  </a>
</p>

[**打开网页版**](https://shunwang-dev.github.io/chat-to-todo/)，直接用示例对话试一试，无需登录。<br>
[**下载离线版**](https://github.com/shunwang-dev/chat-to-todo/releases/latest/download/chat-to-todo-offline.zip)，解压后用浏览器打开 `index.html`，无需安装依赖。

两个版本都在浏览器里处理文本，不上传聊天内容，也不调用大模型。

---

## 快速上手

### 从一句话提取两条待办

把下面这句话粘贴到「聊天原文」，点击「提取待办」，或按 `Ctrl + Enter`（Mac 上按 `⌘ + Enter`）。

```text
周五前把新版海报发给小林，等小林确认后再更新首页。
```

点击「复制清单」，得到的 Markdown 如下：

```markdown
- [ ] 把新版海报发给小林（周五前）
- [ ] 更新首页（等小林确认后）
```

只有发海报这件事要在周五前完成。更新首页要等小林确认，所以第二条没有沿用第一条的期限。

再试试 `不要忘记明天 15:00 前提交周报。`，任务是「提交周报」，时间是「明天 15:00 前」。如果改成 `明天不用提交周报。`，就不会生成待办。

### 核对和保存清单

- **修改**：点击一条待办，编辑任务、时间或前置条件。漏了哪一项，就点「添加」。
- **删除**：点击垃圾桶图标。误删时，点击页面底部的「撤销」。
- **保存**：勾选已完成的任务，再点「复制清单」或「导出」。两种方式都会保留勾选状态，导出的文件名是 `待办清单.md`。

拾句不会自动保存清单。**刷新、关闭页面或重新提取前，请先复制或导出需要保留的结果。**

<details>
<summary>哪些对话容易漏掉任务？</summary>

拾句根据动作词和标点识别任务，会合并完全相同的待办，并尝试跳过「收到」「不用安排」等回复。反问、转述和复杂的条件句可能被误判。尽量把每件事写成独立的短句，用句号或换行分隔。

输入框上限为 10,000 个 UTF-16 代码单元。长对话请分段提取，每段完成后先导出。拾句保留「明天」「周五前」等原文，不推断负责人，也不会创建日历提醒。

</details>

## 文档与反馈

- [**提取规则**](./parser.js)：查看如何识别任务、时间和前置条件。
- [**测试用例**](./parser.test.js)：查看输入示例和预期结果。
- [**反馈问题**](https://github.com/shunwang-dev/chat-to-todo/issues)：请用虚构的例句说明问题，附上实际结果和期望结果。

<details>
<summary>本地开发与测试</summary>

修改 `index.html`、[页面交互](./app.js) 或 [样式](./style.css) 后，刷新浏览器即可预览。运行网页不需要 Node.js。

[自动化测试](https://github.com/shunwang-dev/chat-to-todo/actions/workflows/tests.yml) 会在推送代码和提交拉取请求时运行。在项目目录中使用 Node.js 24 即可运行相同的检查，无需安装 npm 包：

```sh
node --check app.js
node --check parser.js
node --test parser.test.js
```

</details>

本项目采用 [MIT 许可证](./LICENSE)。
