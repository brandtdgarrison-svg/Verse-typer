// ======== Verse Data =============
const verses = [
    { ref: "1 Corinthians 10:12-13", text: "Therefore let anyone who thinks that he stands take heed lest he fall. No temptation has overtaken you that is not common to man. God is faithful and he will not let you be tempted beyond your ability, but with the temptation he will also provide the way of escape, that you may be able to endure it.", level: 1 },
    { ref: "1 John 2:4-6", text: "Whoever says 'I know him' but does not keep his commandments is a liar, and the truth is not in him, but whoever keeps his word, in him truly the love of God is perfected. By this we may know that we are in him: whoever says he abides in him ought to walk in the same way in which he walked.", level: 1 },
    { ref: "James 1:2-4", text: "Count it all joy, my brothers, when you meet trials of various kinds, for you know that the testing of your faith produces steadfastness. And let steadfastness have its full effects, that you may be perfect and complete, lacking in nothing.", level: 1 },
    { ref: "Philippians 4:6-7", text: "Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus.", level: 1 },
    { ref: "Romans 12:2", text: "Do not be conformed to this world, but be transformed by the renewal of your mind, that by testing you may discern what is the will of God, what is good and acceptable and perfect.", level: 1 },
    { ref: "1 Peter 1:6-7", text: "In this you rejoice, though now for a little while, if necessary, you have been grieved by various trials, so that the tested genuineness of your faith—more precious than gold that perishes though it is tested by fire—may be found to result in praise and glory and honor at the revelation of Jesus Christ.", level: 1 },
    { ref: "2 Peter 1:5-8", text: "For this very reason, make every effort to supplement your faith with virtue, and virtue with knowledge, and knowledge with self-control, and self-control with steadfastness, and steadfastness with godliness, and godliness with brotherly affection, and brotherly affection with love. For if these qualities are yours and are increasing, they keep you from being ineffective or unfruitful in the knowledge of our Lord Jesus Christ.", level: 1 }
];

const builtInCount = verses.length;

const savedCustom = localStorage.getItem("customVerses");
let customVerses = savedCustom !== null ? JSON.parse(savedCustom) : [];

const savedBests = localStorage.getItem("verseBests");
let bests = savedBests !== null ? JSON.parse(savedBests) : {};

const savedReview = localStorage.getItem("verseReview");
let review = savedReview !== null ? JSON.parse(savedReview) : {};

for (const verse of customVerses) {
    verses.push({ ref: verse.ref, text: verse.text, level: 1 });
}


// =========== Page elements ==============
const verseEl = document.getElementById("verse");
const messageEl = document.getElementById("message");
const statsEl = document.getElementById("stats");
const referenceEl = document.getElementById("reference");
const verseSelect = document.getElementById("verse-select");
const restartButton = document.getElementById("restart-button");
const randomButton = document.getElementById("random-button");
const levelEl = document.getElementById("level");
const memoryButton = document.getElementById("memory-button");
const resetButton = document.getElementById("reset-button");
const addToggle = document.getElementById("add-toggle");
const addForm = document.getElementById("add-form");
const newRef = document.getElementById("new-ref");
const newText = document.getElementById("new-text");
const deleteButton = document.getElementById("delete-button");
const input = document.getElementById("typing-input");
const exportButton = document.getElementById("export-button");
const importButton = document.getElementById("import-button");
const importFile = document.getElementById("import-file");
const bestEl = document.getElementById("best");
const starButton = document.getElementById("star-button");
const dueEl = document.getElementById("due");
const reviewButton = document.getElementById("review-button");
const reviewToggle = document.getElementById("review-toggle");
const dueLegend = document.getElementById("due-legend");
const formMessageEl = document.getElementById("form-message");
const strictButton = document.getElementById("strict-button");



// ============ Game state ============
const DAY_MS = 24 * 60 * 60 * 1000;;
let verseText = "";
let charSpans = [];
let startTime = null;
let memoryOn = localStorage.getItem("memoryOn") === "true";
let reviewOn = localStorage.getItem("reviewOn") === "true";
let strictOn = localStorage.getItem("strictOn") === "true";
let mistakes = 0;
let keystrokes = 0;
let lastLength = 0;


