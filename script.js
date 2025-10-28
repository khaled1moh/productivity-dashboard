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
const adviceText = document.getElementById('advice-text');
const randomAdviceButton = document.getElementById('random-advice-button');
// تم حذف geminiAdviceButton

// --- 2. قائمة نصائح عربية/إسلامية جاهزة ---
const arabicQuotes = [
    "الوقت كالسيف إن لم تقطعه قطعك.", "اطلب العلم من المهد إلى اللحد.", "خير الكلام ما قل ودل.",
    "من جد وجد ومن زرع حصد.", "لا تؤجل عمل اليوم إلى الغد.", "العقل السليم في الجسم السليم.",
    "التخطيط الجيد بداية النجاح.", "الاستغفار يفتح الأقفال.", "ابدأ بنفسك أولاً.", "الصبر مفتاح الفرج.",
    "قلب المؤمن دليله.", "الحكمة ضالة المؤمن.", "اتق الله حيثما كنت.", "الدال على الخير كفاعله.",
    "إنما الأعمال بالنيات.", "المسلم من سلم المسلمون من لسانه ويده.", "من حسن إسلام المرء تركه ما لا يعنيه.",
    "ما نقص مال من صدقة.", "تبسمك في وجه أخيك صدقة.", "الكلمة الطيبة صدقة.", "النظافة من الإيمان.",
    "استعينوا على قضاء حوائجكم بالكتمان.", "رأس الحكمة مخافة الله.", "من سلك طريقاً يلتمس فيه علماً سهل الله له به طريقاً إلى الجنة.",
    "اليد العليا خير من اليد السفلى.", "الأقربون أولى بالمعروف.", "ما خاب من استخار ولا ندم من استشار.",
    "الحياء شعبة من الإيمان.", "إماطة الأذى عن الطريق صدقة.", "كل معروف صدقة."
];

// --- 3. إعداد الذاكرة الإضافية ---
let lastRandomQuoteIndex = -1;

// --- 4. التحقق عند تحميل الصفحة ---
const savedName = localStorage.getItem('userName');
const savedRole = localStorage.getItem('userRole');

if (savedName && savedRole) {
    showDashboard(savedName);
    getRandomAdvice();
} else {
    userInfoSection.style.display = 'block';
    dashboardSection.style.display = 'none';
}

// --- 5. وظيفة إظهار لوحة التحكم ---
function showDashboard(userName) {
    welcomeMessage.textContent = `أهلاً بك يا ${userName}! 👋`;
    userInfoSection.style.display = 'none';
    dashboardSection.style.display = 'block';
}

// --- 6. الاستماع لحدث إرسال نموذج المعلومات ---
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
    getRandomAdvice();
});

// --- 7. وظيفة "إضافة مهمة" ---
function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    const li = document.createElement('li');
    const taskTextSpan = document.createElement('span');
    taskTextSpan.textContent = taskText;
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'task-buttons';

    const starButton = document.createElement('button');
    starButton.textContent = '⭐';
    starButton.className = 'star-btn';
    starButton.addEventListener('click', function() {
        starButton.classList.toggle('prioritized');
        li.classList.toggle('priority');
    });

    const completeButton = document.createElement('button');
    completeButton.textContent = '✔';
    completeButton.className = 'complete-btn';
    completeButton.addEventListener('click', function() {
        li.classList.toggle('completed');
        if (li.classList.contains('completed') && li.classList.contains('priority')) {
            starButton.classList.remove('prioritized');
            li.classList.remove('priority');
        }
    });

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'X';
    deleteButton.className = 'delete-btn';
    deleteButton.addEventListener('click', function() {
        taskList.removeChild(li);
    });

    buttonsContainer.appendChild(starButton);
    buttonsContainer.appendChild(completeButton);
    buttonsContainer.appendChild(deleteButton);
    li.appendChild(taskTextSpan);
    li.appendChild(buttonsContainer);
    taskList.appendChild(li);
    taskInput.value = '';
}

// --- 8. ربط أحداث قائمة المهام ---
addButton.addEventListener('click', addTask);
taskInput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        addTask();
    }
});

// --- 9. وظائف جلب النصائح ---

// أ. نصيحة عشوائية (مع منع التكرار)
function getRandomAdvice() {
    adviceText.textContent = 'جاري البحث عن حكمة...';
    let randomIndex;
    if (typeof arabicQuotes !== 'undefined' && arabicQuotes.length > 0) {
        if (arabicQuotes.length > 1) {
            do {
                randomIndex = Math.floor(Math.random() * arabicQuotes.length);
            } while (randomIndex === lastRandomQuoteIndex);
        } else { randomIndex = 0; }
        lastRandomQuoteIndex = randomIndex;
        const randomQuote = arabicQuotes[randomIndex];
        setTimeout(() => { adviceText.textContent = randomQuote; }, 500);
    } else {
         setTimeout(() => { adviceText.textContent = "لا توجد نصائح متاحة حاليًا."; }, 500);
    }
}

// تم حذف وظيفة getAIAdvice()

// --- 10. ربط أحداث أزرار النصائح ---
randomAdviceButton.addEventListener('click', getRandomAdvice);
// تم حذف ربط زر GeminiOpenAI