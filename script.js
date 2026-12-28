
/* =========================================
   TASKFLOW - KANBAN BOARD
   WEEK 3 COMPLETE JAVASCRIPT
========================================= */

// STORAGE KEY
const STORAGE_KEY = "taskflow_tasks";

// TASK DATA
let tasks = loadTasks();

// HTML ELEMENTS
const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskPriority = document.getElementById("task-priority");
const searchInput = document.getElementById("search-task");

const importButton = document.getElementById("import-tasks");
const clearButton = document.getElementById("clear-board");
const message = document.getElementById("message");

// LOAD TASKS FROM LOCAL STORAGE
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(task =>
            task &&
            task.id !== undefined &&
            typeof task.title === "string" &&
            ["todo", "doing", "done"].includes(task.status) &&
            ["Low", "Medium", "High"].includes(task.priority)
        );

    } catch (error) {
        console.error("Unable to load saved tasks:", error);
        return [];
    }
}

// SAVE TASKS
function saveTasks() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        return true;

    } catch (error) {
        console.error("Unable to save tasks:", error);

        showMessage(
            "Unable to save tasks. Check your browser storage.",
            true
        );

        return false;
    }
}

// SHOW MESSAGE
function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);

    if (text) {
        setTimeout(() => {
            if (message.textContent === text) {
                message.textContent = "";
            }
        }, 4000);
    }
}

// SAFE HTML TEXT
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// ADD TASK
taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    if (!title) {
        showMessage("Please enter a task title.", true);
        return;
    }

    const newTask = {
        id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        title: title,
        priority: priority,
        status: "todo"
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskForm.reset();

    taskPriority.value = "Medium";

    showMessage("Task added successfully!");
});

// RENDER TASKS
function renderTasks() {

    const lists = {
        todo: document.getElementById("todo-list"),
        doing: document.getElementById("doing-list"),
        done: document.getElementById("done-list")
    };

    Object.values(lists).forEach(list => {
        list.innerHTML = "";
    });

    const searchText = searchInput.value.trim().toLowerCase();

    const visibleTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    visibleTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";

        const priorityClass = task.priority.toLowerCase();

        let moveButton = "";

        if (task.status === "todo") {
            moveButton = `
                <button data-action="move" data-id="${escapeHTML(task.id)}">
                    Start →
                </button>
            `;
        }

        else if (task.status === "doing") {
            moveButton = `
                <button data-action="move" data-id="${escapeHTML(task.id)}">
                    Complete →
                </button>
            `;
        }

        else {
            moveButton = `
                <button data-action="move" data-id="${escapeHTML(task.id)}">
                    Reopen ↶
                </button>
            `;
        }

        card.innerHTML = `
            <div class="task-meta">
                <span class="priority ${priorityClass}">
                    ${escapeHTML(task.priority)}
                </span>

                <span class="task-id">
                    TASK
                </span>
            </div>

            <h4 title="Double-click to edit">
                ${escapeHTML(task.title)}
            </h4>

            <div class="task-actions">

                ${moveButton}

                <button
                    data-action="edit"
                    data-id="${escapeHTML(task.id)}">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(task.id)}">
                    Delete
                </button>

            </div>
        `;

        card.querySelector("h4").addEventListener("dblclick", () => {
            editTask(task.id);
        });

        lists[task.status].appendChild(card);
    });

    // EMPTY COLUMN MESSAGES
    Object.entries(lists).forEach(([status, list]) => {

        if (list.children.length === 0) {

            const empty = document.createElement("p");

            empty.className = "empty-state";

            empty.textContent = searchText
                ? "No matching tasks"
                : "No tasks here yet";

            list.appendChild(empty);
        }
    });

    updateStatistics(visibleTasks);
}

