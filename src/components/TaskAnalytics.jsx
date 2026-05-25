import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import './TaskAnalytics.css';

// Register Chart.js modules
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

export default function TaskAnalytics({ tasks = [] }) {
  const [view, setView] = useState('monthly');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, [view, tasks]);

  const createGradient = (context, colorStart, colorEnd) => {
    const chart = context.chart;
    const { ctx, chartArea } = chart;
    if (!chartArea) return null;
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    gradient.addColorStop(0, colorStart);
    gradient.addColorStop(1, colorEnd);
    return gradient;
  };

  const pad = (n) => n.toString().padStart(2, '0');
  const getLocalYMD = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const getLocalYM = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'done').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const now = new Date();
    const last7 = new Date(now);
    last7.setDate(now.getDate() - 7);
    const s7 = getLocalYMD(last7);
    const e7 = getLocalYMD(now);

    const recentTasks = tasks.filter(t => t.due_date && t.due_date >= s7 && t.due_date <= e7);
    const recentCompleted = recentTasks.filter(t => t.status === 'done').length;
    const momentum = recentTasks.length > 0 ? Math.round((recentCompleted / recentTasks.length) * 100) : rate;

    let currentStreak = 0;
    for (let i = 0; i < 365; i++) {
       const d = new Date();
       d.setDate(d.getDate() - i);
       const dStr = getLocalYMD(d);
       const dayT = tasks.filter(t => t.due_date === dStr);
       if (dayT.length > 0 && dayT.some(t => t.status === 'done')) {
         currentStreak++;
       } else if (i > 0 && dayT.length > 0) {
         break;
       }
    }
    return { rate, momentum, currentStreak };
  }, [tasks]);

  const chartData = useMemo(() => {
    const now = new Date();

    if (view === 'monthly') {
      const labels = [];
      const data = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(d.toLocaleString('default', { month: 'short' }));
        const prefix = getLocalYM(d);
        const mTasks = tasks.filter(t => t.due_date && t.due_date.startsWith(prefix));
        const cTasks = mTasks.filter(t => t.status === 'done').length;
        data.push(mTasks.length > 0 ? Math.round((cTasks / mTasks.length) * 100) : 0);
      }
      return {
        labels,
        datasets: [{
          label: 'Progress (%)',
          data,
          borderColor: '#818cf8',
          backgroundColor: (ctx) => createGradient(ctx, 'rgba(129, 140, 248, 0.5)', 'rgba(129, 140, 248, 0.0)'),
          borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#ffffff', pointBorderColor: '#818cf8', pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
        }]
      };
    } else if (view === 'weekly') {
      const labels = [];
      const data = [];
      for (let i = 4; i >= 0; i--) {
        const end = new Date(now);
        end.setDate(now.getDate() - i * 7);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        labels.push(`${start.getDate()}/${start.getMonth()+1}`);

        const sStr = getLocalYMD(start);
        const eStr = getLocalYMD(end);

        const wTasks = tasks.filter(t => t.due_date && t.due_date >= sStr && t.due_date <= eStr && t.status === 'done');
        data.push(wTasks.length);
      }
      return {
        labels,
        datasets: [{
          label: 'Completed Tasks',
          data,
          borderColor: '#34d399',
          backgroundColor: (ctx) => createGradient(ctx, 'rgba(52, 211, 153, 0.5)', 'rgba(52, 211, 153, 0.0)'),
          borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#ffffff', pointBorderColor: '#34d399', pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
        }]
      };
    } else {
      const labels = [];
      const data = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        labels.push(`${d.getDate()}/${d.getMonth()+1}`);
        const dStr = getLocalYMD(d);
        const dTasks = tasks.filter(t => t.due_date === dStr && t.status === 'done');
        data.push(dTasks.length);
      }
      return {
        labels,
        datasets: [{
          label: 'Completed Tasks',
          data,
          borderColor: '#38bdf8',
          backgroundColor: (ctx) => createGradient(ctx, 'rgba(56, 189, 248, 0.5)', 'rgba(56, 189, 248, 0.0)'),
          borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#ffffff', pointBorderColor: '#38bdf8', pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
        }]
      };
    }
  }, [view, tasks]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#fff',
        bodyColor: '#e5e7eb',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (context) => (view === 'monthly' ? `Progress: ${context.parsed.y}%` : `Completed: ${context.parsed.y} tasks`)
        }
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#888', font: { family: 'system-ui' } }
      },
      y: {
        grid: { color: 'rgba(128, 128, 128, 0.1)' },
        border: { display: false },
        ticks: { color: '#888', font: { family: 'system-ui' } },
        beginAtZero: true
      }
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
  };

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h2>Performance Analytics</h2>
        <div className="analytics-toggle">
          <button className={view === 'daily' ? 'active' : ''} onClick={() => setView('daily')}>Daily</button>
          <button className={view === 'weekly' ? 'active' : ''} onClick={() => setView('weekly')}>Weekly</button>
          <button className={view === 'monthly' ? 'active' : ''} onClick={() => setView('monthly')}>Monthly</button>
        </div>
      </div>

      <div className="analytics-stats">
        <div className="stat-card"><span className="stat-label">Completion Rate</span><div className="stat-value">{stats.rate}%</div></div>
        <div className="stat-card"><span className="stat-label">Current Streak</span><div className="stat-value">{stats.currentStreak} Days <span className="stat-trend trend-up">🔥</span></div></div>
        <div className="stat-card"><span className="stat-label">Momentum Score</span><div className="stat-value">{stats.momentum}/100</div></div>
      </div>

      <div className={`chart-wrapper ${isLoading ? 'loading-skeleton' : ''}`}>
        {!isLoading && <Line data={chartData} options={options} />}
      </div>
    </div>
  );
}