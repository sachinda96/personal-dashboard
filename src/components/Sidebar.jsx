import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const loc = useLocation();
  const active = (p) => (loc.pathname === p ? 'active' : '');
  return (
    <aside className="sidebar">
      <div className="brand">WorkPulse</div>
      <nav>
        <Link className={`nav-item ${active('/dashboard')}`} to="/dashboard">Dashboard</Link>
        <Link className={`nav-item ${active('/tasks')}`} to="/tasks">Manage Daily Task</Link>
        <Link className={`nav-item ${active('/calendar')}`} to="/calendar">Manage Calendar</Link>
        <Link className={`nav-item ${active('/goals')}`} to="/goals">Manage Goals</Link>
        <Link className={`nav-item ${active('/finances')}`} to="/finances">Manage Income/Expenses</Link>
        <Link className={`nav-item ${active('/settings')}`} to="/settings">Settings</Link>
      </nav>
    </aside>
  );
}
