/**
 * TalentFlow - Employee Management Logic
 * Features: CRUD, LocalStorage, Search, Sort, Validation
 */

// --- State Management ---
let employees = [];
let editMode = false;
let currentEditId = null;

// --- Initial Seed Data ---
const seedData = [
    { id: 'EMP001', name: 'John Doe', salary: 5000, gender: 'Male' },
    { id: 'EMP002', name: 'Jane Smith', salary: 6200, gender: 'Female' },
    { id: 'EMP003', name: 'Michael Chen', salary: 4800, gender: 'Male' },
    { id: 'EMP004', name: 'Emily Davis', salary: 5500, gender: 'Female' },
    { id: 'EMP005', name: 'Alex Rivera', salary: 5100, gender: 'Other' }
];

// --- Selectors ---
const employeeForm = document.getElementById('employeeForm');
const tableBody = document.getElementById('employeeTableBody');
const totalEmpEl = document.getElementById('totalEmployees');
const totalSalaryEl = document.getElementById('totalSalary');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const emptyState = document.getElementById('emptyState');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const formTitle = document.getElementById('formTitle');
const currentDateEl = document.getElementById('currentDate');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Load from LocalStorage or use Seed Data
    const storedData = localStorage.getItem('talentFlow_employees');
    if (storedData) {
        employees = JSON.parse(storedData);
    } else {
        employees = [...seedData];
        saveToStorage();
    }

    // Set Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);

    render();
});

// --- Core Functions ---

function saveToStorage() {
    localStorage.setItem('talentFlow_employees', JSON.stringify(employees));
}

function calculateStats() {
    const total = employees.length;
    const salarySum = employees.reduce((sum, emp) => sum + parseFloat(emp.salary), 0);
    
    totalEmpEl.textContent = total;
    totalSalaryEl.textContent = `$${salarySum.toLocaleString()}`;
}

function render() {
    const searchTerm = searchInput.value.toLowerCase();
    const sortBy = sortSelect.value;

    // Filter
    let displayData = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm) || 
        emp.id.toLowerCase().includes(searchTerm)
    );

    // Sort
    displayData.sort((a, b) => {
        if (sortBy === 'salary') return b.salary - a.salary;
        if (sortBy === 'id') return a.id.localeCompare(b.id);
        return a.name.localeCompare(b.name);
    });

    // Update Table
    tableBody.innerHTML = '';
    
    if (displayData.length === 0) {
        emptyState.classList.remove('d-none');
    } else {
        emptyState.classList.add('d-none');
        displayData.forEach((emp, index) => {
            const initials = emp.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
            const row = document.createElement('tr');
            row.className = 'fade-in';
            row.style.animationDelay = `${index * 0.05}s`;
            
            row.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar">${initials}</div>
                        <div>
                            <div class="fw-semibold">${emp.name}</div>
                            <div class="small text-secondary">${emp.gender}</div>
                        </div>
                    </div>
                </td>
                <td><span class="badge bg-light text-dark border">${emp.id}</span></td>
                <td class="fw-medium">$${parseFloat(emp.salary).toLocaleString()}</td>
                <td>
                   <span class="dot ${emp.gender.toLowerCase()}"></span> ${emp.gender}
                </td>
                <td class="text-end">
                    <button class="btn btn-sm btn-icon edit-btn" onclick="handleEdit('${emp.id}')" title="Edit">
                        <i class="bi bi-pencil-square text-primary"></i>
                    </button>
                    <button class="btn btn-sm btn-icon delete-btn" onclick="handleDelete('${emp.id}')" title="Delete">
                        <i class="bi bi-trash3 text-danger"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    calculateStats();
}

// --- Event Handlers ---

employeeForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('employeeName').value.trim();
    const id = document.getElementById('employeeID').value.trim();
    const salary = parseFloat(document.getElementById('employeeSalary').value);
    const gender = document.querySelector('input[name="gender"]:checked').value;

    // Validation
    if (!name || !id || isNaN(salary)) {
        showToast('All fields are required!', 'danger');
        return;
    }

    if (editMode) {
        // Update existing
        const index = employees.findIndex(emp => emp.id === id);
        // Wait, if ID is changed, we need to check if new ID is unique
        const existingIndexById = employees.findIndex(emp => emp.id === id);
        
        // If we are editing currentEditId but they changed it to an existing ID of another employee
        if (id !== currentEditId && employees.some(emp => emp.id === id)) {
            showToast('Employee ID must be unique!', 'danger');
            return;
        }

        const empIndex = employees.findIndex(emp => emp.id === currentEditId);
        employees[empIndex] = { id, name, salary, gender };
        showToast('Employee updated successfully', 'success');
        resetForm();
    } else {
        // Add new
        if (employees.some(emp => emp.id === id)) {
            showToast('Employee ID already exists!', 'danger');
            return;
        }

        employees.push({ id, name, salary, gender });
        showToast('Employee added successfully', 'success');
        resetForm();
    }

    saveToStorage();
    render();
});

function handleEdit(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;

    editMode = true;
    currentEditId = id;
    
    document.getElementById('employeeName').value = emp.name;
    document.getElementById('employeeID').value = emp.id;
    document.getElementById('employeeSalary').value = emp.salary;
    
    // Set gender radio
    document.querySelector(`input[name="gender"][value="${emp.gender}"]`).checked = true;

    formTitle.textContent = 'Edit Employee';
    submitBtn.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Update Employee';
    cancelBtn.classList.remove('d-none');
    
    // Scroll to form
    document.getElementById('employeeForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    editMode = false;
    currentEditId = null;
    employeeForm.reset();
    formTitle.textContent = 'Add New Employee';
    submitBtn.innerHTML = '<i class="bi bi-person-plus-fill me-2"></i>Add Employee';
    cancelBtn.classList.add('d-none');
    // Default radio
    document.getElementById('genderMale').checked = true;
}

function handleDelete(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        employees = employees.filter(emp => emp.id !== id);
        saveToStorage();
        render();
        showToast('Employee deleted', 'warning');
    }
}

// --- Search & Sort Events ---
searchInput.addEventListener('input', render);
sortSelect.addEventListener('change', render);

// --- Utilities ---

function showToast(message, type = 'primary') {
    const toastContainer = document.querySelector('.toast-container');
    const toastId = 'toast-' + Date.now();
    
    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center text-white bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    const toastEl = document.getElementById(toastId);
    const bsToast = new bootstrap.Toast(toastEl, { delay: 3000 });
    bsToast.show();
    
    toastEl.addEventListener('hidden.bs.toast', () => {
        toastEl.remove();
    });
}
