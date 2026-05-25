import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import DashboardPage from './pages/Dashboard';
import TasksPage from './pages/Tasks';
import CalendarPage from './pages/Calendar';
import GoalsPage from './pages/Goals';
import FinancesPage from './pages/Finances';
import SettingsPage from './pages/Settings';

const entityRoutes = {
  task: 'tasks',
  goal: 'goals',
  finance: 'finances',
  calendar: 'calendar'
};

const defaultFormData = {
  task: { title: '', description: '', due_date: '', status: 'pending', priority: 'level 3', goal_id: null },
  goal: { title: '', description: '', status: 'active', start_date: '', end_date: '', days_of_week: [], task_title: '', task_description: '', task_priority: 'level 3' },
  finance: { title: '', type: 'income', amount: '', category: '', date: '', note: '' },
  calendar: { title: '', date: '', start_time: '', end_time: '', note: '' }
};

const fieldSets = {
  task: [
    { label: 'Title', name: 'title', type: 'text' },
    { label: 'Description', name: 'description', type: 'textarea' },
    { label: 'Due date', name: 'due_date', type: 'date' },
    { label: 'Priority', name: 'priority', type: 'select', options: ['level 1', 'level 2', 'level 3'] }
  ],
  goal: [
    { label: 'Title', name: 'title', type: 'text' },
    { label: 'Description', name: 'description', type: 'textarea' },
    { label: 'Status', name: 'status', type: 'select', options: ['active', 'complete', 'paused'] },
    { label: 'Start date', name: 'start_date', type: 'date' },
    { label: 'End date', name: 'end_date', type: 'date' },
    { label: 'Work Days', name: 'days_of_week', type: 'checkbox-group', options: [
        { label: 'Sun', value: 0 }, { label: 'Mon', value: 1 }, { label: 'Tue', value: 2 },
        { label: 'Wed', value: 3 }, { label: 'Thu', value: 4 }, { label: 'Fri', value: 5 }, { label: 'Sat', value: 6 }
    ]},
    { label: 'Daily Task Title (Auto-generate)', name: 'task_title', type: 'text', condition: (data) => data.days_of_week && data.days_of_week.length > 0 },
    { label: 'Daily Task Description', name: 'task_description', type: 'textarea', condition: (data) => data.days_of_week && data.days_of_week.length > 0 },
    { label: 'Daily Task Priority', name: 'task_priority', type: 'select', options: ['level 1', 'level 2', 'level 3'], condition: (data) => data.days_of_week && data.days_of_week.length > 0 }
  ],
  finance: [
    { label: 'Title', name: 'title', type: 'text' },
    { label: 'Type', name: 'type', type: 'select', options: ['income', 'expense'] },
    { label: 'Amount', name: 'amount', type: 'number', step: '0.01' },
    { label: 'Category', name: 'category', type: 'select', options: [] },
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

const buildPayload = (entity, values) => {
  if (entity === 'finance') {
    return {
      ...values,
      amount: Number(values.amount) || 0
    };
  }

  return values;
};

const fetchJson = async (path, options = {}) => {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }
  return data;
};

function App() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [dashboard, setDashboard] = useState({
    taskStats: { total: 0, completed: 0 },
    goalStats: { total: 0, active: 0, complete: 0 },
    financeStats: { dailyIncome: 0, dailyExpense: 0 },
    monthlySummary: { monthlyIncome: 0, monthlyExpense: 0 },
    todayTasks: []
  });
  const [tasks, setTasks] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [goals, setGoals] = useState([]);
  const [finances, setFinances] = useState([]);
  const [financeCategories, setFinanceCategories] = useState([]);
  const [settings, setSettings] = useState({ user_name: '', email: '', theme: 'dark', wallpaper: 'wallpaper-1', calendar_url: '', currency: 'USD' });
  const [modalState, setModalState] = useState({ open: false, entity: 'task', item: null });
  const [formData, setFormData] = useState(defaultFormData.task);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('theme-light', settings.theme === 'light');
    document.body.classList.toggle('theme-dark', settings.theme !== 'light');

    // handle wallpaper: either one of the built-in class names or a custom image URL
    const builtins = ['wallpaper-1', 'wallpaper-2', 'wallpaper-3'];
    const wp = settings.wallpaper || '';
    const isUrl = typeof wp === 'string' && (wp.startsWith('http') || wp.startsWith('data:'));

    // remove builtin classes first
    builtins.forEach((cls) => document.body.classList.remove(cls));

    if (isUrl) {
      // apply custom image URL
      document.body.style.backgroundImage = `url(${wp})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
    } else {
      // clear any inline background and add the selected builtin class
      document.body.style.backgroundImage = '';
      const selected = builtins.includes(wp) ? wp : 'wallpaper-1';
      document.body.classList.add(selected);
    }
  }, [settings.theme, settings.wallpaper]);

  const refreshDashboard = async () => {
    const data = await fetchJson('/api/dashboard');
    if (data) setDashboard((prev) => ({ ...prev, ...data }));
  };

  const refreshTasks = async () => setTasks(await fetchJson('/api/tasks'));
  const refreshCalendar = async () => setCalendar(await fetchJson('/api/calendar'));
  const refreshGoals = async () => setGoals(await fetchJson('/api/goals'));
  const refreshFinances = async () => setFinances(await fetchJson('/api/finances'));
  const refreshCategories = async () => setFinanceCategories(await fetchJson('/api/finance-categories') || []);

  const refreshSettings = async () => {
    const data = await fetchJson('/api/settings');
    if (data) {
      setSettings({
        user_name: data.user_name || '',
        email: data.email || '',
        theme: data.theme || 'dark',
        wallpaper: data.wallpaper || 'wallpaper-1',
        calendar_url: data.calendar_url || '',
        currency: data.currency || 'USD'
      });
    } else {
      setSettings({ user_name: '', email: '', theme: 'dark', wallpaper: 'wallpaper-1', calendar_url: '', currency: 'USD' });
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    try {
      await Promise.all([
        refreshDashboard(),
        refreshTasks(),
        refreshCalendar(),
        refreshGoals(),
        refreshFinances(),
        refreshCategories(),
        refreshSettings()
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (entity, item = null) => {
    setModalState({ open: true, entity, item });
    if (item) {
      const data = { ...item };
      if (entity === 'goal' && typeof data.days_of_week === 'string') {
        data.days_of_week = data.days_of_week.split(',').filter(Boolean).map(Number);
      }
      setFormData(data);
    } else {
      const defaults = { ...defaultFormData[entity] };
      if (entity === 'task') {
        defaults.due_date = new Date().toISOString().slice(0, 10);
      } else if (entity === 'finance') {
        defaults.date = new Date().toISOString().slice(0, 10);
        const firstCat = financeCategories.find(c => c.type === 'income');
        if (firstCat) defaults.category = firstCat.name;
      }
      setFormData(defaults);
    }
  };

  const closeModal = () => {
    setModalState({ open: false, entity: 'task', item: null });
    setFormData(defaultFormData.task);
  };

  const saveModal = async () => {
    const route = entityRoutes[modalState.entity];
    const payload = buildPayload(modalState.entity, formData);
    const url = modalState.item ? `/api/${route}/${modalState.item.id}` : `/api/${route}`;
    const method = modalState.item ? 'PUT' : 'POST';

    await fetchJson(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    closeModal();
    refreshAll();
  };

  const deleteItem = async (entity, id) => {
    if (!window.confirm('Delete this item?')) {
      return;
    }

    await fetchJson(`/api/${entityRoutes[entity]}/${id}`, { method: 'DELETE' });
    refreshAll();
  };

  const markTaskDone = async (task) => {
    await fetchJson(`/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, status: 'done' })
    });
    refreshAll();
  };

  const handleSettingsChange = (name, value) => {
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await fetchJson('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      setToast({ type: 'success', message: 'Settings saved successfully.' });
      await refreshSettings();
    } catch (error) {
      console.error('Settings save failed', error);
      setToast({ type: 'error', message: error.message || 'Unable to save settings. Please try again.' });
    } finally {
      setSavingSettings(false);
      window.setTimeout(() => setToast(null), 4500);
    }
  };

  const currentTaskProgress = () => {
    const total = Number(dashboard.taskStats.total || 0);
    const completed = Number(dashboard.taskStats.completed || 0);
    return total ? (completed / total) * 100 : 2;
  };

  const currentGoalProgress = () => {
    const total = Number(dashboard.goalStats.total || 0);
    const active = Number(dashboard.goalStats.active || 0);
    return total ? (active / total) * 100 : 2;
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="content">
        <Topbar settings={settings} />
        {toast ? (
          <div className={`toast ${toast.type}`}>
            {toast.message}
          </div>
        ) : null}

        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage dashboard={dashboard} currency={settings.currency} tasks={tasks} goals={goals} finances={finances} onMarkDone={markTaskDone} />} />
          <Route path="/tasks" element={<TasksPage tasks={tasks} onNew={() => openModal('task')} onEdit={(t) => openModal('task', t)} onDelete={(id) => deleteItem('task', id)} onMarkDone={markTaskDone} />} />
          <Route path="/calendar" element={<CalendarPage calendarUrl={settings.calendar_url} />} />
          <Route path="/goals" element={<GoalsPage goals={goals} tasks={tasks} onNew={() => openModal('goal')} onEdit={(g) => openModal('goal', g)} onDelete={(id) => deleteItem('goal', id)} />} />
          <Route path="/finances" element={<FinancesPage finances={finances} currency={settings.currency} onNew={() => openModal('finance')} onEdit={(f) => openModal('finance', f)} onDelete={(id) => deleteItem('finance', id)} />} />
          <Route path="/settings" element={<SettingsPage settings={settings} onChange={handleSettingsChange} onSave={saveSettings} saving={savingSettings} />} />
        </Routes>

        <div id="overlay" className={`modal ${modalState.open ? '' : 'hidden'}`}>
          <div className="modal-body">
            <h3 id="modalTitle">{modalState.item ? `Edit ${modalState.entity}` : `New ${modalState.entity}`}</h3>
            <form id="modalForm">
              {fieldSets[modalState.entity].map((field) => {
                if (field.condition && !field.condition(formData)) return null;
                let currentOptions = field.options;
                if (modalState.entity === 'finance' && field.name === 'category') {
                  currentOptions = [
                    ...financeCategories.filter(c => c.type === (formData.type || 'income')).map(c => c.name),
                    '+ Add New Category'
                  ];
                }
                return (
                <label key={field.name} style={{ display: 'block', marginBottom: '15px' }}>
                  {field.label}
                  {field.type === 'textarea' ? (
                    <textarea
                      name={field.name}
                      value={formData[field.name] ?? ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))}
                    />
                  ) : field.type === 'checkbox-group' ? (
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '5px', marginBottom: '10px' }}>
                      {field.options.map((opt) => (
                        <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'normal', fontSize: '0.9em' }}>
                          <input
                            type="checkbox"
                            checked={(formData[field.name] || []).includes(opt.value)}
                            onChange={(e) => {
                              const current = formData[field.name] || [];
                              const newVal = e.target.checked
                                ? [...current, opt.value]
                                : current.filter(v => v !== opt.value);
                              setFormData((prev) => ({ ...prev, [field.name]: newVal }));
                            }}
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'select' ? (
                    <select
                      name={field.name}
                      value={formData[field.name] || (currentOptions && currentOptions[0]) || ''}
                      onChange={async (e) => {
                        const val = e.target.value;
                        if (val === '+ Add New Category') {
                          const newCat = window.prompt('Enter new category name:');
                          if (newCat && newCat.trim() !== '') {
                            setFormData((prev) => ({ ...prev, [field.name]: newCat.trim() }));
                            await fetchJson('/api/finance-categories', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ name: newCat.trim(), type: formData.type || 'income' })
                            });
                            refreshCategories();
                          } else {
                            setFormData((prev) => ({ ...prev, [field.name]: currentOptions[0] }));
                          }
                        } else {
                          setFormData((prev) => {
                            const updates = { ...prev, [field.name]: val };
                            if (field.name === 'type' && modalState.entity === 'finance') {
                              const firstCat = financeCategories.find(c => c.type === val);
                              if (firstCat) updates.category = firstCat.name;
                            }
                            return updates;
                          });
                        }
                      }}
                      style={{ 
                        width: '100%', 
                        padding: '8px', 
                        boxSizing: 'border-box', 
                        backgroundColor: settings.theme === 'light' ? '#fff' : '#333', 
                        color: settings.theme === 'light' ? '#000' : '#fff',
                        border: '1px solid #555',
                        borderRadius: '4px'
                      }}
                    >
                      {currentOptions.map((option) => (
                        <option value={option} key={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={field.name}
                      type={field.type}
                      step={field.step}
                      value={formData[field.name] ?? ''}
                      onChange={(e) => setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))}
                    />
                  )}
                </label>
                );
              })}
            </form>
            <div className="modal-actions">
              <button className="btn btn-secondary" type="button" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" type="button" onClick={saveModal}>Save</button>
            </div>
          </div>
        </div>

        {loading ? <div className="modal"><div className="modal-body"><h3>Loading...</h3></div></div> : null}
      </main>
    </div>
  );
}

export default App;
