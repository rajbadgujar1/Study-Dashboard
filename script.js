// =========================================================
// Utilities & Local Storage Keys
// =========================================================
const STORAGE_KEYS = {
    TASKS: "studyTasks",
    HISTORY_6M: "studyFocusHistory6M",
    DAILY_GOAL: "studyDailyGoalHours",
    EXAMS: "studyExamCountdowns",
    ACTIVE_TAG: "studyActiveTag",
    FOCUS_LABEL: "studyFocusLabel",
    CUSTOM_SUBJECTS: "studyCustomSubjects",
    ACTIVE_TAB: "studyActiveTab",
    AUTO_QUOTES: "studyAutoQuotes",
    THEME: "studyTheme",
    SCRATCHPAD: "studyScratchpad",
};

const DEFAULT_SUBJECTS = ["DSA", "DBMS", "OS", "Web Dev", "General"];
const RETENTION_MS = 180 * 24 * 60 * 60 * 1000;
const VALID_TABS = ["focus", "analytics", "history", "tasks"];

function safeReadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function safeWriteJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function toLocalDateISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function parseLocalDateISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
}

function formatReadableDate(iso) {
    return parseLocalDateISO(iso).toLocaleDateString(undefined, {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });
}

function formatMonthLabel(ym) {
    const [y, m] = ym.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
    });
}

function isTypingInField(el) {
    if (!el) return false;
    const tagName = el.tagName;
    return (
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        tagName === "SELECT" ||
        Boolean(el.isContentEditable)
    );
}

// =========================================================
// 1. Live Clock & Theme Toggle (Dark / Light Mode)
// =========================================================
const clockEl = document.getElementById("clock");
const themeToggleBtn = document.getElementById("themeToggleBtn");

let currentTheme = localStorage.getItem(STORAGE_KEYS.THEME) === "light" ? "light" : "dark";

function applyTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, currentTheme);
    themeToggleBtn.textContent = currentTheme === "dark" ? "◐ Light" : "◑ Dark";
    themeToggleBtn.setAttribute(
        "aria-label",
        currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
}

themeToggleBtn.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
});

applyTheme(currentTheme);

function updateClock() {
    clockEl.textContent = new Date().toLocaleTimeString();
}

updateClock();
setInterval(updateClock, 1000);

// =========================================================
// 2. Multi-Tab Navigation
// =========================================================
const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));
const tabTimerBadge = document.getElementById("tabTimerBadge");

let activeTab = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB);
if (!VALID_TABS.includes(activeTab)) activeTab = "focus";

function switchTab(tabName) {
    if (!VALID_TABS.includes(tabName)) return;
    activeTab = tabName;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, activeTab);

    tabBtns.forEach((btn) => {
        const isCurrent = btn.dataset.tab === activeTab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
    });

    tabPanels.forEach((panel) => {
        const isCurrent = panel.id === `panel-${activeTab}`;
        panel.classList.toggle("is-active", isCurrent);
        panel.hidden = !isCurrent;
    });

    updateTabTimerBadge();
}

tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        switchTab(btn.dataset.tab);
    });
});

// =========================================================
// 3. Perseverance & Consistency Quotes (Side Rails)
// =========================================================
const QUOTES = [
    {
        text: "Small daily improvements over time lead to stunning results.",
        author: "Robin Sharma",
    },
    {
        text: "It does not matter how slowly you go as long as you do not stop.",
        author: "Confucius",
    },
    {
        text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
        author: "Will Durant",
    },
    {
        text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.",
        author: "Stephen King",
    },
    {
        text: "Success is the sum of small efforts, repeated day in and day out.",
        author: "Robert Collier",
    },
    {
        text: "Discipline is choosing between what you want now and what you want most.",
        author: "Abraham Lincoln",
    },
    {
        text: "Fall seven times, stand up eight.",
        author: "Japanese Proverb",
    },
    {
        text: "You do not rise to the level of your goals. You fall to the level of your systems.",
        author: "James Clear",
    },
    {
        text: "Perseverance is not a long race; it is many short races one after the other.",
        author: "Walter Elliot",
    },
    {
        text: "Energy and persistence conquer all things.",
        author: "Benjamin Franklin",
    },
    {
        text: "Dripping water hollows out stone, not through force but through persistence.",
        author: "Ovid",
    },
    {
        text: "Show up on the days you least feel like it; those are the reps that build you.",
        author: "Editorial Maxim",
    },
];

const leftQuoteText = document.getElementById("leftQuoteText");
const leftQuoteAuthor = document.getElementById("leftQuoteAuthor");
const nextLeftQuoteBtn = document.getElementById("nextLeftQuoteBtn");
const autoQuoteToggleBtn = document.getElementById("autoQuoteToggleBtn");

let leftQuoteIndex = 0;
let autoRotateQuotes = localStorage.getItem(STORAGE_KEYS.AUTO_QUOTES) !== "false";
let quoteIntervalId = null;

function renderQuoteSlot(textEl, authorEl, quote) {
    textEl.classList.add("is-fading");
    setTimeout(() => {
        textEl.textContent = `“${quote.text}”`;
        authorEl.textContent = `— ${quote.author}`;
        textEl.classList.remove("is-fading");
    }, 120);
}

function advanceQuote() {
    leftQuoteIndex = (leftQuoteIndex + 1) % QUOTES.length;
    renderQuoteSlot(leftQuoteText, leftQuoteAuthor, QUOTES[leftQuoteIndex]);
}

function syncAutoQuoteState() {
    autoQuoteToggleBtn.classList.toggle("is-active", autoRotateQuotes);
    autoQuoteToggleBtn.setAttribute("aria-pressed", String(autoRotateQuotes));
    clearInterval(quoteIntervalId);
    quoteIntervalId = null;
    if (autoRotateQuotes) {
        quoteIntervalId = setInterval(advanceQuote, 45000);
    }
}

