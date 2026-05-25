const sections = document.querySelectorAll('.section');
const navButtons = document.querySelectorAll('.nav-item');
const overlay = document.getElementById('overlay');
const modalTitle = document.getElementById('modalTitle');
const modalForm = document.getElementById('modalForm');
const saveModal = document.getElementById('saveModal');
const cancelModal = document.getElementById('cancelModal');
const themeSelect = document.getElementById('themeSelect');
const wallpaperSelect = document.getElementById('wallpaperSelect');
const userNameInput = document.getElementById('userName');
const userEmailInput = document.getElementById('userEmail');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');

let activeEntity = null;
let activeItem = null;

const fetchJson = (path, options = {}) => fetch(path, options).then(res => res.json());

const switchSection = sectionId => {
  sections.forEach(section => section.classList.toggle('active', section.id === sectionId));
  navButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.section === sectionId));
};

navButtons.forEach(btn => btn.addEventListener('click', () => switchSection(btn.dataset.section)));

document.getElementById('newTaskBtn').addEventListener('click', () => openModal('task'));
document.getElementById('newEventBtn').addEventListener('click', () => openModal('calendar'));
document.getElementById('newGoalBtn').addEventListener('click', () => openModal('goal'));
document.getElementById('newFinanceBtn').addEventListener('click', () => openModal('finance'));

cancelModal.addEventListener('click', closeModal);
overlay.addEventListener('click', event => { if (event.target === overlay) closeModal(); });

saveModal.addEventListener('click', async () => {
  const data = Object.fromEntries(new FormData(modalForm).entries());
  const body = JSON.stringify(data);
  let url = '/api/tasks';
  let method = 'POST';

  if (activeEntity === 'task') url = activeItem ? `/api/tasks/${activeItem.id}` : '/api/tasks';
  if (activeEntity === 'goal') url = activeItem ? `/api/goals/${activeItem.id}` : '/api/goals';
  if (activeEntity === 'finance') url = activeItem ? `/api/finances/${activeItem.id}` : '/api/finances';
  if (activeEntity === 'calendar') url = activeItem ? `/api/calendar/${activeItem.id}` : '/api/calendar';
  if (activeItem) method = 'PUT';

  await fetchJson(url, { method, headers: { 'Content-Type': 'application/json' }, body });
  closeModal();
  refreshAll();
});

const closeModal = () => {
  overlay.classList.add('hidden');
  modalForm.innerHTML = '';
  activeEntity = null;
  activeItem = null;
};

const openModal = (entity, item = null) => {
  activeEntity = entity;
  activeItem = item;
  overlay.classList.remove('hidden');
  modalTitle.textContent = item ? `Edit ${entity}` : `New ${entity}`;

  const fields = {
    task: [
      { label: 'Title', name: 'title', type: 'text' },
      { label: 'Description', name: 'description', type: 'textarea' },
      { label: 'Due date', name: 'due_date', type: 'date' },
      { label: 'Status', name: 'status', type: 'select', options: ['pending', 'done'] }
    ],
    goal: [
      { label: 'Title', name: 'title', type: 'text' },
      { label: 'Description', name: 'description', type: 'textarea' },
      { label: 'Target amount', name: 'target_amount', type: 'number' },
      { label: 'Current amount', name: 'current_amount', type: 'number' },
      { label: 'Status', name: 'status', type: 'select', options: ['active', 'complete', 'paused'] },
      { label: 'Start date', name: 'start_date', type: 'date' },
      { label: 'End date', name: 'end_date', type: 'date' }
    ],
    finance: [
      { label: 'Title', name: 'title', type: 'text' },
      { label: 'Type', name: 'type', type: 'select', options: ['income', 'expense'] },
      { label: 'Amount', name: 'amount', type: 'number', step: '0.01' },
      { label: 'Category', name: 'category', type: 'text' },
      { label: 'Date', name: 'date', type: 'date' },
      { label: 'Note', name: 'note', type: 'textarea' }
    ],
    calendar: [
      { label: 'Title', name: 'title', type: 'text' },
      { label: 'Date', name: 'date', type: 'date' },
      { label: 'Start time', name: 'start_time', type: 'time' },
      { label: 'End time', name: 'end_time', type: 'time' },
      { label: 'Note', name: 'note', type: 'textarea' }
    ]
  };

  modalForm.innerHTML = fields[entity].map(field => {
    const value = item?.[field.name] || '';
    if (field.type === 'textarea') {
      return `<label>${field.label}<textarea name="${field.name}">${String(value).replace(/</g, '&lt;')}</textarea></label>`;
    }
    if (field.type === 'select') {
      return `<label>${field.label}<select name="${field.name}">${field.options.map(option => `<option value="${option}" ${option === value ? 'selected' : ''}>${option}</option>`).join('')}</select></label>`;
    }
    return `<label>${field.label}<input name="${field.name}" type="${field.type}" value="${value}" ${field.step ? `step="${field.step}"` : ''} /></label>`;
  }).join('');
};

