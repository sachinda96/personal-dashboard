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
import './FinanceAnalytics.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Filler, Legend);

export default function FinanceAnalytics({ finances = [], currency = 'USD' }) {
  const [view, setView] = useState('monthly');
  const [isLoading, setIsLoading] = useState(true);

  const sym = useMemo(() => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', LKR: 'Rs ', AUD: 'A$', CAD: 'C$', SEK: 'kr ' };
    return symbols[currency] || '$';
  }, [currency]);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, [view, finances]);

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

  // Process Data
  const data = useMemo(() => {
    const hasRealData = finances.length > 0;
    const now = new Date();

    // Default Mocks
    let incomeTotal = 5000, expenseTotal = 3200;
    let lineLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    let incomeLine = [3000, 3200, 4000, 3800, 4500, 5000];
    let expenseLine = [2000, 2500, 2200, 3000, 2800, 3200];
    let barLabels = ['Food', 'Transport', 'Bills', 'Shopping', 'Health'];
    let barData = [800, 400, 1200, 500, 300];
    let topInsight = "You saved 36% of your income this month";
    let categoryInsight = "Food expenses are your highest cost at $800";

    if (hasRealData) {
      let filteredFinances = [];
      lineLabels = [];
      incomeLine = [];
      expenseLine = [];
      
      if (view === 'monthly') {
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          lineLabels.push(d.toLocaleString('default', { month: 'short' }));
          const prefix = getLocalYM(d);
          const mFinances = finances.filter(f => f.date && f.date.startsWith(prefix));
          filteredFinances = [...filteredFinances, ...mFinances];
          incomeLine.push(mFinances.filter(f => f.type === 'income').reduce((sum, f) => sum + Number(f.amount), 0));
          expenseLine.push(mFinances.filter(f => f.type === 'expense').reduce((sum, f) => sum + Number(f.amount), 0));
        }
      } else if (view === 'weekly') {
        for (let i = 4; i >= 0; i--) {
          const end = new Date(now); end.setDate(now.getDate() - i * 7);
          const start = new Date(end); start.setDate(end.getDate() - 6);
          lineLabels.push(`${start.getDate()}/${start.getMonth()+1}`);
          const sStr = getLocalYMD(start), eStr = getLocalYMD(end);
          const wFinances = finances.filter(f => f.date && f.date >= sStr && f.date <= eStr);
          filteredFinances = [...filteredFinances, ...wFinances];
          incomeLine.push(wFinances.filter(f => f.type === 'income').reduce((sum, f) => sum + Number(f.amount), 0));
          expenseLine.push(wFinances.filter(f => f.type === 'expense').reduce((sum, f) => sum + Number(f.amount), 0));
        }
      } else {
        for (let i = 6; i >= 0; i--) {
          const d = new Date(now); d.setDate(now.getDate() - i);
          lineLabels.push(`${d.getDate()}/${d.getMonth()+1}`);
          const dStr = getLocalYMD(d);
          const dFinances = finances.filter(f => f.date === dStr);
          filteredFinances = [...filteredFinances, ...dFinances];
          incomeLine.push(dFinances.filter(f => f.type === 'income').reduce((sum, f) => sum + Number(f.amount), 0));
          expenseLine.push(dFinances.filter(f => f.type === 'expense').reduce((sum, f) => sum + Number(f.amount), 0));
        }
      }

      // Totals for this period
      incomeTotal = filteredFinances.filter(f => f.type === 'income').reduce((sum, f) => sum + Number(f.amount), 0);
      expenseTotal = filteredFinances.filter(f => f.type === 'expense').reduce((sum, f) => sum + Number(f.amount), 0);

      // Category Aggregation
      const catMap = {};
      filteredFinances.filter(f => f.type === 'expense').forEach(f => {
        const cat = f.category || 'Other';
        catMap[cat] = (catMap[cat] || 0) + Number(f.amount);
      });
      const sortedCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
      barLabels = sortedCats.map(c => c[0]);
      barData = sortedCats.map(c => c[1]);

      // Smart Insights
      const savingsRate = incomeTotal > 0 ? ((incomeTotal - expenseTotal) / incomeTotal * 100).toFixed(0) : 0;
      topInsight = incomeTotal > 0 ? `You saved ${Math.max(0, savingsRate)}% of your income this period.` : "Track your income to see your savings rate.";
      categoryInsight = barLabels.length > 0 ? `${barLabels[0]} is your highest expense at ${sym}${barData[0].toFixed(0)}.` : "Add expenses to see category breakdowns.";
    }

    return {
      incomeTotal,
      expenseTotal,
      balance: incomeTotal - expenseTotal,
      savingsRate: incomeTotal > 0 ? Math.max(0, Math.round(((incomeTotal - expenseTotal) / incomeTotal) * 100)) : 0,
      lineLabels,
      incomeLine,
      expenseLine,
      barLabels,
      barData,
      doughnutData: [expenseTotal, Math.max(0, incomeTotal - expenseTotal)],
      topInsight,
      categoryInsight
    };
  }, [finances, view, sym]);

  // Chart Configurations
  const lineConfig = {
    data: {
      labels: data.lineLabels,
      datasets: [
        {
          label: 'Income',
          data: data.incomeLine,
          borderColor: '#10b981', // Emerald
          backgroundColor: (ctx) => createGradient(ctx, 'rgba(16, 185, 129, 0.4)', 'rgba(16, 185, 129, 0.0)'),
          borderWidth: 3, fill: true, tension: 0.4,
          pointBackgroundColor: '#fff', pointBorderColor: '#10b981', pointRadius: 4, pointHoverRadius: 6
        },
        {
          label: 'Expenses',
          data: data.expenseLine,
          borderColor: '#ef4444', // Red
          backgroundColor: (ctx) => createGradient(ctx, 'rgba(239, 68, 68, 0.4)', 'rgba(239, 68, 68, 0.0)'),
          borderWidth: 3, fill: true, tension: 0.4,
          pointBackgroundColor: '#fff', pointBorderColor: '#ef4444', pointRadius: 4, pointHoverRadius: 6
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { color: '#cbd5e1', usePointStyle: true, boxWidth: 8 } },
        tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', titleColor: '#fff', bodyColor: '#e2e8f0', padding: 12, callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${sym}${ctx.raw}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, border: { display: false }, ticks: { color: '#94a3b8', callback: (val) => `${sym}${val}` }, beginAtZero: true }
      },
      interaction: { mode: 'index', intersect: false }
    }
  };

  const barConfig = {
    data: {
      labels: data.barLabels,
      datasets: [{
        label: 'Spent',
        data: data.barData,
        backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981'],
        borderRadius: 6,
        barPercentage: 0.7
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${sym}${ctx.raw}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8', maxRotation: 45, minRotation: 45 } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, border: { display: false }, ticks: { display: false }, beginAtZero: true }
      }
    }
  };

  const doughnutConfig = {
    data: {
      labels: ['Spent', 'Remaining'],
      datasets: [{
        data: data.doughnutData[0] === 0 && data.doughnutData[1] === 0 ? [0, 1] : data.doughnutData,
        backgroundColor: ['#ef4444', '#10b981'],
        borderWidth: 0,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '78%',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${sym}${ctx.raw}` } }
      }
    }
  };

  if (isLoading) return <div className="loading-skeleton" style={{ height: '500px', borderRadius: '20px', marginBottom: '32px' }}></div>;

  return (
    <div className="finance-analytics">
      <div className="finance-header">
        <h2>Financial Overview</h2>
        <div className="analytics-toggle">
          <button className={view === 'daily' ? 'active' : ''} onClick={() => setView('daily')}>Daily</button>
          <button className={view === 'weekly' ? 'active' : ''} onClick={() => setView('weekly')}>Weekly</button>
          <button className={view === 'monthly' ? 'active' : ''} onClick={() => setView('monthly')}>Monthly</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="finance-stats-row">
        <div className="finance-stat-card glow-income">
          <div className="finance-stat-title">Total Income</div>
          <div className="finance-stat-value">{sym}{data.incomeTotal.toFixed(0)}</div>
        </div>
        <div className="finance-stat-card glow-expense">
          <div className="finance-stat-title">Total Expenses</div>
          <div className="finance-stat-value">{sym}{data.expenseTotal.toFixed(0)}</div>
        </div>
        <div className="finance-stat-card">
          <div className="finance-stat-title">Net Balance</div>
          <div className="finance-stat-value" style={{ color: data.balance >= 0 ? '#10b981' : '#ef4444' }}>
            {sym}{data.balance.toFixed(0)}
          </div>
        </div>
        <div className="finance-stat-card">
          <div className="finance-stat-title">Savings Rate</div>
          <div className="finance-stat-value">{data.savingsRate}%</div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="finance-charts-grid">
        <div className="finance-chart-card">
          <h3>Cash Flow Trend</h3>
          <div style={{ flex: 1, minHeight: '300px' }}>
            <Line data={lineConfig.data} options={lineConfig.options} />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="finance-chart-card" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '10px' }}>Income Usage</h3>
            <div style={{ flex: 1, minHeight: '180px', position: 'relative' }}>
              <Doughnut data={doughnutConfig.data} options={doughnutConfig.options} />
              <div style={{ position: 'absolute', top: '50%', left: '0', width: '100%', textAlign: 'center', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <div style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Remaining</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#fff' }}>{sym}{Math.max(0, data.balance).toFixed(0)}</div>
              </div>
            </div>
          </div>
          <div className="finance-chart-card" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '10px' }}>Top Expenses</h3>
            <div style={{ flex: 1, minHeight: '150px' }}>
              <Bar data={barConfig.data} options={barConfig.options} />
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="finance-insights">
        <ul>
          <li><i className="fas fa-lightbulb" style={{ color: '#f59e0b' }}></i> {data.topInsight}</li>
          <li><i className="fas fa-chart-pie" style={{ color: '#3b82f6' }}></i> {data.categoryInsight}</li>
        </ul>
      </div>
    </div>
  );
}