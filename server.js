const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const staticFolder = fs.existsSync(path.join(__dirname, 'dist')) ? 'dist' : 'public';
app.use(express.static(path.join(__dirname, staticFolder)));

const safeQuery = async (sql, params = []) => {
  try {
    return await db.query(sql, params);
  } catch (error) {
    console.error('DB error', error);
    throw error;
  }
};

app.get('/api/ping', (req, res) => res.json({ status: 'ok' }));

app.get('/api/dashboard', async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const tasks = await safeQuery('SELECT COUNT(*) AS total, SUM(status = "done") AS completed FROM tasks');
  const todayTasks = await safeQuery('SELECT id, title, due_date, status FROM tasks WHERE due_date = ? ORDER BY id DESC', [today]);
  const goals = await safeQuery('SELECT COUNT(*) AS total, SUM(status = "active") AS active, SUM(status = "complete") AS complete FROM goals');
  const dailySummary = await safeQuery(
    'SELECT SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) AS dailyIncome, SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) AS dailyExpense FROM finances WHERE date = ?',
    [today]
  );
  const monthlySummary = await safeQuery(
    'SELECT SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) AS monthlyIncome, SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) AS monthlyExpense FROM finances WHERE date BETWEEN ? AND ?',
    [today.slice(0, 7) + '-01', today.slice(0, 7) + '-31']
  );

  res.json({
    taskStats: tasks[0] || { total: 0, completed: 0 },
    todayTasks,
    goalStats: goals[0] || { total: 0, active: 0, complete: 0 },
    financeStats: dailySummary[0] || { dailyIncome: 0, dailyExpense: 0 },
    monthlySummary: monthlySummary[0] || { monthlyIncome: 0, monthlyExpense: 0 }
  });
});