nextLeftQuoteBtn.addEventListener("click", advanceQuote);
autoQuoteToggleBtn.addEventListener("click", () => {
    autoRotateQuotes = !autoRotateQuotes;
    localStorage.setItem(STORAGE_KEYS.AUTO_QUOTES, String(autoRotateQuotes));
    syncAutoQuoteState();
});

leftQuoteText.textContent = `“${QUOTES[leftQuoteIndex].text}”`;
leftQuoteAuthor.textContent = `— ${QUOTES[leftQuoteIndex].author}`;
syncAutoQuoteState();

// =========================================================
// 3b. Right Rail: Today's Pulse & Quick Scratchpad
// =========================================================
const pulseDateLabel = document.getElementById("pulseDateLabel");
const pulseTodayHours = document.getElementById("pulseTodayHours");
const pulseTodaySessions = document.getElementById("pulseTodaySessions");
const pulseTasksDone = document.getElementById("pulseTasksDone");
const pulseTopSubject = document.getElementById("pulseTopSubject");
const scratchpadInput = document.getElementById("scratchpadInput");
const clearScratchpadBtn = document.getElementById("clearScratchpadBtn");

scratchpadInput.value = localStorage.getItem(STORAGE_KEYS.SCRATCHPAD) || "";
scratchpadInput.addEventListener("input", () => {
    localStorage.setItem(STORAGE_KEYS.SCRATCHPAD, scratchpadInput.value);
});

clearScratchpadBtn.addEventListener("click", () => {
    scratchpadInput.value = "";
    localStorage.removeItem(STORAGE_KEYS.SCRATCHPAD);
    scratchpadInput.focus();
});

// =========================================================
// 4. Compact Exam Countdown Strip
// =========================================================
const examChipsEl = document.getElementById("examChips");
const toggleExamFormBtn = document.getElementById("toggleExamFormBtn");
const examForm = document.getElementById("examForm");
const examNameInput = document.getElementById("examNameInput");
const examDateInput = document.getElementById("examDateInput");

let exams = safeReadJSON(STORAGE_KEYS.EXAMS, []);
if (!Array.isArray(exams)) exams = [];

function renderExams() {
    examChipsEl.innerHTML = "";
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const sorted = [...exams].sort((a, b) => a.dateISO.localeCompare(b.dateISO));

    if (sorted.length === 0) {
        const empty = document.createElement("span");
        empty.className = "exam-empty";
        empty.textContent = "No upcoming exams";
        examChipsEl.appendChild(empty);
        return;
    }

    sorted.forEach((exam) => {
        const target = parseLocalDateISO(exam.dateISO);
        const diffDays = Math.round((target - todayStart) / (24 * 60 * 60 * 1000));
        let countdownText = "";
        if (diffDays === 0) countdownText = "Today";
        else if (diffDays > 0) countdownText = `${diffDays}d left`;
        else countdownText = `${Math.abs(diffDays)}d ago`;

        const chip = document.createElement("span");
        chip.className = diffDays >= 0 && diffDays <= 7 ? "exam-chip is-urgent" : "exam-chip";

        const label = document.createElement("span");
        label.textContent = `${exam.name} • ${countdownText}`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "exam-chip-del";
        delBtn.setAttribute("aria-label", `Remove ${exam.name}`);
        delBtn.textContent = "×";
        delBtn.addEventListener("click", () => {
            exams = exams.filter((item) => item.id !== exam.id);
            safeWriteJSON(STORAGE_KEYS.EXAMS, exams);
            renderExams();
        });

        chip.appendChild(label);
        chip.appendChild(delBtn);
        examChipsEl.appendChild(chip);
    });
}

toggleExamFormBtn.addEventListener("click", () => {
    const isHidden = examForm.hidden;
    examForm.hidden = !isHidden;
    toggleExamFormBtn.setAttribute("aria-expanded", String(isHidden));
    toggleExamFormBtn.textContent = isHidden ? "Close" : "+ Add";
    if (isHidden) {
        if (!examDateInput.value) examDateInput.value = toLocalDateISO(new Date());
        examNameInput.focus();
    }
});

examForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = examNameInput.value.trim();
    const dateISO = examDateInput.value;
    if (!name || !dateISO) return;

    exams.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        dateISO,
    });
    safeWriteJSON(STORAGE_KEYS.EXAMS, exams);
    examNameInput.value = "";
    examForm.hidden = true;
    toggleExamFormBtn.setAttribute("aria-expanded", "false");
    toggleExamFormBtn.textContent = "+ Add";
    renderExams();
});

renderExams();

// =========================================================
// 5. Dynamic Custom Subjects (studyCustomSubjects)
// =========================================================
const subjectTagsEl = document.getElementById("subjectTags");
const quickAddSubjectBtn = document.getElementById("quickAddSubjectBtn");
const quickSubjectForm = document.getElementById("quickSubjectForm");
const quickSubjectInput = document.getElementById("quickSubjectInput");

const subjectManagerForm = document.getElementById("subjectManagerForm");
const subjectInput = document.getElementById("subjectInput");
const subjectManagerList = document.getElementById("subjectManagerList");
const subjectManagerStatus = document.getElementById("subjectManagerStatus");

function loadCustomSubjects() {
    const stored = safeReadJSON(STORAGE_KEYS.CUSTOM_SUBJECTS, null);
    if (!Array.isArray(stored) || stored.length === 0) {
        safeWriteJSON(STORAGE_KEYS.CUSTOM_SUBJECTS, [...DEFAULT_SUBJECTS]);
        return [...DEFAULT_SUBJECTS];
    }
    const cleaned = [];
    stored.forEach((s) => {
        if (typeof s === "string") {
            const trimmed = s.trim().slice(0, 24);
            if (trimmed && !cleaned.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
                cleaned.push(trimmed);
            }
        }
    });
    if (cleaned.length === 0) {
        safeWriteJSON(STORAGE_KEYS.CUSTOM_SUBJECTS, [...DEFAULT_SUBJECTS]);
        return [...DEFAULT_SUBJECTS];
    }
    return cleaned;
}

