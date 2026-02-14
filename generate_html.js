const fs = require('fs');
const path = require('path');

// Color mapping: Tajweed rule -> hex color (Updated with User's Exact Colors)
const RULE_TO_HEX = {
    // Red Dark (#ae035f)
    'madd_lazim': '#ae035f',
    'red3': '#ae035f',
    'c-red-dark': '#ae035f',

    // Red Light (#df0479)
    'madd_mushba': '#df0479',
    'red4': '#df0479',
    'c-red-light': '#df0479',

    // Orange (#eb7e08)
    'madd_jaiz': '#eb7e08',
    'red2': '#eb7e08',
    'c-orange': '#eb7e08',

    // Yellow (#e8ac03)
    'madd_tabee': '#e8ac03',
    'c-yellow': '#e8ac03',

    // Green (#059340)
    'ghunnah': '#059340',
    'green': '#059340',
    'c-green': '#059340',

    // Grey (#a8a8a6)
    'idgham_grey': '#a8a8a6',
    'lgray': '#a8a8a6',
    'c-grey': '#a8a8a6',

    // Blue Dark (#006b9a)
    'tafkhim': '#006b9a',
    'tafkim': '#006b9a',
    'c-blue-dark': '#006b9a',

    // Blue Light (#00a0e3)
    'qalqala': '#00a0e3',
    'lkalkala': '#00a0e3',
    'c-blue-light': '#00a0e3'
};

const DEFAULT_COLOR = '#000000';

function getColor(item) {
    const override = item.OverrideColor || item.overrideColor;
    const tajweed = item.Tajweed || item.tajweed;

    // 1. Manual override takes priority
    if (override && override !== 'plain') {
        return RULE_TO_HEX[override] || override;
    }

    // 2. Tajweed rule
    if (!override && tajweed) {
        return RULE_TO_HEX[tajweed] || DEFAULT_COLOR;
    }

    return DEFAULT_COLOR;
}

const jsonDir = path.join(__dirname, 'quran_json');
const htmlDir = path.join(__dirname, 'quran_html');

// Ensure output dir exists
if (!fs.existsSync(htmlDir)) fs.mkdirSync(htmlDir);

// Get only hizb files
const jsonFiles = fs.readdirSync(jsonDir).filter(f => f.startsWith('hizb') && f.endsWith('.json'));

console.log(`Found ${jsonFiles.length} JSON files to convert...`);

let count = 0;
for (const file of jsonFiles) {
    const jsonPath = path.join(jsonDir, file);
    const htmlFile = file.replace('.json', '.html');
    const htmlPath = path.join(htmlDir, htmlFile);

    const rawData = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    // Head and Start of Body
    // Using simple array join check allows us to control newlines easily
    let finalHtml = "";
    finalHtml += '<meta charset="utf-8">';
    // Removed Fallback import just to be clean for testing
    finalHtml += '<style>.word { cursor: pointer; display: inline-block; white-space: nowrap; } .word:hover { background-color: #f0f0f0; }</style>';

    // EDITOR FONT: DigitalKhattMadina (Visual comfort only)
    finalHtml += '<div dir="rtl" class="quran-text" style="font-size: 30px; line-height: 2.0; font-family: \'DigitalKhattMadina\';">';

    let currentWord = [];

    for (const item of rawData) {
        const char = item.Char || item.char;

        // Check for space or newline
        if (char === ' ' || char === '\n') {
            // Flush current word
            if (currentWord.length > 0) {
                // Word span
                finalHtml += `<span class="word" onclick="editWord(this)">${currentWord.join('')}</span>`;
                currentWord = [];
            }

            // Treat newline as spaces (just append, don't use <br>)
            finalHtml += '<span> </span>';
        } else {
            const color = getColor(item);
            // Compact inner span
            currentWord.push(`<span style="color: ${color}">${char}</span>`);
        }
    }

    // Flush remaining
    if (currentWord.length > 0) {
        finalHtml += `<span class="word" onclick="editWord(this)">${currentWord.join('')}</span>`;
    }

    finalHtml += '</div>';

    fs.writeFileSync(htmlPath, finalHtml, 'utf-8');
    count++;
}

console.log(`Done! Generated ${count} HTML files in quran_html/`);
