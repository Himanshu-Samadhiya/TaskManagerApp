/**
 * AetherTask — Premium DOM Orchestrator JavaScript Logic
 * 
 * This file contains the complete, dependency-free vanilla JS code implementing
 * all modules requested in the specification. 
 */

// ==========================================
// 1. STATE & LOCAL STORAGE (Bonus)
// ==========================================

let tasks = [];

// Initialize application state
function init() {
    loadTasks();
    setupTheme();
    setupAttributesDemo();
    setupEventPropagationDemo();
    setupEventDelegation();
    setupFormAndFilters();
}

// Load tasks from Local Storage
function loadTasks() {
    const storedTasks = localStorage.getItem('aethertask_tasks');
    if (storedTasks) {
        try {
            tasks = JSON.parse(storedTasks);
        } catch (e) {
            console.error("Failed to parse local storage tasks, resetting.", e);
            tasks = [];
        }
    }
    renderTasks();
}

// Save tasks to Local Storage
function saveTasks() {
    localStorage.setItem('aethertask_tasks', JSON.stringify(tasks));
    updateCounters();
}

// ==========================================
// 2. COUNTERS & FILTERING (Bonus)
// ==========================================

function updateCounters() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;

    document.getElementById('total-counter').textContent = total;
    document.getElementById('completed-counter').textContent = completed;
    document.getElementById('pending-counter').textContent = pending;
}

