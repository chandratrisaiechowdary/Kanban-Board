/* =========================================
   TASKFLOW - KANBAN BOARD
   WEEK 4 - DRAG & DROP + ACCESSIBILITY
========================================= */

const STORAGE_KEY = "taskflow_tasks";

let tasks = loadTasks();
let draggedTaskId = null;

/* =========================================
   HTML ELEMENTS
========================================= */

const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskPriority = document.getElementById("task-priority");
const searchInput = document.getElementById("search-task");

const importButton = document.getElementById("import-tasks");
const clearButton = document.getElementById("clear-board");
const message = document.getElementById("message");

const board = document.querySelector(".board");
const columns = document.querySelectorAll(".column");


/* =========================================
   LOAD TASKS
========================================= */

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


/* =========================================
   SAVE TASKS
========================================= */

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


/* =========================================
   SHOW MESSAGE
========================================= */

function showMessage(text, isError = false) {

    message.textContent = text;

    message.classList.toggle("error", isError);

    if (text) {

        setTimeout(() => {

            if (message.textContent === text) {
                message.textContent = "";
                message.classList.remove("error");
            }

        }, 4000);
    }
}


/* =========================================
   SAFE HTML
========================================= */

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


/* =========================================
   ADD TASK
========================================= */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    if (!title) {

        showMessage(
            "Please enter a task title.",
            true
        );

        taskTitle.focus();

        return;
    }

    const newTask = {

        id:
            Date.now() +
            "-" +
            Math.random()
                .toString(36)
                .slice(2, 8),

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

    taskTitle.focus();
});


/* =========================================
   RENDER TASKS
========================================= */

function renderTasks() {

    const lists = {

        todo:
            document.getElementById("todo-list"),

        doing:
            document.getElementById("doing-list"),

        done:
            document.getElementById("done-list")
    };


    /* CLEAR LISTS */

    Object.values(lists).forEach(list => {

        list.innerHTML = "";

    });


    /* SEARCH */

    const searchText =
        searchInput.value
            .trim()
            .toLowerCase();


    const visibleTasks = tasks.filter(task =>
        task.title
            .toLowerCase()
            .includes(searchText)
    );


    /* CREATE CARDS */

    visibleTasks.forEach(task => {

        const card =
            document.createElement("div");

        card.className = "task-card";

        card.draggable = true;

        card.dataset.taskId = task.id;

        card.setAttribute(
            "role",
            "article"
        );

        card.setAttribute(
            "aria-label",
            `Task: ${task.title}. Priority: ${task.priority}.`
        );


        const priorityClass =
            task.priority.toLowerCase();


        /* MOVE BUTTON */

        let moveButton = "";


        if (task.status === "todo") {

            moveButton = `
                <button
                    type="button"
                    data-action="move"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Move ${escapeHTML(task.title)} to In Progress"
                >
                    Start →
                </button>
            `;

        }

        else if (task.status === "doing") {

            moveButton = `
                <button
                    type="button"
                    data-action="move"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Complete ${escapeHTML(task.title)}"
                >
                    Complete →
                </button>
            `;

        }

        else {

            moveButton = `
                <button
                    type="button"
                    data-action="move"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Reopen ${escapeHTML(task.title)}"
                >
                    Reopen ↶
                </button>
            `;
        }


        /* CARD HTML */

        card.innerHTML = `

            <div class="drag-handle"
                 aria-hidden="true">
                ⋮⋮
            </div>

            <div class="task-meta">

                <span class="priority ${priorityClass}">
                    ${escapeHTML(task.priority)}
                </span>

                <span class="task-id">
                    TASK
                </span>

            </div>


            <h4
                title="Double-click to edit"
                tabindex="0"
            >
                ${escapeHTML(task.title)}
            </h4>


            <div class="task-actions">

                ${moveButton}

                <button
                    type="button"
                    data-action="edit"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Edit ${escapeHTML(task.title)}"
                >
                    Edit
                </button>

                <button
                    type="button"
                    class="delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Delete ${escapeHTML(task.title)}"
                >
                    Delete
                </button>

            </div>
        `;


        /* DOUBLE CLICK EDIT */

        const heading =
            card.querySelector("h4");


        heading.addEventListener(
            "dblclick",
            () => {
                editTask(task.id);
            }
        );


        /* KEYBOARD EDIT */

        heading.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    editTask(task.id);
                }
            }
        );


        /* DRAG EVENTS */

        card.addEventListener(
            "dragstart",
            handleDragStart
        );

        card.addEventListener(
            "dragend",
            handleDragEnd
        );


        lists[task.status].appendChild(card);

    });


    /* EMPTY COLUMN MESSAGE */

    Object.entries(lists).forEach(
        ([status, list]) => {

            if (list.children.length === 0) {

                const empty =
                    document.createElement("p");

                empty.className =
                    "empty-state";

                empty.textContent =
                    searchText
                        ? "No matching tasks"
                        : "Drop tasks here";

                list.appendChild(empty);
            }
        }
    );


    updateStatistics(visibleTasks);
}