// ============== Functions ===================
function loadVerse(index) {
    verseText = verses[index].text;
    referenceEl.textContent = verses[index].ref;
    deleteButton.hidden = index < builtInCount;
    resetButton.hidden = !memoryOn;
    updateStarButton(index);
    levelEl.textContent = memoryOn ? "Level " + verses[index].level + " / 10" : "";

    const best = bests[verses[index].ref];

    if (memoryOn) {
        bestEl.textContent = "";
    }
    else if (best) {
        bestEl.textContent = "Best: " + best.wpm + " WPM, " + best.accuracy.toFixed(1) + "% accuracy";
    }
    else{
        bestEl.textContent = "No personal best yet";
    }

    verseEl.innerHTML = "";

    charSpans = [];


    const hideChance = memoryOn ? (verses[index].level - 1) / 9 : 0;
    let hideWord = Math.random() < hideChance;


    for (const letter of verseText) {
        const span = document.createElement("span");
        span.textContent = letter;
        verseEl.appendChild(span);
        span.className = "char";
        charSpans.push(span);

        if (letter === " ") {
            hideWord = Math.random() < hideChance;
        }
        else if (hideWord) {
            span.classList.add("hidden");
        }

    }

    charSpans[0].classList.add("current");
    input.maxLength = verseText.length;

    mistakes = 0;
    keystrokes = 0;
    lastLength = 0;
    startTime = null;
    input.value = "";
    input.disabled = false;
    messageEl.textContent = "";
    statsEl.textContent = "Mistakes: 0 | Accuracy: 100% | WPM: 0";
}


function getLevels() {
    const levels = {};

    for (const verse of verses) {
        levels[verse.ref] = verse.level;
    }
    return levels;
}

function saveLevels() {
    localStorage.setItem("verseLevels", JSON.stringify(getLevels()));
}

function updateReviewUI(){
    reviewButton.hidden = !reviewOn;
    starButton.hidden = !reviewOn;
    dueEl.hidden = !reviewOn;
    dueLegend.hidden = !reviewOn;
}

function getReview(ref) {
    if (!review[ref]) {
        review[ref] = {last: 0, starred: false}; 
    }
    return review[ref];
}

function saveReview() {
    localStorage.setItem("verseReview", JSON.stringify(review));
}

function reviewDays(verse){
    let days = 0;
    if (verse.level <= 2) {
        days = 1;
    }
    else if (verse.level <= 4) {
        days = 2;
    }
    else if (verse.level <= 6){
        days = 4;
    }
    else if (verse.level <= 8){
        days = 6;
    }
    else{
        days = 10;
    }

    if (getReview(verse.ref).starred) {
        days = days / 2;
    }
    return days;
}


function isDue(verse)  {
    const entry = getReview(verse.ref);

    if (entry.last === 0) {
        return true;
    }

    const daysSince = (Date.now() - entry.last) / DAY_MS;
    return daysSince >= reviewDays(verse);
}


function updateDueCount(){
    let count = 0;
    for (const verse of verses) {
        if (isDue(verse)){
            count++;
        }
    }
    dueEl.textContent = "Verses due for review: " + count;
}


function updateStarButton(index) {
    const starred = getReview(verses[index].ref).starred;

    starButton.textContent = starred ? "⭐ Starred" : "☆ Star";
    starButton.classList.toggle("active", starred);
}


function updateDropdown() {
    for (let i = 0; i < verses.length; i++) {
        let label = verses[i].ref;

        if (memoryOn){
            label+= " - Lv " + verses[i].level;
        }
        if (reviewOn){
            if (getReview(verses[i].ref).starred) {
                label += " ⭐";
            }
            if (isDue(verses[i])) {
                label += " •";
            }
        }
        verseSelect.options[i].textContent =  label;   
    }
}



function buildDropdown() {
    verseSelect.innerHTML = "";

    for (let i = 0; i < verses.length; i++) {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = verses[i].ref;
        verseSelect.appendChild(option);
    }
}

function goToVerse(index){
    verseSelect.value = index;
    loadVerse(index);
    input.focus();
}

