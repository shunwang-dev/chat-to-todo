'use strict';

const samples = [
  `小周：周五前把新版海报发给小林，等小林确认后再更新首页。\n阿宁：好的，收到！\n小周：明天下午三点和设计组开会。\n阿宁：我来整理会议纪要。`,
  `乐乐：今天下班前把行程发到群里。\n小南：收到！等人数确定后再预订民宿。\n乐乐：周六早上八点去车站接人。\n小南：好！`,
  `10:20 小许：明早核对报价单，顺便整理样品照片。\n10:23 阿远：没问题！\n10:25 小许：等客户回复后，安排寄样。`,
  `小林：明天下午三点开会。\n阿宁：周五前发海报。\n小林：会议取消了。\n阿宁：改到下周一发海报。`
];
const byId = id => document.getElementById(id);
const source = byId('source');
const tasksView = byId('tasks');
const form = byId('taskForm');
const editor = byId('editor');
const toast = byId('toast');
let sampleIndex = 0;
let tasks = [];
let edited = false;
let editingTask = null;
let lastInput = '';
let toastTimeout;

function notify(text, undo) {
  clearTimeout(toastTimeout);
  const button = toast.querySelector('button');
  toast.querySelector('span').textContent = text;
  button.hidden = !undo;
  button.onclick = undo ? () => { undo(); toast.hidden = true; } : null;
  toast.hidden = false;
  toastTimeout = setTimeout(() => { toast.hidden = true; }, undo ? 5500 : 2800);
}

function confirmChange(question, detail, label, action) {
  const modal = byId('confirmDialog');
  byId('question').textContent = question;
  byId('detail').textContent = detail;
  byId('confirmAction').textContent = label;
  byId('confirmAction').onclick = () => { modal.close(); action(); };
  modal.showModal();
}

function updateInput() {
  const isExample = source.value === samples[sampleIndex];
  byId('sourceState').textContent = isExample ? '示例对话' : source.value !== lastInput && tasks.length ? '原文已更改，请重新提取' : '';
  byId('count').textContent = `${source.value.length} / ${source.maxLength}`;
  byId('clear').disabled = !source.value && !tasks.length;
  byId('extract').disabled = !source.value.trim();
}

function updateProgress() {
  const count = tasks.filter(task => task.done).length;
  byId('completed').textContent = `已完成 ${count} / ${tasks.length}`;
  byId('total').textContent = tasks.length;
  byId('progress').max = tasks.length || 1;
  byId('progress').value = count;
  byId('empty').hidden = tasks.length !== 0;
  byId('export').disabled = byId('copyList').disabled = !tasks.length;
  byId('clear').disabled = !source.value && !tasks.length;
}

function editTask(task) {
  editingTask = task;
  byId('editorTitle').textContent = task ? '编辑待办' : '添加待办';
  for (const field of ['title', 'time', 'condition']) form.elements[field].value = task?.[field] || '';
  form.elements.title.setCustomValidity('');
  editor.showModal();
}

function taskRow(task) {
  const row = byId('taskTemplate').content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector('input');
  checkbox.checked = task.done;
  checkbox.setAttribute('aria-label', `完成：${task.title}`);
  checkbox.onchange = () => {
    task.done = checkbox.checked;
    edited = true;
    updateProgress();
  };
  row.querySelector('.title').textContent = task.title;
  row.querySelector('.tags').hidden = !task.time && !task.condition;
  for (const field of ['time', 'condition']) {
    const tag = row.querySelector(`.${field}`);
    tag.hidden = !task[field];
    tag.querySelector('span').textContent = task[field];
  }
  const edit = row.querySelector('.edit');
  edit.setAttribute('aria-label', `编辑：${task.title}`);
  edit.onclick = row.querySelector('.task-info').onclick = () => editTask(task);
  const remove = row.querySelector('.remove');
  remove.setAttribute('aria-label', `删除：${task.title}`);
  remove.onclick = () => {
    const index = tasks.indexOf(task);
    tasks.splice(index, 1);
    edited = true;
    row.remove();
    updateProgress();
    notify('已删除这条待办', () => {
      tasks.splice(index, 0, task);
      render();
    });
  };
  return row;
}

function render() {
  tasksView.replaceChildren(...tasks.map(taskRow));
  updateProgress();
}

function loadText(text) {
  toast.hidden = true;
  const example = samples.indexOf(text);
  if (example !== -1) sampleIndex = example;
  lastInput = source.value = text;
  tasks = TaskParser.extract(text);
  edited = false;
  updateInput();
  render();
  tasksView.parentElement.scrollTop = 0;
}

function extract() {
  if (!source.value.trim()) return;
  const apply = () => {
    loadText(source.value);
    notify(tasks.length ? `已提取 ${tasks.length} 条待办` : '未识别到明确任务，可以手动添加');
    if (matchMedia('(max-width: 760px)').matches) document.querySelector('.output').scrollIntoView({ block: 'start' });
  };
  if (edited) confirmChange('重新提取待办？', '新清单会替换当前清单，手动修改和勾选状态将丢失。', '重新提取', apply);
  else apply();
}

function replaceAll(text, label) {
  const apply = () => {
    loadText(text);
    if (!text) source.focus();
  };
  if (edited || (source.value && source.value !== samples[sampleIndex]) || (lastInput && lastInput !== samples[sampleIndex])) {
    confirmChange(`${label}？`, '这会替换聊天原文和待办清单。需要保留的清单请先导出。', label, apply);
  } else apply();
}

byId('example').onclick = () => {
  const next = (sampleIndex + 1) % samples.length;
  replaceAll(samples[next], '换个示例');
};
byId('clear').onclick = () => replaceAll('', '清空全部');
byId('extract').onclick = extract;
byId('instructions').onclick = () => byId('guide').showModal();
byId('addTask').onclick = () => editTask(null);
document.querySelectorAll('.dismiss').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});
// Pasting into the initial example should replace it, not mix it into real notes.
source.addEventListener('paste', () => {
  if (source.value === samples[sampleIndex]) source.select();
});
source.addEventListener('input', () => {
  if (!edited && lastInput === samples[sampleIndex] && source.value !== lastInput) {
    tasks = [];
    lastInput = '';
    render();
  }
  updateInput();
});
source.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
    event.preventDefault();
    extract();
  }
});
if (/Mac/.test(navigator.platform)) byId('shortcut').textContent = '⌘ ↵';

form.elements.title.oninput = () => form.elements.title.setCustomValidity('');
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const task = { title: data.get('title').trim(), time: data.get('time').trim(), condition: data.get('condition').trim() };
  if (!task.title) {
    form.elements.title.setCustomValidity('请填写任务内容');
    form.reportValidity();
    return;
  }
  if (editingTask) Object.assign(editingTask, task);
  else tasks.push({ ...task, done: false });
  edited = true;
  editor.close();
  render();
  const changed = editingTask ? tasksView.children[tasks.indexOf(editingTask)] : tasksView.lastElementChild;
  changed.querySelector('.task-info').focus({ preventScroll: true });
  changed.scrollIntoView({ block: 'nearest' });
};

byId('copyList').onclick = async () => {
  const text = TaskParser.markdown(tasks);
  try {
    await navigator.clipboard.writeText(text);
    notify('清单已复制');
  } catch {
    const modal = byId('manual');
    const area = modal.querySelector('textarea');
    area.value = text;
    modal.showModal();
    area.select();
  }
};
byId('export').onclick = () => {
  const content = `# 待办清单\n\n${TaskParser.markdown(tasks)}\n`;
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = '待办清单.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
loadText(samples[0]);
