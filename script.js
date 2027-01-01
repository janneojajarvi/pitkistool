window.harpLibrary = [];
window.currentOctave = 0;
window.currentTranspose = 0;
// Sallitut sävelet D-pitkähuilulle
var harmonicOpen = [0, 7, 12, 16, 19, 22, 24];
var harmonicClosed = [4, 10, 14, 18, 21, 23];
var harmonicHalf = [6, 11, 15];

// Yhdistetty lista analyysiä varten
var allowedD = [...new Set(
  harmonicOpen.concat(harmonicClosed, harmonicHalf)
)];

var lastOriginalAbc = "";
var visualObj = null;
var synthControl = null;
var synth = null;      
// D-pitkähuilun sallitut nuottiarvot (yläsävelsarja d1-d3)  
// var allowedD = [0, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 18, 19, 21, 22, 23, 24, 25, 26, 28, 29, 31, 33, 34, 35, 36];   

// 1. Datan lataus pyydetyistä lähteistä
async function loadGistData() {
	var statusDiv = document.getElementById('loadingStatus');
var urls = [
	{ type: "Tarkistusnuotit", url: "tarkistusnuotit9.js" },
        { type: "Tarkistusnuotit", url: "korjaustsekki3.js" },
	{ type: "Tarkistusnuotit", url: "richardrobinsonbook.js" },
	{ type: "Tarkistusnuotit", url: "FinnishTunes.js" },
	{ type: "Tarkistusnuotit", url: "sekalaista01.js" },
        { type: "Sessionsetit", url: "sessionSet01.js" },
        { type: "Sessionsetit", url: "sessionSet02.js" },
        { type: "Sessionsetit", url: "sessionSet03.js" },
        { type: "Sessionsetit", url: "sessionSet04.js" },
        { type: "Sessionsetit", url: "sessionSet05.js" },
        { type: "Sessionsetit", url: "sessionSet06.js" },
        { type: "Sessionsetit", url: "sessionSet07.js" },
        { type: "Sessionsetit", url: "sessionSet08.js" },
        { type: "Sessionsetit", url: "sessionSet09.js" },
        { type: "Sessionsetit", url: "sessionSet10.js" },
        { type: "Sessionsetit", url: "sessionSet11.js" },
        { type: "Sessionsetit", url: "sessionSet12.js" },
        { type: "Sessionsetit", url: "sessionSet13.js" },
        { type: "Sessionsetit", url: "sessionSet14.js" },
        { type: "Sessionsetit", url: "sessionSet15.js" },
        { type: "Sessionsetit", url: "sessionSet16.js" },
        { type: "Sessionsetit", url: "sessionSet17.js" },
        { type: "Sessionsetit", url: "sessionSet18.js" },
        { type: "Tarkistusnuotit", url: "extrasetti5.js" },
	{ type: "Melnets", url: "melnets_part1.js" },
	{ type: "Melnets", url: "melnets_part2.js" },
	{ type: "Melnets", url: "melnets_part3.js" },
	{ type: "Melnets", url: "melnets_part4.js" },
	{ type: "Melnets", url: "melnets_part5.js" },
	{ type: "Melnets", url: "melnets_part6.js" },
	{ type: "Melnets", url: "melnets_part7.js" },
	{ type: "Melnets", url: "melnets_part8.js" },
	{ type: "Sekalaiset", url: "esavelmat_hs1.js" },
	{ type: "Sekalaiset", url: "esavelmat_ls1.js" },
	{ type: "Sekalaiset", url: "esavelmat_ls2.js" },
	{ type: "Sekalaiset", url: "esavelmat_ls3.js" },
	{ type: "Sekalaiset", url: "esavelmat_ls4.js" },
	{ type: "Sekalaiset", url: "FinnishTunes2.js" },
	{ type: "Sekalaiset", url: "allklez.js" },
	{ type: "Sekalaiset", url: "EdinburghKlezmer.js" },
	{ type: "Sekalaiset", url: "balk1.js" },
	{ type: "Sekalaiset", url: "swedish2.js" },
	{ type: "Sekalaiset", url: "norway1.js" },
	{ type: "Sekalaiset", url: "norway1.js" },
	{ type: "Sekalaiset", url: "danks1.js" },
	{ type: "Sekalaiset", url: "dansk2.js" },
	{ type: "Sekalaiset", url: "dansk3.js" },
	{ type: "Sekalaiset", url: "nordbeck.js" },
	{ type: "Sekalaiset", url: "richardrobinsonbook.js" },
	{ type: "Sekalaiset", url: "abctransposer1.js" },
	{ type: "Sekalaiset", url: "own.js" },
	{ type: "Folkwikisetit", url: "folkwikiExtra.js" },
        { type: "Folkwikisetit", url: "folkwikiSet1.js" },
        { type: "Folkwikisetit", url: "folkwikiSet2.js" },
        { type: "Folkwikisetit", url: "folkwikiSet3.js" },
	    { type: "VPS", url: "esavelmat_kansantanssit.js" },
	{ type: "KJS", url: "esavelmat_kjs.js" },
	{ type: "Runonlaulumelodiat", url: "esavelmat_rs1.js" },
	{ type: "Runonlaulumelodiat", url: "esavelmat_rs2.js" },
        { type: "FsFolkdiktningit", url: "fsfolkdiktning02.js" },
        { type: "FsFolkdiktningit", url: "fsfolkdiktning01.js" }
];

for (var i = 0; i < urls.length; i++) {  
    try {  
    	// Päivitetään status jokaisen tiedoston kohdalla
            if (statusDiv) {
                statusDiv.innerText = "Ladataan tiedostoa " + (i + 1) + "/" + urls.length + ": " + urls[i].url;
            }
        var response = await fetch(urls[i].url);
        if (!response.ok) throw new Error("Palvelin vastasi: " + response.status);  
        var text = await response.text();  
        var startIdx = text.indexOf('[');  
        var endIdx = text.lastIndexOf(']');  
        
        if (startIdx !== -1 && endIdx !== -1) {  
            var rawList = text.substring(startIdx, endIdx + 1);  
            var data = new Function('return ' + rawList)();  
            
            if (Array.isArray(data)) {
                    data.forEach(item => {
                        item.sourceGroup = urls[i].type;
                        // Varmistetaan että abc-kenttä löytyy
                        item.abc = item.abc || item.notation || item.content || "";
                    });
                    window.harpLibrary = window.harpLibrary.concat(data);
                }  
            }  
        } catch (err) { 
            console.error("Latausvirhe linkissä: " + urls[i].url, err); 
        }  
    }
    // Kun valmis
    if (statusDiv) {
        statusDiv.innerText = "✅ Kaikki " + window.harpLibrary.length + " kappaletta ladattu!";
        // Piilotetaan ilmoitus 3 sekunnin kuluttua
        setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
    }
    console.log("KAIKKI LADATTU:", window.harpLibrary.length);
}

loadGistData();

