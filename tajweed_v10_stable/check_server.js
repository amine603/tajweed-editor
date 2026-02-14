const http = require('http');

console.log("Checking connection to http://localhost:3000...");

const req = http.request({
    hostname: 'localhost',
    port: 3000,
    path: '/',
    method: 'GET'
}, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    console.log('Server is reachable!');
    process.exit(0);
});

req.on('error', (e) => {
    console.error(`PROBLEM: ${e.message}`);
    console.log("Server is likely NOT running or blocked.");
    process.exit(1);
});

req.end();
