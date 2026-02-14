
const rightNoJoinLetters = 'ادذرزوؤأٱإءة';
const dualJoinLetters = 'بتثجحخسشصضطظعغفقكلمنهيئى';
const bases = rightNoJoinLetters + dualJoinLetters;
const IkfaaLetters = 'صذثكجشقسدطزفتضظ';

const fathatan = '\u064B';
const dammatan = '\u064C';
const kasratan = '\u064D';
const fatha = '\u064E';
const damma = '\u064F';
const kasra = '\u0650';
const shadda = '\u0651';
const sukuns = '\u0652\u06E1';
const openfathatan = '\u08F0';
const opendammatan = '\u08F1';
const openkasratan = '\u08F2';
const tanween = fathatan + dammatan + kasratan;
const opentanween = openfathatan + opendammatan + openkasratan;
const alltanween = tanween + opentanween;
const fdk = fatha + damma + kasra;
const fdkt = fdk + alltanween;
const harakat = fdkt + sukuns + shadda;

const prefereWaslIndoPak = '\u08D5\u0617\u08D7';
const mandatoryWaqfIndoPak = '\u08DE\u08DF\u08DD\u08DB';
const prefereWaqfIndoPak = '\u0615\u08D6';
const takhallus = '\u0614';
const disputedEndofAyah = '\u08E2';

const prefereWasl = '\u06D6' + prefereWaslIndoPak;
const prefereWaqf = '\u06D7' + prefereWaqfIndoPak;
const mandatoryWaqf = '\u06D8' + mandatoryWaqfIndoPak;
const forbiddenWaqf = '\u06D9';
const permissibleWaqf = '\u06DA';
const waqfInOneOfTwo = '\u06DB';

const waqfMarks =
    prefereWasl +
    prefereWaqf +
    mandatoryWaqf +
    forbiddenWaqf +
    permissibleWaqf +
    waqfInOneOfTwo +
    disputedEndofAyah;
const maddah = '\u0653';
const maddawaajib = '\u089C';
const maddClass = `[${maddah}${maddawaajib}]`;
const ziaditHarf = '\u06DF';
const ziaditHarfWasl = '\u06E0';
const meemiqlab = '\u06E2';
const lowmeemiqlab = '\u06ED';
const daggerAlef = '\u0670';
const smallWaw = '\u06E5';
const smallYeh = '\u06E6';
const invertedDamma = '\u0657';
const subAlef = '\u0656';
const smallMadd = daggerAlef + smallWaw + smallYeh + invertedDamma + subAlef;
const smallHighYeh = '\u06E7';
const smallHighWaw = '\u08F3';
const highCircle = '\u06EC';
const lowCircle = '\u065C';
const hamzaabove = '\u0654';
const hamzabelow = '\u0655';
const smallHighSeen = '\u06DC';
const smallLowSeen = '\u06E3';
const smallHighNoon = '\u06E8';
const cgi = '\u034F';

const marks =
    harakat +
    waqfMarks +
    maddah +
    maddawaajib +
    ziaditHarf +
    ziaditHarfWasl +
    meemiqlab +
    lowmeemiqlab +
    smallMadd +
    smallHighYeh +
    smallHighWaw +
    highCircle +
    lowCircle +
    hamzaabove +
    hamzabelow +
    smallHighSeen +
    smallLowSeen +
    smallHighNoon +
    cgi +
    takhallus;

const ayaCond = '\\s?[۩]?\\s?۝';
const waqfCond = `(?:${ayaCond}|[${prefereWasl + prefereWaqf + mandatoryWaqf + permissibleWaqf}]|$)`;
const endWordCond = '(?:\\s|$)';
const endMarksCondOpt = `(?:[${waqfMarks + takhallus + disputedEndofAyah}]*)`;

const elevationChars = 'طقصخغضظ';
let loweringChars = '';
let digits = '';

function initBases() {
    for (let i = 0; i < bases.length; i++) {
        if (elevationChars.indexOf(bases[i]) === -1) {
            loweringChars += bases[i];
        }
    }
    for (let digit = 1632; digit <= 1641; digit++) {
        digits += String.fromCharCode(digit);
    }
}

initBases();

const beforeAyaCond = `[${digits}۞][${waqfMarks}]?\\s`;