let subjects = loadCustomSubjects();
let activeTag = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAG);
if (!subjects.includes(activeTag)) {
    activeTag = subjects[0];
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TAG, activeTag);
}

let subjectStatusTimeout = null;
function flashSubjectStatus(msg) {
    clearTimeout(subjectStatusTimeout);
    subjectManagerStatus.textContent = msg;
    subjectStatusTimeout = setTimeout(() => {
        subjectManagerStatus.textContent = "CUSTOM TAGS";
    }, 2400);
}

function addSubject(rawName, selectAfterAdd = false) {
    const name = rawName.trim().slice(0, 24);
    if (!name) return false;

    const duplicate = subjects.some((s) => s.toLowerCase() === name.toLowerCase());
    if (duplicate) {
        flashSubjectStatus("ALREADY EXISTS");
        if (typeof flashStatus === "function") flashStatus("SUBJECT EXISTS");
        return false;
    }

    subjects.push(name);
    safeWriteJSON(STORAGE_KEYS.CUSTOM_SUBJECTS, subjects);

    if (selectAfterAdd) {
        activeTag = name;
        localStorage.setItem(STORAGE_KEYS.ACTIVE_TAG, activeTag);
    }

    syncSubjectsEverywhere();
    flashSubjectStatus(`ADDED "${name.toUpperCase()}"`);
    if (typeof flashStatus === "function") flashStatus(`ADDED "${name.toUpperCase()}"`);
    return true;
}

function removeSubject(name) {
    if (subjects.length <= 1) {
        flashSubjectStatus("KEEP AT LEAST 1");
        if (typeof flashStatus === "function") flashStatus("KEEP AT LEAST 1 SUBJECT");
        return;
    }

    subjects = subjects.filter((s) => s !== name);
    safeWriteJSON(STORAGE_KEYS.CUSTOM_SUBJECTS, subjects);

    if (activeTag === name) {
        activeTag = subjects[0];
        localStorage.setItem(STORAGE_KEYS.ACTIVE_TAG, activeTag);
    }

    syncSubjectsEverywhere();
    flashSubjectStatus(`REMOVED "${name.toUpperCase()}"`);
    if (typeof flashStatus === "function") flashStatus(`REMOVED "${name.toUpperCase()}"`);
}

function renderSubjectPills() {
    subjectTagsEl.innerHTML = "";
    const canRemove = subjects.length > 1;

    subjects.forEach((tag) => {
        const wrap = document.createElement("span");
        wrap.className = tag === activeTag ? "tag-pill-wrap is-active" : "tag-pill-wrap";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-pill";
        btn.dataset.tag = tag;
        btn.textContent = tag;
        btn.addEventListener("click", () => {
            activeTag = tag;
            localStorage.setItem(STORAGE_KEYS.ACTIVE_TAG, activeTag);
            renderSubjectPills();
        });

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "tag-pill-remove";
        removeBtn.textContent = "×";
        removeBtn.disabled = !canRemove;
        removeBtn.title = `Remove ${tag}`;
        removeBtn.setAttribute("aria-label", `Remove ${tag}`);
        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            removeSubject(tag);
        });

        wrap.appendChild(btn);
        wrap.appendChild(removeBtn);
        subjectTagsEl.appendChild(wrap);
    });
}

function renderSubjectManager() {
    subjectManagerList.innerHTML = "";
    const counts = new Map();
    focusHistory.forEach((entry) => {
        const key = entry.tag || "General";
        counts.set(key, (counts.get(key) || 0) + 1);
    });

    subjects.forEach((subject) => {
        const li = document.createElement("li");
        li.className = "subject-manager-item";

        const meta = document.createElement("div");
        meta.className = "subject-manager-meta";

        const nameSpan = document.createElement("span");
        nameSpan.className = "subject-manager-name";
        nameSpan.textContent = subject;

        const sessionCount = counts.get(subject) || 0;
        const countSpan = document.createElement("span");
        countSpan.className = "subject-manager-count";
        countSpan.textContent = `${sessionCount} ${sessionCount === 1 ? "session" : "sessions"}`;

        meta.appendChild(nameSpan);
        meta.appendChild(countSpan);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "subject-remove-btn";
        removeBtn.textContent = "Remove";
        removeBtn.disabled = subjects.length <= 1;
        removeBtn.setAttribute("aria-label", `Remove ${subject}`);
        removeBtn.addEventListener("click", () => removeSubject(subject));

        li.appendChild(meta);
        li.appendChild(removeBtn);
        subjectManagerList.appendChild(li);
    });
}

quickAddSubjectBtn.addEventListener("click", () => {
    const isHidden = quickSubjectForm.hidden;
    quickSubjectForm.hidden = !isHidden;
    quickAddSubjectBtn.setAttribute("aria-expanded", String(isHidden));
    quickAddSubjectBtn.textContent = isHidden ? "×" : "+";
    if (isHidden) quickSubjectInput.focus();
});

quickSubjectForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (addSubject(quickSubjectInput.value, true)) {
        quickSubjectInput.value = "";
        quickSubjectForm.hidden = true;
        quickAddSubjectBtn.setAttribute("aria-expanded", "false");
        quickAddSubjectBtn.textContent = "+";
    }
});

subjectManagerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (addSubject(subjectInput.value, false)) {
        subjectInput.value = "";
    }
});

