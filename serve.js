const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8000;
const MIME_TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.woff': 'application/font-woff',
    '.ttf': 'application/font-ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'application/font-otf',
    '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    // Handle GET /list-html-files
    if (req.method === 'GET' && req.url === '/list-html-files') {
        const htmlDir = path.join(__dirname, 'quran_html');
        fs.readdir(htmlDir, (err, files) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Failed to read directory' }));
                return;
            }
            const htmlFiles = files.filter(f => f.endsWith('.html'));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(htmlFiles));
        });
        return;
    }

    // Handle POST /save-html/:filename
    if (req.method === 'POST' && req.url.startsWith('/save-html/')) {
        const fileName = req.url.replace('/save-html/', '');

        // Security check: only allow alphanumeric and .html in quran_html folder
        if (!/^[a-zA-Z0-9_]+\.html$/.test(fileName)) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Invalid filename');
            return;
        }

        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const filePath = path.join(__dirname, 'quran_html', fileName);
            fs.writeFile(filePath, body, 'utf8', (err) => {
                if (err) {
                    console.error('Error saving file:', err);
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    res.end('Internal Server Error');
                } else {
                    console.log(`Saved HTML ${fileName}`);
                    res.writeHead(200, { 'Content-Type': 'text/plain' });
                    res.end('HTML File saved successfully');
                }
            });
        });
        return;
    }

    // Handle POST /save/:filename (JSON)
    if (req.method === 'POST' && req.url.startsWith('/save/')) {
        const fileName = req.url.replace('/save/', '');

        // Security check: only allow alphanumeric and .json in quran_json folder
        if (!/^[a-zA-Z0-9_]+\.json$/.test(fileName)) {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Invalid filename');
            return;
        }

        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const filePath = path.join(__dirname, 'quran_json', fileName);
            fs.writeFile(filePath, body, 'utf8', (err) => {
                if (err) {
                    console.error('Error saving file:', err);
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    res.end('Internal Server Error');
                } else {
                    console.log(`Saved ${fileName}`);
                    res.writeHead(200, { 'Content-Type': 'text/plain' });
                    res.end('File saved successfully');
                }
            });
        });
        return;
    }

    // Handle GET (Serve Static Files)
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    let filePath = '.' + parsedUrl.pathname;
    if (filePath === './') {
        filePath = './tajweed_editor.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    let contentType = MIME_TYPES[extname] || 'application/octet-stream';

    // Add default charset for text types
    if (contentType.startsWith('text/') || contentType === 'application/json') {
        contentType += '; charset=utf-8';
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/plain' });
                res.end('404 Not Found');
            } else {
                res.writeHead(500);
                res.end('Sorry, check with the site admin for error: ' + error.code + ' ..\n');
            }
        } else {
            res.writeHead(200, {
                'Content-Type': contentType,
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0',
                'Surrogate-Control': 'no-store'
            });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
