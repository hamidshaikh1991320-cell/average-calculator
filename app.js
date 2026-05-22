// State Management
let state = {
    classes: JSON.parse(localStorage.getItem('average_age_classes')) || [],
    activeClassId: localStorage.getItem('average_age_active_class_id') || null
};

// DOM Elements
const themeToggleBtn = document.getElementById('theme-toggle');
const addClassForm = document.getElementById('add-class-form');
const classNameInput = document.getElementById('class-name-input');
const classesList = document.getElementById('classes-list');

const emptyState = document.getElementById('empty-state');
const classDashboard = document.getElementById('class-dashboard');
const activeClassTitle = document.getElementById('active-class-title');
const deleteActiveClassBtn = document.getElementById('delete-active-class');
const printClassReportBtn = document.getElementById('print-class-report');

// Stats Elements
const statTotalStudents = document.getElementById('stat-total-students');
const statAverageAge = document.getElementById('stat-average-age');
const statAverageAgeDetail = document.getElementById('stat-average-age-detail');
const averageAgeContainer = document.getElementById('average-age-container');

// Custom Modal Elements
const customConfirmModal = document.getElementById('custom-confirm-modal');
const confirmModalMessage = document.getElementById('confirm-modal-message');
const confirmModalYes = document.getElementById('confirm-modal-yes');
const confirmModalNo = document.getElementById('confirm-modal-no');
let confirmCallback = null;

function showCustomConfirm(message, callback) {
    confirmModalMessage.textContent = message;
    confirmCallback = callback;
    customConfirmModal.classList.add('active');
}

function hideCustomConfirm() {
    customConfirmModal.classList.remove('active');
    confirmCallback = null;
}

// Event Listeners for Custom Modal
confirmModalYes.addEventListener('click', () => {
    if (confirmCallback) confirmCallback();
    hideCustomConfirm();
});

confirmModalNo.addEventListener('click', () => {
    hideCustomConfirm();
});

// Student Form & List
const addStudentForm = document.getElementById('add-student-form');
const studentNameInput = document.getElementById('student-name');
const studentDobInput = document.getElementById('student-dob');
const studentsTableBody = document.getElementById('students-table-body');
const noStudentsMessage = document.getElementById('no-students-message');

// Print Elements
const printClassName = document.getElementById('print-class-name');
const printDate = document.getElementById('print-date');
const printTotalStudents = document.getElementById('print-total-students');
const printAverageAge = document.getElementById('print-average-age');
const printTableBody = document.getElementById('print-table-body');

// Set max date in student DOB input to today (can't select future dates)
const todayString = new Date().toISOString().split('T')[0];
studentDobInput.max = todayString;

// Initialize Theme
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggleBtn.querySelector('i');
    if (theme === 'light') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

// Toggle Theme Event
themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

// Helper: Parse Date in Local Time (avoiding UTC timezone shift issues)
function parseLocalDate(dateStr) {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
}

// Helper: Format Date to readable Urdu string (e.g. 15 جون 2015)
function formatDateUrdu(dateStr) {
    if (!dateStr) return '';
    const date = parseLocalDate(dateStr);
    const monthsUrdu = [
        'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
        'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'
    ];
    return `${date.getDate()} ${monthsUrdu[date.getMonth()]} ${date.getFullYear()}`;
}

// Helper: Calculate age from DOB to a target date
function calculateAgeFromDates(dob, today = new Date()) {
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();
    
    if (days < 0) {
        months--;
        // Get number of days in the previous month
        const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += prevMonth.getDate();
    }
    
    if (months < 0) {
        years--;
        months += 12;
    }
    
    return { years, months, days };
}

// Helper: Main student age calculator
function calculateStudentAge(dobString) {
    if (!dobString) return null;
    const dob = parseLocalDate(dobString);
    return calculateAgeFromDates(dob);
}

// Helper: Format Age object to Urdu string
function formatAgeUrdu(ageObj) {
    if (!ageObj) return '-';
    let parts = [];
    if (ageObj.years > 0) parts.push(`${ageObj.years} سال`);
    if (ageObj.months > 0) parts.push(`${ageObj.months} ماہ`);
    if (ageObj.days > 0 || parts.length === 0) parts.push(`${ageObj.days} دن`);
    return parts.join('، ');
}