// =========================================================
// 6. Soft Web Audio Chime
// =========================================================
function playSoftChime() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const notes = [523.25, 659.25, 783.99];
        const now = ctx.currentTime;

        notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now + idx * 0.16);

            gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
            gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.16 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 1.15);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.16);
            osc.stop(now + idx * 0.16 + 1.2);
        });

        setTimeout(() => {
            if (ctx.state !== "closed") ctx.close().catch(() => {});
        }, 2000);
    } catch {
        // Ignore if audio context is blocked by browser autoplay rules
    }
}

// =========================================================
// 7. Minimalist Analog Clock Focus Timer
// =========================================================
const DIAL_RADIUS = 96;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

const dialTicksEl = document.getElementById("dialTicks");
const dialProgressArc = document.getElementById("dialProgressArc");
const dialHandGroup = document.getElementById("dialHandGroup");
const timerModeLabel = document.getElementById("timerModeLabel");
const timerEl = document.getElementById("timer");
const timerStatusMsg = document.getElementById("timerStatusMsg");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const logSessionBtn = document.getElementById("logSessionBtn");
const minus5Btn = document.getElementById("minus5Btn");
const plus5Btn = document.getElementById("plus5Btn");
const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));
const focusLabelInput = document.getElementById("focusLabelInput");

// Generate 60 hairline minute/second tick marks
(function buildDialTicks() {
    const svgNS = "http://www.w3.org/2000/svg";
    for (let i = 0; i < 60; i++) {
        const angle = (i * 6 * Math.PI) / 180;
        const isMajor = i % 5 === 0;
        const rOuter = 111;
        const rInner = isMajor ? 103.5 : 107;

        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", (120 + rInner * Math.sin(angle)).toFixed(2));
        line.setAttribute("y1", (120 - rInner * Math.cos(angle)).toFixed(2));
        line.setAttribute("x2", (120 + rOuter * Math.sin(angle)).toFixed(2));
        line.setAttribute("y2", (120 - rOuter * Math.cos(angle)).toFixed(2));
        line.setAttribute("class", isMajor ? "dial-tick dial-tick--major" : "dial-tick");
        dialTicksEl.appendChild(line);
    }
})();

dialProgressArc.style.strokeDasharray = `${DIAL_CIRCUMFERENCE}`;
dialProgressArc.style.strokeDashoffset = `${DIAL_CIRCUMFERENCE}`;

let sessionTotalSeconds = 25 * 60;
let remainingSeconds = sessionTotalSeconds;
let currentMode = "focus";
let timerId = null;
let endTimeMs = null;
let statusFlashTimeout = null;

focusLabelInput.value = localStorage.getItem(STORAGE_KEYS.FOCUS_LABEL) || "";
focusLabelInput.addEventListener("input", () => {
    localStorage.setItem(STORAGE_KEYS.FOCUS_LABEL, focusLabelInput.value);
});

function updateTabTimerBadge() {
    if (timerId !== null && activeTab !== "focus") {
        const mins = Math.floor(remainingSeconds / 60);
        const secs = remainingSeconds % 60;
        tabTimerBadge.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
        tabTimerBadge.hidden = false;
    } else {
        tabTimerBadge.hidden = true;
    }
}

function flashStatus(msg, durationMs = 2600) {
    clearTimeout(statusFlashTimeout);
    timerStatusMsg.textContent = msg;
    statusFlashTimeout = setTimeout(() => {
        timerStatusMsg.textContent = timerId !== null ? "RUNNING · SPACE PAUSE" : "SPACE START · R RESET";
    }, durationMs);
}

function updateAdjustButtonsState() {
    const running = timerId !== null;
    minus5Btn.disabled = running;
    plus5Btn.disabled = running;
}

function renderTimer() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    timerEl.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    const elapsedRatio =
        sessionTotalSeconds > 0
            ? Math.min(1, Math.max(0, (sessionTotalSeconds - remainingSeconds) / sessionTotalSeconds))
            : 0;

    const dashOffset = DIAL_CIRCUMFERENCE * (1 - elapsedRatio);
    dialProgressArc.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
    dialHandGroup.style.transform = `rotate(${(elapsedRatio * 360).toFixed(2)}deg)`;

    timerModeLabel.textContent = currentMode === "break" ? "BREAK" : "FOCUS";
    dialProgressArc.classList.toggle("is-break", currentMode === "break");
    updateAdjustButtonsState();
    updateTabTimerBadge();
}

function syncPresetHighlight(mins, mode) {
    presetBtns.forEach((btn) => {
        const match = Number(btn.dataset.minutes) === mins && btn.dataset.mode === mode;
        btn.classList.toggle("is-active", match);
    });
}

function applyPreset(mins, mode) {
    stopTimerInterval();
    currentMode = mode;
    sessionTotalSeconds = mins * 60;
    remainingSeconds = sessionTotalSeconds;
    syncPresetHighlight(mins, mode);
    timerStatusMsg.textContent = "SPACE START · R RESET";
    renderTimer();
}

presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        applyPreset(Number(btn.dataset.minutes), btn.dataset.mode);
    });
});

minus5Btn.addEventListener("click", () => {
    if (timerId !== null) return;
    if (remainingSeconds > 300) {
        remainingSeconds -= 300;
    } else {
        remainingSeconds = 60;
    }
    sessionTotalSeconds = remainingSeconds;
    syncPresetHighlight(-1, "");
    renderTimer();
});

plus5Btn.addEventListener("click", () => {
    if (timerId !== null) return;
    remainingSeconds = Math.min(180 * 60, remainingSeconds + 300);
    sessionTotalSeconds = remainingSeconds;
    syncPresetHighlight(-1, "");
    renderTimer();
});

function stopTimerInterval() {
    if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
    }
    endTimeMs = null;
}