window.onload = function() {
var abcInput = document.getElementById('abcInput');
var warningDiv = document.getElementById('warnings');
var octaveDisplay = document.getElementById('octaveDisplay');
var transposeDisplay = document.getElementById('transposeDisplay');
var tempoSlider = document.getElementById('tempoSlider');
var tempoDisplay = document.getElementById('tempoDisplay');
var resultsDiv = document.getElementById('searchResults');
var baseNoteSelect = document.getElementById('baseNote');

// APUFUNKTIOT
function getPitchValue(noteName) {  
    var baseMap = { 'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11 };  
    var val = baseMap[noteName.toUpperCase()] || 0;  
    if (noteName === noteName.toLowerCase()) val += 12;   
    return val;  
}  


// --- Melodiastemman erotus hakuihin ---
// Korjattu fsfolkdiktning-aineisto sisältää kaikki stemmat (V:1, V:2, ...)
// ja rivinsisäisiä sävellajinvaihdoksia ([K:...]). Haut arvioivat vain
// melodiaa, joten niille erotetaan V:1-stemma (tai nimetön stemma, jos
// stemmamerkintöjä ei ole). Otsikoiden, huomautusten ja koristeiden
// kirjaimia ei lasketa nuoteiksi.
function melodyBodyLines(abc) {
    if (!abc) return [];
    abc = abc.replace(/\\\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\\//g, '/');
    // Melodiastemma on V:1, tai ensimmäinen nimetty stemma (esim. V:T1
    // folkwiki-aineistossa), jos V:1-stemmaa ei ole.
    var voiceIds = [];
    var voiceRe = /(?:^|\[)V:\s*([^\s\]]+)/gm;
    var vm0;
    while ((vm0 = voiceRe.exec(abc)) !== null) {
        if (voiceIds.indexOf(vm0[1]) === -1) voiceIds.push(vm0[1]);
    }
    var melodyVoice = voiceIds.indexOf('1') !== -1 ? '1' : (voiceIds[0] || '1');
    var lines = [];
    var inMusic = false;
    var currentVoice = melodyVoice;
    abc.split('\n').forEach(function(line) {
        if (/^K:/.test(line)) { inMusic = true; return; }
        if (!inMusic) return;
        if (line.indexOf('%%') === 0) return;
        var voiceHeader = line.match(/^V:\s*(\S+)/);
        if (voiceHeader) { currentVoice = voiceHeader[1]; return; }
        if (/^[A-Za-z]:/.test(line)) return; // w:/W: sanoitukset ym.
        // [V:n]-merkinnät voivat olla myös rivin keskellä
        var parts = line.split(/(\[V:[^\]]*\])/);
        var kept = '';
        parts.forEach(function(part) {
            var vm = part.match(/^\[V:\s*([^\s\]]+)/);
            if (vm) { currentVoice = vm[1]; return; }
            if (currentVoice === melodyVoice) kept += part;
        });
        if (!kept.trim()) return;
        kept = kept.replace(/%\d+/g, '');   // vanhan aineiston tahtinumerot
        kept = kept.replace(/%.*$/, '');    // kommentit
        if (kept.trim()) lines.push(kept);
    });
    return lines;
}

// Melodian sävelkorkeudet (C=0, c=12) järjestyksessä. Soinnusta otetaan
// ylin sävel, korunuotit lasketaan mukaan. Sävellajin etumerkit,
// tahdin sisäiset tilapäiset etumerkit ja [K:...]-vaihdokset huomioidaan.
function melodyPitches(abc) {
    if (!abc) return [];
    abc = abc.replace(/\\\\n/g, '\n').replace(/\\n/g, '\n');
    var keyMatch = abc.match(/^K:[ \t]*([A-G][b#]?)[ \t]*([A-Za-z]*)/m);
    var kacc = keyMatch ? hae5KeyAccidentals(keyMatch[1], (keyMatch[2] || '').toLowerCase()) : {};
    var body = melodyBodyLines(abc).join('\n')
        .replace(/"[^"]*"/g, '')   // huomautukset ja sointumerkit
        .replace(/![^!]*!/g, '');  // koristeet
    var barAcc = {};
    var pitches = [];
    function pitchOf(noteStr) {
        var m = noteStr.match(/^(\^\^|__|[\^_=])?([A-Ga-g])([,']*)/);
        var v = getPitchValue(m[2]);
        for (var i = 0; i < m[3].length; i++) v += (m[3][i] === "'") ? 12 : -12;
        var accKey = m[2].toUpperCase() + '_' + Math.floor(v / 12);
        if (m[1]) {
            var delta = {'^':1, '^^':2, '_':-1, '__':-2, '=':0}[m[1]];
            barAcc[accKey] = delta;
            v += delta;
        } else if (barAcc[accKey] !== undefined) {
            v += barAcc[accKey];
        } else if (kacc[m[2].toUpperCase()]) {
            v += kacc[m[2].toUpperCase()];
        }
        return v;
    }
    var tokenRe = /(\[K:[^\]]*\])|(\[[A-Za-z]:[^\]]*\])|(\|)|((?:\^\^|__|[\^_=])?[A-Ga-g][,']*(?:\d+(?:\/\d*)?|\/\d*)?-?)|(\[[^\]]+\](?:\d+(?:\/\d*)?|\/\d*)?-?)|(.)/g;
    var m;
    while ((m = tokenRe.exec(body)) !== null) {
        if (m[1]) { // sävellajin vaihdos
            var km = m[1].match(/^\[K:\s*([A-G][b#]?)[ \t]*([A-Za-z]*)/);
            if (km) {
                kacc = hae5KeyAccidentals(km[1], (km[2] || '').toLowerCase());
                barAcc = {};
            }
        } else if (m[3]) { // tahtiviiva nollaa tilapäiset etumerkit
            barAcc = {};
        } else if (m[4]) { // yksittäinen nuotti
            pitches.push(pitchOf(m[4]));
        } else if (m[5]) { // sointu: melodia = ylin sävel
            var inner = m[5].substring(1, m[5].indexOf(']'));
            var chordPitches = (inner.match(/(?:\^\^|__|[\^_=])?[A-Ga-g][,']*/g) || []).map(pitchOf);
            if (chordPitches.length) pitches.push(Math.max.apply(null, chordPitches));
        }
        // muut merkit (tauot, kaaret, koristeet) ohitetaan
    }
    return pitches;
}

function getFilteredLibrary() {
    var filterValue = document.getElementById('sourceFilter').value;
    if (filterValue === "Kaikki") return window.harpLibrary;
    return window.harpLibrary.filter(item => item.sourceGroup === filterValue);
}

function getRelativeMajor(root, mode){
var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11,'Cb':11};
// Suhteellinen duuri nimetään juuren kirjoitustavan mukaan: b-juuri -> b-duuri
// (Db eikä C#, Gb eikä F#), #-juuri -> #-duuri. Muuten etumerkit osuvat
// vääriin sävelkirjaimiin (esim. Ebdor luettaisiin C#-duurin ylennysillä).
var reverseSharp = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
var reverseFlat = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','Cb'];

var val = semitones[root];
if (val === undefined) return root;
if (mode.includes("min") || mode === "m") val += 3;
if (mode.includes("dor")) val -= 2;
if (mode.includes("mix")) val -= 7;
if (mode.includes("lyd")) val -= 5;
if (mode.includes("phr")) val -= 4;
if (mode.includes("loc")) val += 1;

val = (val + 120) % 12;

return (root.indexOf('#') !== -1 ? reverseSharp : reverseFlat)[val];
}
  
function getKeyAccidentals(key, mode) {
    mode = (mode || "").toLowerCase().trim();
    var k = key.toUpperCase();

    // Muunnettaan sävellaji vastaavaksi duuriksi ylennysten laskemista varten
    var relativeMajorKey = getRelativeMajor(k, mode);
    
    var accidentals = {};
    var sharpsOrder = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
    var flatsOrder = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

    var sharpCounts = { 'G': 1, 'D': 2, 'A': 3, 'E': 4, 'B': 5, 'F#': 6, 'C#': 7 };
    var flatCounts = { 'F': 1, 'Bb': 2, 'Eb': 3, 'Ab': 4, 'Db': 5, 'Gb': 6, 'Cb': 7 };

    if (sharpCounts[relativeMajorKey]) {
        for (var i = 0; i < sharpCounts[relativeMajorKey]; i++) {
            accidentals[sharpsOrder[i]] = 1;
        }
    } else if (flatCounts[relativeMajorKey]) {
        for (var i = 0; i < flatCounts[relativeMajorKey]; i++) {
            accidentals[flatsOrder[i]] = -1;
        }
    }
    
    return accidentals;
}

// --- UUSI APUFUNKTIO: Alkuperäisen sävellajin laskeminen pitkähuilulle ilman transponointia ---
function getOriginalHarpKey() {
    var notes = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    var defaultPitch = 2; // D on oletusvire (indeksi 2)
    var trans = window.currentTranspose || 0;
    
    // Lasketaan alkuperäinen sävel transponoinnin perusteella taaksepäin D:stä
    var originalPitch = ((defaultPitch - trans) % 12 + 12) % 12;
    return notes[originalPitch];
}



function getTargetTranspositions(mode) {
    var targets = [];
    mode = mode.toLowerCase();

    if (mode.includes("lyd") && !mode.includes("mix")) {
        targets = [2];
    } else if (mode.includes("mix")) {
        targets = [4];
    } else if (mode.includes("dor")) {
        targets = [9, 7]; // A ja F#
    } else if (mode.includes("min") || mode === "m") {
        targets = [2, 9, 11]; // Dm Am Hm
    } else {
        targets = [2, 9]; // D tai A
    }
    return targets;
}

function autoTransposeFromKey(abc) {
    var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
    if (!keyMatch) return;

    var startNote = keyMatch[1].toUpperCase();
    var mode = (keyMatch[2] || "").toLowerCase().trim();

    // ERIKOISSÄÄNTÖ F-sävellajeille: Pakotetaan transponointi -5 tai -3 suoraan oikeaan alueeseen (+7 sijaan)
    if (startNote === 'F') {
        window.currentOctave = 0;
        window.currentTranspose = (mode.includes("min") || mode.includes("dor") || mode.includes("m")) ? -3 : -5;
        return;
    }

    var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};
    var startVal = semitones[startNote] || 0;
    var targets = getTargetTranspositions(mode);

    var bestScore = 999;
    var bestOct = 0;
    var bestTrans = 0;

    targets.forEach(targetVal => {
        var transOptions = [
            targetVal - startVal,          
            (targetVal - startVal) + 12,   
            (targetVal - startVal) - 12    
        ];

        transOptions.forEach(trans => {
            [-1, 0, 1].forEach(oct => {
                var rate = countErrorRate(abc, trans, oct);
                var penalty = ((oct + 1) * 0.1) + (Math.abs(trans) * 0.01);
                if (targetVal === 2) penalty -= 0.05; 
                var currentScore = rate + penalty;
                
                if (currentScore < bestScore) {
                    bestScore = currentScore;
                    bestOct = oct;
                    bestTrans = trans;
                }
            });
        });
    });

    window.currentOctave = bestOct;
    window.currentTranspose = bestTrans;
}

function processAbc() {
var raw = abcInput.value;

// --- UUSI LISÄYS: Päivitetään sivun otsikko HETI kun nuotit muuttuvat ---
    var songName = "Pitkahuilukappale"; 
    var titleMatch = raw.match(/^T:\s*(.*)/m);
    if (titleMatch && titleMatch[1].trim() !== "") {
        songName = titleMatch[1].trim().replace(/[\/\\:\*\?"<>\|]/g, "_");
    }
    document.title = songName;
    // -----------------------
	
var baseShift = 2; // Kiinteä D-vire

if (octaveDisplay) octaveDisplay.innerText = window.currentOctave;  
if (transposeDisplay) transposeDisplay.innerText = window.currentTranspose;  
if (tempoDisplay) tempoDisplay.innerText = tempoSlider.value;  
  
var hasErrors = false;  
var finalAbc = "";  



// Yhdistetty lista analyysiä varten
var allowedD = harmonicOpen
  .concat(harmonicClosed)
  .concat(harmonicHalf);
  
  

// Sävellajien etumerkit (mitkä nuotit ylennetään/alennetaan automaattisesti)  
var keyAccidentals = {};
var initialKeyAccidentals = {};
var barAccidentals = {}; 
  
var lines = raw.split('\n');  
for (var i = 0; i < lines.length; i++) {  
     // POISTETAAN RIVIN LOPUN KENOVIIVA ( \ ) automaattisesti, ettei tabulatuurit/w-rivit mene rikki
var line = lines[i].replace(/\\s*$/, '');

if (line.trim().startsWith('w:')) continue;

if (/^[A-Z]:/.test(line) && !line.startsWith('|:')) {
 if (line.startsWith("V:")) {
keyAccidentals = initialKeyAccidentals;
barAccidentals = {};
}
 if (line.startsWith("Q:")) {
finalAbc += "Q:1/4=" + tempoSlider.value + "\n";
continue;
}
        if (line.startsWith('K:')) {  
        
            // Tunnistetaan sävellaji (esim. D, G, Am, Dmaj)  
            var keyMatch = line.match(/^K:\s*([A-G][b#]?)\s*(.*)/i);  
            if (keyMatch) {
       var keyBase = keyMatch[1];         // Esim. "E"
        var modeStr = keyMatch[2].trim();   // Esim. "min"
               
                keyAccidentals = hae5KeyAccidentals(keyBase, modeStr);
                initialKeyAccidentals = keyAccidentals;
            }  
            

finalAbc += line.trim() + " octave=" + window.currentOctave + "\n";
} else {
finalAbc += line + "\n";
}
continue;
}

var wLine = "w:";
    var foundNotes = false;
    // Huomautusten, koristeiden ja rivinsisäisten kenttien kirjaimia ei
    // lasketa nuoteiksi. [K:...]-vaihdos päivittää sävellajin etumerkit,
    // sointu saa yhden symbolin (ylin sävel), korunuoteille ei symbolia.
    var scanLine = line.replace(/"[^"]*"/g, '').replace(/![^!]*!/g, '');
    var noteRegex = /(\[K:[^\]]*\])|(\[[A-Za-z]:[^\]]*\])|(\{[^}]*\})|([|])|(\[[^\]]+\](?:\d+(?:\/\d*)?|\/\d*)?-?)|((?:\^\^|__|[\^_=])?[A-Ga-g][,']*(?:\d+(?:\/\d*)?|\/\d*)?-?)/g;
    var match;
    function scanPitch(noteStr) {
        var nm = noteStr.match(/^(\^\^|__|[\^_=])?([A-Ga-g])([,']*)/);
        var v = getPitchValue(nm[2]);
        for (var j = 0; j < nm[3].length; j++) {
            if (nm[3][j] === ',') v -= 12; if (nm[3][j] === "'") v += 12;
        }
        var accKey = nm[2].toUpperCase() + '_' + Math.floor(v / 12);
        if (nm[1]) {
            var delta = {'^':1, '^^':2, '_':-1, '__':-2, '=':0}[nm[1]];
            barAccidentals[accKey] = delta;
            v += delta;
        } else if (barAccidentals.hasOwnProperty(accKey)) {
            v += barAccidentals[accKey];
        } else if (keyAccidentals[nm[2].toUpperCase()]) {
            v += keyAccidentals[nm[2].toUpperCase()];
        }
        return v;
    }
    while ((match = noteRegex.exec(scanLine)) !== null) {
        if (match[1]) { // sävellajin vaihdos rivin sisällä
            var km2 = match[1].match(/^\[K:\s*([A-G][b#]?)[ \t]*([A-Za-z]*)/);
            if (km2) {
                keyAccidentals = hae5KeyAccidentals(km2[1], (km2[2] || '').toLowerCase());
                barAccidentals = {};
            }
            continue;
        }
        if (match[2] && /^\[V:/.test(match[2])) { // stemman vaihto
            keyAccidentals = initialKeyAccidentals;
            barAccidentals = {};
            continue;
        }
        if (match[2] || match[3]) continue; // muu kenttä tai korunuotti
        if (match[4]) { // tahtiviiva nollaa tilapäiset etumerkit
            barAccidentals = {};
            continue;
        }
        var v;
        if (match[5]) { // sointu: symboli ylimmän sävelen mukaan
            var innerNotes = match[5].substring(1, match[5].indexOf(']'))
                .match(/(?:\^\^|__|[\^_=])?[A-Ga-g][,']*/g) || [];
            if (!innerNotes.length) continue;
            v = Math.max.apply(null, innerNotes.map(scanPitch));
        } else {
            v = scanPitch(match[6]);
        }
        foundNotes = true;
        var step = v + (window.currentOctave * 12) + window.currentTranspose - baseShift;
        var sym = "×";
        if (harmonicOpen.indexOf(step) !== -1) sym = "◯";
        else if (harmonicClosed.indexOf(step) !== -1) sym = "⬤";
        else if (harmonicHalf.indexOf(step) !== -1) sym = "◒";
        if (sym === "×") hasErrors = true;
        wLine += " " + sym;
    }
    finalAbc += line + "\n";  
    if (foundNotes) finalAbc += wLine + "\n";  
}  

if (!finalAbc.includes("Q:")) {
    finalAbc = finalAbc.replace(/M:[^\n]*/, function(m){
        return m + "\nQ:1/4=" + tempoSlider.value;
    });
}


    // --- LISÄYS TÄHÄN: Päivitetään alkuperäisen sävellajin näyttö ---
        var originalKeyDisplay = document.getElementById('originalKeyDisplay');
    if (originalKeyDisplay) {
        var harpKey = getOriginalHarpKey();
        var trans = window.currentTranspose || 0;
        
        if (trans !== 0) {
            var transStr = trans > 0 ? "+" + trans : trans;
            originalKeyDisplay.innerText = `Alkuperäinen sävellaji: vaatisi ilman transponointia ${harpKey}-pitkähuilun (transponoitu ${transStr} puoliaskelta)`;
        } else {
            originalKeyDisplay.innerText = "Alkuperäinen sävellaji: D-pitkähuilu (ei transponointia)";
        }
    }

    // -------------------------------------------------------------



if (window.ABCJS) {  

visualObj = ABCJS.renderAbc("paper", finalAbc, {  
    responsive: 'resize',  
    scale: 0.8,          // Pienentää yleisskaalaa hieman, jotta footer mahtuu
    staffwidth: 740, // Tämä on kriittinen: A4-leveys
     paddingbottom: 0,   // Jättää tilaa tabulatuureille SVG:n sisällä
    paddingtop: 20,      // Jättää tilaa yläpuolelle
    add_classes: true,  
    visualTranspose: window.currentTranspose,  
    boostOctave: window.currentOctave,  
    wrap: {
        minSpacing: 1.5,
        maxSpacing: 2.5,
        preferredMeasuresPerLine: 4 // Yrittää pitää 4 tahtia per rivi
    }
})[0];  

if (synthControl && visualObj) {  
    
    // Haetaan asetukset valikon mukaan (huilulle polut ja kaiku, pianolle tyhjä eli alkuperäinen)
    var audioParams = window.getAudioOptions();
var ctx = new (window.AudioContext || window.webkitAudioContext)();
	// JOS valittuna on huilu (program 73), rakennetaan kaiku ja "huijataan" abcjs:ää
    if (audioParams.program === 73) {
        var realDestination = ctx.destination;
        var masterBus = ctx.createGain(); // Tämä toimii meidän "valekaiuttimena"
        
        var convolver = ctx.createConvolver();
        var reverbGain = ctx.createGain();
        
        // SÄÄDÄ KAIKUA TÄSTÄ: 0.6 = 60% kaiku. Nosta tai laske makusi mukaan!
        reverbGain.gain.value = 0.6; 
        
        // Generoidaan kaunis digitaalinen huonekaiku
        var rate = ctx.sampleRate;
        var length = rate * 2.5; // Kaiun pituus 2.5 sekuntia
        var impulse = ctx.createBuffer(2, length, rate);
        var left = impulse.getChannelData(0);
        var right = impulse.getChannelData(1);
        for (var i = 0; i < length; i++) {
            var decay = Math.exp(-i / (rate * 0.8)); 
            left[i] = (Math.random() * 2 - 1) * decay;
            right[i] = (Math.random() * 2 - 1) * decay;
        }
        convolver.buffer = impulse;

        // Kytkennät: MasterBus jakaantuu suoraan ääneen ja kaikuun
        masterBus.connect(realDestination);      // Suora ääni (Dry)
        masterBus.connect(convolver);            // Signaali kaikulaitteeseen
        convolver.connect(reverbGain);           // Kaikulaitteesta äänenvoimakkuuden säätöön
        reverbGain.connect(realDestination);     // Kaiku ulos oikeista kaiuttimista (Wet)

        // HUIJAUS: Korvataan AudioContextin alkuperäinen ulostulo meidän mikserillämme!
        Object.defineProperty(ctx, 'destination', {
            value: masterBus,
            writable: false
        });
    }
	
    // Ladataan soittimen moottori asetuksilla
    synth.init({  
        audioContext: ctx,  
        visualObj: visualObj,
        options: audioParams 
    }).then(function() {  
        
        // Asetetaan transponointi myös visuaaliselle soittimen ohjaimelle
        synthControl.setTune(visualObj, true, audioParams).then(function() {
            synthControl.restart(); 
        });  
        
    }).catch(function(err) {
        console.warn("Soittimen alustus odottaa klikkausta:", err);
    });
}


}
if (warningDiv) {
warningDiv.innerHTML = hasErrors ? "⚠️ Sisältää outoja säveliä" : "✅ Kaikki sävelet sopivat huilulle";
}
updateAbcDownload(finalAbc);
}

// --- Ohjaimet ---  
document.getElementById('octaveUp').onclick = function() { window.currentOctave++; processAbc(); };  
document.getElementById('octaveDown').onclick = function() { window.currentOctave--; processAbc(); };  
document.getElementById('transposeUp').onclick = function() { window.currentTranspose++; processAbc(); };  
document.getElementById('transposeDown').onclick = function() { window.currentTranspose--; processAbc(); };  
if (baseNoteSelect) baseNoteSelect.onchange = processAbc;   



document.getElementById('octaveUp').onclick = function() { window.currentOctave++; processAbc(); };  



// --- UUSI ÄLYKÄS KORJAUSFUNKTIO ---
function replaceTransposedNotesSmart(conditionFn, shiftFn) {
    var abcInput = document.getElementById('abcInput');
    if (!abcInput) return;
    
    // Tallennetaan kumoa-toimintoa varten
    window.lastOriginalAbc = abcInput.value;
    if (typeof showUndo === "function") showUndo();

    var pitchNames = ['C','^C','D','^D','E','F','^F','G','^G','A','^A','B'];
    var lines = abcInput.value.split('\n');

    var fixedLines = lines.map(function(line) {
        if (/^[A-Z]:/.test(line) || line.trim().startsWith('w:')) return line;

        return line.replace(/([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g, function(match, acc, note, octs, dur) {
            
            // 1. Lasketaan mikä nuotti on ruudulla (transponoituna)
            var v = getPitchValue(note);
            if (acc === '^') v++;
            if (acc === '_') v--;
            for (var j = 0; j < octs.length; j++) {
                if (octs[j] === ',') v -= 12;
                if (octs[j] === "'") v += 12;
            }
            
            var currentTransposedStep = v + (window.currentOctave * 12) + window.currentTranspose - 2;
            
            // Lasketaan sävelluokka 0-11 (D=0. Eli D=0, G=5, A=7, Bb=8, B=9)
            var pitchClass = ((currentTransposedStep % 12) + 12) % 12;

            // 2. Osuuko nuotti asettamaamme ehtoon?
           if (conditionFn(currentTransposedStep, pitchClass, note, octs)) {
                
                // 3. Lasketaan uusi haluttu korkeus
                var newTransposedStep = shiftFn(currentTransposedStep, pitchClass, note, octs);
                
                // 4. Luodaan uusi ABC-teksti (sama kaava kuin fixNotesBtn2:ssa!)
                var newPitch = (newTransposedStep + 2) - (window.currentOctave * 12) - window.currentTranspose;
                var absPitch = ((newPitch % 12) + 12) % 12;
                var octShift = Math.floor(newPitch / 12);
                var rawName = pitchNames[absPitch];
                
                var finalAcc = "";
                if (rawName.startsWith('^')) { 
                    finalAcc = "^"; 
                    rawName = rawName.substring(1); 
                } else {
                    // Pakotetaan palautusmerkki, jos muutetaan korotetusta/alennetusta puhtaaksi
                    if (acc === '_' || acc === '^') finalAcc = "=";
                }
                
                if (octShift > 0) { 
                    rawName = rawName.toLowerCase(); 
                    octShift--; 
                }
                var octaveMarks = (octShift > 0) ? "'".repeat(octShift) : (octShift < 0 ? ",".repeat(Math.abs(octShift)) : "");
                
                return finalAcc + rawName + octaveMarks + dur;
            }
            
            return match; // Jos ehto ei täyty, palauta alkuperäinen
        });
    });

    abcInput.value = fixedLines.join('\n');
    if (typeof processAbc === "function") processAbc();
}

// --- NAPPIEN KYTKENNÄT ---

// 1. B ja Bb -> A (Vain keskioktaavin B ja Bb transponoinnin jälkeen)
const btnBtoA = document.getElementById('fixBtoA');
if (btnBtoA) {
    btnBtoA.onclick = function() { 
        replaceTransposedNotesSmart(
            // Ehto: Tarkastellaan transponoitua säveltä (step). 
            // Rajataan vain keskioktaaviin (step 0–11), jotta ylemmät ja alemmat oktaavit jäävät rauhaan.
            function(step, pClass) { 
                return (pClass === 8 || pClass === 9) && step >= 0 && step < 12; 
            },
            
            // Muutos: Siirrä A:han (pitchClass 7)
            function(step, pClass) { 
                return pClass === 9 ? step - 2 : step - 1; 
            }
        );
    };
}

// 2. B ja Bb -> d (Vain keskioktaavin B ja Bb transponoinnin jälkeen)
const btnBtoD = document.getElementById('fixBtoD');
if (btnBtoD) {
    btnBtoD.onclick = function() { 
        replaceTransposedNotesSmart(
            // Ehto: Tarkastellaan transponoitua säveltä (step). 
            // Rajataan vain keskioktaaviin (step 0–11), jotta ylemmät oktaavit jäävät rauhaan.
            function(step, pClass) { 
                return (pClass === 8 || pClass === 9) && step >= 0 && step < 12; 
            },
            
            // Muutos: Nostetaan D:hen
            function(step, pClass) { 
                return pClass === 9 ? step + 3 : step + 4; // Bb -> D (+4), B -> D (+3)
            }
        );
    };
}

// 3. g -> g#
const btnGtoGsharp = document.getElementById('fixGtoGsharp');
if (btnGtoGsharp) {
    btnGtoGsharp.onclick = function() { 
        replaceTransposedNotesSmart(
            // Ehto: Nuotti on G (pitchClass 5). 
            // HUOM: Tämä korjaa nyt sekä matalan että korkean G:n g#-nuotiksi!
            function(step, pClass) { return pClass === 5; },
            
            // Muutos: Nosta puoli sävelaskelta
            function(step, pClass) { return step + 1; }
        );
    };
}

// Arvonta 3 (randomStrictSearchLimited)
document.getElementById('randomStrictLimitedBtn').onclick = function() {
    hideUndo();
    randomStrictSearchLimited();
};

// Haku (smartSearch false)
document.getElementById('searchBtn').onclick = function() { 
    hideUndo();
    smartSearch(false); 
};
  
// Arvonta 2 (randomStrictSearch)
var randomStrictBtn = document.getElementById('randomStrictBtn');
if (randomStrictBtn) {
    randomStrictBtn.onclick = function() {
        hideUndo();
        randomStrictSearch();
    };
}
  
document.getElementById('randomBtn').onclick = function() {   
hideUndo();
smartSearch(true);

};

document.getElementById('printBtn').onclick = function() {
    // Sivun otsikko on jo päivitetty processAbc() -funktiossa, 
    // joten voimme vain kutsua tulostusta suoraan.
    window.print();
};





// Lisää tämä window.onloadin sisään:
var errorRateSlider = document.getElementById('errorRateSlider');
var errorValDisplay = document.getElementById('errorValDisplay');

if (errorRateSlider && errorValDisplay) {
    errorRateSlider.oninput = function() {
        errorValDisplay.innerText = this.value;
    };
}

// Ja varmista että nappi on kytketty:
var randomStrictLimitedBtn = document.getElementById('randomStrictLimitedBtn');
if (randomStrictLimitedBtn) {
    randomStrictLimitedBtn.onclick = function() {
        hideUndo(); // Piilottaa kumoa-napin
        randomStrictSearchLimited(); // Suorittaa itse haun
    };
}

document.getElementById('randomStrictFixBtn').onclick = function() {
    // 1. Aloitetaan puhtaalta pöydältä
    hideUndo();

    // 2. Suoritetaan haku (Arvonta 3)
    randomStrictSearchLimited();

    // 3. Korjausvaihe viiveellä
    setTimeout(function() {
        var abcInput = document.getElementById('abcInput');
        
        // Tallennetaan alkuperäinen kumoa-toimintoa varten
        lastOriginalAbc = abcInput.value;
        
        // 4. Suoritetaan Korjaa sävelet 2
        var fixBtn = document.getElementById('fixNotesBtn2');
        if (fixBtn) {
            fixBtn.onclick();
        }
        
        if (typeof processAbc === "function") processAbc();

        // --- UUSI OSA: AUTOMAATTINEN SOITTO PELKISTETYSSÄ TILASSA ---
        // Tarkistetaan onko "focus-mode" päällä
        if (document.body.classList.contains('focus-mode')) {
            // Annetaan soittimelle pieni hetki päivittää nuotit sisäisesti
            setTimeout(function() {
                if (synthControl) {
                    // Kutsutaan abcjs-soittimen omaa play-toimintoa
                    synthControl.play();
                }
            }, 100); // 100ms viive riittää yleensä nuottien päivitykseen
        }
    }, 70); 
};



// --- SUOSIKKIEN HALLINTA ---

// Apufunktio datan turvalliseen lukemiseen
function getSafeFavorites() {
    try {
        var data = JSON.parse(localStorage.getItem('harpFavorites') || '[]');
        return Array.isArray(data) ? data : [];
    } catch(e) {
        console.error("Suosikkien luku epäonnistui, nollataan lista.");
        return [];
    }
}

// Lisää suosikki
document.getElementById('addFavBtn').onclick = function() {
    var currentName = "Nimetön kappale";
    var titleMatch = abcInput.value.match(/^T:\s*(.*)/m);
    if (titleMatch) currentName = titleMatch[1].trim();

    var favorites = getSafeFavorites();
    
    if (favorites.some(f => f.abc === abcInput.value)) {
        alert("Kappale on jo suosikeissasi!");
        return;
    }

    favorites.push({
        name: currentName,
        abc: abcInput.value,
        trans: window.currentTranspose || 0,
        oct: window.currentOctave || 0
    });

    localStorage.setItem('harpFavorites', JSON.stringify(favorites));
    alert("⭐ Tallennettu suosikkeihin!");
};

// Poista suosikki
document.getElementById('remFavBtn').onclick = function() {
    var favorites = getSafeFavorites();
    var initialLength = favorites.length;
    
    favorites = favorites.filter(f => f.abc !== abcInput.value);

    if (favorites.length === initialLength) {
        alert("Tätä kappaletta ei löytynyt suosikeista.");
    } else {
        localStorage.setItem('harpFavorites', JSON.stringify(favorites));
        alert("🗑️ Poistettu suosikeista.");
    }
};

// Näytä suosikit
document.getElementById('showFavsBtn').onclick = function() {
hideUndo();
    var favorites = getSafeFavorites();
    var resultsDiv = document.getElementById('searchResults');
    
    if (favorites.length === 0) {
        resultsDiv.innerHTML = "<div style='padding:20px;'>Suosikkilistasi on tyhjä.</div>";
        resultsDiv.style.display = "block";
        return;
    }

    var formattedFavs = favorites.map(f => ({
        item: { 
            name: "⭐ " + (f.name || "Nimetön"), 
            abc: f.abc 
        },
        trans: f.trans || 0,
        oct: f.oct || 0,
        info: "Suosikki"
    }));

    resultsDiv.style.display = "block";
    renderResults(formattedFavs);
};


tempoSlider.oninput = processAbc;  
abcInput.oninput = processAbc;  
  
// 1. Varmistetaan, että undoFix on globaalisti saatavilla
window.undoFix = function() {
    if (lastOriginalAbc) {
        document.getElementById('abcInput').value = lastOriginalAbc;
        processAbc(); // Päivittää nuotit ja soittimen
        document.getElementById('undoBtn').style.display = 'none'; // Piilottaa napin
    }
};

// 2. Kytketään Kumoa-nappi tapahtumakuuntelijaan (lisää tämä muiden onclick-kytkentöjen joukkoon)
document.getElementById('undoBtn').onclick = window.undoFix;

// 3. Päivitetään showUndo-funktio varmuuden vuoksi
function showUndo() {
    var btn = document.getElementById('undoBtn');
    if (btn) btn.style.display = 'inline-block';
}

function hideUndo() {
    var btn = document.getElementById('undoBtn');
    if (btn) btn.style.display = 'none';
}


// --- SÄVELTEN KORJAUS ---  
document.getElementById('fixNotesBtn').onclick = function() {  

lastOriginalAbc = abcInput.value; 

showUndo(); 

var playable = allowedD; 

var pitchNames = ['C','^C','D','^D','E','F','^F','G','^G','A','^A','B'];  

var lines = abcInput.value.split('\n');  

var fixedLines = lines.map(function(line){  

    if (/^[A-Z]:/.test(line) || line.trim().startsWith('w:')) return line;  

    return line.replace(/([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g,  
    function(match, acc, note, octs, dur){  

        var v = getPitchValue(note);  

        if (acc === '^') v++;  
        if (acc === '_') v--;  

        for (var j=0;j<octs.length;j++){  
            if (octs[j]===',') v-=12;  
            if (octs[j]==="'") v+=12;  
        }  

        var step = v + (window.currentOctave*12) + window.currentTranspose - 2;

// ERIKOISSÄÄNTÖ: korkea g to g#
if (step === 17) {
    return "^g" + dur;
}

if (playable.indexOf(step) !== -1) return match;  

        var nearest = playable.reduce(function(prev,curr){  
            return Math.abs(curr-step) < Math.abs(prev-step) ? curr : prev;  
        });  

        var newPitch = (nearest + 2) - (window.currentOctave*12) - window.currentTranspose;  

        var octave = Math.floor(newPitch/12);  
        var pitch = ((newPitch%12)+12)%12;  

        var noteName = pitchNames[pitch];  

        var octaveMarks = "";  

        if (octave > 0) octaveMarks = "'".repeat(octave);  
        if (octave < 0) octaveMarks = ",".repeat(-octave);  

        return noteName + octaveMarks + dur;  
    });  

});  

abcInput.value = fixedLines.join('\n');  

processAbc();

};


// 2. UUSI "Korjaa2"-nappi (Musikaalinen logiikka)
document.getElementById('fixNotesBtn2').onclick = function() {
    // 1. TALLENNETAAN KUMOA-TIETO HETI
    lastOriginalAbc = document.getElementById('abcInput').value;
     showUndo();
    
    var abcInput = document.getElementById('abcInput');
    var playable = allowedD;
    var pitchNames = ['C','^C','D','^D','E','F','^F','G','^G','A','^A','B'];
    var lines = abcInput.value.split('\n');
    
    // 2. KERÄTÄÄN KAIKKI NUOTIT TRANSPONOITUNA (Globaali lista koko biisistä)
    var allNotesTransposed = [];
    lines.forEach(line => {
        if (/^[A-Z]:/.test(line) || line.trim().startsWith('w:')) return;
        var m;
        var noteRegex = /([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g;
        while ((m = noteRegex.exec(line)) !== null) {
            var v = getPitchValue(m[2]);
            if (m[1] === '^') v++;
            if (m[1] === '_') v--;
            for (var j=0; j<m[3].length; j++){
                if (m[3][j] === ',') v -= 12;
                if (m[3][j] === "'") v += 12;
            }
            allNotesTransposed.push(v + (window.currentOctave*12) + window.currentTranspose - 2);
        }
    });

    var globalNoteCounter = 0;
    var lastStep = null;

    // 3. KÄSITELLÄÄN RIVIT
    var fixedLines = lines.map(function(line){
        if (/^[A-Z]:/.test(line) || line.trim().startsWith('w:')) return line;

        return line.replace(/([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g, function(match, acc, note, octs, dur){
            var v = getPitchValue(note);
            if (acc === '^') v++;
            if (acc === '_') v--;
            for (var j=0; j<octs.length; j++){
                if (octs[j] === ',') v -= 12;
                if (octs[j] === "'") v += 12;
            }

            var step = v + (window.currentOctave*12) + window.currentTranspose - 2;
            
            // Haetaan seuraavan nuotin ennustettu arvo
            var nextStepInSong = allNotesTransposed[globalNoteCounter + 1];
            globalNoteCounter++;

            // Jos nuotti on jo soitettavissa, ei muuteta
            if (playable.indexOf(step) !== -1) {
                lastStep = step;
                return match;
            }

            // Valitaan paras korvaaja
            var bestReplacement = playable.reduce(function(prev, curr) {
                var scorePrev = Math.abs(prev - step);
                var scoreCurr = Math.abs(curr - step);

                // BONUKSET JA SAKOT
                
                // Melodian suunta
                if (lastStep !== null) {
                    var originalDir = step - lastStep; 
                    var newDir = curr - lastStep;
                    if ((originalDir > 0 && newDir > 0) || (originalDir < 0 && newDir < 0)) scoreCurr -= 1.0;
                }

                // Toiston esto (Anti-repeteetio)
                if (nextStepInSong !== undefined && curr === nextStepInSong) {
                    if (step !== nextStepInSong) scoreCurr += 10.0; // Jättisakko toistolle
                }

                // Perussävelten veto
                if (curr % 12 === 7) scoreCurr -= 1.0; // A
                if (curr % 12 === 0) scoreCurr -= 0.8; // D

                // Ylennysten välttely
                if (curr % 12 === 8 || curr % 12 === 1) scoreCurr += 1.5;

                return scoreCurr < scorePrev ? curr : prev;
            });

            lastStep = bestReplacement;

            // Muunnos takaisin ABC:ksi
            var newPitch = (bestReplacement + 2) - (window.currentOctave*12) - window.currentTranspose;
            var absPitch = ((newPitch % 12) + 12) % 12;
            var octShift = Math.floor(newPitch / 12);
            var rawName = pitchNames[absPitch];
            
            var finalAcc = "";
            if (rawName.startsWith('^')) { finalAcc = "^"; rawName = rawName.substring(1); }
            
            if (octShift > 0) {
                rawName = rawName.toLowerCase();
                octShift--;
            }
            var octaveMarks = (octShift > 0) ? "'".repeat(octShift) : (octShift < 0 ? ",".repeat(Math.abs(octShift)) : "");
            
            return finalAcc + rawName + octaveMarks + dur;
        });
    });

    // 4. PÄIVITETÄÄN RUUTU JA RENDERÖINTI
    abcInput.value = fixedLines.join('\n');
    if (typeof processAbc === "function") processAbc();
};



document.getElementById('fixNotesBtn3').onclick = function() {
    lastOriginalAbc = document.getElementById('abcInput').value;
    showUndo();
    
    var abcInput = document.getElementById('abcInput');
    var playable = allowedD;
    var pitchNames = ['C','^C','D','^D','E','F','^F','G','^G','A','^A','B'];
    var lines = abcInput.value.split('\n');
    
    var allNotesTransposed = [];
    lines.forEach(line => {
        if (/^[A-Z]:/.test(line) || line.trim().startsWith('w:')) return;
        var m;
        var noteRegex = /([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g;
        while ((m = noteRegex.exec(line)) !== null) {
            var v = getPitchValue(m[2]);
            if (m[1] === '^') v++;
            if (m[1] === '_') v--;
            for (var j=0; j<m[3].length; j++){
                if (m[3][j] === ',') v -= 12;
                if (m[3][j] === "'") v += 12;
            }
            allNotesTransposed.push(v + (window.currentOctave*12) + window.currentTranspose - 2);
        }
    });

    var globalNoteCounter = 0;
    var lastStep = null;

    var fixedLines = lines.map(function(line){
        if (/^[A-Z]:/.test(line) || line.trim().startsWith('w:')) return line;

        return line.replace(/([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g, function(match, acc, note, octs, dur){
            var v = getPitchValue(note);
            
            // POISTETTU: Sävellajin automaattinen ylennys. 
            // Luotetaan vain siihen, mitä koodissa lukee (+ mahdolliset ^ tai _ merkit)
            if (acc === '^') v++;
            if (acc === '_') v--;
            
            for (var j=0; j<octs.length; j++){
                if (octs[j] === ',') v -= 12;
                if (octs[j] === "'") v += 12;
            }

            var step = v + (window.currentOctave*12) + window.currentTranspose - 2;
            var nextStepInSong = allNotesTransposed[globalNoteCounter + 1];
            globalNoteCounter++;

            // --- ERITYISET PITKÄHUILU-PAKOTUKSET ---
            
            // 1. c#2 (11) -> c2 (10)
            if (step === 11) step = 10;
            
            // 2. g2 (5) -> g#2 (6)
            if (step === 5) step = 6;

            // Jos nuotti on soitettavissa, palautetaan se heti
            if (playable.indexOf(step) !== -1) {
                lastStep = step;
                return convertToAbc(step, dur, pitchNames);
            }

            // Muuten etsitään musikaalisesti järkevin vaihtoehto
            var bestReplacement = playable.reduce(function(prev, curr) {
                var scorePrev = Math.abs(prev - step);
                var scoreCurr = Math.abs(curr - step);
                
                if (lastStep !== null) {
                    var originalDir = step - lastStep; 
                    var newDir = curr - lastStep;
                    if ((originalDir > 0 && newDir > 0) || (originalDir < 0 && newDir < 0)) scoreCurr -= 1.0;
                }
                
                if (nextStepInSong !== undefined && curr === nextStepInSong) {
                    if (step !== nextStepInSong) scoreCurr += 10.0;
                }
                
                if (curr % 12 === 7) scoreCurr -= 1.0; 
                if (curr % 12 === 0) scoreCurr -= 0.8; 
                if (curr % 12 === 8 || curr % 12 === 1) scoreCurr += 1.5;
                
                return scoreCurr < scorePrev ? curr : prev;
            });

            lastStep = bestReplacement;
            return convertToAbc(bestReplacement, dur, pitchNames);
        });
    });

    function convertToAbc(pitchNum, dur, names) {
        var newPitch = (pitchNum + 2) - (window.currentOctave*12) - window.currentTranspose;
        var absPitch = ((newPitch % 12) + 12) % 12;
        var octShift = Math.floor(newPitch / 12);
        var rawName = names[absPitch];
        var finalAcc = "";
        
        // Lisätään palautusmerkki vain, jos se on tarpeen (C ja G nuoteille, jotta ne erottuvat D-duurissa)
        if (rawName === 'C') finalAcc = "=";
        if (rawName === 'G') finalAcc = "="; 
        
        if (rawName.startsWith('^')) { finalAcc = "^"; rawName = rawName.substring(1); }
        if (octShift > 0) { rawName = rawName.toLowerCase(); octShift--; }
        var octaveMarks = (octShift > 0) ? "'".repeat(octShift) : (octShift < 0 ? ",".repeat(Math.abs(octShift)) : "");
        
        return finalAcc + rawName + octaveMarks + dur;
    }

    abcInput.value = fixedLines.join('\n');
    processAbc();
};


function smartSearch(isRandom) {
    var query = document.getElementById('searchInput').value.toLowerCase().trim();
    resultsDiv.innerHTML = "Analysoidaan...";
    resultsDiv.style.display = "block";

    var candidates = getFilteredLibrary();
    
    // ARVONTA-LOGIIKKA
    if (isRandom) {
        candidates = [candidates[Math.floor(Math.random() * candidates.length)]];
    } 
    // LAAJENNETTU HAKU-LOGIIKKA (T:, O:, R: ja S: kentät)
else if (query !== "") {
    candidates = candidates.filter(function(f) {
        var abc = f.abc || f.notation || f.content || "";
        
        var title  = (abc.match(/^T:\s*(.*)/m) || ["", ""])[1].toLowerCase();
        var origin = (abc.match(/^O:\s*(.*)/m) || ["", ""])[1].toLowerCase();
        var rhythm = (abc.match(/^R:\s*(.*)/m) || ["", ""])[1].toLowerCase();
        var source = (abc.match(/^S:\s*(.*)/m) || ["", ""])[1].toLowerCase();
        
        // TESTAUS: Näytä mitä haetaan jokaisesta tiedostosta
        // alert("Tarkistetaan kappale: " + title + "\nAlkuperämaa: " + origin);
        
        var matchFound = title.includes(query) || 
                         origin.includes(query) || 
                         rhythm.includes(query) || 
                         source.includes(query);
                         
       // if (matchFound) {
        // alert("Löytyi osuma!\nNimi: " + title + "\nAlkuperä (O): " + origin);
        // }
        
        return matchFound;
    });
}


   

    var filtered = [];
    var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};

    for (var i = 0; i < candidates.length; i++) {
        var item = candidates[i];
        if (!item) continue;
        
        var abc = item.abc || item.notation || item.content || "";
        var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
        if (!keyMatch) continue;

        var startNote = keyMatch[1];
        var mode = (keyMatch[2] || "").toLowerCase().trim();
        var startVal = semitones[startNote] || 0;

        // --- TÄSSÄ ON MUUTOS: KUTSUTAAN YHTEISTÄ FUNKTIOTA ---
        var targets = getTargetTranspositions(mode);
        // -----------------------------------------------------

        var bestScore = { rate: 1.1, oct: 0, trans: 0 };

        targets.forEach(function(targetVal) {
            var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
            transOptions.forEach(function(trans) {
                [-1, 0, 1].forEach(function(oct) {
                    var rate = countErrorRate(abc, trans, oct);
                    if (rate < bestScore.rate) {
                        bestScore = { rate: rate, oct: oct, trans: trans };
                    }
                });
            });
        });

        // Hyväksytään kappale, jos se sopii huilulle kohtuullisen hyvin
        if (bestScore.rate < 0.5) {  // hakee biisit joiden nuoteista 50% on soitettavia
            filtered.push({ item: item, oct: bestScore.oct, trans: bestScore.trans });
        }

        // Estetään selaimen jäätyminen pitkissä listauksissa
        if (!isRandom && filtered.length > 40) break;
    }
    renderResults(filtered);
}

// --- UUSI: Hae 3 (Etsii liukusäätimen virheprosentilla ja numeroi tulokset) ---
var searchStrictLimitedBtn = document.getElementById('searchStrictLimitedBtn');
if (searchStrictLimitedBtn) {
    searchStrictLimitedBtn.onclick = function() {
        hideUndo();
        searchWithSliderLimit();
    };
}

function searchWithSliderLimit() {
    var query = document.getElementById('searchInput').value.toLowerCase().trim();
    var resultsDiv = document.getElementById('searchResults');
    var slider = document.getElementById('errorRateSlider');
    
    // Luetaan sallittu virheprosentti (esim. 10% = 0.1)
    var allowedErrorThreshold = slider ? (parseFloat(slider.value) / 100) : 0.1;

    resultsDiv.innerHTML = "Etsitään (max " + (allowedErrorThreshold * 100).toFixed(0) + "% virheitä)...";
    resultsDiv.style.display = "block";

    // Pieni viive, jotta selain ehtii piirtää "Etsitään..." -tekstin ruudulle ennen raskasta laskentaa
    setTimeout(function() {
        var candidates = getFilteredLibrary();
        
        // Jos hakukentässä on tekstiä, suodatetaan ensin sillä
        if (query !== "") {
            candidates = candidates.filter(function(f) {
                var abc = f.abc || f.notation || f.content || "";
                var title = (abc.match(/^T:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                var origin = (abc.match(/^O:\s*(.*)/m) || ["", ""])[1].toLowerCase();
        
                 // Etsii hakusanaa joko nimestä TAI alkuperämaasta O
        return title.includes(query) || origin.includes(query);
    });
        }

        var filtered = [];
        var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};
        var resultCounter = 1; // Aloitetaan numerointi ykkösestä

        for (var i = 0; i < candidates.length; i++) {
    var item = candidates[i];
    if (!item) continue;

    var abc = item.abc || item.notation || item.content || "";
    var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
    if (!keyMatch) continue;

    var startNote = keyMatch[1];
    var mode = (keyMatch[2] || "").toLowerCase().trim();
    var startVal = semitones[startNote] || 0;
    var targets = getTargetTranspositions(mode);
    var bestScore = { rate: 1.1, oct: 0, trans: 0 }; // MÄÄRITELTY TÄSSÄ

    // Kokeillaan transponoinnit
    targets.forEach(function(targetVal) {
        var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
        transOptions.forEach(function(trans) {
            [-1, 0, 1].forEach(function(oct) {
                var rate = countErrorRate(abc, trans, oct);
                if (rate < bestScore.rate) {
                    bestScore = { rate: rate, oct: oct, trans: trans };
                }
            });
        });
    });

    // NYT kun bestScore on laskettu, voidaan tehdä se nimi ja filtteröinti:
    if (bestScore.rate <= allowedErrorThreshold) {
        var titleMatch = abc.match(/^T:\s*(.*)/m);
        var originMatch = abc.match(/^O:\s*(.*)/m);
        
        var originalTitle = titleMatch ? titleMatch[1].trim() : "Nimetön kappale";
        var origin = originMatch ? " (" + originMatch[1].trim() + ")" : "";
        var displayTitle = resultCounter + ". " + originalTitle + origin + " (" + (bestScore.rate * 100).toFixed(0) + " %)";
        
        filtered.push({ 
            item: { name: displayTitle, abc: abc }, 
            oct: bestScore.oct, 
            trans: bestScore.trans 
        });
        resultCounter++;
    }
    
    if (filtered.length >= 200) break;
}


        renderResults(filtered);
        
        // Lisätään huomautus, jos tuloksia oli valtavasti
        if (filtered.length === 200) {
            var notice = document.createElement('div');
            notice.style.fontSize = "0.8em";
            notice.style.color = "#666";
            notice.style.padding = "5px";
            notice.innerText = "Näytetään vain ensimmäiset 200 tulosta selaimen nopeuttamiseksi.";
            resultsDiv.appendChild(notice);
        }

    // LISÄYS: Lisätään "Lisää kaikki" -nappi tulosten alkuun, jos tuloksia löytyi
        if (filtered.length > 0) {
            var addAllBtn = document.createElement('button');
            addAllBtn.innerHTML = "⭐ Lisää kaikki hakutulokset suosikkeihin";
            addAllBtn.className = "add-all-favorites-btn"; // Voit tyylitellä CSS:llä
            addAllBtn.style = "display: block; width: 100%; margin: 10px 0; padding: 10px; background: #ffc107; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;";
            
            addAllBtn.onclick = function() {
                addAllResultsToFavorites(filtered);
            };

            // Lisätään nappi hakutulosten alkuun
            resultsDiv.insertBefore(addAllBtn, resultsDiv.firstChild);
        }
    }, 50);
}

function addAllResultsToFavorites(results) {
    if (!results || results.length === 0) return;

    // Käytetään sovelluksesi omaa tapaa hakea suosikit (getSafeFavorites)
    var favorites = (typeof getSafeFavorites === "function") 
        ? getSafeFavorites() 
        : JSON.parse(localStorage.getItem('harpFavorites') || '[]');
    
    var addedCount = 0;

    results.forEach(function(res) {
        var abcContent = res.item.abc;
        
        // Tarkistetaan duplikaatit sovelluksesi logiikalla
        if (!favorites.some(f => f.abc === abcContent)) {
            
            // Haetaan nimi ABC-tekstistä
            var currentName = "Nimetön kappale";
            var titleMatch = abcContent.match(/^T:\s*(.*)/m);
            if (titleMatch) currentName = titleMatch[1].trim();

            // Tallennetaan täsmälleen samassa muodossa kuin addFavBtn tekee
            favorites.push({
                name: currentName,
                abc: abcContent,
                trans: res.trans || 0, // Käytetään haun löytämää parasta transponointia
                oct: res.oct || 0      // Käytetään haun löytämää parasta oktaavia
            });
            addedCount++;
        }
    });

    // Tallennetaan takaisin localStorageen
    localStorage.setItem('harpFavorites', JSON.stringify(favorites));
    
    if (addedCount > 0) {
        alert("⭐ Lisätty " + addedCount + " uutta kappaletta suosikkeihin!");
        // Päivitetään suosikkinäkymä jos se on auki
        if (typeof loadFavorites === "function" && document.getElementById('searchInput').value === "") {
            loadFavorites();
        }
    } else {
        alert("Kaikki kappaleet olivat jo suosikeissasi.");
    }
}

// --- UUSI: Hae 4 (Kuten Hae 3, mutta rajoituksella max c3 / 22) ---
var searchStrictC3Btn = document.getElementById('searchStrictC3Btn');
if (searchStrictC3Btn) {
    searchStrictC3Btn.onclick = function() {
        hideUndo();
        searchWithSliderAndRangeLimit(22); // Raja: c3 (22)
    };
}

function searchWithSliderAndRangeLimit(maxNoteLimit) {
    var query = document.getElementById('searchInput').value.toLowerCase().trim();
    var resultsDiv = document.getElementById('searchResults');
    var slider = document.getElementById('errorRateSlider');
    var allowedErrorThreshold = slider ? (parseFloat(slider.value) / 100) : 0.1;

    resultsDiv.innerHTML = "Etsitään (max " + (allowedErrorThreshold * 100).toFixed(0) + "% virhettä & max c3)...";
    resultsDiv.style.display = "block";

    setTimeout(function() {
        var candidates = getFilteredLibrary();
        // 1. PÄIVITETTY HAKU: Lisätty O: ja S:
        if (query !== "") {
            candidates = candidates.filter(function(f) {
                var abc = f.abc || f.notation || f.content || "";
                var title  = (abc.match(/^T:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                var origin = (abc.match(/^O:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                var source = (abc.match(/^S:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                
                return title.includes(query) || origin.includes(query) || source.includes(query);
            });
        }

        var filtered = [];
        var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};
        var resultCounter = 1;

        for (var i = 0; i < candidates.length; i++) {
            var item = candidates[i];
            if (!item) continue;

            var abc = item.abc || item.notation || item.content || "";
            var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
            if (!keyMatch) continue;

            var startNote = keyMatch[1];
            var mode = (keyMatch[2] || "").toLowerCase().trim();
            var startVal = semitones[startNote] || 0;
            var targets = getTargetTranspositions(mode);
            
            var bestScore = { rate: 1.1, oct: 0, trans: 0 };

            targets.forEach(function(targetVal) {
                var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
                transOptions.forEach(function(trans) {
                    [-1, 0, 1].forEach(function(oct) {
                        var rate = countErrorRate(abc, trans, oct);
                        
                        // --- UUSI TARKISTUS: Tarkistetaan korkein nuotti ---
                        // Tämä apufunktio varmistaa, ettei transponoitu korkein nuotti ylitä rajaa
                        if (rate < bestScore.rate) {
                            if (isNoteRangeOk(abc, trans, oct, maxNoteLimit)) {
                                bestScore = { rate: rate, oct: oct, trans: trans };
                            }
                        }
                    });
                });
            });

            // 2. PÄIVITETTY NIMENMUODOSTUS: Lisätty O: ja S:
            if (bestScore.rate <= allowedErrorThreshold) {
                var titleMatch  = abc.match(/^T:\s*(.*)/m);
                var originMatch = abc.match(/^O:\s*(.*)/m);
                var sourceMatch = abc.match(/^S:\s*(.*)/m);
                
                var originalTitle = titleMatch ? titleMatch[1].trim() : "Nimetön";
                var origin = originMatch ? " (" + originMatch[1].trim() + ")" : "";
                var source = sourceMatch ? " [" + sourceMatch[1].trim() + "]" : "";
                
                var displayTitle = resultCounter + ". " + originalTitle + origin + source + " (" + (bestScore.rate * 100).toFixed(0) + " %)";
                
                filtered.push({ 
                    item: { name: displayTitle, abc: abc }, 
                    oct: bestScore.oct, 
                    trans: bestScore.trans 
                });
                resultCounter++;
            }
            if (filtered.length >= 200) break;
        }
        renderResults(filtered);
   // LISÄYS: Lisätään "Lisää kaikki" -nappi tulosten alkuun, jos tuloksia löytyi
        if (filtered.length > 0) {
            var addAllBtn = document.createElement('button');
            addAllBtn.innerHTML = "⭐ Lisää kaikki hakutulokset suosikkeihin";
            addAllBtn.className = "add-all-favorites-btn"; // Voit tyylitellä CSS:llä
            addAllBtn.style = "display: block; width: 100%; margin: 10px 0; padding: 10px; background: #ffc107; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;";
            
            addAllBtn.onclick = function() {
                addAllResultsToFavorites(filtered);
            };

            // Lisätään nappi hakutulosten alkuun
            resultsDiv.insertBefore(addAllBtn, resultsDiv.firstChild);
        }
    }, 50);
}

// --- Hae 5 (prototyyppi): muunnoskustannuspisteytys ---
// Toisin kuin Hae 3/4, Hae 5 ei rajaa pelkällä virheprosentilla vaan
// järjestää kappaleet sen mukaan, kuinka paljon melodiaa pitää muuttaa
// D-pitkähuilulle sopivaksi:
//  - vain melodiarivit parsitaan (otsikoiden ym. kirjaimia ei lasketa nuoteiksi)
//  - g2 -> g# on halpa muunnos (0,1), muut sopimattomat sävelet painavat
//    täyden virheen verran tai enemmän etäisyyden mukaan
//  - pitkät, tahdin alussa olevat ja fraasin päättävät sävelet painavat enemmän
//  - erilaisista ongelmasävelistä ja korkealla pysyttelemisestä lisäpisteitä
//  - kova yläraja c3 (askel 22), alaraja d1 (askel 0),
//    viimeisen sävelen on oltava toonika
//  - transponointi valitaan samalla pisteytyksellä
// Liukusäädin ei rajaa Hae 5:n tuloksia; näytetään 200 parasta.
var HAE5_STEP_NAMES = {0:'d1',1:'eb1',2:'e1',3:'f1',4:'f#1',5:'g1',6:'g#1',7:'a1',8:'bb1',9:'b1',10:'c2',11:'c#2',12:'d2',13:'eb2',14:'e2',15:'f2',16:'f#2',17:'g2',18:'g#2',19:'a2',20:'bb2',21:'b2',22:'c3',23:'c#3',24:'d3'};

// Sävellajin etumerkit Hae 5:lle. Oma apufunktio, koska vanha
// getKeyAccidentals muuttaa juuren isoiksi kirjaimiksi (Bb -> BB),
// jolloin alennussävellajien etumerkit jäävät löytymättä.
function hae5KeyAccidentals(root, mode) {
    var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11,'Cb':11};
    // Suhteellinen duuri nimetään juuren kirjoitustavan mukaan: b-juuri -> b-duuri
    // (Db eikä C#, Gb eikä F#), #-juuri -> #-duuri. Muuten etumerkit osuvat
    // vääriin sävelkirjaimiin (esim. Ebdor luettaisiin C#-duurin ylennysillä).
    var reverseSharp = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
    var reverseFlat = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','Cb'];
    var val = semitones[root];
    if (val === undefined) return {};
    mode = (mode || '').toLowerCase();
    if (mode.indexOf('min') !== -1 || mode === 'm') val += 3;
    else if (mode.indexOf('dor') !== -1) val -= 2;
    else if (mode.indexOf('mix') !== -1) val -= 7;
    else if (mode.indexOf('lyd') !== -1) val -= 5;
    else if (mode.indexOf('phr') !== -1) val -= 4;
    else if (mode.indexOf('loc') !== -1) val += 1;
    var rel = (root.indexOf('#') !== -1 ? reverseSharp : reverseFlat)[((val % 12) + 12) % 12];
    var sharpsOrder = ['F','C','G','D','A','E','B'];
    var flatsOrder = ['B','E','A','D','G','C','F'];
    var sharpCounts = {'G':1,'D':2,'A':3,'E':4,'B':5,'F#':6,'C#':7};
    var flatCounts = {'F':1,'Bb':2,'Eb':3,'Ab':4,'Db':5,'Gb':6,'Cb':7};
    var acc = {};
    if (sharpCounts[rel]) {
        for (var i = 0; i < sharpCounts[rel]; i++) acc[sharpsOrder[i]] = 1;
    } else if (flatCounts[rel]) {
        for (var j = 0; j < flatCounts[rel]; j++) acc[flatsOrder[j]] = -1;
    }
    return acc;
}

function hae5ParseDuration(str, unit) {
    if (!str) return unit;
    if (str.indexOf('/') !== -1) {
        var parts = str.split('/');
        var num = parts[0] ? parseInt(parts[0], 10) : 1;
        var den = parts[1] ? parseInt(parts[1], 10) : 2;
        return unit * num / den;
    }
    return unit * parseInt(str, 10);
}

// Parsii ABC:stä vain melodian: sävelkorkeudet (C=0), kestot neljäsosina,
// sijainti tahdissa ja fraasinpäätökset. Palauttaa null, jos K:-rivi puuttuu.
function hae5ParseMelody(abc) {
    if (!abc) return null;
    abc = abc.replace(/\\\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\\//g, '/');
    var keyMatch = abc.match(/^K:[ \t]*([A-G][b#]?)[ \t]*([A-Za-z]*)/m);
    if (!keyMatch) return null;
    var root = keyMatch[1];
    var mode = (keyMatch[2] || '').toLowerCase();
    var kacc = hae5KeyAccidentals(root, mode);
    var lMatch = abc.match(/^L:\s*1\/(\d+)/m);
    var unit = lMatch ? 4 / parseInt(lMatch[1], 10) : 0.5;
    var meterMatch = abc.match(/^M:\s*(.*)$/m);
    var meter = meterMatch ? meterMatch[1].trim() : '4/4';
    var beat = 1.0;
    if (meter === '6/8' || meter === '9/8' || meter === '12/8' || meter === '3/8') {
        beat = 1.5;
    } else {
        var mm = meter.match(/^(\d+)\/(\d+)/);
        if (mm) beat = 4 / parseInt(mm[2], 10);
    }

    // Vain melodiastemma (V:1); [K:...]-vaihdokset säilytetään parsintaa varten
    var s = melodyBodyLines(abc).join('\n')
        .replace(/"[^"]*"/g, '')            // sointumerkit ja huomiot
        .replace(/![^!]*!/g, '')            // koristeet
        .replace(/\[(?![Kk]:)[A-Za-z]:[^\]]*\]/g, ''); // muut rivinsisäiset kentät

    var BASE = {C:0, D:2, E:4, F:5, G:7, A:9, B:11};
    var notes = [];
    var barAcc = {};
    var bar = 0, pos = 0.0;
    var pendingFactor = 1.0;
    var tupletLeft = 0, tupletFactor = 1.0;
    var grace = false;

    function pitchOf(noteStr) {
        var m = noteStr.match(/^(\^\^|__|[\^_=])?([A-Ga-g])([,']*)/);
        var acc = m[1], letter = m[2], octs = m[3];
        var v = BASE[letter.toUpperCase()] + (letter === letter.toLowerCase() ? 12 : 0);
        for (var i = 0; i < octs.length; i++) v += (octs[i] === "'") ? 12 : -12;
        var accKey = letter.toUpperCase() + '_' + Math.floor(v / 12);
        if (acc) {
            var delta = {'^':1, '^^':2, '_':-1, '__':-2, '=':0}[acc];
            barAcc[accKey] = delta;
            v += delta;
        } else if (barAcc[accKey] !== undefined) {
            v += barAcc[accKey];
        } else if (kacc[letter.toUpperCase()]) {
            v += kacc[letter.toUpperCase()];
        }
        return v;
    }

    function addNote(pitch, dur, isGrace) {
        var d = dur * pendingFactor;
        if (tupletLeft > 0) { d *= tupletFactor; tupletLeft--; }
        pendingFactor = 1.0;
        if (d <= 0) return null; // nollakestoiset = toinen ääni, ei melodiaa
        if (isGrace) d = Math.min(d, unit * 0.25);
        var prev = notes[notes.length - 1];
        if (prev && prev.tieNext && prev.pitch === pitch && !isGrace) {
            prev.dur += d;
            prev.tieNext = false;
            pos += d;
            return prev;
        }
        var n = {pitch: pitch, dur: d, pos: pos, bar: bar, grace: !!isGrace, tieNext: false, phraseEnd: false};
        notes.push(n);
        pos += d;
        return n;
    }

    var tokenRe = /(\[K:[^\]]*\])|(\|\||:\||\|:|::|\||\[\d|\])|(\(\d+(?::\d+){0,2})|(>+|<+)|([{}])|(\[[^\]]+\](?:\d+(?:\/\d*)?|\/\d*)?-?)|((?:\^\^|__|[\^_=])?[A-Ga-g][,']*(?:\d+(?:\/\d*)?|\/\d*)?-?)|([zxZX](?:\d+(?:\/\d*)?|\/\d*)?)|(.)/g;
    var m;
    while ((m = tokenRe.exec(s)) !== null) {
        if (m[1]) { // sävellajin vaihdos
            var km = m[1].match(/^\[K:\s*([A-G][b#]?)[ \t]*([A-Za-z]*)/);
            if (km) {
                kacc = hae5KeyAccidentals(km[1], (km[2] || '').toLowerCase());
                barAcc = {};
            }
        } else if (m[2]) { // tahtiviiva
            if (m[2] === ']') continue;
            if (notes.length && (m[2] === '||' || m[2] === ':|' || m[2] === '::' || m[2][0] === '[')) {
                notes[notes.length - 1].phraseEnd = true;
            }
            bar++; pos = 0.0; barAcc = {};
        } else if (m[3]) { // trioli ym.
            var num = parseInt(m[3].substring(1).split(':')[0], 10);
            tupletLeft = num;
            tupletFactor = {2:1.5, 3:2/3, 4:0.75, 5:0.8, 6:2/3, 7:6/7, 8:0.75, 9:2/3}[num] || 1.0;
        } else if (m[4]) { // pisteellinen rytmi > <
            var k = m[4].length;
            var prevN = notes[notes.length - 1];
            if (m[4][0] === '>') {
                if (prevN) { var extra = prevN.dur * (1 - Math.pow(0.5, k)); prevN.dur += extra; pos += extra; }
                pendingFactor = Math.pow(0.5, k);
            } else {
                if (prevN) { var cut = prevN.dur * (1 - Math.pow(0.5, k)); prevN.dur -= cut; pos -= cut; }
                pendingFactor = 2 - Math.pow(0.5, k);
            }
        } else if (m[5]) { // korusävelet { }
            grace = (m[5] === '{');
        } else if (m[6]) { // sointu: melodia = ylin sävel
            var inner = m[6];
            var chordTie = inner.charAt(inner.length - 1) === '-';
            var durM = inner.match(/\](\d+(?:\/\d*)?|\/\d*)?-?$/);
            var chordDur = hae5ParseDuration(durM ? durM[1] : '', unit);
            var pitches = (inner.substring(1, inner.indexOf(']'))
                .match(/(?:\^\^|__|[\^_=])?[A-Ga-g][,']*/g) || []).map(pitchOf);
            if (pitches.length) {
                var addedChord = addNote(Math.max.apply(null, pitches), chordDur, grace);
                if (addedChord && chordTie) addedChord.tieNext = true;
            }
        } else if (m[7]) { // nuotti
            var ns = m[7];
            var tie = ns.charAt(ns.length - 1) === '-';
            var core = tie ? ns.substring(0, ns.length - 1) : ns;
            var ndurM = core.match(/[,']*(\d+(?:\/\d*)?|\/\d*)?$/);
            var ndur = hae5ParseDuration(ndurM ? ndurM[1] : '', unit);
            var added = addNote(pitchOf(core), ndur, grace);
            if (added && tie) added.tieNext = true;
        } else if (m[8]) { // tauko
            var rdurM = m[8].match(/(\d+(?:\/\d*)?|\/\d*)?$/);
            pos += hae5ParseDuration(rdurM ? rdurM[1] : '', unit) * pendingFactor;
            pendingFactor = 1.0;
        }
        // muut merkit ohitetaan
    }
    if (notes.length) notes[notes.length - 1].phraseEnd = true;
    return {root: root, mode: mode, meter: meter, beat: beat, notes: notes, bars: bar};
}

// Pisteyttää yhden transponoinnin. shift = trans + oct*12 - 2 (D-logiikka).
// Palauttaa null, jos sävelalue tai loppusävel ei kelpaa.
function hae5Score(parsed, shift, target) {
    var notes = parsed.notes;
    if (!notes.length) return null;
    var steps = notes.map(function(n) { return n.pitch + shift; });
    var maxStep = Math.max.apply(null, steps);
    var minStep = Math.min.apply(null, steps);
    if (maxStep > 22 || minStep < 0) return null;
    var finalStep = steps[steps.length - 1];
    if (allowedD.indexOf(finalStep) === -1 && finalStep !== 17) return null;
    if (target !== undefined && ((finalStep % 12) + 12) % 12 !== ((target - 2) % 12 + 12) % 12) return null;

    var num = 0.0, den = 0.0;
    var rawErr = 0, gCount = 0, hard = {};
    var highDur = 0.0, totalDur = 0.0;
    notes.forEach(function(n, i) {
        var st = steps[i];
        var w = Math.sqrt(Math.max(n.dur, 0.01));
        if (n.grace) w *= 0.25;
        if (Math.abs(n.pos) < 1e-6) w *= 1.4;
        else if (Math.abs(n.pos / parsed.beat - Math.round(n.pos / parsed.beat)) < 1e-6) w *= 1.15;
        if (n.phraseEnd) w *= 2.0;
        var c;
        if (harmonicOpen.indexOf(st) !== -1) c = 0.0;
        else if (harmonicClosed.indexOf(st) !== -1) c = 0.01;
        else if (harmonicHalf.indexOf(st) !== -1) c = 0.03;
        else if (st === 17) { c = 0.10; gCount++; rawErr++; }        // g2 -> g#
        else if (st === 5) { c = 0.25; rawErr++; hard[st] = (hard[st] || 0) + 1; } // g1 -> g#1
        else {
            var dist = Math.min.apply(null, allowedD.map(function(a) { return Math.abs(st - a); }));
            c = 1.0 + 0.5 * (dist - 1);
            rawErr++;
            hard[st] = (hard[st] || 0) + 1;
        }
        num += w * c;
        den += w;
        totalDur += n.dur;
        if (st >= 20) highDur += n.dur;
    });
    var base = den ? 100 * num / den : 999;
    var distinctHard = Object.keys(hard).length;
    var score = base + 0.4 * distinctHard + 3.0 * (totalDur ? highDur / totalDur : 0);
    return {
        score: score,
        rawErrPct: 100 * rawErr / notes.length,
        maxStep: maxStep,
        gCount: gCount,
        hard: hard
    };
}

var searchHae5Btn = document.getElementById('searchHae5Btn');
if (searchHae5Btn) {
    searchHae5Btn.onclick = function() {
        hideUndo();
        hae5Search();
    };
}

function hae5Search() {
    var query = document.getElementById('searchInput').value.toLowerCase().trim();
    var resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = "Etsitään Hae 5 -pisteytyksellä (muunnoskustannus, max c3)...";
    resultsDiv.style.display = "block";

    setTimeout(function() {
        var candidates = getFilteredLibrary();
        if (query !== "") {
            candidates = candidates.filter(function(f) {
                var abc = f.abc || f.notation || f.content || "";
                var title  = (abc.match(/^T:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                var origin = (abc.match(/^O:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                var source = (abc.match(/^S:\s*(.*)/m) || ["", ""])[1].toLowerCase();
                return title.includes(query) || origin.includes(query) || source.includes(query);
            });
        }

        var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};
        var scored = [];
        var batchIndex = 0;

        // Käsitellään erissä, ettei selain jäädy isolla lähteellä
        function processBatch() {
        var batch = candidates.slice(batchIndex, batchIndex + 2000);
        batch.forEach(function(item) {
            if (!item) return;
            var abc = item.abc || item.notation || item.content || "";
            if (!abc || abc.length > 30000) return;
            var parsed = hae5ParseMelody(abc);
            if (!parsed || parsed.notes.length < 16 || parsed.bars < 4) return;

            var startVal = semitones[parsed.root] || 0;
            var targets = getTargetTranspositions(parsed.mode);
            var seenShifts = {};
            var best = null, bestTrans = 0, bestOct = 0;
            targets.forEach(function(targetVal) {
                [targetVal - startVal, targetVal - startVal + 12, targetVal - startVal - 12].forEach(function(trans) {
                    [-1, 0, 1].forEach(function(oct) {
                        var shift = trans + oct * 12 - 2;
                        if (seenShifts[shift]) return;
                        seenShifts[shift] = true;
                        var sc = hae5Score(parsed, shift, targetVal);
                        if (sc && (!best || sc.score < best.score)) {
                            best = sc; bestTrans = trans; bestOct = oct;
                        }
                    });
                });
            });
            if (!best) return;

            var titleMatch  = abc.match(/^T:\s*(.*)/m);
            var originMatch = abc.match(/^O:\s*(.*)/m);
            var sourceMatch = abc.match(/^S:\s*(.*)/m);
            scored.push({
                abc: abc,
                title: titleMatch ? titleMatch[1].trim() : "Nimetön",
                origin: originMatch ? originMatch[1].trim() : "",
                source: sourceMatch ? sourceMatch[1].trim() : "",
                score: best.score,
                rawErrPct: best.rawErrPct,
                gCount: best.gCount,
                hard: best.hard,
                maxStep: best.maxStep,
                trans: bestTrans,
                oct: bestOct
            });
        });
        batchIndex += batch.length;
        if (batchIndex < candidates.length) {
            resultsDiv.innerHTML = "Etsitään Hae 5 -pisteytyksellä... " + Math.round(100 * batchIndex / candidates.length) + " %";
            setTimeout(processBatch, 0);
            return;
        }
        finishSearch();
        }

        function finishSearch() {
        scored.sort(function(a, b) { return a.score - b.score; });
        var top = scored.slice(0, 200);

        var filtered = top.map(function(r, idx) {
            var hardText = Object.keys(r.hard).sort(function(a, b) { return a - b; })
                .map(function(st) { return (HAE5_STEP_NAMES[st] || st) + "×" + r.hard[st]; }).join(", ");
            var displayTitle = (idx + 1) + ". " + r.title
                + (r.origin ? " (" + r.origin + ")" : "")
                + (r.source ? " [" + r.source + "]" : "")
                + " — pisteet " + r.score.toFixed(2).replace('.', ',')
                + " · virhe " + r.rawErrPct.toFixed(0) + " %"
                + " · g2→g# ×" + r.gCount
                + " · max " + (HAE5_STEP_NAMES[r.maxStep] || r.maxStep)
                + (hardText ? " · ongelmat: " + hardText : "");
            return {
                item: { name: displayTitle, abc: r.abc },
                oct: r.oct,
                trans: r.trans,
                useTransposition: true
            };
        });

        renderResults(filtered);
        if (filtered.length > 0) {
            var info = document.createElement('div');
            info.style = "margin: 10px 0; font-size: 0.9em;";
            info.textContent = "Hae 5: " + scored.length + " kappaletta läpäisi ehdot (max c3, viimeinen sävel toonika), näytetään " + filtered.length + " parasta muunnoskustannuksen mukaan.";
            resultsDiv.insertBefore(info, resultsDiv.firstChild);

            var addAllBtn = document.createElement('button');
            addAllBtn.innerHTML = "⭐ Lisää kaikki hakutulokset suosikkeihin";
            addAllBtn.className = "add-all-favorites-btn";
            addAllBtn.style = "display: block; width: 100%; margin: 10px 0; padding: 10px; background: #ffc107; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;";
            addAllBtn.onclick = function() {
                addAllResultsToFavorites(filtered);
            };
            resultsDiv.insertBefore(addAllBtn, resultsDiv.firstChild);
        }
        }
        processBatch();
    }, 50);
}
// --- Hae 5 loppuu ---

// Apufunktio, joka tarkistaa pysyvätkö kaikki nuotit annetun rajan alapuolella ohjelman omalla asteikolla
function isNoteRangeOk(abc, trans, oct, maxNoteLimit) {
    // Vain melodiastemman sävelet, sävellajin etumerkit ja vaihdokset huomioiden
    var pitches = melodyPitches(abc);
    for (var i = 0; i < pitches.length; i++) {
        var finalStep = pitches[i] + trans + (oct * 12) - 2;
        if (finalStep > maxNoteLimit) return false;
    }
    return true;
}


// Apufunktio soivien nuottien laskemiseen (vain melodiastemma)
function hasEnoughPlayableNotes(abc) {
    if (!abc) return false;
    return melodyPitches(abc).length >= 4;
}

// --- MUUTETTU randomStrictSearch (Arvonta2) suodattimilla ---
function randomStrictSearch() {
    var library = getFilteredLibrary(); // Korvattu [...window.harpLibrary]
    if (!library || library.length === 0) {
        alert("Valitusta lähteestä ei löytynyt kappaleita.");
        return;
    }

    // Luodaan kopio kirjastosta ja sekoitetaan se
    var libraryCopy = [...window.harpLibrary];
    for (let i = libraryCopy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [libraryCopy[i], libraryCopy[j]] = [libraryCopy[j], libraryCopy[i]];
    }

    var found = false;
    var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};

    // Käydään kirjastoa läpi kunnes löytyy sopiva
    for (var i = 0; i < libraryCopy.length; i++) {
        var item = libraryCopy[i];
        var abc = item.abc || item.notation || item.content || "";

	// UUSI SUODATIN: Pitää olla vähintään 4 soivaa nuottia (tauot ei riitä)
        if (!hasEnoughPlayableNotes(abc)) {
            continue;
        }
		
        // --- SUODATIN 1: Pituus (vähintään 5 tahtia) ---
        // Lasketaan tahtiviivat vain melodiastemmasta
        var barCount = (melodyBodyLines(abc).join(' ').match(/\|/g) || []).length;
        if (barCount <= 5) continue; // pystyviivojen eli tahtiviivojen vähimmäismäärä

        var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
        if (!keyMatch) continue;

        var startNote = keyMatch[1];
        var mode = (keyMatch[2] || "").toLowerCase().trim();
        var startVal = semitones[startNote] || 0;

        var targets = [];
        if (mode.includes("lyd")) targets = [2];
        else if (mode.includes("mix")) targets = [4];
        else if (mode.includes("dor")) targets = [9, 7];
        else if (mode.includes("min") || mode === "m") targets = [2, 9, 11];
        else targets = [2, 9];

        var bestMatchFoundForThisSong = false;

        for (let targetVal of targets) {
            var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
            for (let trans of transOptions) {
                for (let oct of [-1, 0, 1]) {
                    
                    // Tarkistetaan virheaste (tavoite 100% sopivuus = 0.0)
                    var rate = countErrorRate(abc, trans, oct);
                    
                    if (rate <= 0.01) {
                        // --- SUODATIN 2: Korkein sävel (max 24), vain melodia
                        var tooHigh = melodyPitches(abc).some(function(v) {
                            return v + trans + (oct * 12) - 2 > 24;
                        });

                        if (!tooHigh) {
                            document.getElementById('abcInput').value = abc;
                            window.currentTranspose = trans;
                            window.currentOctave = oct;
                            processAbc();
                            found = true;
                            bestMatchFoundForThisSong = true;
                            break;
                        }
                    }
                }
                if (bestMatchFoundForThisSong) break;
            }
            if (bestMatchFoundForThisSong) break;
        }

        if (found) break;
    }

    if (!found) {
        alert("Sopivaa kappaletta ei löytynyt tällä kertaa. Yritä uudelleen.");
    }
}

// ARVONTA 3 FUNKTIO
    // Sekoitetaan vain pieni osa kirjastoa kerrallaan tai rajoitetaan läpikäyntiä
    
async function randomStrictSearchLimited() {
    var library = getFilteredLibrary();
    if (!library || library.length === 0) {
        alert("Valitusta lähteestä ei löytynyt kappaleita.");
        return;
    }
    
    // resultsDiv.innerHTML = "Arvotaan sopivaa kappaletta...";
    // resultsDiv.style.display = "block";
    
    var slider = document.getElementById('errorRateSlider');
    var allowedErrorThreshold = slider ? (parseFloat(slider.value) / 100) : 0;
    var resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = "Etsitään sopivaa...";
    resultsDiv.style.display = "block";

    // Kopioidaan ja sekoitetaan
    var pool = [...library];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    var found = false;
    var maxAttempts = Math.min(pool.length, 3000);
    const semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};

    for (var i = 0; i < maxAttempts; i++) {
        var item = pool[i];
        var abc = item.abc || item.notation || item.content || "";

	// UUSI SUODATIN: Pitää olla vähintään 4 soivaa nuottia (tauot ei riitä)
        if (!hasEnoughPlayableNotes(abc)) {
            continue;
        }
		
        if ((melodyBodyLines(abc).join(' ').match(/\|/g) || []).length <= 5) continue;

        var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
        if (!keyMatch) continue;

        var startNote = keyMatch[1];
        var mode = (keyMatch[2] || "").toLowerCase().trim();
        var startVal = semitones[startNote] || 0;
        var targets = (mode.includes("min") || mode === "m") ? [2, 9, 11] : [2, 9];

        for (let targetVal of targets) {
            var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
            for (let trans of transOptions) {
                for (let oct of [-1, 0, 1]) {
                    var rate = countErrorRate(abc, trans, oct);
                    if (rate <= allowedErrorThreshold) {
                        document.getElementById('abcInput').value = abc;
                        window.currentTranspose = trans;
                        window.currentOctave = oct;
                        processAbc();
                        found = true;
                        break;
                    }
                }
                if (found) break;
            }
            if (found) break;
        }
        if (found) break;
    }

    resultsDiv.style.display = "none";
    if (!found) alert("Ei löytynyt ehtoja vastaavaa kappaletta.");
}

async function randomStrictSearchLimited() {
    if (!window.harpLibrary || window.harpLibrary.length === 0) {
        alert("Kirjastoa ei ole vielä ladattu.");
        return;
    }

    // Luetaan liukusäätimen arvo
    var slider = document.getElementById('errorRateSlider');
    var allowedErrorThreshold = slider ? (parseFloat(slider.value) / 100) : 0;

    var resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = "Etsitään sopivaa kappaletta...";
    resultsDiv.style.display = "block";

    var library = [...window.harpLibrary];
    for (let i = library.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [library[i], library[j]] = [library[j], library[i]];
    }

    var found = false;
    const semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};
    var maxAttempts = Math.min(library.length, 5000);

    for (var i = 0; i < maxAttempts; i++) {
        var item = library[i];
        var abc = item.abc || item.notation || item.content || "";

		// UUSI SUODATIN: Pitää olla vähintään 4 soivaa nuottia (tauot ei riitä)
        if (!hasEnoughPlayableNotes(abc)) {
            continue;
        }
        
        if ((melodyBodyLines(abc).join(' ').match(/\|/g) || []).length <= 5) continue; 

        var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
        if (!keyMatch) continue;

        var parsedPitches = melodyPitches(abc);
        if (parsedPitches.length === 0) continue;

        var startNote = keyMatch[1];
        var mode = (keyMatch[2] || "").toLowerCase().trim();
        var startVal = semitones[startNote] || 0;

        var targets = (mode.includes("min") || mode === "m") ? [2, 9, 11] : [2, 9];

        for (let targetVal of targets) {
            var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
            for (let trans of transOptions) {
                for (let oct of [-1, 0, 1]) {
                    let errCount = 0;
                    let tooHigh = false;
                    let shift = trans + (oct * 12) - 2;

                    for (let v of parsedPitches) {
                        let finalStep = v + shift;
                        if (finalStep > 22) { tooHigh = true; break; } // korkein sallittu sävel 22 eli c3
                        if (allowedD.indexOf(finalStep) === -1) errCount++;
                    }

                    var currentRate = errCount / parsedPitches.length;

                    if (!tooHigh && currentRate <= allowedErrorThreshold) {
                        document.getElementById('abcInput').value = abc;
                        window.currentTranspose = trans;
                        window.currentOctave = oct;
                        processAbc();
                        found = true;
                        break;
                    }
                }
                if (found) break;
            }
            if (found) break;
        }
        if (found) break;
    }
    resultsDiv.style.display = "none";
    if (!found) alert("Ei löytynyt matalaa kappaletta näillä ehdoilla.");
}




function countErrorRate(abc, trans, oct) {
    // Vain melodiastemman sävelet; otsikoiden, huomautusten, koristeiden
    // ja säestysstemman kirjaimia ei lasketa. Sävellajin etumerkit,
    // tahdin tilapäiset etumerkit ja [K:...]-vaihdokset huomioidaan.
    var pitches = melodyPitches(abc);
    if (pitches.length === 0) return 1;
    var errCount = 0;
    pitches.forEach(function(v) {
        var step = v + trans + (oct * 12) - 2;
        if (allowedD.indexOf(step) === -1) errCount++;
    });
    return errCount / pitches.length;
}

document.getElementById('searchStrictBtn').onclick = async function() {
hideUndo();
    var query = document.getElementById('searchInput').value.toLowerCase().trim();
    var resultsDiv = document.getElementById('searchResults');
    
   // KORJAUS 1: Käytetään valittua kirjastoa (esim. vain Tarkistusnuotit)
    var candidates = getFilteredLibrary();

    resultsDiv.innerHTML = "Etsitään tiukalla suodatuksella (max 4s)...";
    resultsDiv.style.display = "block";

    var filtered = [];
    var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};

    // Aikarajan asetus
    var startTime = performance.now();
    var timeLimit = 4000; // 4 sekuntia millisekunteina

    for (var i = 0; i < candidates.length; i++) {
        // TARKISTUS: Onko aika loppunut?
        if (performance.now() - startTime > timeLimit) break; 

        var item = candidates[i];
        if (!item) continue;

        // KORJAUS 2: Jos query on tyhjä, päästetään kaikki läpi analyysiin. 
        // Jos queryssä on tekstiä, suodatetaan nimen perusteella.
        if (query !== "") {
            var name = (item.name || "").toLowerCase();
            if (name.indexOf(query) === -1) continue;
        }

        var abc = item.abc || item.notation || item.content || "";
        var keyMatch = abc.match(/^K:\s*([A-G][b#]?)\s*([a-zA-Z]*)/m);
        if (!keyMatch) continue;

        var startNote = keyMatch[1];
        var mode = (keyMatch[2] || "").toLowerCase().trim();
        var startVal = semitones[startNote] || 0;

        var targets = [];
        if (mode.includes("lyd")) targets = [2];
        else if (mode.includes("mix")) targets = [4];
        else if (mode.includes("dor")) targets = [9, 7, 4];
        else if (mode.includes("min") || mode === "m") targets = [2, 9, 11];
        else targets = [2, 9];

        var bestScore = { rate: 1.1, oct: 0, trans: 0 };

        targets.forEach(targetVal => {
            var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
            transOptions.forEach(trans => {
                [-1, 0, 1].forEach(oct => {
                    var rate = countErrorRate(abc, trans, oct);
                    if (rate < bestScore.rate) {
                        bestScore = { rate: rate, oct: oct, trans: trans };
                    }
                });
            });
        });

       // Speksien mukainen 90% raja (rate <= 0.1)
        if (bestScore.rate <= 0.1) {
            filtered.push({ 
                item: item, 
                oct: bestScore.oct, 
                trans: bestScore.trans,
                info: "Sopivuus: " + ((1 - bestScore.rate) * 100).toFixed(0) + "%" 
            });
        }
        // Estetään listaamasta tuhansia tuloksia kerralla
        if (filtered.length > 50) break;
    }

    renderResults(filtered);
    
    // Jos haku loppui kesken, lisätään pieni ilmoitus
    if (performance.now() - startTime > timeLimit) {
        var notice = document.createElement('div');
        notice.style.fontSize = "0.8em";
        notice.style.color = "#666";
        notice.style.padding = "5px";
        notice.innerText = "Näytetään vain ensimmäiset 4 sekunnin aikana löytyneet tulokset.";
        resultsDiv.prepend(notice);
    }
};

function renderResults(res) {  
    resultsDiv.innerHTML = res.length === 0 ? "Ei tuloksia." : "";  
    res.forEach(r => {  
        var d = document.createElement('div');  
        d.className = 'result-item';  
        d.innerHTML = "<strong>" + r.item.name + "</strong>";  
        d.onclick = function() {

    abcInput.value = (r.item.abc || r.item.notation || r.item.content || "")
    .replace(/![^!]*!/g, '')
    .replace(/!/g, '');

resultsDiv.style.display = "none";

    if (r.useTransposition) {
        // Hae 5 valitsi transponoinnin pisteytyksellä, käytetään sitä sellaisenaan
        window.currentTranspose = r.trans;
        window.currentOctave = r.oct;
    } else {
        autoTransposeFromKey(abcInput.value);
    }

    processAbc();

};
        
        resultsDiv.appendChild(d);  
    });  
}

// --- UUSI APUFUNKTIO: Transponoi ABC-tekstin fyysisesti latausta varten ---
function getTransposedAbcText(abcText, semitones) {
    if (!semitones || semitones === 0) return abcText;

    var keys = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
    var sharps = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    var useSharps = [7, 2, 9, 4, 11, 6, 1, 8]; // Sävellajit, jotka suosivat ristejä

    // Perusnuottien arvot (C = 0)
    var basePitch = { 'C':0, 'D':2, 'E':4, 'F':5, 'G':7, 'A':9, 'B':11, 'c':12, 'd':14, 'e':16, 'f':17, 'g':19, 'a':21, 'b':23 };

    var lines = abcText.split('\n');
    var newLines = lines.map(function(line) {
        
        // 1. Sävellajin (K:) transponointi
        if (/^(K:\s*)([A-G][b#]?)(.*)/i.test(line)) {
            var match = line.match(/^(K:\s*)([A-G][b#]?)(.*)/i);
            var prefix = match[1];
            var root = match[2].charAt(0).toUpperCase() + match[2].slice(1);
            var suffix = match[3];

            var index = keys.indexOf(root);
            if (index === -1) index = sharps.indexOf(root);
            if (index !== -1) {
                var newIndex = ((index + semitones) % 12 + 12) % 12;
                var newRoot = useSharps.includes(newIndex) ? sharps[newIndex] : keys[newIndex];
                return prefix + newRoot + suffix;
            }
            return line;
        }

        // 2. Ohitetaan otsikot ja sanoitukset (mutta K-rivi käsiteltiin jo yllä)
        if (/^[A-Z]:/.test(line) && !line.startsWith('K:')) return line;
        if (line.trim().startsWith('w:')) return line;
        if (line.trim().startsWith('%')) return line; // Ohitetaan kommentit

        // 3. Nuottien fyysinen transponointi
        return line.replace(/([\^_=]?)([A-Ga-g])([,']*)([0-9\/]*)/g, function(match, acc, note, octs, dur) {
            if (basePitch[note] === undefined) return match; // Varmistus

            var v = basePitch[note];
            if (acc === '^') v++;
            if (acc === '_') v--;
            for (var j = 0; j < octs.length; j++) {
                if (octs[j] === ',') v -= 12;
                if (octs[j] === "'") v += 12;
            }

            // Lisätään transponointi
            v += semitones;

            // Lasketaan uusi nuotti
            var absPitch = ((v % 12) + 12) % 12;
            var octShift = Math.floor(v / 12);
            
            var rawName = sharps[absPitch]; 
            var finalAcc = "";
            
            if (rawName.length > 1) { 
                finalAcc = "^";
                rawName = rawName.charAt(0);
            } else if (acc === '_' || acc === '^') {
                finalAcc = "="; // Palautusmerkki, jos siirrytään valkoiselle koskettimelle
            }

            if (octShift > 0) {
                rawName = rawName.toLowerCase();
                octShift--; 
            }
            
            var octaveMarks = "";
            if (octShift > 0) {
                octaveMarks = "'".repeat(octShift);
            } else if (octShift < 0) {
                octaveMarks = ",".repeat(Math.abs(octShift));
            }

            return finalAcc + rawName + octaveMarks + dur;
        });
    });

    return newLines.join('\n');
}

// --- PÄIVITETTY LATAUSFUNKTIO ---
function updateAbcDownload(abc) {
    var downloadContainer = document.getElementById('abc-download'); 
    if (!downloadContainer) return;

    // 1. Symbolien korvaus
    var cleanedAbc = abc.replace(/⬤/g, "\u25CF")
                        .replace(/◯/g, "\u25CB")
                        .replace(/◒/g, "\u25D2");

    // 2. KOKONAISVALTAINEN TRANSPONOINTI LATAUSTA VARTEN
    // Oletetaan, että transponointi tallentuu window.currentTranspose -muuttujaan
    var transSemitones = window.currentTranspose || 0;
    if (transSemitones !== 0) {
        // Ajetaan teksti uuden myllyn läpi
        cleanedAbc = getTransposedAbcText(cleanedAbc, transSemitones);
    }

    // 3. Luodaan tiedosto ja latauslinkki
    var blob = new Blob([cleanedAbc], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);

    var titleMatch = cleanedAbc.match(/^T:\s*(.*)/m);
    var fileName = titleMatch ? titleMatch[1].trim().replace(/[^a-z0-9]/gi, '_') + ".abc" : "nuotit.abc";

    downloadContainer.innerHTML = `
        <a href="${url}" 
           download="${fileName}" 
           style="display:inline-block; padding:10px 20px; background:#3498db; color:white; text-decoration:none; border-radius:5px; font-weight:bold;">
           ⬇️ABC
        </a>`;
}





// 1. Luodaan "Takaisin" -nappi dynaamisesti (jos sitä ei ole)
let exitBtn = document.getElementById('exitFocusMode');
if (!exitBtn) {
    exitBtn = document.createElement('button');
    exitBtn.id = "exitFocusMode";
    exitBtn.innerHTML = "🔙 Lopeta pelkistetty tila";
    document.body.appendChild(exitBtn);
}

// 2. Hallitaan näkymän vaihtoa
const toggleBtn = document.getElementById('toggleFocusMode');

if (toggleBtn) {
    toggleBtn.onclick = function() {
        document.body.classList.add('focus-mode');
        setupFocusLayout(true);
    };
}

exitBtn.onclick = function() {
    document.body.classList.remove('focus-mode');
    setupFocusLayout(false);
};

document.getElementById('randomStrictFixBtn').onclick = function() {
    // 1. Aloitetaan puhtaalta pöydältä
    hideUndo();

    // 2. Suoritetaan haku (Arvonta 3)
    randomStrictSearchLimited();

    // 3. Korjausvaihe viiveellä
    setTimeout(function() {
        var abcInput = document.getElementById('abcInput');
        
        // Tallennetaan alkuperäinen kumoa-toimintoa varten
        lastOriginalAbc = abcInput.value;
        
        // 4. Suoritetaan Korjaa sävelet 2
        var fixBtn = document.getElementById('fixNotesBtn2');
        if (fixBtn) {
            fixBtn.onclick();
        }
        
        if (typeof processAbc === "function") processAbc();

        // --- UUSI OSA: AUTOMAATTINEN SOITTO PELKISTETYSSÄ TILASSA ---
        // Tarkistetaan onko "focus-mode" päällä
        if (document.body.classList.contains('focus-mode')) {
            // Annetaan soittimelle pieni hetki päivittää nuotit sisäisesti
            setTimeout(function() {
                if (synthControl) {
                    // Kutsutaan abcjs-soittimen omaa play-toimintoa
                    synthControl.play();
                }
            }, 100); // 100ms viive riittää yleensä nuottien päivitykseen
        }
    }, 70); 
};

function setupFocusLayout(enable) {
    const paper = document.getElementById('paper');
    const soitin = document.getElementById('audio');
    const arvontaGroup = document.getElementById('arvonta-group'); // Sisältää ❤️ ja 🎲4
    
    // Alkuperäiset kodit palautusta varten
    const searchBar = document.querySelector('.search-bar');
    const toggleBtn = document.getElementById('toggleFocusMode');
    const editorArea = document.getElementById('editor-area');

    if (enable) {
        document.body.classList.add('focus-mode');
        
        // Luodaan tai haetaan säiliö
        let container = document.getElementById('focus-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'focus-container';
            // Laitetaan säiliö nuottipaperin yläpuolelle
            paper.parentNode.insertBefore(container, paper);
        }

        // Siirretään koko ryhmä (nappi + sydän) ja soitin säiliöön
        if (arvontaGroup) container.appendChild(arvontaGroup);
        if (soitin) container.appendChild(soitin);

    } else {
        document.body.classList.remove('focus-mode');
        
        // --- PALAUTUS NORMAALIIN ---
        
        // 1. Palautetaan arvonta-group hakupalkkiin, Pelkistetty-napin eteen
        if (searchBar && arvontaGroup) {
            searchBar.insertBefore(arvontaGroup, toggleBtn);
        }
        
        // 2. Palautetaan soitin tekstikentän yläpuolelle
        if (editorArea && soitin) {
            editorArea.insertBefore(soitin, editorArea.firstChild);
        }

        // 3. Poistetaan ylimääräinen säiliö
        const container = document.getElementById('focus-container');
        if (container) container.remove();
    }

    // Päivitetään näkymä
    setTimeout(() => {
        if (typeof processAbc === "function") processAbc();
    }, 100);
}

	// --- UUSI: Hae suoraan thesession.org API:sta ---
var searchTheSessionBtn = document.getElementById('searchTheSessionBtn');

if (searchTheSessionBtn) {
    searchTheSessionBtn.onclick = async function() {
    	
    var slider = document.getElementById('errorRateSlider');
var allowedErrorThreshold = slider
    ? (parseFloat(slider.value) / 100)
    : 0.1;
    
        hideUndo();
        var query = document.getElementById('searchInput').value.toLowerCase().trim();
        var resultsDiv = document.getElementById('searchResults');
        
        if (query === "") {
            alert("Kirjoita hakusana (esim. polka tai kappaleen nimi) etsiäksesi thesession.org:ista.");
            return;
        }

        // Näytetään latausilmoitus
        resultsDiv.innerHTML = "Haetaan The Session -tietokannasta...";
        resultsDiv.style.display = "block";

        try {
            // 1. Etsi kappaleiden ID:t ja nimet thesession.org API:sta
            var searchRes = await fetch("https://thesession.org/tunes/search?q=" + encodeURIComponent(query) + "&format=json");
            var searchData = await searchRes.json();
            
            if (!searchData.tunes || searchData.tunes.length === 0) {
                resultsDiv.innerHTML = "Ei osumia thesession.org:ista tällä hakusanalla.";
                return;
            }

            // Rajoitetaan haku kymmeneen ensimmäiseen osumaan, ettei API tai selain tukkeudu
            var topTunes = searchData.tunes.slice(0, 10);
            var filtered = [];
            var semitones = {'C':0,'C#':1,'Db':1,'D':2,'D#':3,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'A#':10,'Bb':10,'B':11};

            // Muunnetaan The Sessionin kappaletyypit ABC-tahtilajeiksi
            var typeToMeter = {
                'jig': '6/8', 'slip jig': '9/8', 'reel': '4/4', 'hornpipe': '4/4',
                'polka': '2/4', 'waltz': '3/4', 'slide': '12/8', 'march': '4/4', 'strathspey': '4/4'
            };

            // 2. Haetaan kunkin kappaleen tarkat ABC-nuotit ja versiot (settings)
            for (var i = 0; i < topTunes.length; i++) {
                resultsDiv.innerHTML = "Ladataan thesession.org osumia (" + (i+1) + "/" + topTunes.length + ")...";
                var tuneId = topTunes[i].id;
                
                var tuneRes = await fetch("https://thesession.org/tunes/" + tuneId + "?format=json");
                var tuneData = await tuneRes.json();

                if (tuneData.settings && tuneData.settings.length > 0) {
                    for (var j = 0; j < tuneData.settings.length; j++) {
                        var setting = tuneData.settings[j];
                        var meter = typeToMeter[tuneData.type] || '4/4';
                        
                        // The Sessionin ABC on yleensä vain säveliä, joten rakennetaan vaadittu otsikosto
                        var abc = "X:1\n" +
                                  "T:" + tuneData.name + " (The Session #" + setting.id + ")\n" +
                                  "M:" + meter + "\n" +
                                  "L:1/8\n" +
                                  "K:" + setting.key + "\n" +
                                  setting.abc;

                        var keyMatch = setting.key.match(/^([A-G][b#]?)(.*)/i);
                        if (!keyMatch) continue;

                        var startNote = keyMatch[1];
                        var mode = (keyMatch[2] || "").toLowerCase().trim();
                        var startVal = semitones[startNote] || 0;

                        var targets = getTargetTranspositions(mode);
                        var bestScore = { rate: 1.1, oct: 0, trans: 0 };

                        // Kokeillaan transponoinnit samalla logiikalla kuin alkuperäisessä haussa
                        targets.forEach(function(targetVal) {
                            var transOptions = [targetVal - startVal, (targetVal - startVal) + 12, (targetVal - startVal) - 12];
                            transOptions.forEach(function(trans) {
                                [-1, 0, 1].forEach(function(oct) {
                                    var rate = countErrorRate(abc, trans, oct);
                                    if (rate < bestScore.rate) {
                                        bestScore = { rate: rate, oct: oct, trans: trans };
                                    }
                                });
                            });
                        });

                        // Hyväksytään kappale, jos vähintään 50% nuoteista on soitettavissa huilulla
                      if (bestScore.rate <= allowedErrorThreshold) {
                            filtered.push({ 
                                item: { 
                                    name: tuneData.name + " (" + setting.key + ") - Sopivuus: " + ((1 - bestScore.rate) * 100).toFixed(0) + "%", 
                                    abc: abc 
                                }, 
                                oct: bestScore.oct, 
                                trans: bestScore.trans 
                            });
                        }
                    }
                }
            }
            
            // 3. Renderöidään tulokset ruudulle
            if (filtered.length > 0) {
                renderResults(filtered);
                
                // Lisätään tuttu "Lisää kaikki hakutulokset suosikkeihin" -nappi
                var addAllBtn = document.createElement('button');
                addAllBtn.innerHTML = "⭐ Lisää kaikki hakutulokset suosikkeihin";
                addAllBtn.className = "add-all-favorites-btn";
                addAllBtn.style = "display: block; width: 100%; margin: 10px 0; padding: 10px; background: #ffc107; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;";
                
                addAllBtn.onclick = function() {
                    addAllResultsToFavorites(filtered);
                };
                resultsDiv.insertBefore(addAllBtn, resultsDiv.firstChild);
            } else {
                resultsDiv.innerHTML = "Löydetyt thesession.org tulokset eivät sopineet pitkähuilulle (yli error-sliderin enimmäismäärä virheitä).";
            }

        } catch (err) {
            resultsDiv.innerHTML = "Virhe haettaessa thesession.org:ista: " + err.message;
            console.error("TheSession API error:", err);
        }
    };
}


// Globaali funktio soitinasetusten hakemiseen
window.getAudioOptions = function() {
    var instrumentSelect = document.getElementById('instrumentSelect');
    var selectedInstrument = instrumentSelect ? instrumentSelect.value : 'piano';

    if (selectedInstrument === 'flute') {
        // Sinun Pro Tools -huilusi (paikalliset MP3-tiedostot)
        return {
            midiTranspose: window.currentTranspose || 0,
            program: 73,                        // Hakee kansiota flute-mp3
            soundFontUrl: "soundfonts/",        // Polku paikalliseen kansioon
            warpToMidi: true,
            reverb: 0.8                         // 0.4 = 40% kaikua huilulle!
        };
    } else {
        // ALKUPERÄINEN ABCJS-SOITIN
        // Jätetään kaikki soundfont-polut pois, jolloin abcjs käyttää omaa sisäistä soitintaan!
        return {
            midiTranspose: window.currentTranspose || 0
        };
    }
};

// Luodaan soitinohjain
synthControl = new ABCJS.synth.SynthController();

function initAudioController() {
    var currentOptions = window.getAudioOptions();
    
    synthControl.load("#audio", null, {
        displayLoop: true,
        displayRestart: true,
        displayPlay: true,
        displayProgress: true,
        displayWarp: false,
        options: currentOptions
    });
}

// Ensimmäinen käynnistys
initAudioController();
synth = new ABCJS.synth.CreateSynth();
processAbc();

// Funktio, joka asettaa kuuntelijan valikolle
function lisaaSoitinKuuntelija() {
    var instrumentSelect = document.getElementById('instrumentSelect');
    if (instrumentSelect) {
        // Poistetaan vanha kuuntelija varmuuden vuoksi, ettei tule tuplia
        instrumentSelect.removeEventListener('change', vaihdaSoitinLennosta);
        instrumentSelect.addEventListener('change', vaihdaSoitinLennosta);
        console.log("✅ Soitinvalikon kuuntelija aktivoitu onnistuneesti!");
    } else {
        console.warn("⚠️ Valikkoa 'instrumentSelect' ei vielä löytynyt sivulta.");
    }
}

function vaihdaSoitinLennosta() {
    console.log("🔄 Soitin vaihdettu valikosta: " + this.value);
    if (synth) {
        synth.stop();
    }
    initAudioController();
    processAbc();
}

// Yritetään heti
lisaaSoitinKuuntelija();

// Yritetään vielä uudestaan, kun sivu on varmasti ladannut kaiken
document.addEventListener('DOMContentLoaded', lisaaSoitinKuuntelija);
window.addEventListener('load', lisaaSoitinKuuntelija);

// Info-ikkunan hallinta
var modal = document.getElementById("infoModal");
var btn = document.getElementById("infoBtn");
var span = document.getElementById("closeModal");

// Avaa ikkunaa
btn.onclick = function() {
  modal.style.display = "block";
}

// Sulje ikkuna ruksista
span.onclick = function() {
  modal.style.display = "none";
}

// Sulje ikkuna klikkaamalla muualta kuin ikkunasta
window.onclick = function(event) {
  if (event.target == modal) {
    modal.style.display = "none";
  }
}
	// Rekisteröidään Service Worker heti
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(reg => console.log('Service Worker rekisteröity!', reg))
    .catch(err => console.log('Service Worker virhe:', err));
}

};

// Herätetään äänimoottori heti, kun käyttäjä klikkaa sivua missä tahansa
document.addEventListener('click', function() {
    if (synth && synth.audioContext && synth.audioContext.state === 'suspended') {
        synth.audioContext.resume().then(function() {
            console.log("🔊 Selainlukitus avattu! Äänimoottori aktivoitu klikkauksella.");
        });
    }
}, { once: true });
