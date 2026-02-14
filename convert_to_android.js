const fs = require('fs');
const path = require('path');

// --- CONFIGURATION ---
const IN_DIR = path.join(__dirname, 'quran_json');
const OUT_DIR = path.join(__dirname, 'tajweed_v10_stable', 'android_json');

// Ensure Output Directory Exists
if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
}

// --- COLOR MAPS (Synced with convert_to_html.js) ---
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

// --- HELPER FUNCTIONS ---
function getHexColor(item) {
    // Normalize keys (handle case sensitivity just in case)
    const tajweed = item.Tajweed || item.tajweed;
    const override = item.OverrideColor || item.overrideColor;

    let cls = null;
    if (override && override !== 'plain') {
        cls = RULE_TO_COLOR[override] || override;
    } else if (tajweed) {
        cls = RULE_TO_COLOR[tajweed] || tajweed;
    }

    if (cls && CLASS_TO_HEX[cls]) {
        return CLASS_TO_HEX[cls];
    }
    return '#000000'; // Default Black
}

function processFile(filename) {
    const inputPath = path.join(IN_DIR, filename);
    const outputPath = path.join(OUT_DIR, filename);

    const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));

    let fullText = "";
    let spans = [];

    // State for span merging
    let currentStart = 0;
    let currentColor = '#000000';
    let isSpanActive = false;

    data.forEach((item) => {
        const char = item.Char || item.char;
        const hex = getHexColor(item);

        // Append text
        const startIndex = fullText.length;
        fullText += char;
        const endIndex = fullText.length;

        // Logic:
        // If color changes:
        // 1. Close current span (if valid and not black)
        // 2. Start new span (if not black)

        if (hex !== currentColor) {
            // Close previous span if active
            if (isSpanActive) {
                // Only add if color is NOT black (Optimization)
                if (currentColor !== '#000000') {
                    spans.push({
                        start: currentStart,
                        end: startIndex, // End of previous char
                        color: currentColor
                    });
                }
                isSpanActive = false;
            }

            // Start new span
            currentStart = startIndex;
            currentColor = hex;
            isSpanActive = true;
        }
    });

    // Close final span
    if (isSpanActive && currentColor !== '#000000') {
        spans.push({
            start: currentStart,
            end: fullText.length,
            color: currentColor
        });
    }

    // Write Output
    const outputJSON = {
        text: fullText,
        spans: spans
    };

    // Editor match: readable JSON
    fs.writeFileSync(outputPath, JSON.stringify(outputJSON, null, 2));
}

// --- MAIN ---
console.log("Starting Android JSON Conversion...");
const files = fs.readdirSync(IN_DIR).filter(f => f.endsWith('.json'));
let count = 0;

files.forEach(f => {
    processFile(f);
    count++;
    if (count % 50 === 0) process.stdout.write('.');
});

console.log(`\nSuccessfully converted ${count} files to Android JSON format.`);
console.log(`Output Directory: ${OUT_DIR}`);
