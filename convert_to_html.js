const fs = require('fs');
const path = require('path');

// Configuration
const JSON_DIR = path.join(__dirname, 'quran_json');
const HTML_DIR = path.join(__dirname, 'quran_html');

// Create HTML dir if not exists
if (!fs.existsSync(HTML_DIR)) {
    fs.mkdirSync(HTML_DIR);
}

// Rule to Color Mapping (Same as Editor)
const RULE_TO_COLOR = {
    'madd_lazim': 'c-red-dark',
    'madd_mushba': 'c-red-light',
    'madd_jaiz': 'c-orange',
    'madd_tabee': 'c-yellow',
    'ghunnah': 'c-green',
    'idgham_grey': 'c-grey',
    'qalqala': 'c-blue-light',
    'tafkhim': 'c-blue-dark',
    // Baker aliases
    'tafkim': 'c-blue-dark',
    'red2': 'c-orange',
    'red3': 'c-red-dark',
    'red4': 'c-red-light',
    'green': 'c-green',
    'lgray': 'c-grey',
    'lkalkala': 'c-blue-light'
};

// Hex Map for Inline Styles (The Fix)
const CLASS_TO_HEX = {
    'c-red-dark': '#ae035f',
    'c-red-light': '#df0479',
    'c-orange': '#eb7e08',
    'c-yellow': '#e8ac03',
    'c-green': '#059340',
    'c-grey': '#a8a8a6',
    'c-blue-light': '#00a0e3',
    'c-blue-dark': '#006b9a' // FIXED: Original Dark Blue
};

function getCls(it) {
    if (it.overrideColor && it.overrideColor !== 'plain') {
        return RULE_TO_COLOR[it.overrideColor] || it.overrideColor;
    }
    if (!it.overrideColor && it.tajweed) {
        return RULE_TO_COLOR[it.tajweed] || it.tajweed;
    }
    return null;
}

// Helper: Escape HTML
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Helper: Generate HTML Span
// FORCE INLINE STYLE FOR ALL CHARACTERS
function generateSpan(text, cls) {
    let color = '#000000'; // Default black for plain text
    if (cls && CLASS_TO_HEX[cls]) {
        color = CLASS_TO_HEX[cls];
    }
    // ALWAYS apply inline style to ensure visibility
    const style = ` style="color: ${color}"`;
    const clsAttr = cls ? ` class="${cls}"` : '';
    // FIXED: REMOVED onclick from inner span (Word container handles it)
    return `<span${clsAttr}${style}>${escapeHtml(text)}</span>`;
}

// Main Logic
function convertFile(filename) {
    const jsonPath = path.join(JSON_DIR, filename);
    const htmlPath = path.join(HTML_DIR, filename.replace('.json', '.html'));

    console.log(`Converting ${filename}...`);
    try {
        const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        let htmlOutput = '<div dir="rtl" class="quran-text">';

        // Grouping logic (adapted from editor)
        let buffer = [];
        let bufferIndices = [];

        data.forEach((rawItem, idx) => {
            // Normalize item properties (handle Char vs char, Tajweed vs tajweed)
            const item = {
                char: rawItem.Char || rawItem.char,
                tajweed: rawItem.Tajweed || rawItem.tajweed,
                overrideColor: rawItem.OverrideColor || rawItem.overrideColor
            };

            if (item.char === ' ' || item.char === '\n') {
                // RENDER WORD CONTAINER
                if (buffer.length > 0) {
                    htmlOutput += `<span class="word-span" onclick="editWord(this)">`;
                    // Span per character (Granular)
                    buffer.forEach((it, bIdx) => {
                        const localCls = getCls(it);
                        htmlOutput += generateSpan(it.char, localCls);
                    });
                    htmlOutput += `</span>`;
                }

                // Render Space/Newline
                htmlOutput += item.char === '\n' ? '<br/>' : ' ';

                buffer = [];
                bufferIndices = [];
            } else {
                buffer.push(item);
                bufferIndices.push(idx);
            }
        });

        // Flush remaining buffer
        if (buffer.length > 0) {
            htmlOutput += `<span class="word-span" onclick="editWord(this)">`;
            buffer.forEach((it) => {
                const localCls = getCls(it);
                htmlOutput += generateSpan(it.char, localCls);
            });
            htmlOutput += `</span>`;
        }

        htmlOutput += '</div>';

        // Write HTML
        fs.writeFileSync(htmlPath, htmlOutput);
        console.log(`Saved ${htmlPath}`);

    } catch (err) {
        console.error(`Error processing ${filename}:`, err);
    }
}

// Run for all files
fs.readdir(JSON_DIR, (err, files) => {
    if (err) throw err;
    files.forEach(file => {
        if (path.extname(file) === '.json') {
            convertFile(file);
        }
    });
    console.log("Conversion Complete!");
});
