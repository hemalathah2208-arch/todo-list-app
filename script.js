/* ===========================
   TASKFLOW — script.js
   =========================== */

// ── 1. STATE & STORAGE ──────────────────────────────────────────────────────

/**
 * Load tasks from localStorage.
 * Each task is: { id, text, completed }
 */
function loadTasks() {
  const raw = localStorage.getItem('taskflow_tasks');
  return raw ? JSON.parse(raw) : [];
}

/**
 * Save the current tasks array to localStorage.
 */
function saveTasks(tasks) {
  localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

// Our in-memory tasks array — source of truth
let tasks = loadTasks();


// ── 2. RENDER ────────────────────────────────────────────────────────────────

/**
 * Re-render both task lists and update all counters.
 */
function render() {
  const pending   = tasks.filter(t => !t.completed);
  const completed = tasks.filter(t => t.completed);

  renderList('pendingList',   'pendingEmpty',   pending);
  renderList('completedList', 'completedEmpty', completed);

  // Counter badges
  document.getElementById('pendingPill').textContent   = pending.length;
  document.getElementById('completedPill').textContent = completed.length;
  document.getElementById('pendingCount').textContent  = pending.length;
}

/**
 * Render a list of tasks into a <ul> element.
 * @param {string} listId   - id of the <ul>
 * @param {string} emptyId  - id of the empty-state <li>
 * @param {Array}  items    - filtered tasks to render
 */
function renderList(listId, emptyId, items) {
  const list  = document.getElementById(listId);
  const empty = document.getElementById(emptyId);

  // Remove all task items (keep the empty-state li)
  const existingItems = list.querySelectorAll('.task-item');
  existingItems.forEach(el => el.remove());

  if (items.length === 0) {
    empty.style.display = 'flex';
  } else {
    empty.style.display = 'none';
    items.forEach(task => {
      const li = createTaskElement(task);
      list.appendChild(li);
    });
  }
}

/**
 * Build and return a <li> DOM element for a given task.
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.classList.add('task-item');
  if (task.completed) li.classList.add('completed-item');
  li.dataset.id = task.id;

  // Checkbox
  const checkbox = document.createElement('div');
  checkbox.classList.add('task-checkbox');
  if (task.completed) checkbox.classList.add('checked');
  checkbox.title = task.completed ? 'Mark as pending' : 'Mark as done';
  checkbox.addEventListener('click', () => toggleTask(task.id));

  // Task text
  const text = document.createElement('span');
  text.classList.add('task-text');
  text.textContent = task.text;

  // Delete button
  const del = document.createElement('button');
  del.classList.add('delete-btn');
  del.innerHTML = '&#x2715;'; // ✕
  del.title = 'Delete task';
  del.addEventListener('click', () => deleteTask(task.id, li));

  li.appendChild(checkbox);
  li.appendChild(text);
  li.appendChild(del);

  return li;
}


// ── 3. ACTIONS ───────────────────────────────────────────────────────────────

/**
 * Add a new task from the input field.
 * Called by the Add button and Enter key.
 */
function addTask() {
  const input = document.getElementById('taskInput');
  const text  = input.value.trim();

  if (!text) {
    shakePlaceholder(input);
    return;
  }

  const newTask = {
    id:        Date.now().toString(),
    text:      text,
    completed: false
  };

  tasks.unshift(newTask); // Add to the top
  saveTasks(tasks);
  render();

  input.value = '';
  input.focus();
}

/**
 * Toggle a task between pending and completed.
 */
function toggleTask(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTasks(tasks);
  render();
}

/**
 * Delete a task with a smooth exit animation.
 */
function deleteTask(id, liElement) {
  liElement.classList.add('removing');

  liElement.addEventListener('animationend', () => {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks(tasks);
    render();
  }, { once: true });
}

/**
 * Remove all completed tasks.
 */
function clearCompleted() {
  const completedCount = tasks.filter(t => t.completed).length;
  if (completedCount === 0) return;

  // Animate out all completed items before removing
  const completedItems = document.querySelectorAll('#completedList .task-item');
  if (completedItems.length === 0) {
    tasks = tasks.filter(t => !t.completed);
    saveTasks(tasks);
    render();
    return;
  }

  let animated = 0;
  completedItems.forEach((li, i) => {
    setTimeout(() => {
      li.classList.add('removing');
      animated++;
      if (animated === completedItems.length) {
        li.addEventListener('animationend', () => {
          tasks = tasks.filter(t => !t.completed);
          saveTasks(tasks);
          render();
        }, { once: true });
      }
    }, i * 50); // Stagger the exit
  });
}


// ── 4. UX HELPERS ────────────────────────────────────────────────────────────

/**
 * Give a little shake animation to hint the input can't be empty.
 */
function shakePlaceholder(input) {
  input.style.transition = 'transform 0.08s ease';
  const steps = [6, -6, 4, -4, 2, 0];
  let i = 0;
  const shake = setInterval(() => {
    input.style.transform = `translateX(${steps[i]}px)`;
    i++;
    if (i >= steps.length) {
      clearInterval(shake);
      input.style.transform = '';
    }
  }, 60);
  input.focus();
}

/**
 * Allow pressing Enter to add a task.
 */
document.getElementById('taskInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});


// ── 5. INIT ───────────────────────────────────────────────────────────────────

// Render on page load
render();