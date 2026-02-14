const fs = require('fs');

try {
    const rawData = fs.readFileSync('quran_index.json', 'utf8');
    // Just wrap it in a variable assignment
    const jsContent = `window.quranIndex = ${rawData};`;
    fs.writeFileSync('quran_data.js', jsContent);
    console.log('Successfully created quran_data.js');
} catch (error) {
    console.error('Error converting index:', error);
}
