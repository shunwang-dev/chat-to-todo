# 参与拾句 · Contributing

一句能复现问题的虚构对话，就能帮忙改进拾句。不写代码也可以参与。参与讨论前请阅读[社区约定](./CODE_OF_CONDUCT.md)。

## 反馈与建议

先在 [Issues](https://github.com/shunwang-dev/chat-to-todo/issues) 搜索相似问题。没有找到时，请[选择反馈表单](https://github.com/shunwang-dev/chat-to-todo/issues/new/choose)。

- **识别有误**：给出最短的虚构对话、实际结果和期望结果。保留影响判断的换行、标点与时间写法。
- **界面异常**：注明网页版或离线版本号、浏览器和操作步骤。
- **功能建议**：说说现在需要手工完成哪一步，以及希望得到的结果。

请勿发布真实聊天、个人信息或包含这些内容的截图。涉及安全或隐私风险时，按[安全政策](./SECURITY.md)私密反馈。

## 提交修改

1. 直接用浏览器打开 `index.html`。项目不需要安装依赖，也不需要启动服务器。
2. 修改 [提取规则](./parser.js) 前，先在 [parser.test.js](./parser.test.js) 加一个能复现问题的测试。再加一个相似但不应改变结果的例子，例如「会议取消了」与「会议取消了吗？」。
3. 使用 Node.js 24 运行下方检查。改动界面时，另请在浏览器中试用示例、编辑、勾选和导出。确保离线打开仍然可用。
4. 每个合并请求解决一个问题，说明修改前后的差异和测试结果。用户能看到的行为变更请同步更新[中文](./README.md)和[英文](./README.en.md)说明。

```sh
node --check app.js
node --check parser.js
node --test parser.test.js
```

## In English

[Report an issue or suggest a feature](https://github.com/shunwang-dev/chat-to-todo/issues/new/choose) using fictional input, actual output and expected output. Keep the original punctuation and line breaks, not the original personal details. [Report security concerns privately](./SECURITY.md).

Open `index.html` directly, with no dependencies. For parser changes, add a regression test and a similar case that must stay unchanged. Run the checks above with Node.js 24. For UI changes, verify editing and exporting offline. Keep pull requests focused and update both guides when behavior changes.