const refreshDashboard = async () => {
  const data = await fetchJson('/api/dashboard');
  const taskTotal = Number(data.taskStats.total || 0);
  const taskCompleted = Number(data.taskStats.completed || 0);
  const goalTotal = Number(data.goalStats.total || 0);
  const goalActive = Number(data.goalStats.active || 0);
  const dailyIncome = Number(data.financeStats.dailyIncome || 0);
  const dailyExpense = Number(data.financeStats.dailyExpense || 0);
  const monthlyIncome = Number(data.monthlySummary.monthlyIncome || 0);
  const monthlyExpense = Number(data.monthlySummary.monthlyExpense || 0);

  document.getElementById('taskCompleted').textContent = taskCompleted;
  document.getElementById('taskTotal').textContent = taskTotal;
  document.getElementById('goalActive').textContent = goalActive;
  document.getElementById('goalTotal').textContent = goalTotal;
  document.getElementById('monthlyIncome').textContent = `$${monthlyIncome.toFixed(2)}`;
  document.getElementById('monthlyExpense').textContent = `$${monthlyExpense.toFixed(2)}`;
  document.getElementById('dailyIncome').textContent = `$${dailyIncome.toFixed(2)}`;
  document.getElementById('dailyExpense').textContent = `$${dailyExpense.toFixed(2)}`;

  document.getElementById('taskBar').style.width = taskTotal ? `${(taskCompleted / taskTotal) * 100}%` : '2%';
  document.getElementById('goalBar').style.width = goalTotal ? `${(goalActive / goalTotal) * 100}%` : '2%';

  const list = document.getElementById('todayTaskList');
  list.innerHTML = data.todayTasks.length ? data.todayTasks.map(item => `<li><span>${item.title}</span><span>${item.status}</span></li>`).join('') : '<li class="empty">No tasks due today</li>';
};