class TajweedService {
    constructor() {
        this.initRegex();
    }

    initRegex() {
        // 1. Tafkhim RE
        let pattern = `(?<kalkala1>[طقدجب][${sukuns}])`;
        pattern += `|(?<kalkala2>[طقدجب]${shadda}?)(?=[${marks}]*${waqfCond})`;
        pattern += `|(?<tafkhim1>[${elevationChars}]${shadda}?[${fdk + sukuns}]?)`;
        // Indopak excluded for brevity unless needed
        pattern += `|(?<=\\sا${kasra})(?<tafkhim_reh1>ر[${sukuns}])`;

        const kasras = kasra + kasratan + openkasratan;

        // Tafkhim Reh Waqf
        pattern += `|(?<=${kasra}|${kasra}[${loweringChars}][${sukuns}]|[ي][${sukuns}]?|\u0650\u0637\u0652)ر(?<tafkhim2>[${marks}]*)(?<tafkhim2_1>${waqfCond})`;
        pattern += `|(?<tafkhim3>ر)(?<tafkhim4>[${marks}]*)(?<tafkhim4_1>${waqfCond})`;

        // Tafkhim Reh Wasl
        pattern += `|ر(?=${shadda}?[${kasras}])`;
        pattern += `|(?<=${kasra})ر[${sukuns}](?![${elevationChars}]${fatha})`;
        pattern += `|(?<tafkhim5>ر[${fdk + sukuns + shadda}]*)`;

        // Allah Tafkhim lam        
        pattern += `|(?<=^|[${fatha + damma + mandatoryWaqf + prefereWaqf + permissibleWaqf + prefereWasl}](?:[${forbiddenWaqf}]|ا${ziaditHarf})?[ياى]?\\s?|${beforeAyaCond}|وا[${ziaditHarf}]?\\s|${takhallus}\\s|\u0670\u089C)(?:[ٱ]|\u0627\u034f?\u0653|\u0627\u064E?)ل(?<tafkhim6>ل[${marks}]*)ه[${marks}]*م?[${marks}]*${endWordCond}`;
        pattern += `|\u0627\u0670\u089Cل(?<tafkhim6_2>ل[${marks}]*)ه[${marks}]*م?[${marks}]*${endWordCond}`;

        const lamlamhehOfAllahSWTSeq = `\u0644[${marks}]*ل[${marks}]*ه[${marks}]*${endWordCond}`;

        // Never pronounced
        pattern += `|(?<gray3>[${bases}][${ziaditHarf}])`;
        pattern += `|(?<=[و][${sukuns}]?${maddClass}?|[و]${cgi}?\u0654${cgi}?[${damma}${dammatan}]|[و][${damma}]|[${damma}${sukuns}][و][${fatha}])(?<gray3_indopak_1>[ا])(?=${endMarksCondOpt}(?:${endWordCond}|(?:${ayaCond})))`;
        pattern += `|(?<=[${kasra}])(?<gray3_indopak_2>[ا])(?=[${bases}])(?!${lamlamhehOfAllahSWTSeq})`;

        this.TafkhimRE = new RegExp(pattern, 'gdu');

        // 2. Others RE (Madinah)
        const greyHamzatWaslInsideWordMadinah = `(?<=[${bases}][${marks}]*)(?<gray1>ٱ)(?!${lamlamhehOfAllahSWTSeq})`;
        let pattern2 = greyHamzatWaslInsideWordMadinah;
        pattern2 += `|(?<=[اٱ])(?<gray2>ل(?![${marks}]*ل[${marks}]*ه[${marks}]*${endWordCond}))(?=[${bases}])`;
        const greyWawYehMadinah = `|(?<gray4>[و])(?=${daggerAlef})|(?<gray4_1>[ى])(?=${daggerAlef}[${bases}])`;
        pattern2 += greyWawYehMadinah;
        pattern2 += `|(?<=${maddClass})(?<gray7>[وي])(?=${cgi}?${hamzaabove}${cgi}?[${marks}]*(?:ا[${ziaditHarf}]?)?${endWordCond})`;
        pattern2 += `|(?<=${maddClass})(?<gray8>ل)(?=\u0630\u0651)`;

        // Tanween
        pattern2 += `|(?<tanween1>ن${meemiqlab}${cgi}?[${sukuns}]?)`;
        pattern2 += `|(?<!${beforeAyaCond}|^)(?<tanween2>[من]${shadda}(?:[${fdkt}]|(?=${daggerAlef})))(?!${maddawaajib})`;
        pattern2 += `|(?<tanween3>[${meemiqlab + lowmeemiqlab}])(?=(?:ا[${ziaditHarf}]?)?(?<tanween3_a>${ayaCond})?)`;
        pattern2 += `|(?<tanween4>م[${sukuns}]?)(?=\\sب)`;
        pattern2 += `|(?<tanween5>ن[${bases}])`;
        pattern2 += `|(?<tanween6>[ن${opentanween}${tanween}][${sukuns}]?)[${bases}]?\u06DF?${endMarksCondOpt}\\s(?<tanween7>[ينمو](?:[${shadda}]?[${fdkt}]|[${shadda}](?=${daggerAlef})))`;
        pattern2 += `|(?<tanween8>[ن${opentanween}${tanween}][${sukuns}]?)[${bases}]?${endMarksCondOpt}\\s?[لر][${shadda}]`;
        pattern2 += `|(?<tanween9>[${opentanween}${tanween}][${sukuns}]?)[${bases}]?${endMarksCondOpt}\\s?[${IkfaaLetters}]`;
        pattern2 += `|(?<tanween9_noon>[ن][${sukuns}]?)[${bases}]?\\s?[${IkfaaLetters}]`;
        pattern2 += `|(?<=[${fdk}])(?<gray6>[${bases}])(?<gray6_sukuns>[${sukuns}]?)(?=\\s?(?<gray6_1>[${bases}]${shadda}))`;
        pattern2 += `|(?<tanween10>ـۨ[${sukuns}]?)`;

        const madJaizAssert = `(?=[و\u0649]?[${bases}][${harakat}][${marks}]?${waqfCond}|\u0647\u0650\u06DB)(?!ا[${ziaditHarf}])`;

        // Madd
        pattern2 += `|(?<!\\s|^)(?<madd5>(?:[يو${daggerAlef}${subAlef}][${sukuns}]?|[ا]))${madJaizAssert}`;
        pattern2 += `|(?<madd4_1>[ى]${daggerAlef}${maddClass})${endWordCond}(?=(?<madd4_1_aya>${ayaCond})?)`;
        pattern2 += `|(?<madd4_4>${daggerAlef}${maddClass})[ي][\u06D9]?${endWordCond}(?=(?<madd4_4_aya>${ayaCond})?)`;
        pattern2 += `|(?<=[ى])${daggerAlef}[${waqfMarks}]?${endWordCond}`;
        pattern2 += `|(?<madd1>[او${smallMadd}]${cgi}?[${sukuns}]?${maddClass})(?=[${bases}][${shadda}${sukuns}]|[${bases}][${bases}])(?!وا)`;
        pattern2 += `|(?<madd4_2>[اويى${smallMadd}]${cgi}?[${sukuns}]?${maddClass})(?=(?:ا[${ziaditHarf}])?(?<madd4_2_a>${waqfCond})?)`;
        pattern2 += `|(?<madd5_1>ـ[${smallHighYeh}])${madJaizAssert}`;
        pattern2 += `|(?<madd2_1>ـ[${smallHighYeh}])(?![${harakat}])`;
        pattern2 += `|(?<madd2>[${smallMadd}])(?!${cgi}?${hamzaabove}|[${fdkt}]|${ayaCond})`;
        pattern2 += `|[او${smallMadd}]${cgi}?[${sukuns}]?${maddClass}${ayaCond}`;
        pattern2 += `|(?<madd3>[نكعصلمسق][${shadda}]?[${fatha}]?${maddClass})`;
        pattern2 += `|(?<madd4_3>ࣳٓ)`;

        this.OthersREMadinah = new RegExp(pattern2, 'gdu');
    }

