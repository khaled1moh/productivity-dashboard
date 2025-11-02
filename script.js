// --- 1. إيجاد العناصر الأساسية ---
const userInfoSection = document.getElementById('user-info-section');
const userInfoForm = document.getElementById('user-info-form');
const nameInput = document.getElementById('name');
const roleInput = document.getElementById('role');
const dashboardSection = document.getElementById('dashboard-section');
const welcomeMessage = document.getElementById('welcome-message');
const taskInput = document.getElementById('task-input');
const addButton = document.getElementById('add-button');
const taskList = document.getElementById('task-list');
const emptyStateMessage = document.getElementById('empty-state-message');
const tasksRemaining = document.getElementById('tasks-remaining');
const tasksCompleted = document.getElementById('tasks-completed');
const adviceText = document.getElementById('advice-text');
const randomAdviceButton = document.getElementById('random-advice-button');
const timerDisplay = document.getElementById('timer-display');
const startTimerBtn = document.getElementById('start-timer-btn');
const pauseTimerBtn = document.getElementById('pause-timer-btn');
const resetTimerBtn = document.getElementById('reset-timer-btn');
const workModeBtn = document.getElementById('work-mode-btn');
const breakModeBtn = document.getElementById('break-mode-btn');
const decreaseTimeBtn = document.getElementById('decrease-time-btn');
const increaseTimeBtn = document.getElementById('increase-time-btn');
const timeSettingDisplay = document.getElementById('time-setting-display');
const lunchBreakBtn = document.getElementById('lunch-break-btn');
const prayerTimesBtn = document.getElementById('prayer-times-btn');
const prayerModal = document.getElementById('prayer-modal');
const closePrayerModal = document.getElementById('close-prayer-modal');
const prayerTableBody = document.getElementById('prayer-table-body');
const prayerStatusMessage = document.getElementById('prayer-status-message');
const prayerBlessing = document.getElementById('prayer-blessing');

// --- 2. قائمة نصائح عربية/إسلامية جاهزة ---
const arabicQuotes = [
    "الوقت كالسيف إن لم تقطعه قطعك.", "اطلب العلم من المهد إلى اللحد.", "خير الكلام ما قل ودل.",
    "من جد وجد ومن زرع حصد.", "لا تؤجل عمل اليوم إلى الغد.", "العقل السليم في الجسم السليم.",
    "التخطيط الجيد بداية النجاح.", "الاستغفار يفتح الأقفال.", "ابدأ بنفسك أولاً.", "الصبر مفتاح الفرج."
];
let lastRandomQuoteIndex = -1;

// --- 3. ذاكرة التطبيق ---
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let prayerStatus = JSON.parse(localStorage.getItem('prayerStatus')) || {};
// (ذاكرة المؤقت)
let timer; // سيحتفظ بالـ setInterval
let timeRemaining = 25 * 60; 
let workTime = 25; 
let breakTime = 5; 
let currentMode = 'work'; 
let isTimerRunning = false;
let lunchBreakUsed = false;
const workAlarm = new Audio('sounds/work-alarm.mp3');
const breakAlarm = new Audio('sounds/break-alarm.mp3');

// --- 4. وظائف بدء التشغيل والتبديل ---
const savedName = localStorage.getItem('userName');
const savedRole = localStorage.getItem('userRole');
if (savedName && savedRole) {
    showDashboard(savedName);
} else {
    userInfoSection.style.display = 'block';
    dashboardSection.style.display = 'none';
}

function showDashboard(userName) {
    welcomeMessage.textContent = `أهلاً بك يا ${userName}! 👋`;
    userInfoSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    getRandomAdvice(); 
    updateDOM(); 
    updateSettingsDisplay(); 
    updateTimerDisplay(); // تحديث شاشة المؤقت عند العرض
}

userInfoForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const userName = nameInput.value.trim();
    const userRole = roleInput.value.trim();
    if (userName === '' || userRole === '') {
        alert('يرجى إدخال اسمك ومهنتك.');
        return;
    }
    localStorage.setItem('userName', userName);
    localStorage.setItem('userRole', userRole);
    showDashboard(userName);
});

