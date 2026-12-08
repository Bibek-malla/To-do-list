
// TASKFLOW - TASK MANAGEMENT


const taskForm = document.getElementById("taskForm");

const taskId = document.getElementById("taskId");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDueDate = document.getElementById("taskDueDate");
const taskPriority = document.getElementById("taskPriority");
const taskCategory = document.getElementById("taskCategory");

const todoList = document.getElementById("todoList");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formHeading = document.getElementById("formHeading");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

const themeToggle = document.getElementById("themeToggle");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarOverlay = document.getElementById("sidebarOverlay");

const pageTitle = document.getElementById("pageTitle");
const listHeading = document.getElementById("listHeading");




let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}


// Current navigation filters
let activeCategory = "all";




function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        alert("Unable to save tasks. Browser storage may be full.");
    }
}




document.getElementById("today").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric"
    });


function setMinimumDate() {
    const now = new Date();

    now.setMinutes(
        now.getMinutes() - now.getTimezoneOffset()
    );

    taskDueDate.min = now.toISOString().slice(0, 16);
}

setMinimumDate();


function formatDate(dateString) {
    if (!dateString) return "Not set";

    return new Date(dateString).toLocaleString();
}



function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}




function isOverdue(task) {
    return !task.completed &&
        new Date(task.dueDate).getTime() < Date.now();
}


function getDueStatus(task) {

    if (task.completed) return "Completed";

    if (isOverdue(task)) return "Overdue";

    const due = new Date(task.dueDate);

    if (due.toDateString() === new Date().toDateString()) {
        return "Due Today";
    }

    return "Upcoming";
}




function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const overdue = tasks.filter(
        task => isOverdue(task)
    ).length;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("overdueTasks").textContent = overdue;

    // Calculate completion percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}



taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const dueDate = taskDueDate.value;

    if (!title || !description || !dueDate) {
        alert("Please complete all required fields.");
        return;
    }

    if (isNaN(new Date(dueDate).getTime())) {
        alert("Please enter a valid due date.");
        return;
    }

    if (!taskId.value &&
        new Date(dueDate).getTime() <= Date.now()) {

        alert("Please select a future due date.");
        return;
    }

    if (taskId.value) {
        updateTask();
    } else {
        addTask();
    }

});


function addTask() {

    const task = {
        id: Date.now(),
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        dueDate: taskDueDate.value,
        priority: taskPriority.value,
        category: taskCategory.value,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);

    saveTasks();

    resetForm();

    refreshApp();

    taskTitle.focus();
}




function editTask(id) {

    const task = tasks.find(
        task => task.id === id
    );

    if (!task) return;

    taskId.value = task.id;

    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskDueDate.value = task.dueDate;

    taskPriority.value = task.priority;

    taskCategory.value = task.category || "Other";

    // Allow editing existing past-due tasks
    taskDueDate.min = "";

    formHeading.textContent = "Edit task";

    submitBtn.textContent = "Update task";

    cancelBtn.classList.remove("hidden");

    document.getElementById("taskPanel").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    taskTitle.focus();
}



function updateTask() {

    const id = Number(taskId.value);

    const index = tasks.findIndex(
        task => task.id === id
    );

    if (index === -1) return;

    tasks[index] = {
        ...tasks[index],
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        dueDate: taskDueDate.value,
        priority: taskPriority.value,
        category: taskCategory.value,
        lastUpdated: new Date().toISOString()
    };

    saveTasks();

    resetForm();

    refreshApp();
}




function resetForm() {

    taskForm.reset();

    taskId.value = "";

    formHeading.textContent = "Create a new task";

    submitBtn.textContent = "+ Add task";

    cancelBtn.classList.add("hidden");

    setMinimumDate();
}

cancelBtn.addEventListener("click", resetForm);




function toggleTask(id) {

    const task = tasks.find(
        task => task.id === id
    );

    if (!task) return;

    task.completed = !task.completed;

    task.lastUpdated = new Date().toISOString();

    saveTasks();

    refreshApp();
}



function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(
        task => task.id !== id
    );

    if (Number(taskId.value) === id) {
        resetForm();
    }

    saveTasks();

    refreshApp();
}




document.getElementById("clearCompleted")
    .addEventListener("click", function () {

        const completedCount = tasks.filter(
            task => task.completed
        ).length;

        if (completedCount === 0) {
            alert("There are no completed tasks.");
            return;
        }

        if (!confirm("Delete all completed tasks?")) {
            return;
        }

        tasks = tasks.filter(
            task => !task.completed
        );

        saveTasks();

        refreshApp();
    });




searchInput.addEventListener("input", renderTasks);

