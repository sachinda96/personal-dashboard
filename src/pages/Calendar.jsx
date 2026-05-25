import React from 'react';

export default function Calendar({ calendarUrl }) {
  return (
    <section className="section active">
      <div className="panel-top">
        <h2>Google Calendar</h2>
      </div>
      {calendarUrl ? (
        <div className="table-card" style={{ padding: 0, overflow: 'hidden', height: '75vh' }}>
          <iframe
            src={calendarUrl}
            style={{ border: 0, width: '100%', height: '100%', borderRadius: '8px' }}
            frameBorder="0"
            scrolling="no"
            title="Google Calendar"
          ></iframe>
        </div>
      ) : (
        <div className="table-card" style={{ padding: '30px', textAlign: 'center' }}>
          <h3 style={{ marginTop: 0 }}>Connect Your Google Calendar</h3>
          <p>It looks like you haven't connected a Google Calendar yet.</p>
          <div style={{ textAlign: 'left', display: 'inline-block', marginTop: '20px', backgroundColor: 'rgba(128,128,128,0.1)', border: '1px solid rgba(128,128,128,0.2)', padding: '20px', borderRadius: '8px' }}>
            <ol style={{ lineHeight: '1.8', margin: 0, paddingLeft: '20px' }}>
              <li>Open <strong>Google Calendar</strong> in your web browser.</li>
              <li>Click the <strong>Gear icon (⚙️)</strong> in the top right and select <strong>Settings</strong>.</li>
              <li>On the left menu, select the calendar you want to share.</li>
              <li>Scroll down to the <strong>Integrate calendar</strong> section.</li>
              <li>Find the <strong>Embed code</strong> box and copy <em>only</em> the URL inside the <code>src="..."</code> attribute.</li>
              <li>Go to the <strong>Settings</strong> page in this dashboard and paste the URL.</li>
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