// UPDATE COUNTS AND STATISTICS
function updateStatistics(visibleTasks) {

    const todo = tasks.filter(task => task.status === "todo").length;
    const doing = tasks.filter(task => task.status === "doing").length;
    const done = tasks.filter(task => task.status === "done").length;

    document.getElementById("total-count").textContent = tasks.length;

    document.getElementById("todo-count").textContent = todo;
    document.getElementById("doing-count").textContent = doing;
    document.getElementById("done-count").textContent = done;

    // COLUMN COUNTS SHOW FILTERED TASKS
    document.getElementById("todo-column-count").textContent =
        visibleTasks.filter(task => task.status === "todo").length;

    document.getElementById("doing-column-count").textContent =
        visibleTasks.filter(task => task.status === "doing").length;

    document.getElementById("done-column-count").textContent =
        visibleTasks.filter(task => task.status === "done").length;

    // COMPLETION PROGRESS
    const percentage = tasks.length
        ? Math.round((done / tasks.length) * 100)
        : 0;

    document.getElementById("progress-percent").textContent =
        percentage + "%";

    document.getElementById("progress-fill").style.width =
        percentage + "%";

    // TODAY'S SUMMARY
    document.getElementById("today-summary").textContent =
        `${todo} tasks waiting, ${doing} in progress and ${done} completed.`;
}

// MOVE TASK
function moveTask(id) {

    const task = tasks.find(item => String(item.id) === String(id));

    if (!task) return;

    const nextStatus = {
        todo: "doing",
        doing: "done",
        done: "todo"
    };

    task.status = nextStatus[task.status];

    saveTasks();
    renderTasks();

    showMessage("Task status updated!");
}

// EDIT TASK
function editTask(id) {

    const task = tasks.find(item => String(item.id) === String(id));

    if (!task) return;

    const updatedTitle = prompt("Edit your task:", task.title);

    if (updatedTitle === null) return;

    if (!updatedTitle.trim()) {
        showMessage("Task title cannot be empty.", true);
        return;
    }

    task.title = updatedTitle.trim();

    saveTasks();
    renderTasks();

    showMessage("Task updated successfully!");
}

// DELETE TASK
function deleteTask(id) {

    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(task => String(task.id) !== String(id));

    saveTasks();
    renderTasks();

    showMessage("Task deleted successfully!");
}

// TASK BUTTON EVENTS
document.querySelector(".board").addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "move") {
        moveTask(id);
    }

    else if (action === "edit") {
        editTask(id);
    }

    else if (action === "delete") {
        deleteTask(id);
    }
});

// LIVE SEARCH
searchInput.addEventListener("input", function() {
    renderTasks();
});

// IMPORT SAMPLE TASKS FROM JSONPLACEHOLDER
async function importSampleTasks() {

    importButton.disabled = true;
    importButton.textContent = "Importing...";

    showMessage("Fetching sample tasks...");

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch sample tasks.");
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("No sample tasks received.");
        }

        const importedTasks = data.map(item => ({

            id: "api-" + item.id + "-" + Date.now() +
                "-" + Math.random().toString(36).slice(2, 6),

            title: item.title,

            priority: "Medium",

            status: item.completed ? "done" : "todo"

        }));

        tasks = [...tasks, ...importedTasks];

        saveTasks();
        renderTasks();

        showMessage(`${importedTasks.length} sample tasks imported successfully!`);

    } catch (error) {

        console.error("Import error:", error);

        showMessage(
            "Import failed. Please check your internet connection and try again.",
            true
        );

    } finally {

        importButton.disabled = false;
        importButton.textContent = "↓ Import Tasks";
    }
}

importButton.addEventListener("click", importSampleTasks);

// CLEAR BOARD
clearButton.addEventListener("click", function() {

    if (tasks.length === 0) {
        showMessage("Your board is already empty.");
        return;
    }

    const confirmed = confirm("Delete all tasks from your board?");

    if (!confirmed) return;

    tasks = [];

    saveTasks();
    renderTasks();

    showMessage("All tasks cleared!");
});

// DISPLAY TODAY'S DATE
function displayDate() {

    const today = new Date();

    document.getElementById("today-date").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

// INITIALIZE APPLICATION
function initApp() {

    displayDate();

    renderTasks();

    console.log("TaskFlow initialized successfully!");
}

initApp();   