// --- 5. وظائف المهام ---
function saveTasks() { localStorage.setItem('tasks', JSON.stringify(tasks)); }
function updateDOM() {
    taskList.innerHTML = ''; 
    if (tasks.length === 0) {
        const emptyLi = document.createElement('li');
        emptyLi.id = 'empty-state-message';
        emptyLi.className = 'empty-state';
        emptyLi.innerHTML = '<p>أضف مهمتك الأولى لهذا اليوم لتبدأ!</p>';
        taskList.appendChild(emptyLi);
    } else {
        tasks.forEach(task => renderTask(task));
    }
    const completedTasks = tasks.filter(task => task.completed).length;
    const remainingTasks = tasks.length - completedTasks;
    tasksRemaining.textContent = `المتبقية: ${remainingTasks}`;
    tasksCompleted.textContent = `المنجزة: ${completedTasks}`;
}
function renderTask(task) {
    const li = document.createElement('li');
    if (task.completed) li.classList.add('completed');
    if (task.priority) li.classList.add('priority');
    const taskTextSpan = document.createElement('span');
    taskTextSpan.textContent = task.text;
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'task-buttons';
    const starButton = document.createElement('button');
    starButton.textContent = '⭐';
    starButton.className = 'star-btn';
    if (task.priority) starButton.classList.add('prioritized'); 
    starButton.addEventListener('click', () => togglePriority(task.id));
    const completeButton = document.createElement('button');
    completeButton.textContent = '✔';
    completeButton.className = 'complete-btn';
    completeButton.addEventListener('click', () => toggleComplete(task.id));
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'X';
    deleteButton.className = 'delete-btn';
    deleteButton.addEventListener('click', () => deleteTask(task.id));
    buttonsContainer.appendChild(starButton);
    buttonsContainer.appendChild(completeButton);
    buttonsContainer.appendChild(deleteButton);
    li.appendChild(taskTextSpan);
    li.appendChild(buttonsContainer);
    taskList.appendChild(li);
}
function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;
    const newTask = { id: Date.now(), text: taskText, completed: false, priority: false };
    tasks.push(newTask);
    saveTasks();
    updateDOM();
    taskInput.value = '';
}
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    updateDOM();
}
function toggleComplete(id) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;
    task.completed = !task.completed;
    if (task.completed && task.priority) { 
        task.priority = false; 
        updateDOM();
    } else {
        saveTasks();
        updateDOM();
    }
}
function togglePriority(id) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;
    task.priority = !task.priority;
    if (task.priority && task.completed) { 
        task.completed = false; 
        updateDOM();
    } else {
        saveTasks();
        updateDOM();
    }
}
addButton.addEventListener('click', addTask);
taskInput.addEventListener('keydown', function(event) { if (event.key === 'Enter') addTask(); });

// --- 6. وظائف النصائح ---
function getRandomAdvice() {
    adviceText.textContent = 'جاري البحث عن حكمة...';
    let randomIndex;
    if (arabicQuotes.length > 1) {
        do { randomIndex = Math.floor(Math.random() * arabicQuotes.length); } while (randomIndex === lastRandomQuoteIndex);
    } else { randomIndex = 0; }
    lastRandomQuoteIndex = randomIndex;
    const randomQuote = arabicQuotes[randomIndex];
    setTimeout(() => { adviceText.textContent = randomQuote; }, 500);
}
randomAdviceButton.addEventListener('click', getRandomAdvice);