// Filter and Search Tasks using DocumentFragment
function renderTasks() {
    const listContainer = document.getElementById('tasks-list-container');
    const searchVal = document.getElementById('search-tasks').value.toLowerCase();
    const activeFilter = document.querySelector('.filter-tab.active').dataset.filter;
    
    // Clear list but preserve empty state reference
    const emptyState = document.getElementById('empty-state-view');
    
    // Remove all card elements but keep the empty state element around
    const cards = listContainer.querySelectorAll('.task-card');
    cards.forEach(card => card.remove()); // [USE OF DOM METHOD: remove()]

    // Filtered tasks subset
    const filteredTasks = tasks.filter(task => {
        const matchesCategory = activeFilter === 'all' || task.category === activeFilter;
        const matchesSearch = task.title.toLowerCase().includes(searchVal);
        return matchesCategory && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        emptyState.style.display = 'flex';
        updateCounters();
        return;
    }

    emptyState.style.display = 'none';

    // Using DocumentFragment to optimize performance and prevent layout thrashing (Bonus)
    const fragment = document.createDocumentFragment();

    filteredTasks.forEach(task => {
        const card = createTaskCardElement(task);
        fragment.appendChild(card);
    });

    listContainer.appendChild(fragment); // [USE OF DOM METHOD: appendChild()]
    updateCounters();
}

// ==========================================
// 3. TASK CARD DOM CREATION & CRUD OPERATIONS
// ==========================================

/**
 * Dynamically creates a Task Card element.
 * Demonstrates: 
 * - createElement(), createTextNode()
 * - append(), prepend(), before(), after()
 * - custom dataset properties (data-id, data-status, data-category)
 */
function createTaskCardElement(task) {
    // 1. Create outer card container
    const card = document.createElement('div');
    card.className = 'task-card glass-panel';
    
    // 2. Practice setting custom data attributes (Req 2)
    card.setAttribute('data-id', task.id);
    card.setAttribute('data-status', task.status);
    card.setAttribute('data-category', task.category);
    
    // We can also interact with them via dataset
    // e.g. card.dataset.id = task.id;

    // 3. Create checkbox wrapper
    const checkboxWrapper = document.createElement('div');
    checkboxWrapper.className = 'task-checkbox-wrapper';

    const checkbox = document.createElement('div');
    checkbox.className = 'task-checkbox';
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', task.status === 'completed' ? 'true' : 'false');
    
    // SVG Checkmark icon
    const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    checkSvg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M20 6L9 17l-5-5');
    checkSvg.appendChild(path);
    checkbox.appendChild(checkSvg);
    checkboxWrapper.appendChild(checkbox);

    // 4. Create details container
    const details = document.createElement('div');
    details.className = 'task-details';

    // Use createTextNode to insert user text securely (prevents XSS) (Req 1)
    const titleHeader = document.createElement('h3');
    const titleText = document.createTextNode(task.title);
    titleHeader.appendChild(titleText);

    const metaTags = document.createElement('div');
    metaTags.className = 'task-meta-tags';

    const categoryTag = document.createElement('span');
    categoryTag.className = `tag-badge category-${task.category}`;
    categoryTag.appendChild(document.createTextNode(task.category));
    metaTags.appendChild(categoryTag);

    // [USE OF DOM METHOD: append()]
    // Appends details contents
    details.append(titleHeader, metaTags);

    // 5. Create action buttons
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    // Edit Button
    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit-btn';
    editBtn.setAttribute('title', 'Edit Task');
    editBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
    `;

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete-btn';
    deleteBtn.setAttribute('title', 'Delete Task');
    deleteBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
    `;

    actions.append(editBtn, deleteBtn);

    // Final card construction using append (Req 1)
    card.append(checkboxWrapper, details, actions);

    // If completed, add a small helper completed tag to demonstrate after()
    if (task.status === 'completed') {
        const completedBadge = document.createElement('span');
        completedBadge.className = 'tag-badge';
        completedBadge.style.background = 'rgba(16, 185, 129, 0.1)';
        completedBadge.style.color = 'var(--success)';
        completedBadge.appendChild(document.createTextNode('Done ✓'));
        
        // Demonstrating the use of after() - insertscompleted badge right after category tag
        categoryTag.after(completedBadge); // [USE OF DOM METHOD: after()]
    }

    return card;
}

// Setup Form listeners and search/filters
function setupFormAndFilters() {
    const taskForm = document.getElementById('task-form');
    const searchInput = document.getElementById('search-tasks');
    const filterTabsContainer = document.getElementById('category-filter-tabs');
    const clearAllBtn = document.getElementById('clear-all-btn');

    // Add Task Handler (Req 5)
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const titleInput = document.getElementById('task-title');
        const categorySelect = document.getElementById('task-category');
        const titleValue = titleInput.value.trim();

        // Demonstrating the use of after() for warning notifications
        const existingWarning = taskForm.querySelector('.input-warning');
        if (existingWarning) {
            existingWarning.remove();
        }

        if (!titleValue) {
            // If empty, create warning element and use after() to insert it under title input
            const warning = document.createElement('p');
            warning.className = 'input-warning';
            warning.style.color = 'var(--danger)';
            warning.style.fontSize = '0.75rem';
            warning.style.marginTop = '0.2rem';
            warning.appendChild(document.createTextNode('Please enter a valid task title.'));
            
            titleInput.after(warning); // [USE OF DOM METHOD: after()]
            return;
        }

        const newTask = {
            id: Date.now().toString(),
            title: titleValue,
            category: categorySelect.value,
            status: 'pending'
        };

        tasks.push(newTask);
        saveTasks();

        // Reset title input
        titleInput.value = '';

        // Dynamic element creation animation helper:
        // We will create the card element and prepend it to show immediate response
        const cardElement = createTaskCardElement(newTask);
        const listContainer = document.getElementById('tasks-list-container');
        
        // Hide empty state if showing
        document.getElementById('empty-state-view').style.display = 'none';
        
        // Prepend new card so it goes to the top
        listContainer.prepend(cardElement); // [USE OF DOM METHOD: prepend()]
        
        // Reload list to apply current search/filter state cleanly
        renderTasks();
    });

    // Real-time task search
    searchInput.addEventListener('input', () => {
        renderTasks();
    });

    // Category filter tabs
    filterTabsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tab')) {
            filterTabsContainer.querySelectorAll('.filter-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            e.target.classList.add('active');
            renderTasks();
        }
    });

    // Clear all tasks
    clearAllBtn.addEventListener('click', () => {
        if (tasks.length > 0 && confirm('Are you sure you want to delete all tasks?')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    });
}

