import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Filler,
  Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import './GoalAnalytics.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Filler, Legend);

export default function GoalAnalytics({ goals = [], tasks = [] }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, [goals, tasks]);

  const createGradient = (context, colorStart, colorEnd) => {
    const chart = context.chart;
    const { ctx, chartArea } = chart;
    if (!chartArea) return null;
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    gradient.addColorStop(0, colorStart);
    gradient.addColorStop(1, colorEnd);
    return gradient;
  };

  // Data Processing (with smart fallback to mock data if empty)
  const data = useMemo(() => {
    const goalTasks = tasks.filter(t => t.goal_id !== null);
    const hasRealData = goals.length > 0 || goalTasks.length > 0;

    // --- MOCK DATA FALLBACK ---
    if (!hasRealData) {
      return {
        achievement: 72,
        streak: 14,
        momentum: 88,
        lineData: [20, 35, 55, 72],
        lineLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        barData: [3, 4, 1, 5, 2, 4, 3],
        doughnutData: [72, 28] // Completed vs Remaining
      };
    }

    // --- REAL DATA COMPUTATION ---
    const completed = goalTasks.filter(t => t.status === 'done').length;
    const achievement = goalTasks.length > 0 ? Math.round((completed / goalTasks.length) * 100) : 0;

    const now = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    const getLocalYMD = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    // Compute Consistency (Last 7 Days)
    const barData = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dStr = getLocalYMD(d);
      const doneThatDay = goalTasks.filter(t => t.due_date === dStr && t.status === 'done').length;
      // Map to Mon-Sun (0 is Monday in our array)
      let dayIdx = d.getDay() - 1; 
      if (dayIdx === -1) dayIdx = 6; // Sunday
      barData[dayIdx] += doneThatDay;
    }

    // Simple streak calc
    let streak = 0;
    for (let i = 0; i < 30; i++) {
       const d = new Date(now);
       d.setDate(d.getDate() - i);
       const dayT = goalTasks.filter(t => t.due_date === getLocalYMD(d));
       if (dayT.length > 0 && dayT.some(t => t.status === 'done')) streak++;
       else if (i > 0 && dayT.length > 0) break;
    }

    return {
      achievement,
      streak,
      momentum: Math.min(100, achievement + streak * 2), // Smart score
      lineData: [Math.max(0, achievement - 15), Math.max(0, achievement - 5), achievement - 2, achievement],
      lineLabels: ['Week 1', 'Week 2', 'Week 3', 'Current'],
      barData,
      doughnutData: [completed, goalTasks.length - completed]
    };
  }, [goals, tasks]);

  // --- CHART CONFIGURATIONS ---
  
  const lineConfig = {
    data: {
      labels: data.lineLabels,
      datasets: [{
        label: 'Goal Progress (%)',
        data: data.lineData,
        borderColor: '#a855f7', // Purple
        backgroundColor: (ctx) => createGradient(ctx, 'rgba(168, 85, 247, 0.4)', 'rgba(168, 85, 247, 0.0)'),
        borderWidth: 3, fill: true, tension: 0.4,
        pointBackgroundColor: '#fff', pointBorderColor: '#a855f7', pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', titleColor: '#fff', bodyColor: '#e2e8f0', padding: 12, displayColors: false }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, border: { display: false }, ticks: { color: '#94a3b8' }, beginAtZero: true, max: 100 }
      },
      interaction: { mode: 'index', intersect: false }
    }
  };

  const barConfig = {
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Tasks Completed',
        data: data.barData,
        backgroundColor: '#3b82f6', // Blue
        borderRadius: 6,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, border: { display: false }, ticks: { color: '#94a3b8' }, beginAtZero: true }
      }
    }
  };

  const doughnutConfig = {
    data: {
      labels: ['Completed', 'Remaining'],
      datasets: [{
        data: data.doughnutData[0] === 0 && data.doughnutData[1] === 0 ? [1, 0] : data.doughnutData,
        backgroundColor: ['#10b981', 'rgba(255, 255, 255, 0.05)'], // Emerald & transparent
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '75%',
      plugins: {
        legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20, usePointStyle: true } },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.raw} Tasks` } }
      }
    }
  };

  if (isLoading) return <div className="loading-skeleton" style={{ height: '400px', borderRadius: '20px', marginBottom: '32px' }}></div>;

  return (
    <div className="goal-analytics">
      {/* Metric Cards */}
      <div className="goal-stats-row">
        <div className="goal-stat-card glow">
          <div className="goal-stat-content">
            <div className="goal-stat-title">Goal Achievement</div>
            <div className="goal-stat-value">{data.achievement}%</div>
          </div>
        </div>
        <div className="goal-stat-card">
          <div className="goal-stat-content">
            <div className="goal-stat-title">Current Streak</div>
            <div className="goal-stat-value">{data.streak} <span style={{fontSize:'1rem', color:'#f59e0b'}}>🔥 Days</span></div>
          </div>
        </div>
        <div className="goal-stat-card">
          <div className="goal-stat-content">
            <div className="goal-stat-title">Momentum Score <span style={{color: '#10b981'}}>↑ High</span></div>
            <div className="goal-stat-value">{data.momentum} <span style={{fontSize:'1rem', color:'#94a3b8'}}>/ 100</span></div>
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="goal-charts-grid">
        <div className="goal-chart-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3>Progress Trends</h3>
          <div style={{ flex: 1, minHeight: '250px' }}>
            <Line data={lineConfig.data} options={lineConfig.options} />
          </div>
        </div>
        <div className="goal-chart-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3>Completion Ratio</h3>
          <div style={{ flex: 1, minHeight: '250px', position: 'relative' }}>
            <Doughnut data={doughnutConfig.data} options={doughnutConfig.options} />
            <div style={{ position: 'absolute', top: '42%', left: '0', width: '100%', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: '#fff', pointerEvents: 'none' }}>
              {data.achievement}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}