function startTimer() {
    if (timerId !== null) return;
    if (remainingSeconds <= 0) {
        remainingSeconds = sessionTotalSeconds;
    }
    endTimeMs = Date.now() + remainingSeconds * 1000;
    timerStatusMsg.textContent = "RUNNING · SPACE PAUSE";
    updateAdjustButtonsState();
    updateTabTimerBadge();

    timerId = setInterval(() => {
        const nextRemaining = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
        if (nextRemaining !== remainingSeconds) {
            remainingSeconds = nextRemaining;
            renderTimer();
        }
        if (remainingSeconds <= 0) {
            stopTimerInterval();
            renderTimer();
            playSoftChime();

            if (currentMode === "focus") {
                const mins = Math.max(1, Math.round(sessionTotalSeconds / 60));
                recordFocusSession(mins);
                flashStatus(`SESSION COMPLETE • +${mins}M`, 4000);
            } else {
                flashStatus("BREAK COMPLETE", 4000);
            }
        }
    }, 250);
}

function pauseTimer() {
    if (timerId === null) return;
    stopTimerInterval();
    timerStatusMsg.textContent = "PAUSED · SPACE RESUME";
    renderTimer();
}

function resetTimer() {
    stopTimerInterval();
    remainingSeconds = sessionTotalSeconds;
    timerStatusMsg.textContent = "SPACE START · R RESET";
    renderTimer();
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

logSessionBtn.addEventListener("click", () => {
    const elapsedSeconds = sessionTotalSeconds - remainingSeconds;
    const minsToLog =
        elapsedSeconds >= 60
            ? Math.round(elapsedSeconds / 60)
            : Math.max(1, Math.round(sessionTotalSeconds / 60));

    recordFocusSession(minsToLog);
    flashStatus(`LOGGED +${minsToLog}M (${activeTag})`);
});

// Keyboard shortcuts: 1-4 Tabs, Space (Start/Pause), R (Reset) when not typing
document.addEventListener("keydown", (e) => {
    if (isTypingInField(document.activeElement)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key >= "1" && e.key <= "4") {
        e.preventDefault();
        switchTab(VALID_TABS[Number(e.key) - 1]);
        return;
    }

    if (e.code === "Space") {
        e.preventDefault();
        if (timerId !== null) {
            pauseTimer();
        } else {
            startTimer();
        }
    } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        resetTimer();
    }
});

renderTimer();

// =========================================================
// 8. 6-Month Rolling Telemetry, Subject Hours & History
// =========================================================
const dailyGoalInput = document.getElementById("dailyGoalInput");
const dailyGoalSummary = document.getElementById("dailyGoalSummary");
const dailyGoalBar = document.getElementById("dailyGoalBar");

const statTotalHours = document.getElementById("statTotalHours");
const statActiveDays = document.getElementById("statActiveDays");
const statStreak = document.getElementById("statStreak");

const heatmapMonthsEl = document.getElementById("heatmapMonths");
const heatmapGridEl = document.getElementById("heatmapGrid");
const heatmapTooltipEl = document.getElementById("heatmapTooltip");

const analyticsMonthFilter = document.getElementById("analyticsMonthFilter");
const subjectHoursGridEl = document.getElementById("subjectHoursGrid");
const subjectTotalSummaryEl = document.getElementById("subjectTotalSummary");

const historyStatusMsg = document.getElementById("historyStatusMsg");
const historyMonthFilter = document.getElementById("historyMonthFilter");
const historySubjectFilter = document.getElementById("historySubjectFilter");
const exportHistoryBtn = document.getElementById("exportHistoryBtn");
const importHistoryBtn = document.getElementById("importHistoryBtn");
const importHistoryInput = document.getElementById("importHistoryInput");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const sessionHistoryList = document.getElementById("sessionHistoryList");

let dailyGoalHours = parseFloat(localStorage.getItem(STORAGE_KEYS.DAILY_GOAL));
if (!Number.isFinite(dailyGoalHours) || dailyGoalHours <= 0) {
    dailyGoalHours = 3;
}
dailyGoalInput.value = dailyGoalHours;

function pruneHistory180Days(entries) {
    if (!Array.isArray(entries)) return [];
    const cutoff = Date.now() - RETENTION_MS;
    return entries.filter((entry) => {
        return (
            entry &&
            typeof entry.timestamp === "number" &&
            entry.timestamp >= cutoff &&
            typeof entry.dateISO === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(entry.dateISO) &&
            typeof entry.durationMinutes === "number" &&
            entry.durationMinutes > 0
        );
    });
}

let focusHistory = pruneHistory180Days(safeReadJSON(STORAGE_KEYS.HISTORY_6M, []));
safeWriteJSON(STORAGE_KEYS.HISTORY_6M, focusHistory);

let historyStatusTimeout = null;
function flashHistoryStatus(msg) {
    clearTimeout(historyStatusTimeout);
    historyStatusMsg.textContent = msg;
    historyStatusTimeout = setTimeout(() => {
        historyStatusMsg.textContent = "180D LOG";
    }, 3000);
}

function recordFocusSession(durationMinutes) {
    const now = new Date();
    const label = focusLabelInput.value.trim() || "Deep Focus";

    focusHistory.push({
        id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: now.getTime(),
        dateISO: toLocalDateISO(now),
        focusLabel: label,
        tag: activeTag,
        durationMinutes,
    });

    focusHistory = pruneHistory180Days(focusHistory);
    safeWriteJSON(STORAGE_KEYS.HISTORY_6M, focusHistory);
    renderTelemetry();
}

dailyGoalInput.addEventListener("change", () => {
    const val = parseFloat(dailyGoalInput.value);
    if (Number.isFinite(val) && val >= 0.5 && val <= 16) {
        dailyGoalHours = val;
        localStorage.setItem(STORAGE_KEYS.DAILY_GOAL, String(dailyGoalHours));
    } else {
        dailyGoalInput.value = dailyGoalHours;
    }
    renderDailyGoal();
});

function buildDailyTotalsMap() {
    const map = new Map();
    focusHistory.forEach((item) => {
        map.set(item.dateISO, (map.get(item.dateISO) || 0) + item.durationMinutes);
    });
    return map;
}