function updateModeButtons() {
    memoryButton.textContent = memoryOn ? "Memory: ON" : "Memory: OFF";
    memoryButton.classList.toggle("active", memoryOn);

    reviewToggle.textContent = reviewOn ? "Review: ON" : "Review: OFF";
    reviewToggle.classList.toggle("active", reviewOn);

    strictButton.textContent = strictOn ? "Strict: ON" : "Strict: OFF";
    strictButton.classList.toggle("active", strictOn);
}




//============= Event Listeners ====================
verseSelect.addEventListener("change", function () {
    loadVerse(Number(verseSelect.value));
    input.focus();
});

verseEl.addEventListener("click", function () {
    input.focus();
});


restartButton.addEventListener("click", function () {
    loadVerse(Number(verseSelect.value));
    input.focus();
});


randomButton.addEventListener("click", function () {
    const current = Number(verseSelect.value);
    let randomIndex = Math.floor(Math.random() * verses.length);

    while (randomIndex === current) {
        randomIndex = Math.floor(Math.random() * verses.length);
    }

    verseSelect.value = randomIndex;
    loadVerse(randomIndex);
    input.focus();
});


memoryButton.addEventListener("click", function () {
    memoryOn = !memoryOn;
    localStorage.setItem("memoryOn", memoryOn);
    updateModeButtons();
    updateDropdown();
    loadVerse(Number(verseSelect.value));
    input.focus();
});

reviewToggle.addEventListener("click", function () {
    reviewOn = !reviewOn;
    localStorage.setItem("reviewOn", reviewOn);
    updateModeButtons();
    updateReviewUI();
    updateDropdown();
    input.focus();
});

strictButton.addEventListener("click", function () {
    strictOn = !strictOn;
    localStorage.setItem("strictOn", strictOn);
    updateModeButtons();
    updateDropdown();
    loadVerse(Number(verseSelect.value));
    input.focus();
});

starButton.addEventListener("click", function () {
    const current = Number(verseSelect.value);
    const entry = getReview(verses[current].ref);

    entry.starred = !entry.starred;
    saveReview();
    updateStarButton(current);
    updateDueCount();
    updateDropdown();
    input.focus();
});


reviewButton.addEventListener("click", function () {
    let bestIndex = -1;
    let bestStarred = false;
    let bestOverdue = 0;

    for (let i = 0; i < verses.length; i++) {
        if (!isDue(verses[i])) {
            continue;
        }

        const entry = getReview(verses[i].ref);
        const overdue = (Date.now() - entry.last) / DAY_MS - reviewDays(verses[i]);

        if (bestIndex === -1 || (entry.starred && !bestStarred) || (entry.starred === bestStarred && overdue > bestOverdue)) {
            bestIndex = i;
            bestStarred = entry.starred;
            bestOverdue = overdue;
        }
    }
    if (bestIndex === -1) {
            messageEl.textContent = "Nothing due right now. You're all caught up!";
            return;
    }

    verseSelect.value = bestIndex;
    loadVerse(bestIndex);
    input.focus();

});



resetButton.addEventListener("click", function () {
    const current = Number(verseSelect.value);

    if (confirm("Reset " + verses[current].ref + " back to level 1?")) {
        verses[current].level = 1;
        saveLevels();
        updateDropdown();
        loadVerse(current);
        input.focus();
    }
});

addToggle.addEventListener("click", function () {
    addForm.hidden = !addForm.hidden;
    addToggle.textContent = addForm.hidden ? "+ Add verse" : "- Add verse";
    if (addForm.hidden) {
        formMessageEl.textContent = "";
    }
    
    if (!addForm.hidden) {
        newRef.focus();
    }
});

addForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const ref = newRef.value.trim();
    let text = newText.value.trim();

    if (ref === "" || text === "") {
        formMessageEl.textContent = "Please fill in both the reference and the verse text.";
        return;
    }

    for (const verse of verses) {
        if (verse.ref.toLowerCase() === ref.toLowerCase()) {
            messageEl.textContent = "That verse is already in your list.";
            return;
        }
    }

    text = text.replace(/\s+/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

    verses.push({ ref: ref, text: text, level: 1 });
    customVerses.push({ ref: ref, text: text });
    localStorage.setItem("customVerses", JSON.stringify(customVerses));

    buildDropdown();
    updateDropdown();

    verseSelect.value = verses.length - 1;
    loadVerse(verses.length - 1);

    addForm.reset();
    addForm.hidden = true;
    addToggle.textContent = "+ Add verse";
    input.focus();
});