// --- 7. وظائف مؤقت بومودورو (النسخة البسيطة بدون Worker) ---
function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    timerDisplay.textContent = `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}
function updateSettingsDisplay() {
    const time = (currentMode === 'work') ? workTime : breakTime;
    timeSettingDisplay.textContent = `${time} دقيقة`;
    if (currentMode === 'work') {
        decreaseTimeBtn.disabled = (workTime <= 25);
        increaseTimeBtn.disabled = (workTime >= 45);
    } else {
        decreaseTimeBtn.disabled = (breakTime <= 5);
        increaseTimeBtn.disabled = (breakTime >= 15);
    }
}
function handleTimeAdjust(amount) {
    if (isTimerRunning) return;
    if (currentMode === 'work') {
        workTime += amount;
        if (workTime < 25) workTime = 25;
        if (workTime > 45) workTime = 45;
        timeRemaining = workTime * 60;
    } else {
        breakTime += amount;
        if (breakTime < 5) breakTime = 5;
        if (breakTime > 15) breakTime = 15;
        timeRemaining = breakTime * 60;
    }
    updateSettingsDisplay();
    updateTimerDisplay();
}
function switchMode(mode) {
    if (isTimerRunning) pauseTimer(); 
    currentMode = mode;
    workModeBtn.classList.toggle('active', mode === 'work');
    breakModeBtn.classList.toggle('active', mode === 'break');
    timeRemaining = (currentMode === 'work') ? workTime * 60 : breakTime * 60;
    updateSettingsDisplay();
    updateTimerDisplay();
}
function tick() {
    timeRemaining--;
    updateTimerDisplay();
    if (timeRemaining <= 0) {
        playAlarm();
        pauseTimer();
        if (currentMode === 'work') { switchMode('break'); } else { switchMode('work'); }
    }
}
function startTimer() {
    isTimerRunning = true;
    timer = setInterval(tick, 1000); // 💡 الـ setInterval الآن في الملف الرئيسي
    startTimerBtn.style.display = 'none';
    pauseTimerBtn.style.display = 'inline-block';
}
function pauseTimer() {
    isTimerRunning = false;
    clearInterval(timer); // 💡 إيقاف الـ setInterval الرئيسي
    startTimerBtn.style.display = 'inline-block';
    pauseTimerBtn.style.display = 'none';
}
function resetTimer() {
    pauseTimer();
    timeRemaining = (currentMode === 'work') ? workTime * 60 : breakTime * 60;
    updateTimerDisplay();
}
function handleLunchBreak() {
    if (isTimerRunning) pauseTimer();
    currentMode = 'break';
    timeRemaining = 60 * 60;
    updateTimerDisplay();
    startTimer();
    lunchBreakBtn.disabled = true;
}
function playAlarm() {
    if (currentMode === 'work') { workAlarm.play(); } else { breakAlarm.play(); }
}

// --- 8. ربط أحداث مؤقت بومودورو ---
workModeBtn.addEventListener('click', () => switchMode('work'));
breakModeBtn.addEventListener('click', () => switchMode('break'));
increaseTimeBtn.addEventListener('click', () => handleTimeAdjust(5));
decreaseTimeBtn.addEventListener('click', () => handleTimeAdjust(-5));
startTimerBtn.addEventListener('click', startTimer);
pauseTimerBtn.addEventListener('click', pauseTimer);
resetTimerBtn.addEventListener('click', resetTimer);
lunchBreakBtn.addEventListener('click', handleLunchBreak);

// --- 9. وظائف مواقيت الصلاة ---
function openPrayerModal() {
    prayerModal.style.display = 'flex';
    loadPrayerTimes();
}
function closePrayerModalFunction() {
    prayerModal.style.display = 'none';
}
function savePrayerStatus() {
    localStorage.setItem('prayerStatus', JSON.stringify(prayerStatus));
}
function loadPrayerTimes() {
    prayerTableBody.innerHTML = '<tr><td colspan="3">جاري تحديد موقعك...</td></tr>';
    const today = new Date().toLocaleDateString('en-CA');
    if (prayerStatus.date !== today) {
        prayerStatus = { date: today };
        savePrayerStatus();
    }
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            prayerStatusMessage.textContent = 'تم تحديد موقعك، جاري جلب المواقيت...';
            getTimings(latitude, longitude);
        },
        () => {
            prayerStatusMessage.textContent = 'فشل تحديد الموقع. سنستخدم مواقيت غزة الافتراضية.';
            getTimings(31.5, 34.4667); // إحداثيات غزة
        }
    );
}
async function getTimings(latitude, longitude) {
    try {
        const response = await fetch(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=5`);
        if (!response.ok) throw new Error('فشل الاتصال بخادم المواقيت');
        const data = await response.json();
        const timings = data.data.timings;
        const prayers = {
            'Fajr': 'الفجر', 'Dhuhr': 'الظهر', 'Asr': 'العصر',
            'Maghrib': 'المغرب', 'Isha': 'العشاء'
        };
        prayerTableBody.innerHTML = '';
        for (const [key, name] of Object.entries(prayers)) {
            const time24 = timings[key];
            const time12 = formatTime12Hour(time24);
            const isCompleted = prayerStatus[key] === true;
            const row = document.createElement('tr');
            if (isCompleted) row.classList.add('completed');
            row.innerHTML = `
                <td>${name}</td>
                <td>${time12}</td>
                <td>
                    <button class="prayer-complete-btn ${isCompleted ? 'done' : ''}" data-prayer="${key}">
                        ${isCompleted ? 'أُنجزت' : '✔'}
                    </button>
                </td>
            `;
            prayerTableBody.appendChild(row);
        }
        document.querySelectorAll('.prayer-complete-btn').forEach(button => {
            button.addEventListener('click', (e) => togglePrayer(e.target));
        });
    } catch (error) {
        prayerTableBody.innerHTML = `<tr><td colspan="3">خطأ: ${error.message}</td></tr>`;
    }
}
function togglePrayer(button) {
    const prayerName = button.dataset.prayer;
    const isNowCompleted = !prayerStatus[prayerName];
    prayerStatus[prayerName] = isNowCompleted;
    savePrayerStatus();
    button.textContent = isNowCompleted ? 'أُنجزت' : '✔';
    button.classList.toggle('done', isNowCompleted);
    button.closest('tr').classList.toggle('completed', isNowCompleted);
    if (isNowCompleted) {
        prayerBlessing.textContent = 'بارك الله بك وتقبل طاعتك!';
        setTimeout(() => {
            prayerBlessing.textContent = '';
        }, 2000);
    }
}
function formatTime12Hour(time24) {
    const [hours, minutes] = time24.split(':');
    const date = new Date(2000, 0, 1, hours, minutes); 
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true 
    });
}

// --- 10. ربط أحداث النافذة المنبثقة ---
prayerTimesBtn.addEventListener('click', openPrayerModal);
closePrayerModal.addEventListener('click', closePrayerModalFunction);
prayerModal.addEventListener('click', function(event) {
    if (event.target === prayerModal) {
        closePrayerModalFunction();
    }
});

// --- 11. بدء التشغيل الأولي ---
updateDOM();
updateSettingsDisplay();
// (تم حذف كل ما يتعلق بـ Web Worker من هنا)
updateTimerDisplay(); // تحديث شاشة المؤقت للوقت الافتراضي