statusFilter.addEventListener("change", renderTasks);

priorityFilter.addEventListener("change", renderTasks);




function renderTasks() {

    const search = searchInput.value.toLowerCase().trim();

    const status = statusFilter.value;

    const priority = priorityFilter.value;

    let filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.description.toLowerCase().includes(search) ||
            (task.category || "Other").toLowerCase().includes(search);

        const matchesPriority =
            priority === "all" ||
            task.priority === priority;

        const matchesCategory =
            activeCategory === "all" ||
            (task.category || "Other") === activeCategory;

        let matchesStatus = true;

        if (status === "pending") {
            matchesStatus = !task.completed;
        }

        else if (status === "completed") {
            matchesStatus = task.completed;
        }

        else if (status === "overdue") {
            matchesStatus = isOverdue(task);
        }

        return matchesSearch &&
            matchesPriority &&
            matchesCategory &&
            matchesStatus;

    });


    // Sort incomplete tasks first and then by due date

    filteredTasks.sort((a, b) => {

        if (a.completed !== b.completed) {
            return Number(a.completed) - Number(b.completed);
        }

        return new Date(a.dueDate) - new Date(b.dueDate);

    });


    if (filteredTasks.length === 0) {

        todoList.innerHTML = `
            <p class="empty-message">
                No matching tasks found.
                Try changing your filters or adding a task.
            </p>
        `;

        return;
    }


    // Generate task cards

    todoList.innerHTML = filteredTasks.map(task => {

        const statusText = getDueStatus(task);

        const dueClass =
            statusText === "Overdue" ? "overdue" :
                statusText === "Due Today" ? "due-today" : "";

        const safePriority = [
            "low", "medium", "high"
        ].includes(task.priority) ? task.priority : "medium";

        return `

            <div class="task-item ${task.completed ? "completed" : ""}">

                <input
                    type="checkbox"
                    class="task-check"
                    ${task.completed ? "checked" : ""}
                    onchange="toggleTask(${task.id})"
                    aria-label="Complete task"
                >

                <div class="task-content">

                    <div class="task-title">

                        ${escapeHTML(task.title)}

                        <span class="badge priority-${safePriority}">
                            ${escapeHTML(safePriority.toUpperCase())}
                        </span>

                        <span class="badge category-badge">
                            ${escapeHTML(task.category || "Other")}
                        </span>

                    </div>

                    <div class="task-description">
                        ${escapeHTML(task.description)}
                    </div>

                    <div class="task-meta">

                        <span class="${dueClass}">
                            Due: ${escapeHTML(formatDate(task.dueDate))}
                        </span>

                        <span>Status: ${statusText}</span>

                        <span>
                            Created: ${escapeHTML(formatDate(task.createdAt))}
                        </span>

                    </div>

                </div>

                <div class="task-actions">

                    <button class="btn edit-btn"
                        onclick="editTask(${task.id})">
                        Edit
                    </button>

                    <button class="btn delete-btn"
                        onclick="deleteTask(${task.id})">
                        Delete
                    </button>

                </div>

            </div>

        `;

    }).join("");

}




const navItems = document.querySelectorAll(".nav-item");

function setActiveNav(selected) {

    navItems.forEach(item => {
        item.classList.remove("active");
    });

    selected.classList.add("active");
}


navItems.forEach(item => {

    item.addEventListener("click", function () {

        setActiveNav(this);

        const filter = this.dataset.filter;
        const category = this.dataset.category;

        searchInput.value = "";
        priorityFilter.value = "all";

        if (filter) {

            activeCategory = "all";

            statusFilter.value = filter;

            pageTitle.textContent = this.textContent.trim();

            listHeading.textContent =
                filter === "all" ? "All tasks" : this.textContent.trim();

        }

        else if (category) {

            activeCategory = category;

            statusFilter.value = "all";

            pageTitle.textContent = category;

            listHeading.textContent = category + " tasks";

        }

        renderTasks();

        if (window.innerWidth <= 700) {
            closeMobileSidebar();
        }

    });

});



function closeMobileSidebar() {
    document.body.classList.remove("mobile-sidebar-open");
}


sidebarToggle.addEventListener("click", function () {

    if (window.innerWidth <= 700) {

        document.body.classList.toggle("mobile-sidebar-open");

    } else {

        document.body.classList.toggle("sidebar-collapsed");

    }

});


sidebarOverlay.addEventListener("click", closeMobileSidebar);




function updateThemeButton() {

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
}


// Restore saved theme

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

updateThemeButton();


// Toggle theme

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();

});




function refreshApp() {

    updateDashboard();

    renderTasks();

}




refreshApp();
