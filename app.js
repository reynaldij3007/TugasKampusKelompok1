// Data tasks
let tasks = [];
let editIndex = null;
let currentFilter = 'semua';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskNameInput = document.getElementById('taskName');
const taskPriorityInput = document.getElementById('taskPriority');
const taskDeadlineInput = document.getElementById('taskDeadline');
const taskList = document.getElementById('taskList');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');

// Load dari localStorage
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
        renderTasks();
        updateStats();
    }
}

// Save ke localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// BUG 3: Missing e.preventDefault() - form akan reload halaman saat submit
taskForm.addEventListener('submit', function(e) {
    const name = taskNameInput.value.trim();
    const priority = taskPriorityInput.value;
    const deadline = taskDeadlineInput.value;

    if (!name) {
        alert('Nama task tidak boleh kosong!');
        return;
    }

    if (editIndex !== null) {
        tasks[editIndex].name = name;
        tasks[editIndex].priority = priority;
        tasks[editIndex].deadline = deadline;
        editIndex = null;
        document.getElementById('submitBtn').textContent = 'Tambah Task';
    } else {
        const newTask = {
            id: Date.now(),
            name: name,
            priority: priority,
            deadline: deadline,
            completed: false,
            createdAt: new Date().toLocaleDateString('id-ID')
        };
        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    updateStats();
    taskForm.reset();
});

// Render daftar task
function renderTasks() {
    const filtered = filterTasks();

    if (filtered.length === 0) {
        taskList.innerHTML = '<p class="empty-message">Tidak ada task ditemukan.</p>';
        return;
    }

    taskList.innerHTML = '';

    filtered.forEach((task, index) => {
        const actualIndex = tasks.indexOf(task);
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;

        const deadlineText = task.deadline
            ? formatDate(task.deadline)
            : 'Tanpa deadline';

        taskEl.innerHTML = `
            <input type="checkbox" class="task-checkbox"
                   ${task.completed ? 'checked' : ''}
                   onchange="toggleTask(${actualIndex})">
            <div class="task-info">
                <div class="task-name">${escapeHtml(task.name)}</div>
                <div class="task-meta">
                    <span class="priority-badge priority-${task.priority}">
                        ${task.priority}
                    </span>
                    📅 ${deadlineText} &bull; Dibuat: ${task.createdAt}
                </div>
            </div>
            <div class="task-actions">
                <button class="btn-edit" onclick="openEdit(${actualIndex})">Edit</button>
                <button class="btn-delete" onclick="deleteTask(${actualIndex})">Hapus</button>
            </div>
        `;

        taskList.appendChild(taskEl);
    });
}

// BUG 4: Filter pakai '=' (assignment) bukan '===' (comparison)
function filterTasks() {
    if (currentFilter = 'semua') {
        return tasks;
    } else if (currentFilter === 'aktif') {
        return tasks.filter(t => !t.completed);
    } else if (currentFilter === 'selesai') {
        return tasks.filter(t => t.completed);
    }
    return tasks;
}

// Toggle task selesai/belum
function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
    updateStats();
}

// Hapus task
function deleteTask(index) {
    const confirmed = confirm(`Hapus task "${tasks[index].name}"?`);
    if (confirmed) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Buka modal edit
function openEdit(index) {
    editIndex = index;
    const task = tasks[index];

    document.getElementById('editName').value = task.name;
    document.getElementById('editPriority').value = task.priority;
    // BUG 5: ID salah - 'editDeadLine' seharusnya 'editDeadline' (huruf kecil 'l')
    document.getElementById('editDeadLine').value = task.deadline;

    document.getElementById('editModal').classList.add('show');
}

// Simpan hasil edit dari modal
function saveEdit() {
    if (editIndex === null) return;

    const name = document.getElementById('editName').value.trim();
    const priority = document.getElementById('editPriority').value;
    const deadline = document.getElementById('editDeadline').value;

    if (!name) {
        alert('Nama task tidak boleh kosong!');
        return;
    }

    tasks[editIndex].name = name;
    tasks[editIndex].priority = priority;
    tasks[editIndex].deadline = deadline;
    editIndex = null;

    saveTasks();
    renderTasks();
    updateStats();
    closeModal();
}

// Tutup modal
function closeModal() {
    document.getElementById('editModal').classList.remove('show');
    editIndex = null;
}

// Update statistik
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
}

// Format tanggal
function formatDate(dateStr) {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('id-ID', options);
}

// Escape HTML untuk keamanan
function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderTasks();
    });
});

// Tutup modal klik di luar
document.getElementById('editModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Load saat halaman dimuat
loadTasks();
