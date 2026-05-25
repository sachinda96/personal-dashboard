import React from 'react';

export default function Finances({ finances, onNew, onEdit, onDelete, currency = 'USD' }) {
  const incomeList = finances.filter(entry => entry.type === 'income');
  const expenseList = finances.filter(entry => entry.type === 'expense');

  const getCurrencySymbol = (code) => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', LKR: 'Rs ', AUD: 'A$', CAD: 'C$', SEK: 'kr ' };
    return symbols[code] || '$';
  };
  const sym = getCurrencySymbol(currency);

  const renderTable = (entries, title) => (
    <div className="table-card" style={{ marginBottom: '20px' }}>
      <h3 style={{ marginTop: 0, marginBottom: '15px' }}>&nbsp;&nbsp; {title}</h3>
      <table>
        <thead><tr><th>Title</th><th>Amount</th><th>Date</th><th>Category</th><th>Actions</th></tr></thead>
        <tbody>
          {entries.length > 0 ? entries.map((entry) => (
            <tr key={entry.id}>
              <td>{entry.title}</td>
              <td style={{ color: entry.type === 'income' ? '#4caf50' : '#ff4d4d', fontWeight: 'bold' }}>
                {sym}{Number(entry.amount).toFixed(2)}
              </td>
              <td>{entry.date || '—'}</td>
              <td>{entry.category || '—'}</td>
              <td>
                <button className="btn btn-secondary" onClick={() => onEdit(entry)}><i className="fas fa-edit"></i> Edit</button>
                <button className="btn btn-secondary" onClick={() => onDelete(entry.id)}><i className="fas fa-trash"></i> Delete</button>
              </td>
            </tr>
          )) : (
            <tr><td colSpan="5" style={{ textAlign: 'center', opacity: 0.7 }}>No {title.toLowerCase()} found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <section className="section active">
      <div className="panel-top">
        <h2>Manage Income / Expenses</h2>
        <button className="btn btn-primary" onClick={onNew}>New Entry</button>
      </div>
      {renderTable(incomeList, 'Income')}
      {renderTable(expenseList, 'Expenses')}
    </section>
  );
}
