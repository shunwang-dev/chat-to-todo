'use strict';

// Keep relative dates as written: the message may be older than the pasted text.
const TaskParser = (() => {
  const day = /(?:\d{4}[-/.年])?\d{1,2}[-/.月]\d{1,2}[日号]?|(?:下下|下|本|这)(?:周|星期|礼拜)[一二三四五六日天末]?|(?:周|星期|礼拜)[一二三四五六日天末]|今天|今日|今早|今晚|明天|明早|明晚|后天|大后天|月底|月末|\d{1,2}[日号]/;
  const period = /凌晨|上午|早上|中午|下午|晚上|下班|午休/;
  const clock = /(?:\d{1,2}|[一二三四五六七八九十两]{1,3})(?:[:：]\d{2}|[点时](?:半|一刻|三刻|\d{1,2}分?)?)/;
  // Keep spaces inside a time label, but leave words like 前端 and 后台 in the task.
  const suffix = /之[前后]|以前|前(?!端|台|往|来|期)|后(?!端|台|续|勤|期)|左右|截止/;
  const time = new RegExp(`(?:(?:${day.source})(?:\\s*(?:${period.source}))?(?:\\s*(?:${clock.source}))?|(?:${period.source})(?:\\s*(?:${clock.source}))?|${clock.source})(?:\\s*(?:${suffix.source}))?`);
  const condition = /^(?:(?:等|待)[^后]{1,24}|.{0,18}?(?:确认|通过|批准|回复|反馈|审批|完成|结束|收到|到齐|付款|签字|定稿|发来|上线|下单|到货|审核|开完|发出|提交|验收|同意|发布|到位|出来|送达|准备好|拿到|寄出|核对|到账|收齐|签收|回来|开会|散会|到达|确定)[^后]{0,8}?|.{1,20}?(?=后再))之?后(?!台|续|果|端)/;
  const verbs = [
    '整理|安排|开会|开.{1,6}会|参会|参加|通知|带上|联系|检查|更新|准备|发送|发给|发到|发一|发下|发出',
    '写|发布|改|核对|上传|分享|转发|提交|确认|跟进|制作|设计|导出|打印|汇总|预约|预订|取件|下单|采购',
    '补充|对接|拍摄|记录|提醒|同步|创建|回复|处理|对齐|收集|修复|测试|部署|上线|补齐|完善|审核|完成',
    '交付|反馈|下载|清理|买|支付|付款|报销|寄|签字|归档|打电话|预定|备份|验收|交给|看一下|给.{1,10}发',
    '敲定|校对|讨论|评审|规划|复盘|^[交发做填去把将看开订取送带找加换问约查拿报学读跑还修删打接收传]'
  ];
  const action = new RegExp(verbs.join('|'));
  const noise = /^(?:好的?|收到|嗯+|行|明白|辛苦了?|谢谢|感谢|知道了?|ok|没问题|没事|大家好|好嘞|可以|好哒|早上好|赞|我来处理|我来跟进|交给我了?)[啦啊呀哦哈吧～~!！.。\s]*$/i;
  const negative = /不用|不必|无需|别再|不要(?!忘[记了])|别发|先不|取消|暂不|不需要|已经|^已|^完成了|做完了|发完了|搞定了|处理好了|完成了$|发过了|不做了|已发|已提交|已完成/;
  const request = /^(?:(?:麻烦你?|请(?:大家|你)?|帮忙|帮我|记得|记着|(?:别|不要)忘[记了]|务必|需要|你来|你负责|我负责|我来|我会|我们要|咱们|还要|然后|再|先|顺便)\s*)+/;

  const reschedule = new RegExp(`^(.*?)(?:改到|改为|挪到|推迟到|提前到)\\s*(${time.source})(.*)$`);
  const cancellation = /^(?:取消了?|不用|不必|无需|不需要)\s*(.+?)了?$|^(.+?)(?:已经|已)?取消了?$/;

  function cleanLine(line) {
    return line.trim()
      .replace(/^\[\d{1,2}[:：]\d{2}(?::\d{2})?\]\s*/, '')
      .replace(/^\d{1,2}[:：]\d{2}(?::\d{2})?\s+(?=[^\s:：，。]{1,16}[:：])/, '')
      .replace(/^[^\d\s:：，。！？,;；]{1,16}(?:\s+\d{1,2}[:：]\d{2})?[:：]\s*/, '')
      .replace(/^(?:[-*•]\s*|\d+[.、)）]\s+)(?:\[ \]\s*)?/, '').trim();
  }

  function remember(tasks, task) {
    tasks.set(JSON.stringify(task), task);
  }

  // Only explicit corrections can change an earlier item. An ordinary second
  // date for the same action may be a separate deadline, not a correction.
  function applyCorrection(tasks, text, pendingTime) {
    const move = text.match(reschedule);
    if (!move && !/取消|不用|不必|无需|不需要/.test(text)) return false;
    if (move && negative.test(text)) return false;

    const subject = move ? (move[1] + move[3]).trim() : text;
    const oldTime = subject.match(time)?.[0] || pendingTime;
    const rest = subject.replace(time, '').trim().replace(/^请\s*/, '');
    const cancel = !move && rest.match(cancellation);
    if (!move && !cancel) return false;
    const name = (move ? rest : cancel[1] || cancel[2]).trim().replace(/^的/, '');
    const target = name.replace(/^[把将]/, '');
    if (!name && !move) return false;

    // A bare “改到周五” needs a unique candidate. “会议” may refer to
    // “和设计组开会”, but never to a different action such as “整理会议纪要”.
    const matches = [...tasks.values()].filter(task => {
      if (oldTime && task.time !== oldTime && task.time.match(day)?.[0] !== oldTime) return false;
      return !name || task.title === name || task.title === target ||
        (target === '会议' && task.title.endsWith('开会'));
    });
    if (matches.length === 1) {
      const [task] = matches;
      tasks.delete(JSON.stringify(task));
      if (move) remember(tasks, { ...task, time: move[2] });
    } else if (!matches.length && move && !move[1] && name.length >= 2 && action.test(name)) {
      // The pasted excerpt can start with a full instruction: “改到下周一发海报”.
      remember(tasks, { title: name, time: move[2], condition: '', done: false });
    }
    return true;
  }

  function extract(text) {
    const tasks = new Map();
    for (const line of text.split(/\r?\n/)) {
      const message = cleanLine(line);
      if (/^\[[xX]\]/.test(message)) continue;
      for (const sentence of message.split(/[。；;！!]+/)) {
        // Pending markers never cross a sentence or follow a completed task.
        let pendingTime = '';
        let pendingCondition = '';
        // Copied conversations sometimes put several speaker labels on one line.
        for (const part of cleanLine(sentence).split(/[，,]+|然后|接着/)) {
          let title = part.trim().replace(/^[\s、]+|[.～~\s]+$/g, '');
          if (!title || noise.test(title)) continue;
          if (/[?？]$/.test(title) || applyCorrection(tasks, title, pendingTime) || negative.test(title)) {
            pendingTime = pendingCondition = '';
            continue;
          }
          const explicit = request.test(title);
          title = title.replace(request, '');
          const dependency = time.test(title.split('后')[0]) ? null : title.match(condition);
          if (dependency) {
            pendingCondition = dependency[0];
            title = title.slice(dependency[0].length).trim().replace(/^再/, '');
          }
          const stamp = title.match(time);
          if (stamp) {
            pendingTime = stamp[0];
            const before = title.slice(0, stamp.index).replace(/(?:最晚在|最迟在|截止到|定在|于|在)$/, '');
            title = (before + title.slice(stamp.index + stamp[0].length)).trim();
          }
          title = title.replace(request, '').replace(/(?:一下吧|吧|哦|哈|啦)$/, '').trim();
          if (!title) continue;
          if (title.length >= 2 && !noise.test(title) && (explicit || action.test(title))) {
            remember(tasks, { title, time: pendingTime, condition: pendingCondition, done: false });
          }
          pendingTime = '';
          pendingCondition = '';
        }
      }
    }
    return [...tasks.values()];
  }

  function markdown(tasks) {
    const literal = value => value.replace(/[\r\n]+/g, ' ').replace(/[\\`*_\[\]<>|~&]/g, '\\$&');
    return tasks.map(task => {
      const labels = [task.time, task.condition].filter(Boolean).map(literal);
      const suffix = labels.length ? `（${labels.join(' · ')}）` : '';
      return `- [${task.done ? 'x' : ' '}] ${literal(task.title)}${suffix}`;
    }).join('\n');
  }
  return { extract, markdown };
})();

if (typeof module !== 'undefined') module.exports = TaskParser;