// Helper: Calculate Average Age of a student list
function calculateClassAverageAge(students) {
    if (!students || students.length === 0) return null;
    
    const today = new Date();
    let totalMs = 0;
    
    students.forEach(student => {
        const dob = parseLocalDate(student.dob);
        totalMs += (today - dob);
    });
    
    const avgMs = totalMs / students.length;
    const avgDob = new Date(today.getTime() - avgMs);
    
    return calculateAgeFromDates(avgDob, today);
}

// Storage Helpers
function saveState() {
    localStorage.setItem('average_age_classes', JSON.stringify(state.classes));
    localStorage.setItem('average_age_active_class_id', state.activeClassId);
}

// Render Classes List in Sidebar
function renderClassesList() {
    classesList.innerHTML = '';
    
    if (state.classes.length === 0) {
        classesList.innerHTML = `<li class="empty-list-message" style="color: var(--text-secondary); text-align: center; padding: 2rem 0; font-size: 0.95rem;">کوئی کلاس موجود نہیں ہے۔</li>`;
        return;
    }
    
    state.classes.forEach(cls => {
        const li = document.createElement('li');
        li.className = `class-item ${state.activeClassId === cls.id ? 'active' : ''}`;
        li.setAttribute('data-id', cls.id);
        
        li.innerHTML = `
            <div class="class-info-group">
                <i class="fa-solid fa-book-open"></i>
                <span class="class-item-name">${cls.name}</span>
                <span class="class-item-count">${cls.students.length} بچے</span>
            </div>
            <button class="btn-delete-small delete-class-btn" title="کلاس حذف کریں">
                <i class="fa-regular fa-trash-can"></i>
            </button>
        `;
        
        // Select class click event
        li.addEventListener('click', (e) => {
            // If delete button was clicked, don't select the class
            if (e.target.closest('.delete-class-btn')) return;
            selectClass(cls.id);
        });
        
        // Delete class click event
        const deleteBtn = li.querySelector('.delete-class-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteClass(cls.id);
        });
        
        classesList.appendChild(li);
    });
}