/* =========================================
   DRAG START
========================================= */

function handleDragStart(event) {

    const card =
        event.currentTarget;

    draggedTaskId =
        card.dataset.taskId;


    card.classList.add("dragging");


    event.dataTransfer.effectAllowed =
        "move";


    event.dataTransfer.setData(
        "text/plain",
        draggedTaskId
    );


    document.body.classList.add(
        "is-dragging"
    );
}


/* =========================================
   DRAG END
========================================= */

function handleDragEnd(event) {

    event.currentTarget.classList.remove(
        "dragging"
    );

    draggedTaskId = null;

    document.body.classList.remove(
        "is-dragging"
    );

    removeColumnHighlights();
}


/* =========================================
   DRAG OVER
========================================= */

columns.forEach(column => {

    column.addEventListener(
        "dragover",
        function(event) {

            event.preventDefault();

            event.dataTransfer.dropEffect =
                "move";

            removeColumnHighlights();

            column.classList.add(
                "drag-over"
            );
        }
    );


    /* DRAG ENTER */

    column.addEventListener(
        "dragenter",
        function(event) {

            event.preventDefault();

            column.classList.add(
                "drag-over"
            );
        }
    );


    /* DRAG LEAVE */

    column.addEventListener(
        "dragleave",
        function(event) {

            /*
                Only remove highlight when
                actually leaving the column.
            */

            if (
                !column.contains(
                    event.relatedTarget
                )
            ) {

                column.classList.remove(
                    "drag-over"
                );
            }
        }
    );


    /* DROP */

    column.addEventListener(
        "drop",
        function(event) {

            event.preventDefault();

            const id =
                event.dataTransfer.getData(
                    "text/plain"
                ) || draggedTaskId;

            const newStatus =
                column.dataset.status;


            moveTaskToStatus(
                id,
                newStatus
            );


            removeColumnHighlights();

            draggedTaskId = null;

            document.body.classList.remove(
                "is-dragging"
            );
        }
    );
});


/* =========================================
   REMOVE DROP HIGHLIGHTS
========================================= */

function removeColumnHighlights() {

    columns.forEach(column => {

        column.classList.remove(
            "drag-over"
        );

    });
}


/* =========================================
   MOVE TASK TO SPECIFIC COLUMN
========================================= */

function moveTaskToStatus(
    id,
    newStatus
) {

    const task =
        tasks.find(
            item =>
                String(item.id) ===
                String(id)
        );


    if (!task) {

        showMessage(
            "Task could not be found.",
            true
        );

        return;
    }


    if (task.status === newStatus) {

        showMessage(
            "Task is already in this column."
        );

        return;
    }


    task.status = newStatus;


    saveTasks();

    renderTasks();


    const statusNames = {

        todo: "To Do",

        doing: "In Progress",

        done: "Completed"
    };


    showMessage(
        `Task moved to ${statusNames[newStatus]}!`
    );
}


/* =========================================
   UPDATE STATISTICS
========================================= */

function updateStatistics(
    visibleTasks
) {

    const todo =
        tasks.filter(
            task =>
                task.status === "todo"
        ).length;


    const doing =
        tasks.filter(
            task =>
                task.status === "doing"
        ).length;


    const done =
        tasks.filter(
            task =>
                task.status === "done"
        ).length;


    document.getElementById(
        "total-count"
    ).textContent = tasks.length;


    document.getElementById(
        "todo-count"
    ).textContent = todo;


    document.getElementById(
        "doing-count"
    ).textContent = doing;


    document.getElementById(
        "done-count"
    ).textContent = done;


    /* COLUMN COUNTS */

    document.getElementById(
        "todo-column-count"
    ).textContent =
        visibleTasks.filter(
            task =>
                task.status === "todo"
        ).length;


    document.getElementById(
        "doing-column-count"
    ).textContent =
        visibleTasks.filter(
            task =>
                task.status === "doing"
        ).length;


    document.getElementById(
        "done-column-count"
    ).textContent =
        visibleTasks.filter(
            task =>
                task.status === "done"
        ).length;


    /* PROGRESS */

    const percentage =
        tasks.length
            ? Math.round(
                (done / tasks.length) * 100
            )
            : 0;


    document.getElementById(
        "progress-percent"
    ).textContent =
        percentage + "%";


    document.getElementById(
        "progress-fill"
    ).style.width =
        percentage + "%";


    /* TODAY SUMMARY */

    document.getElementById(
        "today-summary"
    ).textContent =
        `${todo} tasks waiting, ${doing} in progress and ${done} completed.`;
}


