
/* =====================================
   TASKFLOW - JAVASCRIPT
===================================== */

// 1. TASK DATA

let tasks = [
    {
        id: 1,
        title: "Complete HTML Assignment",
        priority: "High",
        status: "todo"
    },
    {
        id: 2,
        title: "Practice CSS Design",
        priority: "Medium",
        status: "doing"
    },
    {
        id: 3,
        title: "Learn JavaScript Basics",
        priority: "High",
        status: "done"
    },
    {
        id: 4,
        title: "Prepare Project Report",
        priority: "Low",
        status: "todo"
    }
];

// Required workflow order
const statuses = ["todo", "doing", "done"];


/* =====================================
   2. RENDER TASKS
===================================== */

function render() {

    const columns = {
        todo: document.getElementById("todo-list"),
        doing: document.getElementById("doing-list"),
        done: document.getElementById("done-list")
    };

    // Clear all task columns
    Object.values(columns).forEach(function(column) {
        column.innerHTML = "";
    });

    // Read search text
    const searchText = document
        .getElementById("search-task")
        .value.toLowerCase()
        .trim();

    // Display matching tasks
    tasks.forEach(function(task) {

        if (!task.title.toLowerCase().includes(searchText)) {
            return;
        }

        const card = document.createElement("div");
        card.className = "task-card";
        card.dataset.id = task.id;

        // Task title
        const title = document.createElement("h3");
        title.textContent = task.title;
        title.dataset.action = "edit";

        // Priority label
        const priority = document.createElement("span");
        priority.className =
            "priority priority-" + task.priority.toLowerCase();

        priority.textContent = task.priority + " Priority";

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const index = statuses.indexOf(task.status);

        // Move left
        if (index > 0) {

            const leftButton = document.createElement("button");

            leftButton.textContent = "← Move";
            leftButton.dataset.action = "left";

            actions.appendChild(leftButton);
        }

        // Move right
        if (index < statuses.length - 1) {

            const rightButton = document.createElement("button");

            rightButton.textContent = "Move →";
            rightButton.dataset.action = "right";

            actions.appendChild(rightButton);
        }

        // Delete
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";

        actions.appendChild(deleteButton);

        // Add elements to card
        card.appendChild(title);
        card.appendChild(priority);
        card.appendChild(actions);

        columns[task.status].appendChild(card);

    });


    // Empty column messages
    Object.entries(columns).forEach(function([status, column]) {

        if (column.children.length === 0) {

            const message = document.createElement("p");

            message.className = "empty-message";
            message.textContent = "No tasks available";

            column.appendChild(message);
        }

    });


    // Update column counts
    document.getElementById("todo-count").textContent =
        tasks.filter(task => task.status === "todo").length;

    document.getElementById("doing-count").textContent =
        tasks.filter(task => task.status === "doing").length;

    document.getElementById("done-count").textContent =
        tasks.filter(task => task.status === "done").length;


    // Update dashboard statistics
    document.getElementById("total-count").textContent =
        tasks.length;

    document.getElementById("stat-todo").textContent =
        tasks.filter(task => task.status === "todo").length;

    document.getElementById("stat-doing").textContent =
        tasks.filter(task => task.status === "doing").length;

    document.getElementById("stat-done").textContent =
        tasks.filter(task => task.status === "done").length;

}


/* =====================================
   3. ADD NEW TASK
===================================== */

const taskForm = document.getElementById("task-form");

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const titleInput = document.getElementById("task-title");

    const title = titleInput.value.trim();

    // Reject empty task
    if (title === "") {

        alert("Please enter a task title!");

        return;
    }

    const priority = document.getElementById("task-priority").value;

    // Create new task
    const newTask = {

        id: Date.now(),

        title: title,

        priority: priority,

        status: "todo"

    };

    // Add task to array
    tasks.push(newTask);

    // Clear form
    taskForm.reset();

    // Refresh dashboard
    render();

});


/* =====================================
   4. MOVE AND DELETE TASKS
===================================== */

const board = document.getElementById("board");

board.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const card = button.closest(".task-card");

    if (!card) return;

    const taskId = Number(card.dataset.id);

    const action = button.dataset.action;

    // Find selected task
    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    if (!task) return;

    const index = statuses.indexOf(task.status);

    // Move left
    if (action === "left" && index > 0) {

        task.status = statuses[index - 1];

    }

    // Move right
    else if (action === "right" && index < statuses.length - 1) {

        task.status = statuses[index + 1];

    }

    // Delete task
    else if (action === "delete") {

        const answer = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!answer) return;

        tasks = tasks.filter(function(item) {
            return item.id !== taskId;
        });

    }

    render();

});


/* =====================================
   5. EDIT TASK TITLE
===================================== */

board.addEventListener("dblclick", function(event) {

    if (!event.target.matches("h3[data-action='edit']")) {
        return;
    }

    const card = event.target.closest(".task-card");

    const taskId = Number(card.dataset.id);

    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    if (!task) return;

    const newTitle = prompt(
        "Enter new task title:",
        task.title
    );

    if (newTitle === null) return;

    if (newTitle.trim() === "") {

        alert("Task title cannot be empty!");

        return;
    }

    task.title = newTitle.trim();

    render();

});


/* =====================================
   6. SEARCH TASKS
===================================== */

document
    .getElementById("search-task")
    .addEventListener("input", function() {

        render();

    });


/* =====================================
   7. CALENDAR
===================================== */

let calendarDate = new Date();

function renderCalendar() {

    const year = calendarDate.getFullYear();

    const month = calendarDate.getMonth();

    const monthYear = document.getElementById("month-year");

    const calendarGrid = document.getElementById("calendar-grid");

    const monthNames = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];

    monthYear.textContent = monthNames[month] + " " + year;

    calendarGrid.innerHTML = "";

    // Weekday headings
    const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

    weekdays.forEach(function(day) {

        const heading = document.createElement("span");

        heading.textContent = day;

        calendarGrid.appendChild(heading);

    });

    // First weekday of the month
    const firstDay = new Date(year, month, 1).getDay();

    // Number of days in the month
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Empty spaces before day 1
    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("span");

        empty.className = "empty-day";

        calendarGrid.appendChild(empty);

    }

    // Add all dates
    for (let day = 1; day <= totalDays; day++) {

        const dateElement = document.createElement("span");

        dateElement.textContent = day;

        dateElement.className = "day";

        // Highlight today's date
        const today = new Date();

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {

            dateElement.classList.add("today");

        }

        calendarGrid.appendChild(dateElement);

    }

}


// Previous month
document.getElementById("prev-month")
    .addEventListener("click", function() {

        calendarDate.setMonth(calendarDate.getMonth() - 1);

        renderCalendar();

    });


// Next month
document.getElementById("next-month")
    .addEventListener("click", function() {

        calendarDate.setMonth(calendarDate.getMonth() + 1);

        renderCalendar();

    });


/* =====================================
   8. START APPLICATION
===================================== */

render();

renderCalendar();
