import React from 'react';

export default function Settings({ settings, onChange, onSave, saving }) {
  const isCustom = typeof settings.wallpaper === 'string' && (settings.wallpaper.startsWith('http') || settings.wallpaper.startsWith('data:'));
  const selected = isCustom ? 'custom' : (settings.wallpaper || 'wallpaper-1');

  return (
    <section className="section active">
      <div className="panel-top"><h2>Settings</h2></div>
      <div className="settings-card">
        <label>Name<input type="text" value={settings.user_name || ''} onChange={(e) => onChange('user_name', e.target.value)} placeholder="Your name" /></label>
        <label>Email<input type="email" value={settings.email || ''} onChange={(e) => onChange('email', e.target.value)} placeholder="you@example.com" /></label>
        <label>Theme<select value={settings.theme || 'dark'} onChange={(e) => onChange('theme', e.target.value)}><option value="dark">Dark</option><option value="light">Light</option></select></label>

        <label>Wallpaper
          <select value={selected} onChange={(e) => {
            const v = e.target.value;
            if (v === 'custom') {
              onChange('wallpaper', isCustom ? settings.wallpaper : '');
            } else {
              onChange('wallpaper', v);
            }
          }}>
            <option value="wallpaper-1">Midnight Waves</option>
            <option value="wallpaper-2">Urban Granite</option>
            <option value="wallpaper-3">Soft Tech</option>
            <option value="custom">Custom (URL)</option>
          </select>
        </label>

        {selected === 'custom' ? (
          <label>Custom Image URL
            <input type="url" placeholder="https://..." value={isCustom ? settings.wallpaper : ''} onChange={(e) => onChange('wallpaper', e.target.value)} />
          </label>
        ) : null}

        <label>Google Calendar Embed URL
          <input type="url" value={settings.calendar_url || ''} onChange={(e) => onChange('calendar_url', e.target.value)} placeholder="https://calendar.google.com/calendar/embed?src=..." />
        </label>

        <label>Currency
          <select value={settings.currency || 'USD'} onChange={(e) => onChange('currency', e.target.value)}>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="INR">INR (₹)</option>
            <option value="LKR">LKR (Rs)</option>
            <option value="AUD">AUD (A$)</option>
            <option value="CAD">CAD (C$)</option>
            <option value="SEK">SEK (kr)</option>
          </select>
        </label>

        <button className="btn btn-primary" onClick={onSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </section>
  );
}