deleteButton.addEventListener("click", function () {
    const current = Number(verseSelect.value);

    if (current < builtInCount) {
        return;
    }

    if (confirm("Delete " + verses[current].ref + "?")) {
        const ref = verses[current].ref;
        
        verses.splice(current, 1);
        customVerses.splice(current - builtInCount, 1);
        localStorage.setItem("customVerses", JSON.stringify(customVerses));

        delete review[ref];
        delete bests[ref];
        saveReview();
        localStorage.setItem("verseBests", JSON.stringify(bests));

        saveLevels();
        buildDropdown();
        updateDropdown();
        updateDueCount();
        verseSelect.value = 0;
        loadVerse(0);
        input.focus();
    }
});

exportButton.addEventListener("click", function(){
    const data = {
        customVerses: customVerses,
        levels: getLevels(),
        bests: bests,
        review: review
    };

    const text = JSON.stringify(data, null, 2);
    const file = new Blob([text], {type: "application/json"});

    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "verse-typer-progress.json";
    link.click();

    setTimeout(function () {
        URL.revokeObjectURL(link.href);
    }, 1000);
});


importButton.addEventListener("click", function () {
    importFile.click();
});


importFile.addEventListener("change", async function () {
    const file = importFile.files[0];
    if (!file) {
        return;
    }

    const text = await file.text();
    let data;

    try {
        data = JSON.parse(text);
        if (!data.customVerses || !data.levels) {
            throw new Error("Not a backup file");
        }
    }
    catch (error) {
        messageEl.textContent = "That file isn't a Verse Typer backup.";
        importFile.value = "";
        return;
    }

    if (confirm("Importing replaces your current progress. Continue?")) {
        localStorage.setItem("customVerses", JSON.stringify(data.customVerses));
        localStorage.setItem("verseLevels", JSON.stringify(data.levels));

        if (data.bests) {
            localStorage.setItem("verseBests", JSON.stringify(data.bests));
        }

        if (data.review) {
            localStorage.setItem("verseReview", JSON.stringify(data.review));
        }
        
        location.reload();
    }

    importFile.value = "";
});


