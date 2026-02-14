const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(express.static('.')); // Serve static files from current directory

// Ensure directories exist
const JSON_NADI_DIR = path.join(__dirname, 'json_nadi');
if (!fs.existsSync(JSON_NADI_DIR)) fs.mkdirSync(JSON_NADI_DIR);

// API: Save Source JSON (The Project File)
app.post('/api/save-source', (req, res) => {
    const { filename, content } = req.body;
    if (!filename || !content) return res.status(400).send('Missing data');

    // Original location: quran_json/filename
    const filePath = path.join(__dirname, 'quran_json', filename);

    fs.writeFile(filePath, JSON.stringify(content, null, 2), 'utf8', (err) => {
        if (err) {
            console.error('Error saving source:', err);
            return res.status(500).send('Error saving source file');
        }
        console.log(`Saved Source: ${filename}`);
        res.send({ success: true, message: 'Source file saved!' });
    });
});

// API: Save Android JSON (The Export File)
app.post('/api/save-android', (req, res) => {
    const { filename, content } = req.body;
    if (!filename || !content) return res.status(400).send('Missing data');

    // Target location: json_nadi/filename
    const filePath = path.join(JSON_NADI_DIR, filename);

    fs.writeFile(filePath, JSON.stringify(content, null, 2), 'utf8', (err) => {
        if (err) {
            console.error('Error saving android:', err);
            return res.status(500).send('Error saving android file');
        }
        console.log(`Saved Android: ${filename} to json_nadi`);
        res.send({ success: true, message: 'Android file saved to json_nadi!' });
    });
});

// API: Save HTML (The View - For Live Editing Persistence)
app.post('/api/save-html', (req, res) => {
    const { filename, content } = req.body;
    if (!filename || !content) return res.status(400).send('Missing data');

    // Target location: quran_html/filename
    // Note: content is raw HTML string, not JSON
    const filePath = path.join(__dirname, 'quran_html', filename);

    fs.writeFile(filePath, content, 'utf8', (err) => {
        if (err) {
            console.error('Error saving HTML:', err);
            return res.status(500).send('Error saving HTML file');
        }
        console.log(`Saved HTML: ${filename}`);
        res.send({ success: true, message: 'HTML file updated!' });
    });
});

app.listen(PORT, () => {
    console.log(`\n--------------------------------------------`);
    console.log(` SERVER RUNNING ON http://localhost:${PORT}`);
    console.log(` SAVING ENABLED: Source -> /quran_json`);
    console.log(`                 Android -> /json_nadi`);
    console.log(`--------------------------------------------\n`);
});
