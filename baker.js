const fs = require('fs');
const path = require('path');

// --- CONSTANTS ---
const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const SUKUN = '\u0652';
const SUKUN_ALT = '\u06E1';
const SHADDA = '\u0651';

const SAD = 'ص';
const DAD = 'ض';
const THA = 'ظ';
const LAM = 'ل';
const RA = 'ر';
const YA = 'ي';

const EMPHATIC_PRE_CHARS = [SAD, DAD, THA];

// Load Data directly from rahik.json (Source of Truth)
console.log("Loading rahik.json...");
const QURAN_DATA = JSON.parse(fs.readFileSync('rahik.json', 'utf8'));

// Load Tajweed Engine
console.log("Loading Tajweed Engine...");
const tajweedContent = fs.readFileSync('tajweed_original.js', 'utf8');
const globalScope = {};
global.window = {};
eval(tajweedContent.replace('class TajweedService', 'global.TajweedService = class TajweedService'));

const service = new global.TajweedService();

console.log(`Loaded ${QURAN_DATA.length} hizbs from rahik.json.`);

const outDir = path.join(__dirname, 'quran_json');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir);
}

// All Hizbs Index
const index = [];

// DUPLICATE BASMALA TO REMOVE
// This specific string was found duplicating the Warsh one in rahik.json
// We will look for this exact string and remove it.
// The string found in rahik.json was: "بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ"
// It often appears after "\n"
const DUPLICATE_BASMALA = "بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ";

function cleanText(text) {
    if (!text) return "";
    // Remove the specific duplicate line
    // We replace it with nothing.
    // We use a global replace just in case, though it should be once per Surah start.
    return text.split(DUPLICATE_BASMALA).join('').trim();
}

QURAN_DATA.forEach(hizb => {
    // Create Index Entry
    const hizbEntry = {
        hizb_id: hizb.hizb_id,
        hizb_name: hizb.hizb_name,
        atman: []
    };

    hizb.atman.forEach(thumn => {
        const id = `hizb${hizb.hizb_id}_thumn${thumn.thumn_index}`;
        const filename = `${id}.json`;

        // 0. Clean Text
        const cleanedText = cleanText(thumn.text);

        // 1. Basic Analysis
        let analysis = service.applyTajweed(cleanedText);

        // 2. Apply Warsh Overrides
        analysis = applyWarshRules(analysis);

        // Save JSON
        const filePath = path.join(outDir, filename);
        fs.writeFileSync(filePath, JSON.stringify(analysis));

        hizbEntry.atman.push({
            thumn_id: thumn.thumn_id,
            thumn_index: thumn.thumn_index,
            thumn_title: thumn.thumn_title,
            id: id,
            file: filename
        });
    });
    index.push(hizbEntry);
    process.stdout.write('.');
});

// Update Index File
// Note: We use the index we just built, which mirrors rahik.json structure
fs.writeFileSync('quran_index.json', JSON.stringify(index, null, 2));
console.log('\nDone! Generated quran_json and quran_index.json');


// --- WARSH LOGIC ---
function applyWarshRules(data) {
    // Pass 1: Taghlidh Lam
    for (let i = 0; i < data.length; i++) {
        if (data[i].char === LAM) {
            // Check if it has Fatha (next char is Fatha?)
            if (i + 1 < data.length && data[i + 1].char === FATHA) {
                // Check Previous Letter
                let prevIdx = getPrevLetterIdx(data, i);
                if (prevIdx !== -1) {
                    const prevChar = data[prevIdx].char;
                    if (EMPHATIC_PRE_CHARS.includes(prevChar)) {
                        // Check diacritic of emphatic
                        let diacriticIdx = prevIdx + 1;
                        let prevDiacritic = (diacriticIdx < i) ? data[diacriticIdx].char : null;

                        // Handle Shadda: If Shadda, move to next char for vowel
                        if (prevDiacritic === SHADDA) {
                            diacriticIdx++;
                            prevDiacritic = (diacriticIdx < i) ? data[diacriticIdx].char : null;
                        }

                        // Condition: Emphatic has Fatha OR Sukun (or no vowel?)
                        const isFathaOrSukun = (prevDiacritic === FATHA || prevDiacritic === SUKUN || prevDiacritic === SUKUN_ALT || prevDiacritic === null);

                        if (isFathaOrSukun) {
                            // APPLY TAGHLIDH
                            data[i].tajweed = 'tafkim'; // Lam
                            data[i + 1].tajweed = 'tafkim'; // Fatha
                        }
                    }
                }
            }
        }

        // --- 2. Tarqiq Ra (Thin Ra) ---
        if (data[i].char === RA) {
            let prevIdx = getPrevLetterIdx(data, i);
            if (prevIdx !== -1) {
                const prevChar = data[prevIdx].char;
                const prevDiacriticIdx = prevIdx + 1;
                const prevDiacritic = (prevDiacriticIdx < i) ? data[prevDiacriticIdx].char : null;

                let isTarqiq = false;

                // Case A: Ya Sakin before Ra
                if (prevChar === YA) {
                    if (prevDiacritic === SUKUN || prevDiacritic === SUKUN_ALT || prevDiacritic === null) {
                        isTarqiq = true;
                    }
                }

                // Case B: Kasra before Ra
                if (prevDiacritic === KASRA) {
                    isTarqiq = true;
                }

                // Case C: Kasra encoded (barrier)
                if (prevDiacritic === SUKUN || prevDiacritic === SUKUN_ALT) {
                    let prePrevIdx = getPrevLetterIdx(data, prevIdx);
                    if (prePrevIdx !== -1) {
                        const prePrevDiacriticIdx = prePrevIdx + 1;
                        const prePrevDiacritic = (prePrevDiacriticIdx < prevIdx) ? data[prePrevDiacriticIdx].char : null;
                        if (prePrevDiacritic === KASRA) isTarqiq = true;
                    }
                }

                if (isTarqiq) {
                    data[i].tajweed = null;
                    if (i + 1 < data.length) data[i + 1].tajweed = null;
                }
            }
        }
    }
    return data;
}

function getPrevLetterIdx(data, currentIdx) {
    for (let j = currentIdx - 1; j >= 0; j--) {
        const c = data[j].char.charCodeAt(0);
        // Arabic Letters Range roughly 0621-064A
        if (c >= 0x0621 && c <= 0x064A) return j;
    }
    return -1;
}