function renderDailyGoal(dailyMap = buildDailyTotalsMap()) {
    const todayISO = toLocalDateISO(new Date());
    const todayHours = (dailyMap.get(todayISO) || 0) / 60;
    const pct = Math.min(100, (todayHours / dailyGoalHours) * 100);
    dailyGoalSummary.textContent = `${todayHours.toFixed(1)}h / ${dailyGoalHours}h`;
    dailyGoalBar.style.width = `${pct.toFixed(1)}%`;
}

function calculateStreak(dailyMap) {
    const today = new Date();
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayISO = toLocalDateISO(cursor);

    if ((dailyMap.get(todayISO) || 0) === 0) {
        cursor.setDate(cursor.getDate() - 1);
    }

    let streak = 0;
    while ((dailyMap.get(toLocalDateISO(cursor)) || 0) > 0) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}

function getHeatLevel(minutes) {
    if (minutes <= 0) return 0;
    if (minutes < 30) return 1;
    if (minutes < 60) return 2;
    if (minutes < 120) return 3;
    return 4;
}

function renderHeatmap(dailyMap) {
    heatmapGridEl.innerHTML = "";
    heatmapMonthsEl.innerHTML = "";

    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const currentWeekSunday = new Date(todayMidnight);
    currentWeekSunday.setDate(todayMidnight.getDate() - todayMidnight.getDay());

    const startDate = new Date(currentWeekSunday);
    startDate.setDate(currentWeekSunday.getDate() - 25 * 7);

    let lastMonthLabeled = -1;

    for (let week = 0; week < 26; week++) {
        const weekStart = new Date(startDate);
        weekStart.setDate(startDate.getDate() + week * 7);

        const monthLabelSpan = document.createElement("span");
        const weekMonth = weekStart.getMonth();
        if (weekMonth !== lastMonthLabeled) {
            monthLabelSpan.textContent = weekStart.toLocaleDateString(undefined, { month: "short" });
            lastMonthLabeled = weekMonth;
        }
        heatmapMonthsEl.appendChild(monthLabelSpan);

        for (let day = 0; day < 7; day++) {
            const cellDate = new Date(weekStart);
            cellDate.setDate(weekStart.getDate() + day);
            const cellISO = toLocalDateISO(cellDate);
            const isFuture = cellDate > todayMidnight;
            const mins = isFuture ? 0 : dailyMap.get(cellISO) || 0;
            const level = getHeatLevel(mins);

            const cell = document.createElement("div");
            cell.className = `heat-cell lvl-${level}${isFuture ? " is-future" : ""}`;
            const label = `${formatReadableDate(cellISO)} • ${mins} min`;
            cell.setAttribute("aria-label", label);
            cell.dataset.tooltip = label;

            if (!isFuture) {
                cell.addEventListener("mouseenter", showHeatmapTooltip);
                cell.addEventListener("mousemove", moveHeatmapTooltip);
                cell.addEventListener("mouseleave", hideHeatmapTooltip);
            }

            heatmapGridEl.appendChild(cell);
        }
    }
}

function showHeatmapTooltip(e) {
    heatmapTooltipEl.textContent = e.currentTarget.dataset.tooltip;
    heatmapTooltipEl.hidden = false;
    moveHeatmapTooltip(e);
}

function moveHeatmapTooltip(e) {
    const offset = 12;
    const x = Math.min(window.innerWidth - 190, e.clientX + offset);
    const y = Math.max(8, e.clientY - 34);
    heatmapTooltipEl.style.left = `${x}px`;
    heatmapTooltipEl.style.top = `${y}px`;
}

function hideHeatmapTooltip() {
    heatmapTooltipEl.hidden = true;
}

function populateMonthSelect(selectEl, months) {
    const prevValue = selectEl.value || "all";
    selectEl.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All 6 Months";
    selectEl.appendChild(allOption);

    months.forEach((ym) => {
        const opt = document.createElement("option");
        opt.value = ym;
        opt.textContent = formatMonthLabel(ym);
        selectEl.appendChild(opt);
    });

    selectEl.value = months.includes(prevValue) ? prevValue : "all";
}

function syncFilterOptions() {
    const monthsSet = new Set(focusHistory.map((item) => item.dateISO.slice(0, 7)));
    const months = Array.from(monthsSet).sort((a, b) => b.localeCompare(a));

    populateMonthSelect(analyticsMonthFilter, months);
    populateMonthSelect(historyMonthFilter, months);

    // Sync Subject filter dropdown (active subjects + any legacy tags in history)
    const prevSubject = historySubjectFilter.value || "all";
    const subjectOptions = [...subjects];
    focusHistory.forEach((item) => {
        const tag = item.tag || "General";
        if (!subjectOptions.includes(tag)) subjectOptions.push(tag);
    });

    historySubjectFilter.innerHTML = "";
    const allSubOpt = document.createElement("option");
    allSubOpt.value = "all";
    allSubOpt.textContent = "All Subjects";
    historySubjectFilter.appendChild(allSubOpt);

    subjectOptions.forEach((subj) => {
        const opt = document.createElement("option");
        opt.value = subj;
        opt.textContent = subj;
        historySubjectFilter.appendChild(opt);
    });

    historySubjectFilter.value = subjectOptions.includes(prevSubject) ? prevSubject : "all";
}