const buildTableRow = (cells, actions = '') => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}<td>${actions}</td></tr>`;

const renderTasks = async () => {
  const tasks = await fetchJson('/api/tasks');
  document.getElementById('tasksTable').innerHTML = tasks.map(task => buildTableRow([
    task.title,
    task.due_date || '—',
    task.status
  ], `
      <button class="btn btn-secondary" data-action="edit" data-id="${task.id}"><i class="fas fa-edit"></i> Edit</button>
      <button class="btn btn-secondary" data-action="delete" data-id="${task.id}"><i class="fas fa-trash"></i> Delete</button>
  `)).join('');
};

const renderCalendar = async () => {
  const items = await fetchJson('/api/calendar');
  document.getElementById('calendarTable').innerHTML = items.map(item => buildTableRow([
    item.title,
    item.date || '—',
    `${item.start_time || '—'} – ${item.end_time || '—'}`,
    item.note || '—'
  ], `
      <button class="btn btn-secondary" data-action="edit" data-id="${item.id}" data-type="calendar"><i class="fas fa-edit"></i> Edit</button>
      <button class="btn btn-secondary" data-action="delete" data-id="${item.id}" data-type="calendar"><i class="fas fa-trash"></i> Delete</button>
  `)).join('');
};

const renderGoals = async () => {
  const goals = await fetchJson('/api/goals');
  document.getElementById('goalsTable').innerHTML = goals.map(goal => {
    const progress = goal.target_amount ? Math.min(100, (goal.current_amount / goal.target_amount) * 100) : 0;
    return buildTableRow([
      `<strong>${goal.title}</strong><div class="text-muted">${goal.description || ''}</div>`,
      `<div class="progress-bar"><div style="width:${progress}%"></div></div> ${progress.toFixed(0)}%`,
      goal.status
    ], `
      <button class="btn btn-secondary" data-action="edit" data-id="${goal.id}" data-type="goal"><i class="fas fa-edit"></i> Edit</button>
      <button class="btn btn-secondary" data-action="delete" data-id="${goal.id}" data-type="goal"><i class="fas fa-trash"></i> Delete</button>
    `);
  }).join('');
};

const renderFinances = async () => {
  const finances = await fetchJson('/api/finances');
  document.getElementById('financeTable').innerHTML = finances.map(entry => buildTableRow([
    entry.title,
    entry.type,
    `$${Number(entry.amount).toFixed(2)}`,
    entry.date || '—',
    entry.category || '—'
  ], `
      <button class="btn btn-secondary" data-action="edit" data-id="${entry.id}" data-type="finance"><i class="fas fa-edit"></i> Edit</button>
      <button class="btn btn-secondary" data-action="delete" data-id="${entry.id}" data-type="finance"><i class="fas fa-trash"></i> Delete</button>
    `)).join('');
};

const refreshSettings = async () => {
  const settings = await fetchJson('/api/settings');
  if (!settings) return;
  userNameInput.value = settings.user_name || '';
  userEmailInput.value = settings.email || '';
  themeSelect.value = settings.theme || 'dark';
  wallpaperSelect.value = settings.wallpaper || 'wallpaper-1';
  document.body.classList.toggle('theme-light', themeSelect.value === 'light');
  document.body.classList.toggle('theme-dark', themeSelect.value === 'dark');
  document.body.classList.remove('wallpaper-1', 'wallpaper-2', 'wallpaper-3');
  document.body.classList.add(settings.wallpaper || 'wallpaper-1');
};

saveSettingsBtn.addEventListener('click', async () => {
  const payload = {
    user_name: userNameInput.value,
    email: userEmailInput.value,
    theme: themeSelect.value,
    wallpaper: wallpaperSelect.value
  };
  await fetchJson('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  refreshSettings();
});

const findItemById = async (url, id) => (await fetchJson(url)).find(item => item.id === Number(id));

document.body.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  const type = button.dataset.type || 'task';

  if (action === 'edit') {
    const sourceUrl = `/api/${type === 'task' ? 'tasks' : type === 'calendar' ? 'calendar' : type === 'goal' ? 'goals' : 'finances'}`;
    const item = await findItemById(sourceUrl, id);
    openModal(type === 'task' ? 'task' : type === 'calendar' ? 'calendar' : type === 'goal' ? 'goal' : 'finance', item);
  }
  if (action === 'delete') {
    if (!confirm('Delete this item?')) return;
    await fetchJson(`/api/${type === 'task' ? 'tasks' : type === 'calendar' ? 'calendar' : type === 'goal' ? 'goals' : 'finances'}/${id}`, { method: 'DELETE' });
    refreshAll();
  }
});

const refreshAll = () => Promise.all([
  refreshDashboard(),
  renderTasks(),
  renderCalendar(),
  renderGoals(),
  renderFinances(),
  refreshSettings()
]);

window.addEventListener('DOMContentLoaded', refreshAll);
