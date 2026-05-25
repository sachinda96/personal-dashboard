(async () => {
  try {
    const payload = {
      user_name: 'Test User',
      email: 'test@example.com',
      theme: 'light',
      wallpaper: 'https://example.com/image.jpg'
    };

    const post = await fetch('http://localhost:4000/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    console.log('POST status', post.status);
    const get = await fetch('http://localhost:4000/api/settings');
    const data = await get.json();
    console.log('GET result:', JSON.stringify(data));
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