function renderSubjectBreakdown() {
    const selectedMonth = analyticsMonthFilter.value || "all";
    const filtered = focusHistory.filter(
        (item) => selectedMonth === "all" || item.dateISO.startsWith(selectedMonth)
    );

    const statsByTag = new Map();
    subjects.forEach((tag, order) => {
        statsByTag.set(tag, { tag, order, minutes: 0, sessions: 0 });
    });

    let totalMinutes = 0;
    let totalSessions = 0;

    filtered.forEach((entry) => {
        const tag = entry.tag || "General";
        if (!statsByTag.has(tag)) {
            statsByTag.set(tag, { tag, order: statsByTag.size, minutes: 0, sessions: 0 });
        }
        const bucket = statsByTag.get(tag);
        bucket.minutes += entry.durationMinutes;
        bucket.sessions += 1;
        totalMinutes += entry.durationMinutes;
        totalSessions += 1;
    });

    const totalHours = (totalMinutes / 60).toFixed(1);
    const sessionWord = totalSessions === 1 ? "session" : "sessions";
    const scopePrefix = selectedMonth === "all" ? "" : `${formatMonthLabel(selectedMonth)} • `;
    subjectTotalSummaryEl.textContent = `${scopePrefix}${totalHours}h total • ${totalSessions} ${sessionWord}`;

    const sortedSubjects = Array.from(statsByTag.values()).sort((a, b) => {
        if (b.minutes !== a.minutes) return b.minutes - a.minutes;
        if (b.sessions !== a.sessions) return b.sessions - a.sessions;
        return a.order - b.order;
    });

    subjectHoursGridEl.innerHTML = "";

    sortedSubjects.forEach((item, index) => {
        const hoursStr = `${(item.minutes / 60).toFixed(1)}h`;
        const sharePct = totalMinutes > 0 ? Math.round((item.minutes / totalMinutes) * 100) : 0;
        const countStr = `${item.sessions} ${item.sessions === 1 ? "session" : "sessions"}`;

        const row = document.createElement("div");
        row.className = index === 0 && item.minutes > 0 ? "subject-row is-top" : "subject-row";

        const top = document.createElement("div");
        top.className = "subject-row-top";

        const nameWrap = document.createElement("div");
        nameWrap.className = "subject-name-wrap";

        const nameSpan = document.createElement("span");
        nameSpan.className = "subject-name";
        nameSpan.textContent = item.tag;

        const countSpan = document.createElement("span");
        countSpan.className = "subject-sessions";
        countSpan.textContent = countStr;

        nameWrap.appendChild(nameSpan);
        nameWrap.appendChild(countSpan);

        const metrics = document.createElement("div");
        metrics.className = "subject-metrics";

        const hoursSpan = document.createElement("span");
        hoursSpan.className = "subject-hours";
        hoursSpan.textContent = hoursStr;

        const shareSpan = document.createElement("span");
        shareSpan.className = "subject-share";
        shareSpan.textContent = `${sharePct}%`;

        metrics.appendChild(hoursSpan);
        metrics.appendChild(shareSpan);

        top.appendChild(nameWrap);
        top.appendChild(metrics);

        const track = document.createElement("div");
        track.className = "subject-progress-track";

        const fill = document.createElement("div");
        fill.className = "subject-progress-fill";
        fill.style.width = "0%";
        track.appendChild(fill);

        row.appendChild(top);
        row.appendChild(track);
        subjectHoursGridEl.appendChild(row);

        requestAnimationFrame(() => {
            fill.style.width = `${sharePct}%`;
        });
    });
}