// Render Dashboard for Active Class
function renderDashboard() {
    const activeClass = state.classes.find(c => c.id === state.activeClassId);
    
    if (!activeClass) {
        // Show empty state, hide dashboard
        emptyState.classList.add('active');
        classDashboard.classList.remove('active');
        classDashboard.style.display = 'none';
        return;
    }
    
    // Hide empty state, show dashboard
    emptyState.classList.remove('active');
    classDashboard.classList.add('active');
    classDashboard.style.display = 'flex';
    
    // Set active class title
    activeClassTitle.querySelector('span').textContent = activeClass.name;
    
    // Calculate Stats
    const totalStudents = activeClass.students.length;
    statTotalStudents.textContent = totalStudents;
    
    if (totalStudents > 0) {
        const avgAge = calculateClassAverageAge(activeClass.students);
        statAverageAge.textContent = formatAgeUrdu(avgAge);
        statAverageAgeDetail.textContent = `تمام ${totalStudents} بچوں کی اوسط عمر`;
        noStudentsMessage.classList.remove('active');
        averageAgeContainer.style.display = 'flex';
    } else {
        statAverageAge.textContent = '-';
        statAverageAgeDetail.textContent = 'بچے شامل کریں';
        noStudentsMessage.classList.add('active');
        averageAgeContainer.style.display = 'none';
    }
    
    // Render Students Table
    studentsTableBody.innerHTML = '';
    activeClass.students.forEach((student, index) => {
        const tr = document.createElement('tr');
        const ageObj = calculateStudentAge(student.dob);
        
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td style="font-weight: 600;">${student.name}</td>
            <td class="student-dob-col">${formatDateUrdu(student.dob)}</td>
            <td class="student-age-col">${formatAgeUrdu(ageObj)}</td>
            <td>
                <button class="btn-delete-small delete-student-btn" data-id="${student.id}" title="بچہ حذف کریں">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </td>
        `;
        
        // Delete student button handler
        const deleteStudentBtn = tr.querySelector('.delete-student-btn');
        deleteStudentBtn.addEventListener('click', () => {
            deleteStudent(student.id);
        });
        
        studentsTableBody.appendChild(tr);
    });
}

// Action: Add Class
addClassForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const className = classNameInput.value.trim();
    if (!className) return;
    
    // Check if class name already exists
    const exists = state.classes.some(c => c.name.toLowerCase() === className.toLowerCase());
    if (exists) {
        alert('یہ کلاس پہلے ہی موجود ہے۔');
        return;
    }
    
    const newClass = {
        id: `class-${Date.now()}`,
        name: className,
        students: []
    };
    
    state.classes.push(newClass);
    state.activeClassId = newClass.id;
    
    saveState();
    renderClassesList();
    renderDashboard();
    
    classNameInput.value = '';
});

// Action: Select Class
function selectClass(classId) {
    state.activeClassId = classId;
    saveState();
    renderClassesList();
    renderDashboard();
}

// Action: Delete Class
function deleteClass(classId) {
    const cls = state.classes.find(c => c.id === classId);
    if (!cls) return;
    
    showCustomConfirm(`کیا آپ واقعی کلاس "${cls.name}" کو حذف کرنا چاہتے ہیں؟ اس کلاس کے تمام بچوں کا ڈیٹا بھی ختم ہو جائے گا۔`, () => {
        state.classes = state.classes.filter(c => c.id !== classId);
        
        if (state.activeClassId === classId) {
            state.activeClassId = state.classes.length > 0 ? state.classes[0].id : null;
        }
        
        saveState();
        renderClassesList();
        renderDashboard();
    });
}

// Action: Delete Active Class
deleteActiveClassBtn.addEventListener('click', () => {
    if (state.activeClassId) {
        deleteClass(state.activeClassId);
    }
});

// Action: Add Student
addStudentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!state.activeClassId) return;
    
    const name = studentNameInput.value.trim();
    const dob = studentDobInput.value;
    
    if (!name || !dob) return;
    
    // Check if birth date is in future
    const dobDate = parseLocalDate(dob);
    if (dobDate > new Date()) {
        alert('تاریخِ پیدائش مستقبل کی نہیں ہو سکتی۔');
        return;
    }
    
    const activeClass = state.classes.find(c => c.id === state.activeClassId);
    if (!activeClass) return;
    
    const newStudent = {
        id: `student-${Date.now()}`,
        name: name,
        dob: dob
    };
    
    activeClass.students.push(newStudent);
    
    saveState();
    renderDashboard();
    renderClassesList(); // Updates class count
    
    // Reset Form
    studentNameInput.value = '';
    studentDobInput.value = '';
});

// Action: Delete Student
function deleteStudent(studentId) {
    if (!state.activeClassId) return;
    
    const activeClass = state.classes.find(c => c.id === state.activeClassId);
    if (!activeClass) return;
    
    const student = activeClass.students.find(s => s.id === studentId);
    if (!student) return;
    
    showCustomConfirm(`کیا آپ واقعی بچے "${student.name}" کو حذف کرنا چاہتے ہیں؟`, () => {
        activeClass.students = activeClass.students.filter(s => s.id !== studentId);
        saveState();
        renderDashboard();
        renderClassesList(); // Updates class count
    });
}

// Action: Print Report
printClassReportBtn.addEventListener('click', () => {
    const activeClass = state.classes.find(c => c.id === state.activeClassId);
    if (!activeClass) return;
    
    // Set Print Area Data
    printClassName.textContent = `کلاس: ${activeClass.name}`;
    printDate.textContent = `تاریخِ رپورٹ: ${new Date().toLocaleDateString('ur-PK')}`;
    
    const totalStudents = activeClass.students.length;
    printTotalStudents.textContent = totalStudents;
    
    if (totalStudents > 0) {
        const avgAge = calculateClassAverageAge(activeClass.students);
        printAverageAge.textContent = formatAgeUrdu(avgAge);
    } else {
        printAverageAge.textContent = 'کوئی بچہ موجود نہیں ہے';
    }
    
    // Render print table
    printTableBody.innerHTML = '';
    if (activeClass.students.length === 0) {
        printTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center;">کلاس میں کوئی بچہ شامل نہیں ہے۔</td></tr>`;
    } else {
        activeClass.students.forEach((student, index) => {
            const tr = document.createElement('tr');
            const ageObj = calculateStudentAge(student.dob);
            
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.name}</td>
                <td>${formatDateUrdu(student.dob)}</td>
                <td>${formatAgeUrdu(ageObj)}</td>
            `;
            printTableBody.appendChild(tr);
        });
    }
    
    // Trigger Print
    window.print();
});

// Bootstrap Application
function init() {
    initTheme();
    renderClassesList();
    renderDashboard();
}

// Run init on load
document.addEventListener('DOMContentLoaded', init);
