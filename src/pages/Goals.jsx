import React from 'react';
import GoalAnalytics from '../components/GoalAnalytics';

export default function Goals({ goals, tasks, onNew, onEdit, onDelete }) {
  return (
    <section className="section active">
      <GoalAnalytics goals={goals} tasks={tasks} />
      <div className="panel-top">
        <h2>Manage Goals</h2>
        <button className="btn btn-primary" onClick={onNew}>New Goal</button>
      </div>
      <div className="table-card">
        <table>
          <thead><tr><th>Title</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {goals.map((goal) => {
              return (
                <tr key={goal.id}>
                  <td>
                    <strong>{goal.title}</strong>
                    <div className="text-muted">{goal.description || ''}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.85em', whiteSpace: 'nowrap' }}>Start: {goal.start_date || '—'}</div>
                    <div style={{ fontSize: '0.85em', whiteSpace: 'nowrap' }}>End: {goal.end_date || '—'}</div>
                  </td>
                  <td>{goal.status}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => onEdit(goal)}><i className="fas fa-edit"></i> Edit</button>
                    <button className="btn btn-secondary" onClick={() => onDelete(goal.id)}><i className="fas fa-trash"></i> Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