// Tasks
app.get('/api/tasks', async (req, res) => {
  const rows = await safeQuery('SELECT * FROM tasks ORDER BY due_date, id DESC');
  res.json(rows);
});
app.post('/api/tasks', async (req, res) => {
  const { title, description, due_date, status, priority, goal_id } = req.body;
  const result = await safeQuery(
    'INSERT INTO tasks (title, description, due_date, status, priority, goal_id, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
    [title, description, due_date, status || 'pending', priority || 'level 3', goal_id || null]
  );
  res.json({ id: result.insertId });
});
app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, due_date, status, priority, goal_id } = req.body;
  await safeQuery('UPDATE tasks SET title = ?, description = ?, due_date = ?, status = ?, priority = ?, goal_id = ? WHERE id = ?', [title, description, due_date, status, priority, goal_id || null, id]);
  res.json({ success: true });
});
app.delete('/api/tasks/:id', async (req, res) => {
  await safeQuery('DELETE FROM tasks WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// Goals
app.get('/api/goals', async (req, res) => {
  const rows = await safeQuery('SELECT * FROM goals ORDER BY end_date ASC, id DESC');
  res.json(rows);
});
app.post('/api/goals', async (req, res) => {
  const { title, description, status, start_date, end_date, days_of_week, task_title, task_description, task_priority } = req.body;
  const daysStr = Array.isArray(days_of_week) ? days_of_week.join(',') : '';
  const result = await safeQuery(
    'INSERT INTO goals (title, description, target_amount, current_amount, status, start_date, end_date, days_of_week) VALUES (?, ?, 0, 0, ?, ?, ?, ?)',
    [title, description, status || 'active', start_date, end_date, daysStr]
  );
  const goalId = result.insertId;

  // Automatically generate tasks based on the day schedule
  if (start_date && end_date && Array.isArray(days_of_week) && days_of_week.length > 0) {
    let curr = new Date(start_date + 'T12:00:00Z');
    const end = new Date(end_date + 'T12:00:00Z');
    while (curr <= end) {
      if (days_of_week.includes(curr.getUTCDay())) {
        const dateStr = curr.toISOString().slice(0, 10);
        await safeQuery(
          'INSERT INTO tasks (title, description, due_date, status, priority, goal_id, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
          [task_title || title, task_description || '', dateStr, 'pending', task_priority || 'level 3', goalId]
        );
      }
      curr.setUTCDate(curr.getUTCDate() + 1);
    }
  }
  res.json({ id: goalId });
});
app.put('/api/goals/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, status, start_date, end_date, days_of_week } = req.body;
  const daysStr = Array.isArray(days_of_week) ? days_of_week.join(',') : '';
  await safeQuery(
    'UPDATE goals SET title = ?, description = ?, status = ?, start_date = ?, end_date = ?, days_of_week = ? WHERE id = ?',
    [title, description, status, start_date, end_date, daysStr, id]
  );
  res.json({ success: true });
});
app.delete('/api/goals/:id', async (req, res) => {
  await safeQuery('DELETE FROM goals WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// Finances
app.get('/api/finance-categories', async (req, res) => {
  const rows = await safeQuery('SELECT * FROM finance_categories');
  res.json(rows);
});
app.post('/api/finance-categories', async (req, res) => {
  const { name, type } = req.body;
  const result = await safeQuery('INSERT INTO finance_categories (name, type) VALUES (?, ?)', [name, type]);
  res.json({ id: result.insertId, name, type });
});

app.get('/api/finances', async (req, res) => {
  const rows = await safeQuery('SELECT * FROM finances ORDER BY date DESC, id DESC');
  res.json(rows);
});
app.post('/api/finances', async (req, res) => {
  const { title, type, amount, category, date, note } = req.body;
  const result = await safeQuery(
    'INSERT INTO finances (title, type, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
    [title, type, amount, category, date, note]
  );
  res.json({ id: result.insertId });
});
app.put('/api/finances/:id', async (req, res) => {
  const { id } = req.params;
  const { title, type, amount, category, date, note } = req.body;
  await safeQuery('UPDATE finances SET title = ?, type = ?, amount = ?, category = ?, date = ?, note = ? WHERE id = ?', [title, type, amount, category, date, note, id]);
  res.json({ success: true });
});
app.delete('/api/finances/:id', async (req, res) => {
  await safeQuery('DELETE FROM finances WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// Calendar
app.get('/api/calendar', async (req, res) => {
  const rows = await safeQuery('SELECT * FROM calendar ORDER BY date, start_time');
  res.json(rows);
});
app.post('/api/calendar', async (req, res) => {
  const { title, date, start_time, end_time, note } = req.body;
  const result = await safeQuery(
    'INSERT INTO calendar (title, date, start_time, end_time, note, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
    [title, date, start_time, end_time, note]
  );
  res.json({ id: result.insertId });
});
app.put('/api/calendar/:id', async (req, res) => {
  const { id } = req.params;
  const { title, date, start_time, end_time, note } = req.body;
  await safeQuery('UPDATE calendar SET title = ?, date = ?, start_time = ?, end_time = ?, note = ? WHERE id = ?', [title, date, start_time, end_time, note, id]);
  res.json({ success: true });
});
app.delete('/api/calendar/:id', async (req, res) => {
  await safeQuery('DELETE FROM calendar WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// Settings
app.get('/api/settings', async (req, res) => {
  const rows = await safeQuery('SELECT * FROM settings LIMIT 1');
  res.json(rows[0] || null);
});
app.post('/api/settings', async (req, res) => {
  try {
    const { user_name, email, theme, wallpaper, calendar_url, currency } = req.body;
    const rows = await safeQuery('SELECT id FROM settings LIMIT 1');
    if (rows.length) {
      await safeQuery('UPDATE settings SET user_name = ?, email = ?, theme = ?, wallpaper = ?, calendar_url = ?, currency = ? WHERE id = ?', [user_name, email, theme, wallpaper, calendar_url, currency || 'USD', rows[0].id]);
    } else {
      await safeQuery('INSERT INTO settings (user_name, email, theme, wallpaper, calendar_url, currency) VALUES (?, ?, ?, ?, ?, ?)', [user_name, email, theme, wallpaper, calendar_url, currency || 'USD']);
    }
    res.json({ success: true, message: 'Settings saved successfully.' });
  } catch (error) {
    console.error('Settings save error', error);
    res.status(500).json({ success: false, message: 'Unable to save settings. Please try again.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 4000;

const listenOnPort = (port) => new Promise((resolve, reject) => {
  const server = app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
    resolve(server);
  });

  server.on('error', (error) => {
    reject(error);
  });
});

const startServer = async () => {
  let port = DEFAULT_PORT;
  for (let i = 0; i < 5; i += 1) {
    try {
      await listenOnPort(port);
      return;
    } catch (error) {
      if (error.code === 'EADDRINUSE') {
        console.warn(`Port ${port} is in use, trying ${port + 1}`);
        port += 1;
        continue;
      }
      throw error;
    }
  }
  throw new Error('Could not find an available port for the server.');
};

db.init().then(async () => {
  try {
    await safeQuery("ALTER TABLE settings ADD COLUMN calendar_url VARCHAR(1024) DEFAULT ''");
  } catch (error) {
    // Ignore if column already exists
  }
  try {
    await safeQuery("ALTER TABLE settings ADD COLUMN currency VARCHAR(10) DEFAULT 'USD'");
  } catch (error) {
    // Ignore if column already exists
  }

  try {
    await safeQuery(`CREATE TABLE IF NOT EXISTS finance_categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      type VARCHAR(20) NOT NULL
    )`);
    const rows = await safeQuery('SELECT COUNT(*) as count FROM finance_categories');
    if (rows[0].count === 0) {
      await safeQuery("INSERT INTO finance_categories (name, type) VALUES ('Salary', 'income'), ('Freelance', 'income'), ('Investments', 'income'), ('Rent', 'expense'), ('Food', 'expense'), ('Utilities', 'expense'), ('Transport', 'expense'), ('Entertainment', 'expense')");
    }
  } catch (error) {
    console.error('Unable to initialize finance_categories table', error);
  }

  startServer().catch((err) => {
    console.error('Unable to start server', err);
    process.exit(1);
  });
}).catch(err => {
  console.error('Unable to initialize database', err);
  process.exit(1);
});
