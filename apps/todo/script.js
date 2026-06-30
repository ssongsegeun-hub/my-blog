const STORAGE_KEY = 'todo-items';
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const totalCountEl = document.getElementById('total-count');
const doneCountEl = document.getElementById('done-count');

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  list.innerHTML = '';
  const pending = tasks.filter((task) => !task.done);
  const completed = tasks.filter((task) => task.done);
  const ordered = [...pending, ...completed];

  if (!ordered.length) {
    emptyMessage.style.display = 'block';
  } else {
    emptyMessage.style.display = 'none';
  }

  ordered.forEach((task) => {
    const item = document.createElement('li');
    item.className = `todo-item${task.done ? ' done' : ''}`;
    item.dataset.id = task.id;
    item.innerHTML = `
      <label class="todo-main">
        <input type="checkbox" class="toggle" ${task.done ? 'checked' : ''} />
        <span class="todo-text">${escapeHtml(task.text)}</span>
      </label>
      <button class="todo-delete" type="button">삭제</button>
    `;
    list.appendChild(item);
  });

  totalCountEl.textContent = tasks.length;
  doneCountEl.textContent = tasks.filter((task) => task.done).length;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({ id: Date.now(), text, done: false });
  saveTasks();
  input.value = '';
  render();
});

list.addEventListener('click', (event) => {
  const deleteButton = event.target.closest('.todo-delete');
  if (deleteButton) {
    const item = deleteButton.closest('.todo-item');
    const taskId = Number(item.dataset.id);
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    render();
    return;
  }

  const toggle = event.target.closest('.toggle');
  if (toggle) {
    const item = toggle.closest('.todo-item');
    const taskId = Number(item.dataset.id);
    tasks = tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task);
    saveTasks();
    render();
  }
});

render();