/* =========================================
   MOVE TASK USING BUTTON
========================================= */

function moveTask(id) {

    const task =
        tasks.find(
            item =>
                String(item.id) ===
                String(id)
        );


    if (!task) return;


    const nextStatus = {

        todo: "doing",

        doing: "done",

        done: "todo"
    };


    moveTaskToStatus(
        id,
        nextStatus[task.status]
    );
}


/* =========================================
   EDIT TASK
========================================= */

function editTask(id) {

    const task =
        tasks.find(
            item =>
                String(item.id) ===
                String(id)
        );


    if (!task) return;


    const updatedTitle =
        prompt(
            "Edit your task:",
            task.title
        );


    if (updatedTitle === null) {
        return;
    }


    if (!updatedTitle.trim()) {

        showMessage(
            "Task title cannot be empty.",
            true
        );

        return;
    }


    task.title =
        updatedTitle.trim();


    saveTasks();

    renderTasks();

    showMessage(
        "Task updated successfully!"
    );
}


/* =========================================
   DELETE TASK
========================================= */

function deleteTask(id) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this task?"
        );


    if (!confirmed) return;


    tasks =
        tasks.filter(
            task =>
                String(task.id) !==
                String(id)
        );


    saveTasks();

    renderTasks();

    showMessage(
        "Task deleted successfully!"
    );
}


/* =========================================
   TASK BUTTON EVENTS
========================================= */

board.addEventListener(
    "click",
    function(event) {

        const button =
            event.target.closest(
                "button[data-action]"
            );


        if (!button) return;


        const id =
            button.dataset.id;


        const action =
            button.dataset.action;


        if (action === "move") {

            moveTask(id);

        }

        else if (action === "edit") {

            editTask(id);

        }

        else if (action === "delete") {

            deleteTask(id);
        }
    }
);


/* =========================================
   LIVE SEARCH
========================================= */

searchInput.addEventListener(
    "input",
    function() {

        renderTasks();
    }
);


/* =========================================
   IMPORT SAMPLE TASKS
========================================= */

async function importSampleTasks() {

    importButton.disabled = true;

    importButton.textContent =
        "Importing...";


    showMessage(
        "Fetching sample tasks..."
    );


    try {

        const response =
            await fetch(
                "https://jsonplaceholder.typicode.com/todos?_limit=5"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to fetch sample tasks."
            );
        }


        const data =
            await response.json();


        if (
            !Array.isArray(data) ||
            data.length === 0
        ) {

            throw new Error(
                "No sample tasks received."
            );
        }


        const importedTasks =
            data.map(item => ({

                id:
                    "api-" +
                    item.id +
                    "-" +
                    Date.now() +
                    "-" +
                    Math.random()
                        .toString(36)
                        .slice(2, 6),

                title: item.title,

                priority: "Medium",

                status:
                    item.completed
                        ? "done"
                        : "todo"
            }));


        tasks = [
            ...tasks,
            ...importedTasks
        ];


        saveTasks();

        renderTasks();


        showMessage(
            `${importedTasks.length} sample tasks imported successfully!`
        );


    } catch (error) {

        console.error(
            "Import error:",
            error
        );


        showMessage(
            "Import failed. Please check your internet connection and try again.",
            true
        );


    } finally {

        importButton.disabled = false;

        importButton.textContent =
            "↓ Import Tasks";
    }
}


importButton.addEventListener(
    "click",
    importSampleTasks
);


/* =========================================
   CLEAR BOARD
========================================= */

clearButton.addEventListener(
    "click",
    function() {

        if (tasks.length === 0) {

            showMessage(
                "Your board is already empty."
            );

            return;
        }


        const confirmed =
            confirm(
                "Delete all tasks from your board?"
            );


        if (!confirmed) return;


        tasks = [];


        saveTasks();

        renderTasks();


        showMessage(
            "All tasks cleared!"
        );
    }
);


/* =========================================
   DISPLAY TODAY'S DATE
========================================= */

function displayDate() {

    const today =
        new Date();


    document.getElementById(
        "today-date"
    ).textContent =
        today.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
}


/* =========================================
   INITIALIZE APP
========================================= */

function initApp() {

    displayDate();

    renderTasks();

    console.log(
        "TaskFlow Week 4 initialized successfully!"
    );
}


initApp();