import React from 'react';
import TaskAnalytics from '../components/TaskAnalytics';
import GoalAnalytics from '../components/GoalAnalytics';
import FinanceAnalytics from '../components/FinanceAnalytics';

export default function Dashboard({ dashboard, currency = 'USD', tasks = [], goals = [], finances = [], onMarkDone }) {
  const getCurrencySymbol = (code) => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', LKR: 'Rs ', AUD: 'A$', CAD: 'C$', SEK: 'kr ' };
    return symbols[code] || '$';
  };
  const sym = getCurrencySymbol(currency);

  const pendingToday = Array.isArray(dashboard.todayTasks) ? dashboard.todayTasks.filter(t => t.status !== 'done') : [];

  return (
    <section className="section active">
      <div style={{ display: 'flex', gap: '24px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'stretch' }}>
        <div style={{ flex: '8 1 600px', minWidth: 0 }}>
          <TaskAnalytics tasks={tasks} />
        </div>
        <div style={{ flex: '2 1 250px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <article className="card list-card" style={{ margin: 0, flex: 1, display: 'flex', flexDirection: 'column', boxSizing: 'border-box', maxHeight: '460px' }}>
            <div className="card-header"><h2 style={{ marginTop: 0 }}>Today's tasks</h2></div>
            <ul id="todayTaskList" className="item-list" style={{ flex: 1, overflowY: 'auto', margin: 0, paddingRight: '4px' }}>
              {pendingToday.length > 0 ? (
                pendingToday.map((item) => (
                  <li key={item.id}>
                    <span>{item.title}</span>
                    <button
                      onClick={() => onMarkDone && onMarkDone(item)}
                      style={{ border: 'none', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', cursor: 'pointer', borderRadius: '6px', padding: '4px 8px', fontSize: '0.85em', fontWeight: '600', transition: 'all 0.2s ease' }}
                      title="Mark as Done"
                    >
                      <i className="fas fa-check"></i> Done
                    </button>
                  </li>
                ))
              ) : (
                <li className="empty">No pending tasks today</li>
              )}
            </ul>
          </article>
        </div>
      </div>
      <GoalAnalytics goals={goals} tasks={tasks} />
      <FinanceAnalytics finances={finances} currency={currency} />
      
    </section>
  );
}