// ==========================================
// 4. EVENT DELEGATION FOR TASK ACTIONS (Req 6)
// ==========================================

function setupEventDelegation() {
    const listContainer = document.getElementById('tasks-list-container');

    // Attach a single listener to the parent container
    listContainer.addEventListener('click', (e) => {
        // Find closest card to determine scope
        const card = e.target.closest('.task-card');
        if (!card) return;

        const taskId = card.getAttribute('data-id'); // Practice reading attributes

        // Action 1: Toggle Completion (Complete Button/Checkbox click)
        if (e.target.closest('.task-checkbox-wrapper')) {
            toggleTaskStatus(taskId);
            return;
        }

        // Action 2: Edit button clicked
        if (e.target.closest('.edit-btn')) {
            enterEditMode(card, taskId);
            return;
        }

        // Action 3: Delete button clicked
        if (e.target.closest('.delete-btn')) {
            deleteTask(card, taskId);
            return;
        }
    });
}

function toggleTaskStatus(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].status = tasks[taskIndex].status === 'completed' ? 'pending' : 'completed';
        saveTasks();
        renderTasks();
    }
}

function enterEditMode(card, taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const detailsContainer = card.querySelector('.task-details');
    const titleElement = detailsContainer.querySelector('h3');

    // Create an inline form to edit title
    const editForm = document.createElement('form');
    editForm.className = 'task-edit-form';

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = task.title;
    editInput.className = 'edit-task-input';
    editInput.required = true;

    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'btn btn-primary';
    saveBtn.style.padding = '0.3rem 0.75rem';
    saveBtn.style.fontSize = '0.75rem';
    saveBtn.appendChild(document.createTextNode('Save'));

    // Demonstrate the use of before()
    // Let's create an "Editing:" indicator text and place it before the edit text box
    const labelIndicator = document.createElement('span');
    labelIndicator.style.fontSize = '0.7rem';
    labelIndicator.style.fontWeight = '700';
    labelIndicator.style.color = 'var(--primary)';
    labelIndicator.style.display = 'block';
    labelIndicator.appendChild(document.createTextNode('EDITING:'));
    
    // Insert indicator before the input
    editInput.before(labelIndicator); // [USE OF DOM METHOD: before()] Note: must be appended to DOM tree when form renders

    editForm.append(editInput, saveBtn);

    // Handle inline submit
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const updatedTitle = editInput.value.trim();
        if (updatedTitle) {
            task.title = updatedTitle;
            saveTasks();
            
            // Re-render
            renderTasks();
        }
    });

    // Demonstrate the use of replaceWith() (Req 3)
    // Replace the static title h3 element with our edit form
    titleElement.replaceWith(editForm); // [USE OF DOM METHOD: replaceWith()]
    editInput.focus();

    // Hide other items during inline edit for a cleaner UI
    const metaTags = detailsContainer.querySelector('.task-meta-tags');
    if (metaTags) metaTags.style.display = 'none';

    // Disable editing triggers during active edit
    const editBtn = card.querySelector('.edit-btn');
    if (editBtn) editBtn.style.display = 'none';
}

function deleteTask(card, taskId) {
    // Perform smooth visual removal first before updating state
    card.classList.add('removing');

    // Wait for slideOut animation (300ms) to complete
    card.addEventListener('animationend', (e) => {
        if (e.animationName === 'slideOut') {
            // Remove the card node from the DOM (Req 3)
            card.remove(); // [USE OF DOM METHOD: remove()]

            // Update tasks array
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();

            // Check if empty
            if (tasks.length === 0) {
                renderTasks();
            }
        }
    });
}

// ==========================================
// 5. ATTRIBUTES VS PROPERTIES DEMO (Req 2)
// ==========================================

