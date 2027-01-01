'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { extract, markdown } = require('./parser');

test('a deadline applies to one action, not a later dependency', () => {
  assert.deepEqual(extract('周五前把新版海报发给小林，等小林确认后再更新首页。'), [
    { title: '把新版海报发给小林', time: '周五前', condition: '', done: false },
    { title: '更新首页', time: '', condition: '等小林确认后', done: false }
  ]);
});

test('ignores acknowledgements, cancelled and completed tasks', () => {
  assert.deepEqual(extract('好的，收到！\n阿远：没问题！\n已经提交报告。\n不用安排会议。\n- [x] 更新首页'), []);
});

test('recognizes reminders before and after a date', () => {
  for (const input of ['不要忘记明天提交周报。', '请不要忘了明天提交周报。', '明天别忘记提交周报。', '明天不要忘记提交周报。']) {
    assert.deepEqual(extract(input), [
      { title: '提交周报', time: '明天', condition: '', done: false }
    ], input);
  }
});

test('still ignores prohibitions, cancellations and negations inside reminders', () => {
  for (const input of ['明天不要提交周报。', '明天不用提交周报。', '不要忘记明天不用开会。', '不要忘记取消预约。', '不要忘了别发通知。']) {
    assert.deepEqual(extract(input), [], input);
  }
});

test('keeps spaced deadline markers in the original time, not the task title', () => {
  for (const stamp of ['明天 15:00 前', '周五 下午三点 之前', '15:00　前', '明天 15:00前']) {
    assert.deepEqual(extract(`${stamp}提交周报。`), [
      { title: '提交周报', time: stamp, condition: '', done: false }
    ], stamp);
  }
});

test('does not consume the first character of a task after a space', () => {
  assert.deepEqual(extract('明天 15:00 后台部署。\n明早 前端测试。'), [
    { title: '后台部署', time: '明天 15:00', condition: '', done: false },
    { title: '前端测试', time: '明早', condition: '', done: false }
  ]);
});

test('keeps a time next to its task and strips speaker labels', () => {
  assert.deepEqual(extract('10:20 小周：明天下午三点和设计组开会。\n阿宁：我来整理会议纪要。'), [
    { title: '和设计组开会', time: '明天下午三点', condition: '', done: false },
    { title: '整理会议纪要', time: '', condition: '', done: false }
  ]);
});

test('keeps conditions across a comma, but not a period', () => {
  assert.equal(extract('等客户回复后，安排寄样。')[0].condition, '等客户回复后');
  assert.equal(extract('等客户回复后。安排寄样。')[0].condition, '');
});

test('deduplicates identical tasks, but not different delivery times', () => {
  assert.equal(extract('今天提交报告\n今天提交报告\n明天提交报告').length, 2);
});

test('a later cancellation removes the matching task, not its neighbours', () => {
  const chat = '小林：明天下午三点开会。\n阿宁：整理会议纪要。\n小林：会议取消了。';
  assert.deepEqual(extract(chat), [{ title: '整理会议纪要', time: '', condition: '', done: false }]);
  assert.deepEqual(extract('明天提交周报。明天不用提交周报了。'), []);
  assert.deepEqual(extract('明天和设计组开会。取消明天的会议。'), []);
  assert.deepEqual(extract('今天提交周报。明天提交周报。明天不用提交周报了。'), [
    { title: '提交周报', time: '今天', condition: '', done: false }
  ]);
});

test('explicit rescheduling changes one time, preserving the task and its prerequisite', () => {
  const chat = '小林：周五前发海报。\n小林：改到下周一发海报。';
  assert.deepEqual(extract(chat), [{ title: '发海报', time: '下周一', condition: '', done: false }]);
  assert.equal(markdown(extract('等小林确认后再更新首页。更新首页改到周一。')), '- [ ] 更新首页（周一 · 等小林确认后）');
  assert.equal(markdown(extract('明天开会。会议改到周五。改到下周一 15:00。')), '- [ ] 开会（下周一 15:00）');
  assert.equal(markdown(extract('周五前发海报，改到下周一。')), '- [ ] 发海报（下周一）');
});

test('ambiguous changes, unrelated dates and questions do not erase tasks', () => {
  const meetings = '今天开会。明天开会。';
  for (const followUp of ['会议取消了。', '改到周五。', '会议改到周五。', '取消后天的会议。']) {
    assert.deepEqual(extract(meetings + followUp), extract(meetings), followUp);
  }
  const plan = '明天开会。';
  for (const followUp of ['会议取消了吗？', '不要取消会议。', '如果会议取消了。', '会议没取消。', '会议改到周五？', '取消预约。']) {
    assert.deepEqual(extract(plan + followUp), extract(plan), followUp);
  }
  assert.deepEqual(extract('改到周五。会议取消了。'), []);
});

test('a day can disambiguate meetings but not two time slots on that day', () => {
  const chat = '小林：明天下午三点开会。小林：后天上午开会。小林：明天的会议取消了。';
  assert.equal(markdown(extract(chat)), '- [ ] 开会（后天上午）');
  const sameDay = '明天上午开会。明天下午开会。';
  assert.deepEqual(extract(sameDay + '明天的会议取消了。'), extract(sameDay));
});

test('a self-contained change still works at the start of a pasted excerpt', () => {
  assert.equal(markdown(extract('改到下周一发海报。')), '- [ ] 发海报（下周一）');
  assert.equal(markdown(extract('明天开会。请把会议改到周五。')), '- [ ] 开会（周五）');
  assert.deepEqual(extract('明天开会。请取消会议。'), []);
  assert.deepEqual(extract('改到下周一发海报吗？'), []);
});

test('reinstatement and duplicates use the revised task list', () => {
  assert.equal(markdown(extract('明天开会。会议取消了。明天开会。')), '- [ ] 开会（明天）');
  assert.equal(markdown(extract('周五发海报。改到下周一发海报。下周一发海报。')), '- [ ] 发海报（下周一）');
  assert.equal(markdown(extract('周五发海报。改到下周一发海报。周五发海报。')), '- [ ] 发海报（下周一）\n- [ ] 发海报（周五）');
});

test('numeric dates, hours, blank lines and an empty list', () => {
  assert.deepEqual(extract(' \n\r\n'), []);
  assert.equal(extract('4月2日 15:30前完成审核。')[0].time, '4月2日 15:30前');
  assert.equal(extract('14:30 开会')[0].time, '14:30');
});

test('does not mistake a weekly report for a day', () => {
  assert.deepEqual(extract('请写周报。'), [{ title: '写周报', time: '', condition: '', done: false }]);
});

test('distinguishes short dependencies from a time suffix', () => {
  assert.equal(extract('确认后发给我。')[0].condition, '确认后');
  assert.equal(extract('周五下午三点后再开会。')[0].time, '周五下午三点后');
});

test('does not carry time over a cancelled action', () => {
  assert.equal(extract('明早，不用开会，整理资料。')[0].time, '');
});

test('markdown exports retain checkboxes, labels and literal text', () => {
  const tasks = extract('明天检查[表格]。\n等审核通过后再发布。');
  tasks[0].done = true;
  assert.equal(markdown(tasks), '- [x] 检查\\[表格\\]（明天）\n- [ ] 发布（等审核通过后）');
});