function renderHistoryList() {
    sessionHistoryList.innerHTML = "";
    const selectedMonth = historyMonthFilter.value || "all";
    const selectedSubject = historySubjectFilter.value || "all";

    const filtered = focusHistory
        .filter((item) => {
            const monthMatch = selectedMonth === "all" || item.dateISO.startsWith(selectedMonth);
            const tag = item.tag || "General";
            const subjectMatch = selectedSubject === "all" || tag === selectedSubject;
            return monthMatch && subjectMatch;
        })
        .sort((a, b) => b.timestamp - a.timestamp);

    filtered.forEach((entry) => {
        const li = document.createElement("li");
        li.className = "history-item";

        const main = document.createElement("div");
        main.className = "history-item-main";

        const tagSpan = document.createElement("span");
        tagSpan.className = "history-tag";
        tagSpan.textContent = entry.tag || "General";

        const labelSpan = document.createElement("span");
        labelSpan.className = "history-label";
        labelSpan.textContent = entry.focusLabel || "Deep Focus";

        main.appendChild(tagSpan);
        main.appendChild(labelSpan);

        const meta = document.createElement("div");
        meta.className = "history-meta";

        const dateSpan = document.createElement("span");
        const timeStr = new Date(entry.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
        dateSpan.textContent = `${entry.dateISO} ${timeStr}`;

        const durSpan = document.createElement("span");
        durSpan.className = "history-duration";
        durSpan.textContent = `${entry.durationMinutes}m`;

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "history-del-btn";
        delBtn.textContent = "×";
        delBtn.setAttribute("aria-label", `Delete ${entry.focusLabel || "session"}`);
        delBtn.title = "Delete session";
        delBtn.addEventListener("click", () => {
            focusHistory = focusHistory.filter((item) => item.id !== entry.id);
            safeWriteJSON(STORAGE_KEYS.HISTORY_6M, focusHistory);
            renderTelemetry();
        });

        meta.appendChild(dateSpan);
        meta.appendChild(durSpan);
        meta.appendChild(delBtn);

        li.appendChild(main);
        li.appendChild(meta);
        sessionHistoryList.appendChild(li);
    });
}

function renderTodayPulse() {
    const now = new Date();
    const todayISO = toLocalDateISO(now);
    pulseDateLabel.textContent = now.toLocaleDateString(undefined, {
        month: "short",
        day: "2-digit",
    }).toUpperCase();

    const todaySessions = focusHistory.filter((item) => item.dateISO === todayISO);
    const todayMins = todaySessions.reduce((sum, item) => sum + item.durationMinutes, 0);

    pulseTodayHours.textContent =
        todayMins > 0 && todayMins < 60
            ? `${todayMins}m`
            : `${(todayMins / 60).toFixed(1)}h`;
    pulseTodaySessions.textContent = String(todaySessions.length);

    const byTag = new Map();
    todaySessions.forEach((item) => {
        const tag = item.tag || "General";
        byTag.set(tag, (byTag.get(tag) || 0) + item.durationMinutes);
    });
    let topTag = "—";
    let topMins = 0;
    byTag.forEach((mins, tag) => {
        if (mins > topMins) {
            topMins = mins;
            topTag = tag;
        }
    });
    pulseTopSubject.textContent = topTag;

    const doneCount = tasks.filter((t) => t.done).length;
    pulseTasksDone.textContent = `${doneCount} / ${tasks.length}`;
}

function renderTelemetry() {
    const dailyMap = buildDailyTotalsMap();
    const totalMinutes = focusHistory.reduce((acc, item) => acc + item.durationMinutes, 0);
    const activeDays = Array.from(dailyMap.values()).filter((m) => m > 0).length;
    const streak = calculateStreak(dailyMap);

    statTotalHours.textContent = `${(totalMinutes / 60).toFixed(1)}h`;
    statActiveDays.textContent = String(activeDays);
    statStreak.textContent = `${streak}d`;

    renderDailyGoal(dailyMap);
    renderHeatmap(dailyMap);
    syncFilterOptions();
    renderSubjectBreakdown();
    renderHistoryList();
    renderSubjectManager();
    renderTodayPulse();
}

function syncSubjectsEverywhere() {
    renderSubjectPills();
    renderSubjectManager();
    syncFilterOptions();
    renderSubjectBreakdown();
    renderHistoryList();
}

analyticsMonthFilter.addEventListener("change", renderSubjectBreakdown);
historyMonthFilter.addEventListener("change", renderHistoryList);
historySubjectFilter.addEventListener("change", renderHistoryList);

exportHistoryBtn.addEventListener("click", () => {
    const payload = JSON.stringify(focusHistory, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `study-focus-history-6m-${toLocalDateISO(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashHistoryStatus("EXPORTED JSON");
});

importHistoryBtn.addEventListener("click", () => {
    importHistoryInput.click();
});

importHistoryInput.addEventListener("change", async () => {
    const file = importHistoryInput.files && importHistoryInput.files[0];
    if (!file) return;

    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const candidates = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed?.sessions)
            ? parsed.sessions
            : null;

        if (!candidates) {
            flashHistoryStatus("INVALID JSON FORMAT");
            return;
        }

        const existingIds = new Set(focusHistory.map((item) => item.id));
        const cutoff = Date.now() - RETENTION_MS;
        let importedCount = 0;

        candidates.forEach((raw) => {
            if (!raw || typeof raw !== "object") return;
            const ts = Number(raw.timestamp);
            const mins = Number(raw.durationMinutes);
            const dateISO = typeof raw.dateISO === "string" ? raw.dateISO : "";
            if (!Number.isFinite(ts) || ts < cutoff) return;
            if (!Number.isFinite(mins) || mins <= 0) return;
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return;

            const id =
                typeof raw.id === "string" && raw.id.trim()
                    ? raw.id.trim()
                    : `${ts}-${mins}-${dateISO}`;

            if (existingIds.has(id)) return;
            existingIds.add(id);

            focusHistory.push({
                id,
                timestamp: ts,
                dateISO,
                focusLabel:
                    typeof raw.focusLabel === "string" && raw.focusLabel.trim()
                        ? raw.focusLabel.trim()
                        : "Deep Focus",
                tag:
                    typeof raw.tag === "string" && raw.tag.trim()
                        ? raw.tag.trim().slice(0, 24)
                        : "General",
                durationMinutes: Math.round(mins),
            });
            importedCount++;
        });

        focusHistory = pruneHistory180Days(focusHistory);
        safeWriteJSON(STORAGE_KEYS.HISTORY_6M, focusHistory);
        renderTelemetry();
        flashHistoryStatus(
            importedCount > 0 ? `IMPORTED +${importedCount}` : "NO NEW SESSIONS"
        );
    } catch {
        flashHistoryStatus("IMPORT FAILED");
    } finally {
        importHistoryInput.value = "";
    }
});

clearHistoryBtn.addEventListener("click", () => {
    if (focusHistory.length === 0) return;
    if (!window.confirm("Clear all 6-month focus session history? This cannot be undone.")) return;
    focusHistory = [];
    safeWriteJSON(STORAGE_KEYS.HISTORY_6M, focusHistory);
    renderTelemetry();
    flashHistoryStatus("HISTORY CLEARED");
});

// =========================================================
// 9. Today's Tasks (Preserved localStorage key: studyTasks)
// =========================================================
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

let tasks = safeReadJSON(STORAGE_KEYS.TASKS, []);
if (!Array.isArray(tasks)) tasks = [];

function saveTasks() {
    safeWriteJSON(STORAGE_KEYS.TASKS, tasks);
}

function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.className = "task-item";

        const span = document.createElement("span");
        span.className = task.done ? "task-text done" : "task-text";
        span.textContent = task.text;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const doneBtn = document.createElement("button");
        doneBtn.type = "button";
        doneBtn.textContent = task.done ? "Undo" : "Done";
        doneBtn.addEventListener("click", () => {
            tasks[index].done = !tasks[index].done;
            saveTasks();
            renderTasks();
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.textContent = "Delete";
        delBtn.className = "delete-btn";
        delBtn.addEventListener("click", () => {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
        });

        actions.appendChild(doneBtn);
        actions.appendChild(delBtn);

        li.appendChild(span);
        li.appendChild(actions);
        taskList.appendChild(li);
    });

    renderTodayPulse();
}

addTaskBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({ text, done: false });
    taskInput.value = "";
    saveTasks();
    renderTasks();
});

taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTaskBtn.click();
});

// =========================================================
// Initial Render
// =========================================================
renderSubjectPills();
renderTelemetry();
renderTasks();
switchTab(activeTab);
