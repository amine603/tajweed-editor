const fs = require('fs');
const path = require('path');

// 1. Helper: Arabic Number Parsing
const arabicToLat = {
    '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4,
    '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9
};

function parseArabicNumber(str) {
    let res = '';
    for (let c of str) {
        if (arabicToLat[c] !== undefined) res += arabicToLat[c];
        else return null;
    }
    return parseInt(res);
}

const isArabicDigit = (c) => /[\u0660-\u0669]/.test(c);

// 2. Load Index
const indexFile = 'quran_index.json';
if (!fs.existsSync(indexFile)) {
    console.error("quran_index.json not found!");
    process.exit(1);
}
const quranIndex = JSON.parse(fs.readFileSync(indexFile, 'utf8'));

// 3. State
let finalIndex = [];
let g_Surah = 1;
let g_LastAyah = 0;
let g_TextBuffer = ""; // Persist across files
let g_NumberBuffer = "";

let g_CurrentLocation = { hizb: 1, thumn_id: "1-1", file: "hizb1_thumn1.json" };
let g_BufferEmpty = true;

console.log("Starting Search Index Generation (with Normalization)...");

// 4. Iterate (Sequentially)
quranIndex.forEach(hizb => {
    hizb.atman.forEach(thumn => {
        const filePath = path.join('quran_json', thumn.file);
        if (!fs.existsSync(filePath)) {
            console.warn(`Skipping missing file: ${filePath}`);
            return;
        }

        const tokens = JSON.parse(fs.readFileSync(filePath, 'utf8'));

        for (let i = 0; i < tokens.length; i++) {
            const t = tokens[i];
            const c = t.char;

            // If buffer was empty, mark this location as the start of the Ayah
            if (g_BufferEmpty && c.trim().length > 0 && !isArabicDigit(c)) {
                g_CurrentLocation = {
                    hizb: hizb.hizb_id,
                    thumn_id: thumn.thumn_id,
                    file: thumn.file
                };
                g_BufferEmpty = false;
            }

            if (isArabicDigit(c)) {
                g_NumberBuffer += c;

                // Look ahead
                let nextIsDigit = false;
                if (i + 1 < tokens.length) {
                    if (isArabicDigit(tokens[i + 1].char)) nextIsDigit = true;
                }

                if (!nextIsDigit) {
                    // End of Number
                    const ayahNum = parseArabicNumber(g_NumberBuffer);

                    if (ayahNum) {
                        // SURAH DETECTION
                        if (ayahNum === 1 && g_LastAyah > 0) {
                            g_Surah++;
                        }

                        const rawText = g_TextBuffer.trim();

                        // Normalize Text
                        // Remove \u064B-\u065F (Harakaat), \u0670 (Superscript Alef), \u0640 (Tatweel)
                        // \u06D6-\u06ED (Quranic Marks - stops, etc.)
                        const cleanText = rawText.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6]/g, '');

                        // Push to Index
                        finalIndex.push({
                            surah: g_Surah,
                            ayah: ayahNum,
                            text: rawText,
                            text_clean: cleanText,
                            hizb: g_CurrentLocation.hizb,
                            thumn_id: g_CurrentLocation.thumn_id,
                            file: g_CurrentLocation.file
                        });

                        g_LastAyah = ayahNum;
                        g_TextBuffer = "";
                        g_NumberBuffer = "";
                        g_BufferEmpty = true;
                    }
                }
            } else {
                // Not a digit
                if (c === '\n') g_TextBuffer += ' ';
                else g_TextBuffer += c;
            }
        }
    });
});

// 5. Output
const outputPath = path.join('tajweed_v10_stable', 'quran_search_index.json');
fs.writeFileSync(outputPath, JSON.stringify(finalIndex, null, 2), 'utf8');
console.log(`\nSuccess! Generated index with ${finalIndex.length} Ayahs.`);
console.log(`Last Surah: ${g_Surah}, Last Ayah: ${g_LastAyah}`);
console.log(`Output saved to: ${outputPath}`);
