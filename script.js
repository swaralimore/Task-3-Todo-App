
// =====================================
// TASKFLOW - TO DO LIST APPLICATION
// =====================================

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const emptyState = document.getElementById("emptyState");
const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const remainingText = document.getElementById("remainingText");
const clearCompleted = document.getElementById("clearCompleted");
const todayDate = document.getElementById("todayDate");

const filterButtons = document.querySelectorAll(".filter");

// Store tasks and current filter
let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];
let currentFilter = "all";

// Display today's date
if (todayDate) {
    todayDate.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

// Save tasks in local storage
function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Add a new task
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now().toString(),
        text: taskName,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});

// Display tasks
function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(function (task) {

        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    filteredTasks.forEach(function (task) {

        const taskItem = document.createElement("div");
        taskItem.className = "task-item";
        taskItem.dataset.id = task.id;

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task completed");

        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "action-btn edit-btn";
        editButton.dataset.action = "edit";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "action-btn delete-btn";
        deleteButton.dataset.action = "delete";

        actions.append(editButton, deleteButton);

        taskItem.append(checkbox, taskText, actions);

        taskList.appendChild(taskItem);
    });

    // Update task counts
    const completedTasks = tasks.filter(task => task.completed).length;
    const activeTasks = tasks.length - completedTasks;

    totalCount.textContent = tasks.length;
    activeCount.textContent = activeTasks;
    completedCount.textContent = completedTasks;

    remainingText.textContent =
        `${activeTasks} task${activeTasks !== 1 ? "s" : ""} remaining`;

    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    clearCompleted.disabled = completedTasks === 0;
}

// Event delegation for task actions
taskList.addEventListener("click", function (event) {

    const taskItem = event.target.closest(".task-item");

    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    const task = tasks.find(item => item.id === taskId);

    if (!task) return;

    const action = event.target.dataset.action;

    // Edit task
    if (action === "edit") {

        const updatedText = prompt("Edit your task:", task.text);

        if (updatedText === null) return;

        if (updatedText.trim() === "") {
            alert("Task cannot be empty!");
            return;
        }

        task.text = updatedText.trim();

        saveTasks();
        renderTasks();
    }

    // Delete task
    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(item => item.id !== taskId);

        saveTasks();
        renderTasks();
    }
});

// Handle checkbox changes using event delegation
taskList.addEventListener("change", function (event) {

    if (!event.target.classList.contains("task-checkbox")) {
        return;
    }

    const taskItem = event.target.closest(".task-item");
    const taskId = taskItem.dataset.id;

    const task = tasks.find(item => item.id === taskId);

    if (task) {
        task.completed = event.target.checked;

        saveTasks();
        renderTasks();
    }
});

// Filter tasks
filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Clear all completed tasks
clearCompleted.addEventListener("click", function () {

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
});

// Display saved tasks when page loads
renderTasks();
