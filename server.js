const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8000;

const MIME_TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // Parse URL to ignore query string (e.g. ?t=123)
    const parsedUrl = url.parse(req.url);
    let pathname = parsedUrl.pathname;

    // Decode URI components (e.g. %20 -> space)
    try {
        pathname = decodeURIComponent(pathname);
    } catch (e) {
        console.error('URI Decode Error:', e);
        res.writeHead(400);
        res.end('Bad Request');
        return;
    }

    let filePath = '.' + pathname;
    if (filePath === './') {
        filePath = './tajweed_editor.html';
    }

    const extname = path.extname(filePath);
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    console.log(`Request: ${req.url} -> Path: ${filePath}`);

    fs.readFile(filePath, (error, content) => {
        if (error) {
            console.error(`Error serving ${filePath}:`, error.code);
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end(`File not found: ${filePath}`);
            } else {
                res.writeHead(500);
                res.end('Server Error: ' + error.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log('Press Ctrl+C to stop');
});
