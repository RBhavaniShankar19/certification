// Global variables
let students = [];
let allStudents = [];
let currentStudentId = null;
let nextId = 1;

// Course status options
const statusOptions = ['Not Started', 'In Progress', 'Completed', 'Certified'];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Load data from localStorage
    loadFromLocalStorage();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set default joining date to today
    setDefaultJoiningDate();
    
    // Render initial data
    renderStudentsTable();
    updateFilterOptions();
    
    console.log('CRAW Academy System Initialized Successfully!');
}

function setupEventListeners() {
    document.getElementById('studentForm').addEventListener('submit', addStudent);
    document.getElementById('editForm').addEventListener('submit', updateStudent);
    document.getElementById('searchBox').addEventListener('input', filterStudents);
    document.getElementById('sortBy').addEventListener('change', sortStudents);
    
    // Filter event listeners
    document.getElementById('nameFilter').addEventListener('change', applyFilters);
    document.getElementById('courseFilter').addEventListener('change', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);
}

function setDefaultJoiningDate() {
    const today = new Date();
    document.getElementById('joiningDate').value = formatDateToDDMMYYYY(today);
}

// Date formatting functions
function formatDateToDDMMYYYY(date) {
    if (!date) return '';
    if (typeof date === 'string') {
        // If it's already in DD/MM/YYYY format, return as is
        if (date.match(/^\d{2}\/\d{2}\/\d{4}$/)) return date;
        // Try to parse it
        date = new Date(date);
    }
    if (isNaN(date.getTime())) return '';
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

function parseDDMMYYYY(dateString) {
    if (!dateString) return null;
    const parts = dateString.split('/');
    if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // Month is 0-indexed
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
    }
    return null;
}

// LocalStorage functions
function saveToLocalStorage() {
    try {
        localStorage.setItem('crawAcademyStudents', JSON.stringify(students));
        localStorage.setItem('crawAcademyNextId', nextId.toString());
        console.log('Data saved to localStorage successfully');
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showError('Failed to save data. Your browser storage might be full.');
    }
}

