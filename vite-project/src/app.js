// ===== STATE =====
let todos = JSON.parse(localStorage.getItem('doit-todos') || '[]');
let currentFilter = 'all';

// ===== DOM ELEMENTS =====
const todoInput  = document.getElementById('todoInput');
const addBtn     = document.getElementById('addBtn');
const todoList   = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const doneCount  = document.getElementById('doneCount');
const pendingCount = document.getElementById('pendingCount');
const totalCount = document.getElementById('totalCount');
const tabs       = document.querySelectorAll('.tab');

// ===== SAVE TO LOCALSTORAGE =====
function save() {
  localStorage.setItem('doit-todos', JSON.stringify(todos));
}

// ===== ADD TODO =====
function addTodo() {
  const text = todoInput.value.trim();
  if (!text) {
    shake(todoInput);
    return;
  }
  const todo = {
    id: Date.now(),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.unshift(todo);
  save();
  todoInput.value = '';
  render();
  showToast(`✅ Task added!`);
}

// ===== TOGGLE COMPLETE =====
function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    save();
    render();
  }
}

// ===== DELETE TODO =====
function deleteTodo(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.add('removing');
    el.addEventListener('animationend', () => {
      todos = todos.filter(t => t.id !== id);
      save();
      render();
    }, { once: true });
  }
}

// ===== EDIT TODO (inline) =====
function editTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;
  const el = document.querySelector(`[data-id="${id}"] .todo-text`);
  if (!el) return;

  el.contentEditable = 'true';
  el.focus();

  // Select all text
  const range = document.createRange();
  range.selectNodeContents(el);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);

  el.style.outline = '2px solid var(--accent)';
  el.style.borderRadius = '4px';
  el.style.padding = '2px 4px';

  function finish() {
    const newText = el.innerText.trim();
    if (newText) {
      todo.text = newText;
      save();
    } else {
      el.innerText = todo.text;
    }
    el.contentEditable = 'false';
    el.style.outline = '';
    el.style.padding = '';
    el.removeEventListener('blur', finish);
    el.removeEventListener('keydown', keyHandler);
  }

  function keyHandler(e) {
    if (e.key === 'Enter') { e.preventDefault(); finish(); }
    if (e.key === 'Escape') {
      el.innerText = todo.text;
      el.contentEditable = 'false';
      el.style.outline = '';
    }
  }

  el.addEventListener('blur', finish, { once: true });
  el.addEventListener('keydown', keyHandler);
}

// ===== RENDER =====
function render() {
  const filtered = todos.filter(t => {
    if (currentFilter === 'active')    return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true;
  });

  todoList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.add('show');
  } else {
    emptyState.classList.remove('show');
    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.classList.add('todo-item');
      if (todo.completed) li.classList.add('completed');
      li.dataset.id = todo.id;

      li.innerHTML = `
        <input 
          type="checkbox" 
          class="todo-checkbox" 
          ${todo.completed ? 'checked' : ''}
          aria-label="Mark complete"
        />
        <span class="todo-text">${escapeHTML(todo.text)}</span>
        <div class="todo-actions">
          <button class="action-btn edit-btn" title="Edit task">
            <i class="fa-solid fa-pencil"></i>
          </button>
          <button class="action-btn delete-btn" title="Delete task">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;

      // Checkbox event
      li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
      // Delete event
      li.querySelector('.delete-btn').addEventListener('click', () => deleteTodo(todo.id));
      // Edit event
      li.querySelector('.edit-btn').addEventListener('click', () => editTodo(todo.id));

      todoList.appendChild(li);
    });
  }

  updateStats();
}

// ===== UPDATE STATS =====
function updateStats() {
  const done    = todos.filter(t => t.completed).length;
  const pending = todos.filter(t => !t.completed).length;
  doneCount.textContent    = done;
  pendingCount.textContent = pending;
  totalCount.textContent   = todos.length;
}

// ===== FILTER TABS =====
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    render();
  });
});

// ===== SHAKE ANIMATION =====
function shake(el) {
  el.style.animation = 'shake 0.35s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
}

// Inject shake keyframe dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake {
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)}
  60%{transform:translateX(-4px)}
  80%{transform:translateX(4px)}
}`;
document.head.appendChild(shakeStyle);

// ===== TOAST =====
function showToast(msg) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

// ===== ESCAPE HTML =====
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== EVENT LISTENERS =====
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

// ===== HAMBURGER MENU =====
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.querySelectorAll('.mobile-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

// Nav link active state
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

// ===== INITIAL RENDER =====
render();