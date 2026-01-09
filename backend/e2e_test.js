const http = require('http');

function request(options, body=null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data='';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

(async () => {
  try {
    const health = await request({ hostname: 'localhost', port: 5000, path: '/api/health', method: 'GET' });
    console.log('HEALTH', health);

    const registerBody = JSON.stringify({ name: 'E2E Test', email: 'copilot.e2e+1@example.com', password: 'Password123!', role: 'tenant' });
    const reg = await request({ hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(registerBody) } }, registerBody);
    console.log('REGISTER', reg);

    const loginBody = JSON.stringify({ email: 'copilot.e2e+1@example.com', password: 'Password123!' });
    const login = await request({ hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(loginBody) } }, loginBody);
    console.log('LOGIN', login);
  } catch (err) {
    console.error('ERROR', err.message || err);
    process.exitCode = 1;
  }
})();