function loadFromLocalStorage() {
    try {
        const savedStudents = localStorage.getItem('crawAcademyStudents');
        const savedNextId = localStorage.getItem('crawAcademyNextId');
        
        if (savedStudents) {
            students = JSON.parse(savedStudents);
            allStudents = [...students];
            console.log(`Loaded ${students.length} students from localStorage`);
        }
        
        if (savedNextId) {
            nextId = parseInt(savedNextId);
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        showError('Failed to load saved data. Starting fresh.');
        students = [];
        allStudents = [];
        nextId = 1;
    }
}

// Utility functions
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;
    document.querySelector('.main-content').insertBefore(errorDiv, document.querySelector('.form-section'));
    setTimeout(() => errorDiv.remove(), 5000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.textContent = message;
    document.querySelector('.main-content').insertBefore(successDiv, document.querySelector('.form-section'));
    setTimeout(() => successDiv.remove(), 3000);
}

function generateId() {
    return nextId++;
}

// Course selection functions
function selectAllCourses() {
    const checkboxes = document.querySelectorAll('.course-item input[type="checkbox"]');
    checkboxes.forEach(checkbox => checkbox.checked = true);
    showSuccess('All courses selected for 6 months program!');
}

function addCustomCourse() {
    const customCourseInput = document.getElementById('customCourse');
    const courseName = customCourseInput.value.trim();
    
    if (courseName) {
        // Check if course already exists
        const existingCourse = document.querySelector(`input[value="${courseName}"]`);
        if (existingCourse) {
            showError('This course already exists!');
            return;
        }
        
        const courseGrid = document.querySelector('.course-grid');
        const courseItem = document.createElement('div');
        courseItem.className = 'course-item';
        courseItem.innerHTML = `
            <input type="checkbox" id="${courseName.toLowerCase().replace(/\s+/g, '-')}" value="${courseName}" checked>
            <label for="${courseName.toLowerCase().replace(/\s+/g, '-')}">${courseName}</label>
        `;
        courseGrid.appendChild(courseItem);
        customCourseInput.value = '';
        showSuccess(`Custom course "${courseName}" added successfully!`);
    } else {
        showError('Please enter a course name!');
    }
}

// Student management functions
function addStudent(e) {
    e.preventDefault();
    
    const name = document.getElementById('studentName').value.trim() || 'N/A';
    const phone = document.getElementById('studentPhone').value.trim() || 'N/A';
    const email = document.getElementById('studentEmail').value.trim() || 'N/A';
    const crowdId = document.getElementById('crowdId').value.trim() || 'N/A';
    const joiningDate = document.getElementById('joiningDate').value.trim() || formatDateToDDMMYYYY(new Date());
    
    const selectedCourses = [];
    document.querySelectorAll('.course-item input[type="checkbox"]:checked').forEach(checkbox => {
        selectedCourses.push({
            name: checkbox.value,
            status: 'Not Started',
            startDate: '',
            endDate: '',
            examAttempts: []
        });
    });

    if (selectedCourses.length === 0) {
        showError('Please select at least one course!');
        return;
    }

    const student = {
        id: generateId(),
        name,
        phone,
        email,
        crowdId,
        joiningDate,
        registrationDate: formatDateToDDMMYYYY(new Date()),
        courses: selectedCourses
    };

    students.push(student);
    allStudents = [...students];
    saveToLocalStorage();
    
    showSuccess(`Student "${name}" registered successfully!`);
    
    // Reset form
    document.getElementById('studentForm').reset();
    document.querySelectorAll('.course-item input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    setDefaultJoiningDate();
    
    // Update display
    renderStudentsTable();
    updateFilterOptions();
}

function renderStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';

    if (students.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <h3>No students registered yet</h3>
                    <p>Start by registering your first student above!</p>
                </td>
            </tr>
        `;
        return;
    }

    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.phone}</td>
            <td>${student.email}</td>
            <td>${student.crowdId}</td>
            <td>${student.joiningDate}</td>
            <td>${student.courses.map(c => c.name).join(', ')}</td>
            <td>
                ${student.courses.map(course => 
                    `<span class="status-badge status-${course.status.toLowerCase().replace(/\s+/g, '-')}">${course.status}</span>`
                ).join(' ')}
            </td>
            <td>
                <button class="btn btn-info btn-small" onclick="showPreview(${student.id})">👁️ View</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Filter functions
function updateFilterOptions() {
    updateNameFilter();
    updateCourseFilter();
    updateStatusFilter();
}

function updateNameFilter() {
    const nameFilter = document.getElementById('nameFilter');
    const currentValue = nameFilter.value;
    nameFilter.innerHTML = '<option value="">All Names</option>';
    
    const uniqueNames = [...new Set(allStudents.map(s => s.name))].sort();
    uniqueNames.forEach(name => {
        nameFilter.innerHTML += `<option value="${name}" ${currentValue === name ? 'selected' : ''}>${name}</option>`;
    });
}

function updateCourseFilter() {
    const courseFilter = document.getElementById('courseFilter');
    const currentValue = courseFilter.value;
    courseFilter.innerHTML = '<option value="">All Courses</option>';
    
    const uniqueCourses = [...new Set(allStudents.flatMap(s => s.courses.map(c => c.name)))].sort();
    uniqueCourses.forEach(course => {
        courseFilter.innerHTML += `<option value="${course}" ${currentValue === course ? 'selected' : ''}>${course}</option>`;
    });
}

function updateStatusFilter() {
    const statusFilter = document.getElementById('statusFilter');
    const currentValue = statusFilter.value;
    statusFilter.innerHTML = '<option value="">All Statuses</option>';
    
    statusOptions.forEach(status => {
        statusFilter.innerHTML += `<option value="${status}" ${currentValue === status ? 'selected' : ''}>${status}</option>`;
    });
}

function applyFilters() {
    const nameFilter = document.getElementById('nameFilter').value;
    const courseFilter = document.getElementById('courseFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    students = allStudents.filter(student => {
        let matchesName = !nameFilter || student.name === nameFilter;
        let matchesCourse = !courseFilter || student.courses.some(course => course.name === courseFilter);
        let matchesStatus = !statusFilter || student.courses.some(course => course.status === statusFilter);
        
        return matchesName && matchesCourse && matchesStatus;
    });
    
    renderStudentsTable();
}

function clearAllFilters() {
    document.getElementById('nameFilter').value = '';
    document.getElementById('courseFilter').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('searchBox').value = '';
    
    students = [...allStudents];
    renderStudentsTable();
    showSuccess('All filters cleared!');
}

function filterStudents() {
    const searchTerm = document.getElementById('searchBox').value.toLowerCase();
    const rows = document.querySelectorAll('#studentsTableBody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function sortStudents() {
    const sortBy = document.getElementById('sortBy').value;
    
    students.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'course':
                return b.courses.length - a.courses.length;
            case 'status':
                const aCompleted = a.courses.filter(c => c.status === 'Completed' || c.status === 'Certified').length;
                const bCompleted = b.courses.filter(c => c.status === 'Completed' || c.status === 'Certified').length;
                return bCompleted - aCompleted;
            case 'date':
                const aDate = parseDDMMYYYY(a.joiningDate);
                const bDate = parseDDMMYYYY(b.joiningDate);
                return (bDate || new Date(0)) - (aDate || new Date(0));
            default:
                return 0;
        }
    });
    
    renderStudentsTable();
}

// Student preview and management
function showPreview(studentId) {
    const student = students.find(s => s.id === studentId) || allStudents.find(s => s.id === studentId);
    if (!student) {
        showError('Student not found!');
        return;
    }
    
    currentStudentId = studentId;
    
    const previewContent = document.getElementById('previewContent');
    const completedCourses = student.courses.filter(c => c.status === 'Completed' || c.status === 'Certified').length;
    const totalCourses = student.courses.length;
    const inProgressCourses = student.courses.filter(c => c.status === 'In Progress').length;
    const notStartedCourses = student.courses.filter(c => c.status === 'Not Started').length;
    const certifiedCourses = student.courses.filter(c => c.status === 'Certified').length;
    
    previewContent.innerHTML = `
        <div style="margin-bottom: 20px;">
            <h4>${student.name}</h4>
            <p><strong>📞 Phone:</strong> ${student.phone}</p>
            <p><strong>📧 Email:</strong> ${student.email}</p>
            <p><strong>🆔 Crowd ID:</strong> ${student.crowdId}</p>
            <p><strong>📅 Joining Date:</strong> ${student.joiningDate}</p>
            <p><strong>📝 Registration Date:</strong> ${student.registrationDate}</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px; border: 2px solid #e9ecef;">
            <h4 style="color: #2c3e50; margin-bottom: 15px;">📊 Course Progress Overview</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
                <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; border: 2px solid #28a745;">
                    <div style="font-size: 24px; font-weight: bold; color: #28a745;">${completedCourses + certifiedCourses}</div>
                    <div style="font-size: 14px; color: #666;">✅ Completed</div>
                </div>
                <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; border: 2px solid #ffc107;">
                    <div style="font-size: 24px; font-weight: bold; color: #ffc107;">${certifiedCourses}</div>
                    <div style="font-size: 14px; color: #666;">🏆 Certified</div>
                </div>
                <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; border: 2px solid #007bff;">
                    <div style="font-size: 24px; font-weight: bold; color: #007bff;">${inProgressCourses}</div>
                    <div style="font-size: 14px; color: #666;">⏳ In Progress</div>
                </div>
                <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; border: 2px solid #dc3545;">
                    <div style="font-size: 24px; font-weight: bold; color: #dc3545;">${notStartedCourses}</div>
                    <div style="font-size: 14px; color: #666;">⭕ Not Started</div>
                </div>
            </div>
            <div style="margin-top: 15px; text-align: center;">
                <div style="background: linear-gradient(90deg, #28a745 0%, #28a745 ${totalCourses > 0 ? (completedCourses + certifiedCourses)/totalCourses * 100 : 0}%, #e9ecef ${totalCourses > 0 ? (completedCourses + certifiedCourses)/totalCourses * 100 : 0}%, #e9ecef 100%); height: 20px; border-radius: 10px; margin: 10px 0;"></div>
                <strong style="color: #2c3e50;">Overall Progress: ${totalCourses > 0 ? Math.round((completedCourses + certifiedCourses)/totalCourses * 100) : 0}% (${completedCourses + certifiedCourses}/${totalCourses} courses)</strong>
            </div>
        </div>
        
        <div class="course-progress">
            ${student.courses.map(course => {
                let statusColor = '#dc3545'; // Not Started - Red
                let statusIcon = '⭕';
                let statusBg = '#fff5f5';
                
                if (course.status === 'In Progress') {
                    statusColor = '#007bff';
                    statusIcon = '⏳';
                    statusBg = '#f0f8ff';
                } else if (course.status === 'Completed') {
                    statusColor = '#28a745';
                    statusIcon = '✅';
                    statusBg = '#f0fff4';
                } else if (course.status === 'Certified') {
                    statusColor = '#ffc107';
                    statusIcon = '🏆';
                    statusBg = '#fffbf0';
                }
                
                return `
                <div class="course-card" style="border-left: 4px solid ${statusColor}; background: ${statusBg};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h5 style="margin: 0; color: #2c3e50;">${course.name}</h5>
                        <span style="font-size: 20px;">${statusIcon}</span>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong style="color: ${statusColor};">Status:</strong> 
                        <select onchange="updateCourseStatus(${student.id}, '${course.name}', this.value)" style="margin-left: 10px; padding: 5px; border: 2px solid ${statusColor}; border-radius: 5px; background: white;">
                            ${statusOptions.map(status => 
                                `<option value="${status}" ${course.status === status ? 'selected' : ''}>${status}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 15px;">
                        <div>
                            <strong>📅 Start Date:</strong><br>
                            <input type="text" value="${course.startDate || ''}" onchange="updateCourseDate(${student.id}, '${course.name}', 'startDate', this.value)" placeholder="DD/MM/YYYY" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px; margin-top: 5px;">
                        </div>
                        <div>
                            <strong>🏁 End Date:</strong><br>
                            <input type="text" value="${course.endDate || ''}" onchange="updateCourseDate(${student.id}, '${course.name}', 'endDate', this.value)" placeholder="DD/MM/YYYY" style="width: 100%; padding: 5px; border: 1px solid #ddd; border-radius: 4px; margin-top: 5px;">
                        </div>
                    </div>
                    
                    <div style="border-top: 1px solid #ddd; padding-top: 15px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <strong>📝 Exam Attempts (${course.examAttempts ? course.examAttempts.length : 0})</strong>
                            <button onclick="addExamAttempt(${student.id}, '${course.name}')" style="background: #28a745; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px;">➕ Add Exam</button>
                        </div>
                        ${course.examAttempts && course.examAttempts.length > 0 ? 
                            course.examAttempts.map((attempt, index) => `
                                <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; margin-bottom: 8px; border: 1px solid #dee2e6;">
                                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                        <strong style="color: #495057;">Attempt ${index + 1}</strong>
                                        <button onclick="removeExamAttempt(${student.id}, '${course.name}', ${index})" style="background: #dc3545; color: white; border: none; padding: 2px 6px; border-radius: 3px; cursor: pointer; font-size: 10px;">✕</button>
                                    </div>
                                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                                        <div>
                                            <label style="font-size: 12px; color: #6c757d;">📅 Exam Date:</label><br>
                                            <input type="text" value="${attempt.date || ''}" onchange="updateExamAttempt(${student.id}, '${course.name}', ${index}, 'date', this.value)" placeholder="DD/MM/YYYY" style="width: 100%; padding: 4px; border: 1px solid #ced4da; border-radius: 3px; font-size: 12px;">
                                        </div>
                                        <div>
                                            <label style="font-size: 12px; color: #6c757d;">📊 Score (%):</label><br>
                                            <input type="number" value="${attempt.score || ''}" onchange="updateExamAttempt(${student.id}, '${course.name}', ${index}, 'score', this.value)" placeholder="0-100" min="0" max="100" style="width: 100%; padding: 4px; border: 1px solid #ced4da; border-radius: 3px; font-size: 12px;">
                                        </div>
                                    </div>
                                </div>
                            `).join('') 
                            : '<p style="color: #6c757d; font-style: italic; margin: 0;">No exam attempts recorded</p>'
                        }
                    </div>
                </div>
                `;
            }).join('')}
        </div>
    `;
    
    document.getElementById('previewSection').style.display = 'block';
    document.getElementById('previewSection').scrollIntoView({ behavior: 'smooth' });
}

// Course and exam management
function updateCourseStatus(studentId, courseName, newStatus) {
    const student = allStudents.find(s => s.id === studentId);
    if (!student) return;
    
    const course = student.courses.find(c => c.name === courseName);
    if (!course) return;
    
    course.status = newStatus;
    saveToLocalStorage();
    
    // Update filtered students array if needed
    const filteredStudent = students.find(s => s.id === studentId);
    if (filteredStudent) {
        const filteredCourse = filteredStudent.courses.find(c => c.name === courseName);
        if (filteredCourse) {
            filteredCourse.status = newStatus;
        }
    }
    
    renderStudentsTable();
    updateFilterOptions();
    showSuccess(`Course status updated to "${newStatus}"`);
}

function updateCourseDate(studentId, courseName, dateType, newDate) {
    const student = allStudents.find(s => s.id === studentId);
    if (!student) return;
    
    const course = student.courses.find(c => c.name === courseName);
    if (!course) return;
    
    course[dateType] = newDate;
    saveToLocalStorage();
    
    // Update filtered students array if needed
    const filteredStudent = students.find(s => s.id === studentId);
    if (filteredStudent) {
        const filteredCourse = filteredStudent.courses.find(c => c.name === courseName);
        if (filteredCourse) {
            filteredCourse[dateType] = newDate;
        }
    }
}

function addExamAttempt(studentId, courseName) {
    const student = allStudents.find(s => s.id === studentId);
    if (!student) return;
    
    const course = student.courses.find(c => c.name === courseName);
    if (!course) return;
    
    if (!course.examAttempts) {
        course.examAttempts = [];
    }
    
    course.examAttempts.push({
        date: formatDateToDDMMYYYY(new Date()),
        score: ''
    });
    
    saveToLocalStorage();
    showPreview(studentId);
    showSuccess('Exam attempt added successfully!');
}

function updateExamAttempt(studentId, courseName, attemptIndex, field, value) {
    const student = allStudents.find(s => s.id === studentId);
    if (!student) return;
    
    const course = student.courses.find(c => c.name === courseName);
    if (!course || !course.examAttempts || !course.examAttempts[attemptIndex]) return;
    
    course.examAttempts[attemptIndex][field] = value;
    saveToLocalStorage();
}

function removeExamAttempt(studentId, courseName, attemptIndex) {
    const student = allStudents.find(s => s.id === studentId);
    if (!student) return;
    
    const course = student.courses.find(c => c.name === courseName);
    if (!course || !course.examAttempts) return;
    
    course.examAttempts.splice(attemptIndex, 1);
    saveToLocalStorage();
    showPreview(studentId);
    showSuccess('Exam attempt removed successfully!');
}

// Student editing
function editStudent() {
    if (!currentStudentId) return;
    
    const student = allStudents.find(s => s.id === currentStudentId);
    if (!student) return;
    
    document.getElementById('editName').value = student.name;
    document.getElementById('editPhone').value = student.phone;
    document.getElementById('editEmail').value = student.email;
    document.getElementById('editCrowdId').value = student.crowdId;
    document.getElementById('editJoiningDate').value = student.joiningDate;
    
    // Populate courses in edit modal
    const editCoursesList = document.getElementById('editCoursesList');
    editCoursesList.innerHTML = `
        <h4>Courses:</h4>
        ${student.courses.map(course => `
            <div style="margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                <strong>${course.name}</strong> - ${course.status}
                ${course.examAttempts && course.examAttempts.length > 0 ? 
                    `<br><small style="color: #666;">Exam attempts: ${course.examAttempts.length}</small>` : ''
                }
            </div>
        `).join('')}
    `;
    
    document.getElementById('editModal').style.display = 'block';
}

function updateStudent(e) {
    e.preventDefault();
    
    const student = allStudents.find(s => s.id === currentStudentId);
    if (!student) return;
    
    student.name = document.getElementById('editName').value.trim() || 'N/A';
    student.phone = document.getElementById('editPhone').value.trim() || 'N/A';
    student.email = document.getElementById('editEmail').value.trim() || 'N/A';
    student.crowdId = document.getElementById('editCrowdId').value.trim() || 'N/A';
    student.joiningDate = document.getElementById('editJoiningDate').value.trim() || student.joiningDate;
    
    saveToLocalStorage();
    
    // Update filtered students array
    students = [...allStudents];
    applyFilters();
    
    showSuccess('Student updated successfully!');
    showPreview(currentStudentId);
    closeEditModal();
    updateFilterOptions();
}

function deleteStudent() {
    if (!currentStudentId) return;
    
    const student = allStudents.find(s => s.id === currentStudentId);
    if (!student) return;
    
    const confirmMessage = `Are you sure you want to delete ${student.name}?\n\nThis action cannot be undone and will remove all course progress data.`;
    
    if (confirm(confirmMessage)) {
        // Remove from both arrays
        allStudents = allStudents.filter(s => s.id !== currentStudentId);
        students = students.filter(s => s.id !== currentStudentId);
        
        saveToLocalStorage();
        
        showSuccess(`${student.name} has been successfully deleted from the system.`);
        renderStudentsTable();
        updateFilterOptions();
        document.getElementById('previewSection').style.display = 'none';
        currentStudentId = null;
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

// Export functions
function downloadStudentPDF() {
    if (!currentStudentId) return;
    
    const student = allStudents.find(s => s.id === currentStudentId);
    if (!student) return;
    
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Header
        doc.setFontSize(20);
        doc.setTextColor(44, 62, 80);
        doc.text('🛡️ CRAW Academy', 20, 25);
        
        doc.setFontSize(16);
        doc.setTextColor(102, 126, 234);
        doc.text('Student Certification Report', 20, 40);
        
        // Student Info
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        let yPos = 60;
        doc.text(`Student Name: ${student.name}`, 20, yPos);
        doc.text(`Phone: ${student.phone}`, 20, yPos + 12);
        doc.text(`Email: ${student.email}`, 20, yPos + 24);
        doc.text(`Crowd ID: ${student.crowdId}`, 20, yPos + 36);
        doc.text(`Joining Date: ${student.joiningDate}`, 20, yPos + 48);
        doc.text(`Registration Date: ${student.registrationDate}`, 20, yPos + 60);
        
        // Progress Summary
        const completedCourses = student.courses.filter(c => c.status === 'Completed' || c.status === 'Certified').length;
        const totalCourses = student.courses.length;
        const certifiedCourses = student.courses.filter(c => c.status === 'Certified').length;
        
        yPos += 80;
        doc.setFontSize(16);
        doc.setTextColor(40, 167, 69);
        doc.text('📊 Progress Summary', 20, yPos);
        
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        yPos += 15;
        doc.text(`Total Courses: ${totalCourses}`, 20, yPos);
        doc.text(`Completed: ${completedCourses}`, 20, yPos + 12);
        doc.text(`Certified: ${certifiedCourses}`, 20, yPos + 24);
        doc.text(`Progress: ${totalCourses > 0 ? Math.round((completedCourses)/totalCourses * 100) : 0}%`, 20, yPos + 36);
        
        // Course Details
        yPos += 60;
        doc.setFontSize(16);
        doc.setTextColor(52, 58, 64);
        doc.text('📚 Course Details', 20, yPos);
        
        doc.setFontSize(11);
        yPos += 20;
        
        student.courses.forEach((course, index) => {
            if (yPos > 220) {
                doc.addPage();
                yPos = 30;
            }
            
            // Course name and status
            doc.setTextColor(0, 0, 0);
            doc.text(`${index + 1}. ${course.name}`, 20, yPos);
            
            // Status with color
            let statusColor = [220, 53, 69]; // Red for Not Started
            if (course.status === 'In Progress') statusColor = [0, 123, 255];
            else if (course.status === 'Completed') statusColor = [40, 167, 69];
            else if (course.status === 'Certified') statusColor = [255, 193, 7];
            
            doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
            doc.text(`Status: ${course.status}`, 25, yPos + 12);
            
            doc.setTextColor(0, 0, 0);
            if (course.startDate) {
                doc.text(`Start Date: ${course.startDate}`, 25, yPos + 24);
            }
            if (course.endDate) {
                doc.text(`End Date: ${course.endDate}`, 25, yPos + 36);
            }
            
            // Exam attempts
            if (course.examAttempts && course.examAttempts.length > 0) {
                yPos += 48;
                doc.setTextColor(102, 126, 234);
                doc.text(`Exam Attempts (${course.examAttempts.length}):`, 25, yPos);
                
                course.examAttempts.forEach((attempt, attemptIndex) => {
                    yPos += 12;
                    if (yPos > 270) {
                        doc.addPage();
                        yPos = 30;
                    }
                    doc.setTextColor(0, 0, 0);
                    const examDate = attempt.date || 'No date';
                    const scoreText = attempt.score ? `${attempt.score}%` : 'No score';
                    doc.text(`  Attempt ${attemptIndex + 1}: ${examDate} - Score: ${scoreText}`, 30, yPos);
                });
                yPos += 10;
            } else {
                yPos += 50;
            }
        });
        
        // Footer
        doc.setFontSize(10);
        doc.setTextColor(108, 117, 125);
        doc.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 20, doc.internal.pageSize.height - 20);
        
        // Save the PDF
        const fileName = `${student.name.replace(/\s+/g, '_')}_Certificate_Report.pdf`;
        doc.save(fileName);
        
        showSuccess(`PDF downloaded successfully as: ${fileName}`);
        
    } catch (error) {
        console.error('PDF generation error:', error);
        showError('Error generating PDF. Please make sure jsPDF is loaded properly.');
    }
}

function exportToExcel() {
    try {
        const ws = XLSX.utils.json_to_sheet(allStudents.map(student => ({
            Name: student.name,
            Phone: student.phone,
            Email: student.email,
            'Crowd ID': student.crowdId,
            'Joining Date': student.joiningDate,
            'Registration Date': student.registrationDate,
            Courses: student.courses.map(c => c.name).join(', '),
            Status: student.courses.map(c => c.status).join(', '),
            'Total Exam Attempts': student.courses.reduce((total, course) => total + (course.examAttempts ? course.examAttempts.length : 0), 0)
        })));
        
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Students');
        XLSX.writeFile(wb, 'craw_academy_students.xlsx');
        
        showSuccess('Excel file exported successfully!');
    } catch (error) {
        console.error('Excel export error:', error);
        showError('Error exporting to Excel. Please make sure XLSX library is loaded properly.');
    }
}

function exportToPDF() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(16);
        doc.text('🛡️ CRAW Academy - All Students Report', 20, 20);
        
        let yPos = 40;
        allStudents.forEach((student, index) => {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }
            
            doc.setFontSize(12);
            doc.text(`${index + 1}. ${student.name}`, 20, yPos);
            doc.text(`Phone: ${student.phone}`, 25, yPos + 8);
            doc.text(`Email: ${student.email}`, 25, yPos + 16);
            doc.text(`Crowd ID: ${student.crowdId}`, 25, yPos + 24);
            doc.text(`Courses: ${student.courses.map(c => c.name).join(', ')}`, 25, yPos + 32);
            
            yPos += 50;
        });
        
        doc.save('craw_academy_all_students.pdf');
        showSuccess('PDF exported successfully!');
    } catch (error) {
        console.error('PDF export error:', error);
        showError('Error exporting to PDF. Please make sure jsPDF is loaded properly.');
    }
}

// Data management
function clearAllData() {
    const confirmMessage = 'Are you sure you want to clear ALL student data?\n\nThis action cannot be undone and will remove all students, courses, and exam records.';
    
    if (confirm(confirmMessage)) {
        students = [];
        allStudents = [];
        nextId = 1;
        currentStudentId = null;
        
        localStorage.removeItem('crawAcademyStudents');
        localStorage.removeItem('crawAcademyNextId');
        
        renderStudentsTable();
        updateFilterOptions();
        document.getElementById('previewSection').style.display = 'none';
        
        showSuccess('All data has been cleared successfully!');
    }
}

// Modal event handlers
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to close modal
    if (e.key === 'Escape') {
        closeEditModal();
    }
    
    // Ctrl+S to save (prevent default browser save)
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveToLocalStorage();
        showSuccess('Data saved to browser storage!');
    }
});

console.log('🛡️ CRAW Academy System Loaded Successfully!');