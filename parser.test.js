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
