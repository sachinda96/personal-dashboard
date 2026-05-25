import React from 'react';

export default function Tasks({ tasks, onNew, onEdit, onDelete, onMarkDone }) {
  const today = new Date().toISOString().slice(0, 10);
  
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().slice(0, 10);

  // Filter out 'done' tasks completely from both lists
  const activeTasks = tasks.filter(t => t.status !== 'done' && (t.due_date === today || t.due_date === tomorrow));
  const failedTasks = tasks.filter(t => t.status !== 'done' && t.due_date && t.due_date < today);

  const getPriorityColor = (level) => {
    if (level === 'level 1') return '#ff4d4d'; // Red
    if (level === 'level 2') return '#e6c200'; // Yellow
    if (level === 'level 3') return '#4caf50'; // Green
    return 'inherit';
  };

  const renderTable = (taskList) => (
    <table>
      <thead><tr><th>Title</th><th>Description</th><th>Due</th><th>Priority</th><th>Actions</th></tr></thead>
      <tbody>
        {taskList.length > 0 ? taskList.map((task) => (
          <tr key={task.id}>
            <td>{task.title}</td>
            <td>{task.description || '—'}</td>
            <td>{task.due_date || '—'}</td>
            <td style={{ color: getPriorityColor(task.priority), fontWeight: 'bold' }}>
              {task.priority || 'level 3'}
            </td>
            <td>
              <button style={{ border: 'none', background: 'none', color: '#4caf50', cursor: 'pointer', marginRight: '8px' }} onClick={() => onMarkDone(task)} title="Mark as Done">
                <i className="fas fa-check"></i>
              </button>
              <button style={{ border: 'none', background: 'none', color: 'orange', cursor: 'pointer', marginRight: '8px' }} onClick={() => onEdit(task)} title="Edit">
                <i className="fas fa-edit"></i>
              </button>
              <button style={{ border: 'none', background: 'none', color: '#ff4d4d', cursor: 'pointer' }} onClick={() => onDelete(task.id)} title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </td>
          </tr>
        )) : (
          <tr>
            <td colSpan="5" style={{ textAlign: 'center', opacity: 0.7 }}>No tasks found</td>
          </tr>
        )}
      </tbody>
    </table>
  );

  return (
    <section className="section active">
      <div className="panel-top">
        <h2>Manage Daily Task</h2>
        <button className="btn btn-primary" onClick={onNew}>New Task</button>
      </div>
      
      <div className="table-card">
        <h3 style={{ marginTop: 0, marginBottom: '15px' }}>	&nbsp;&nbsp; Active Tasks</h3>
        {renderTable(activeTasks)}
      </div>

      <div className="table-card" style={{ marginTop: '20px' }}>
        <h3 style={{ marginTop: 0, marginBottom: '15px', color: '#ff4d4d' }}>	&nbsp;	&nbsp;Failed Tasks (Overdue)</h3>
        {renderTable(failedTasks)}
      </div>
    </section>
  );
}