/**
 * EXPLANATION: Difference between Attributes vs Properties
 * 
 * 1. Attributes:
 *    - Attributes are defined in the HTML source code markup.
 *    - They initialize DOM properties, but once loaded, they represent the *default* or initial state.
 *    - Accessed via element.getAttribute('attrName') / setAttribute().
 *    - Always string values.
 * 
 * 2. Properties:
 *    - Properties are variables attached to the live DOM nodes in memory.
 *    - They represent the *current* state of the element in the browser.
 *    - Accessed via dot notation: element.propertyName (e.g. input.value).
 *    - Can hold any data type (objects, booleans, functions, numbers).
 * 
 * 3. The input.value vs input.getAttribute("value") difference:
 *    - Initially: both input.value and getAttribute("value") match the HTML markup definition.
 *    - When the user types: input.value updates dynamically in real-time. getAttribute("value") remains static as the initial value.
 *    - When setting element.value = "newValue": updates the current UI display value, but does not affect the HTML source representation.
 *    - When setting element.setAttribute("value", "newValue"): updates the HTML source, which might update the property ONLY if the user hasn't typed in the input yet (i.e. the property is not 'dirty').
 */
function setupAttributesDemo() {
    const sandboxInput = document.getElementById('sandbox-input');
    const propOut = document.getElementById('prop-value-out');
    const attrOut = document.getElementById('attr-value-out');
    const btnSetAttr = document.getElementById('btn-set-attr');
    const btnSetProp = document.getElementById('btn-set-prop');

    // Helper to sync output UI
    function updateOutputs() {
        // Retrieve current DOM property value
        const propVal = sandboxInput.value;
        // Retrieve HTML markup attribute value
        const attrVal = sandboxInput.getAttribute('value');

        propOut.textContent = propVal === '' ? '"" (empty string)' : `"${propVal}"`;
        attrOut.textContent = attrVal === null ? 'null (no attribute)' : `"${attrVal}"`;
    }

    // Listens to user keystrokes in the input field
    sandboxInput.addEventListener('input', () => {
        updateOutputs();
    });

    // setAttribute() button action
    btnSetAttr.addEventListener('click', () => {
        sandboxInput.setAttribute('value', 'Hello!'); // Updates HTML attribute
        updateOutputs();
    });

    // property assignment (.value) button action
    btnSetProp.addEventListener('click', () => {
        sandboxInput.value = 'Goodbye!'; // Updates DOM property
        updateOutputs();
    });

    // Run initial sync
    updateOutputs();
}

// ==========================================
// 6. EVENT PROPAGATION SIMULATOR (Req 7)
// ==========================================

/**
 * EXPLANATION: Event Propagation (Bubbling vs Capturing)
 * 
 * When an event is triggered on an element nested deep in other elements, the event moves in three phases:
 * 
 * 1. Capturing Phase (Phase 1):
 *    - The event starts from the window object and goes down the DOM hierarchy towards the target element.
 *    - Handlers registered with 'useCapture = true' (the 3rd argument in addEventListener) fire during this phase.
 *    - Order: Grandparent -> Parent -> Target.
 * 
 * 2. Target Phase (Phase 2):
 *    - The event reaches the target element itself.
 *    - Event handlers registered directly on the target fire here.
 * 
 * 3. Bubbling Phase (Phase 3):
 *    - The event bubbles back up from the target element up the DOM hierarchy to the window object.
 *    - Handlers registered with default/false capture fire during this phase.
 *    - Order: Target -> Parent -> Grandparent.
 */
