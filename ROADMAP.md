# 拾句的开发计划 · Roadmap

拾句希望解决一个具体问题：从中文聊天里找出要做的事，核对后带走一份清单。**不要求登录，聊天内容留在本机，断网也能用。**

## 已支持

- 分开显示任务、时间、前置条件，可以编辑、勾选和导出 Markdown。
- 在同一次提取中识别明确的取消与改期。能唯一匹配时更新原任务，有多种可能时不自动替用户决定。

## 接下来想验证的场景

| 场景 | 怎样判断改进有效 |
| --- | --- |
| 一句话里有两件事 | 「明天发海报和整理会议纪要」可以拆成两项；「整理照片和视频」仍保留为一项。 |
| 群聊里有两场会 | 遇到没有说清具体场次的「会议取消了」，保留原有安排并提示核对。 |
| 长对话里核对来源 | 从待办跳回对应原句，方便复核时间和条件，不把原文写进导出文件。 |

以上是候选方向，不是发布日期承诺。想补充例子或说说哪一步最费时间？[提交功能建议](https://github.com/shunwang-dev/chat-to-todo/issues/new?template=2-idea.yml)，请只用虚构内容。

## In English

The app stays usable offline and keeps messages on your device. Current rules separate deadlines from prerequisites and apply explicit, unambiguous cancellations and rescheduling within one extraction.

Next candidates: separate coordinated actions without splitting lists of objects, flag ambiguous cancellations for review, and let users trace a task back to its source sentence. These are ideas to test, not promised release dates. [Suggest a use case](https://github.com/shunwang-dev/chat-to-todo/issues/new?template=2-idea.yml) with fictional data.