input.addEventListener("input", function () {
    const typed = input.value;
    if (startTime === null) {
        startTime = Date.now();
    }


    if (typed.length > lastLength) {
        const position = typed.length - 1;
        keystrokes++;
        if (typed[position] !== verseText[position]) {
            mistakes++;
        }
    }
    lastLength = typed.length;


    let correctCount = 0;

    for (let i = 0; i < charSpans.length; i++) {

        const span = charSpans[i];
        span.classList.remove("correct", "wrong", "current");
        if (i < typed.length) {
            if (typed[i] === verseText[i]) {
                span.classList.add("correct");
                correctCount++;
            }
            else {
                span.classList.add("wrong");
            }
        }
        else if (i === typed.length) {
            span.classList.add("current");
        }

    }

    const minutes = (Date.now() - startTime) / 60000;
    let wpm = (correctCount / 5) / minutes;

    if (minutes < 0.05) {
        wpm = 0;
    }


    const accuracy = ((keystrokes - mistakes) / keystrokes) * 100;
    statsEl.textContent = "Mistakes: " + mistakes + " | Accuracy: " + accuracy.toFixed(1) + "%" + " | WPM: " + Math.round(wpm);

    const finished = strictOn
        ? typed === verseText
        : typed.length === verseText.length;
    if (finished) {
        const seconds = Math.round((Date.now() - startTime) / 1000);
        const wholeMinutes = Math.floor(seconds / 60);

        const minuteWords = wholeMinutes === 1 ? "minute" : "minutes";
        const secondWords = (seconds % 60) === 1 ? "second" : "seconds";
        const mistakeWord = mistakes === 1 ? "mistake" : "mistakes";

        let timeText;

        if (seconds < 60) {
            timeText = seconds + " seconds";
        }
        else {
            timeText = wholeMinutes + " " + minuteWords + " and " + (seconds % 60) + " " + secondWords;
        }


        messageEl.textContent = "Congratulations! You typed the verse in " + timeText + " with " + mistakes + " " + mistakeWord + ".";
        input.disabled = true;

        const practicedRef = verses[Number(verseSelect.value)].ref;
        getReview(practicedRef).last = Date.now();
        saveReview();
        updateDueCount();
        updateDropdown();

        if (memoryOn) {
            const current = Number(verseSelect.value);
            const oldLevel = verses[current].level;
            let newLevel = oldLevel;

            if (accuracy === 100 && wpm >= 50) {
                newLevel = oldLevel + 3;
            }
            else if (accuracy >= 98 && wpm >= 40) {
                newLevel = oldLevel + 2;
            }
            else if (accuracy >= 93) {
                newLevel = oldLevel + 1;
            }
            else if (accuracy < 85) {
                newLevel = oldLevel - 1;
            }


            newLevel = Math.min(10, Math.max(1, newLevel));
            verses[current].level = newLevel;
            saveLevels();
            updateDropdown();
            levelEl.textContent = "Level " + newLevel + " / 10";
            messageEl.textContent += " Level " + oldLevel + " → " + newLevel + ".";


        }
        else {
            const ref = verses[Number(verseSelect.value)].ref;
            const roundedWPM = Math.round(wpm);
            let newWPMBest = false;
            let newAccuracyBest = false;

            if (!bests[ref]) {
                bests[ref] = { wpm: roundedWPM, accuracy: accuracy };
                newWPMBest = true;
                newAccuracyBest = true;
            }
            else{
                if (roundedWPM > bests[ref].wpm){
                    bests[ref].wpm = roundedWPM;
                    newWPMBest = true;
                }
                if (accuracy > bests[ref].accuracy){
                    bests[ref].accuracy = accuracy;
                    newAccuracyBest = true;
                }
            }

            if (newWPMBest || newAccuracyBest){
                localStorage.setItem("verseBests", JSON.stringify(bests));
                
                if (newWPMBest && newAccuracyBest){
                    messageEl.textContent += " New personal best for WPM and accuracy!";
                }
                else if (newWPMBest){
                    messageEl.textContent += " New personal best for WPM!";
                }
                else if (newAccuracyBest){
                    messageEl.textContent += " New personal best for accuracy!";
                }

                bestEl.textContent = "Best: " + bests[ref].wpm + " WPM, " + bests[ref].accuracy.toFixed(1) + "% accuracy";
            }
            
            messageEl.textContent += " Turn on Memory mode to level up.";
        }
    }

    else {
        messageEl.textContent = " ";
    }
});

document.addEventListener("keydown", function (event){
    if (addForm.contains(event.target)){
        return;
    }

    if (event.key === "Escape"){
        restartButton.click();
    }
    else if (event.key === "Enter"){
        event.preventDefault();
        if (input.disabled){
            if (reviewOn) {
                reviewButton.click();
            }
            else{
                const current = Number(verseSelect.value);
                const next = (current + 1) % verses.length;
                goToVerse(next);
            }
        }
    }
    else if (event.key === "ArrowRight"){
        event.preventDefault();
        const current = Number(verseSelect.value);
        const next = (current + 1) % verses.length;
        goToVerse(next);
    }
    else if (event.key === "ArrowLeft"){
        event.preventDefault();
        const current = Number(verseSelect.value);
        const prev = (current - 1 + verses.length) % verses.length;
        goToVerse(prev);
    }
});

// ========== Start-up ===========
const saved = localStorage.getItem("verseLevels");

if (saved !== null) {
    const levels = JSON.parse(saved);

    for (const verse of verses) {
        if (levels[verse.ref] !== undefined) {
            verse.level = levels[verse.ref];
        }
    }
}

updateModeButtons();   
buildDropdown();
updateDropdown();
updateDueCount();
updateReviewUI();
loadVerse(0);
input.focus();