function setupEventPropagationDemo() {
    const grandparent = document.getElementById('grandparent-element');
    const parent = document.getElementById('parent-element');
    const childBtn = document.getElementById('child-button');
    const virtualConsole = document.getElementById('virtual-console-lines');
    const clearBtn = document.getElementById('console-clear-btn');

    // Track active event listeners so we can re-assign them when mode is changed
    let activeListeners = [];

    // Helper to log to virtual console and browser console
    function logEvent(elementName, phase, colorClass) {
        const timestamp = new Date().toLocaleTimeString().split(' ')[0];
        
        // Log to browser console (Req 7 requirement)
        console.log(`[Event Propagation] Phase: ${phase.toUpperCase()} | Element: ${elementName}`);

        // Log to on-screen virtual console
        const line = document.createElement('div');
        line.className = `console-line ${colorClass}`;
        line.textContent = `[${timestamp}] ${phase} phase caught at: ${elementName}`;
        
        virtualConsole.appendChild(line);
        virtualConsole.scrollTop = virtualConsole.scrollHeight;
    }

    // Helper to trigger a glow effect on the box indicating execution visual flow
    function animateGlow(element, delay) {
        setTimeout(() => {
            element.classList.add('active-glow');
            setTimeout(() => {
                element.classList.remove('active-glow');
            }, 500);
        }, delay);
    }

    // Setup clear console
    clearBtn.addEventListener('click', () => {
        virtualConsole.innerHTML = '<div class="console-line info">Console cleared. Waiting for event...</div>';
    });

    // Core function to register/unregister listeners based on Mode selected (Capturing vs Bubbling)
    function applyPropagationConfig() {
        // Clean up old listeners
        activeListeners.forEach(item => {
            item.element.removeEventListener('click', item.handler, item.useCapture);
        });
        activeListeners = [];

        const mode = document.querySelector('input[name="prop-mode"]:checked').value;
        const useCapture = mode === 'capturing';

        // Clear log info
        virtualConsole.innerHTML = `<div class="console-line info">Configured for <strong>${mode.toUpperCase()}</strong>. Click the Child Button!</div>`;

        // Define event handlers
        const grandparentHandler = (e) => {
            logEvent('Grandparent Box', mode, 'capture');
            // Visual glow timing:
            // In capturing, Grandparent is first. In bubbling, Grandparent is third.
            animateGlow(grandparent, useCapture ? 0 : 500);
        };

        const parentHandler = (e) => {
            logEvent('Parent Box', mode, 'bubble');
            // Parent timing: always middle (second)
            animateGlow(parent, 250);
        };

        const childHandler = (e) => {
            logEvent('Child Button', 'Target', 'target');
            // In capturing, Child is third. In bubbling, Child is first.
            animateGlow(childBtn, useCapture ? 500 : 0);
        };

        // Attach listeners matching configuration
        grandparent.addEventListener('click', grandparentHandler, useCapture);
        parent.addEventListener('click', parentHandler, useCapture);
        childBtn.addEventListener('click', childHandler, useCapture);

        // Save reference for cleanup later
        activeListeners.push(
            { element: grandparent, handler: grandparentHandler, useCapture },
            { element: parent, handler: parentHandler, useCapture },
            { element: childBtn, handler: childHandler, useCapture }
        );
    }

    // Listen to radio toggles
    document.querySelectorAll('input[name="prop-mode"]').forEach(radio => {
        radio.addEventListener('change', applyPropagationConfig);
    });

    // Run initial configuration setup
    applyPropagationConfig();
}

// ==========================================
// 7. THEME TOGGLING MODULE (Req 4)
// ==========================================

function setupTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    
    // Check local storage or fallback to light
    let currentTheme = localStorage.getItem('aethertask_theme') || 'light';
    
    // Set theme on startup
    document.documentElement.setAttribute('data-theme', currentTheme);
    syncThemeUI(currentTheme);

    themeBtn.addEventListener('click', () => {
        // Toggle theme value
        let newTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        
        // 1. Use setAttribute to apply attribute on HTML element (Req 4)
        document.documentElement.setAttribute('data-theme', newTheme);
        
        // 2. Use classList helper to toggle a dark helper class on body (Req 4)
        if (newTheme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }

        // 3. Save to local storage
        localStorage.setItem('aethertask_theme', newTheme);

        syncThemeUI(newTheme);
    });
}

function syncThemeUI(theme) {
    // Using dataset to read custom data theme (Req 4)
    const activeTheme = document.documentElement.dataset.theme;
    
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
}

// Bootstrap Application
document.addEventListener('DOMContentLoaded', init);