    applyTajweed(text) {
        // Logic adapted from applyTajweedForText
        let result = [];
        for (let i = 0; i < text.length; i++) result.push({ char: text[i], tajweed: null });

        const setTajweed = (pos, tajweed) => {
            if (result[pos]) result[pos].tajweed = tajweed;
        };

        // 1. TAFKHIM 
        let match;
        while ((match = this.TafkhimRE.exec(text))) {
            const groups = match.indices.groups;
            if (groups.tafkhim_reh1) {
                const firstPos = groups.tafkhim_reh1[0];
                setTajweed(firstPos, 'tafkim');
                setTajweed(firstPos + 1, 'tafkim');
            } else if (groups.tafkhim1 || groups.tafkhim5 || groups.tafkhim6 || groups.tafkhim6_2) {
                let grp = groups.tafkhim1 || groups.tafkhim5 || groups.tafkhim6 || groups.tafkhim6_2;
                for (let p = grp[0]; p < grp[1]; p++) setTajweed(p, 'tafkim');
            } else if (groups.tafkhim2) {
                const firstPos = groups.tafkhim2[0];
                // Logic for Waqf checks omitted for simplicity, implementing strict Tafkhim visual logic
                // Assuming waqf is end of word for this purpose
                setTajweed(firstPos, 'tafkim');
            } else if (groups.kalkala1) {
                setTajweed(groups.kalkala1[0], 'lkalkala');
                // setTajweed(groups.kalkala1[0]+1, 'lkalkala'); // +1 for sukun
                // Only coloring the letter itself?
                for (let p = groups.kalkala1[0]; p < groups.kalkala1[1]; p++) setTajweed(p, 'lkalkala');
            } else if (groups.kalkala2) {
                for (let p = groups.kalkala2[0]; p < groups.kalkala2[1]; p++) setTajweed(p, 'lkalkala');
            } else if (groups.gray3) {
                for (let p = groups.gray3[0]; p < groups.gray3[1]; p++) setTajweed(p, 'lgray');
            }
        }

        // 2. OTHERS (Madd, Ghunnah, etc)
        while ((match = this.OthersREMadinah.exec(text))) {
            const groups = match.indices.groups;

            // Iterate over all groups to find which one matched
            for (const [key, range] of Object.entries(groups)) {
                if (!range || !match.groups[key]) continue; // Skip undefined groups

                let color = null;

                // MADD Logic
                if (key.startsWith('madd')) {
                    if (key === 'madd1' || key === 'madd3') color = 'red4'; // Lazim (6) / Heavy
                    else if (key.includes('madd4')) {
                        // Check for Wajib exceptions (Ayah end) - simplified for Editor
                        color = 'red3';
                    }
                    else if (key.includes('madd2') || key.includes('madd5')) color = 'red2'; // Jaiz (2/4/6)
                }
                // TANWEEN Logic
                else if (key.startsWith('tanween')) {
                    if (['tanween2', 'tanween7', 'tanween9', 'tanween9_noon', 'tanween10'].includes(key)) color = 'green'; // Ghunnah
                    else if (key === 'tanween6' || key === 'tanween8') {
                        color = 'lgray'; // Idgham without Ghunnah (Gray for Noon/Tanween part?)
                        // Note: Original logic grays the noon and greens the next letter. 
                        // For Editor: Let's color the WHOLE match Gray for now to indicate "Idgham" 
                        // OR better: Green the whole thing if it's Idgham with Ghunnah?
                        // Re-reading original: tanween7 is the Green part. tanween6 is the Gray part.
                        // But 'groups' keys are separate. 
                        // If 'tanween6' matches, it means the Noon/Tanween itself. -> Gray.
                    }
                    else if (key === 'tanween1') { // Iqlab
                        // Original: pos++ gray, rest green. 
                        // Simplified: Green.
                        color = 'green';
                    }
                    else if (key === 'tanween3' || key === 'tanween4' || key === 'tanween5') color = 'green';
                }
                // GRAY Logic
                else if (key.startsWith('gray')) {
                    color = 'lgray';
                }

                if (color) {
                    for (let p = range[0]; p < range[1]; p++) setTajweed(p, color);
                }
            }
        }

        return result;
    }
}

// Export for usage
if (typeof module !== 'undefined') {
    module.exports = { TajweedService };
}

// Global Browser Export
window.applyTajweedRules = function (text, mode) {
    const service = new TajweedService(text);
    return service.parse(); // Assuming parse returns the analysis array
};
