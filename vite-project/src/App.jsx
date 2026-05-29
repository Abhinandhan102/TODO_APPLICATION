import { useEffect, useMemo, useRef, useState } from 'react'

const STORAGE_KEY = 'doit-todos'
const filters = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]

function App() {
  const [todos, setTodos] = useState([])
  const [filter, setFilter] = useState('all')
  const [text, setText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        setTodos(JSON.parse(saved))
      } catch {
        setTodos([])
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      if (filter === 'active') return !todo.completed
      if (filter === 'completed') return todo.completed
      return true
    })
  }, [todos, filter])

  const doneCount = todos.filter((todo) => todo.completed).length
  const pendingCount = todos.filter((todo) => !todo.completed).length

  const addTodo = () => {
    const trimmed = text.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }

    setTodos((current) => [
      {
        id: Date.now(),
        text: trimmed,
        completed: false,
      },
      ...current,
    ])
    setText('')
    inputRef.current?.focus()
  }

  const toggleTodo = (id) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  const deleteTodo = (id) => {
    setTodos((current) => current.filter((todo) => todo.id !== id))
  }

  const startEdit = (todo) => {
    setEditingId(todo.id)
    setEditingText(todo.text)
  }

  const saveEdit = (id) => {
    const trimmed = editingText.trim()
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id
          ? { ...todo, text: trimmed || todo.text }
          : todo,
      ),
    )
    setEditingId(null)
    setEditingText('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addTodo()
    }
  }

  return (
    <>
      <nav className="navbar" id="navbar">
        <div className="nav-container">
          <a className="nav-brand" href="#">
            <div className="logo-mark">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="36" height="36" rx="10" fill="url(#logoGrad)" />
                <path d="M10 18.5L15.5 24L26 13" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="26" cy="11" r="3" fill="#4cde9a" opacity="0.9" />
                <defs>
                  <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#7c6dfa" />
                    <stop offset="100%" stopColor="#5546d6" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="logo-text-wrap">
              <span className="logo-name">Do<span className="logo-accent">It</span></span>
              <span className="logo-tagline">Task Manager</span>
            </div>
          </a>
          <ul className="nav-links" id="navLinks">
            <li><a href="#" className="nav-link active"><i className="fa-solid fa-house" /><span>Home</span></a></li>
            <li><a href="#" className="nav-link"><i className="fa-solid fa-chart-line" /><span>Progress</span></a></li>
            <li><a href="#" className="nav-link"><i className="fa-solid fa-bookmark" /><span>Saved</span></a></li>
            <li><a href="#" className="nav-link"><i className="fa-solid fa-gear" /><span>Settings</span></a></li>
          </ul>
          <div className="nav-right">
            <button className="nav-icon-btn" title="Search"><i className="fa-solid fa-magnifying-glass" /></button>
            <button className="nav-icon-btn" title="Notifications">
              <i className="fa-solid fa-bell" />
              <span className="notif-dot" />
            </button>
            <div className="nav-avatar" title="Profile"><span>A</span></div>
          </div>
        </div>
      </nav>

      <div className="page-body">
        <div className="app-wrapper">
          <header className="app-header">
            <div className="header-inner">
              <h1 className="header-title">My Tasks</h1>
              <p className="header-sub">Stay focused. Get things done.</p>
            </div>
          </header>

          <main className="main-card">
            <section className="form-section">
              <h2 className="section-title">Add a Task</h2>
              <div className="form-row">
                <div className="input-wrapper">
                  <i className="fa-solid fa-pen-to-square input-icon" />
                  <input
                    ref={inputRef}
                    type="text"
                    id="todoInput"
                    className="todo-input"
                    placeholder="What needs to be done?"
                    autoComplete="off"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
                <button className="add-btn" id="addBtn" type="button" onClick={addTodo}>
                  <i className="fa-solid fa-plus" /><span>Add</span>
                </button>
              </div>
              <p className="input-hint">Press <kbd>Enter</kbd> or click Add</p>
            </section>

            <div className="divider" />

            <div className="stats-bar">
              <span className="stat"><i className="fa-solid fa-circle-check" /> <span id="doneCount">{doneCount}</span> Done</span>
              <span className="stat"><i className="fa-solid fa-hourglass-half" /> <span id="pendingCount">{pendingCount}</span> Pending</span>
              <span className="stat"><i className="fa-solid fa-layer-group" /> <span id="totalCount">{todos.length}</span> Total</span>
            </div>

            <div className="filter-tabs">
              {filters.map((item) => (
                <button
                  key={item.key}
                  className={`tab ${filter === item.key ? 'active' : ''}`}
                  type="button"
                  onClick={() => setFilter(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <section className="list-section">
              <ul className="todo-list" id="todoList">
                {filteredTodos.map((todo) => (
                  <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`} data-id={todo.id}>
                    <input
                      type="checkbox"
                      className="todo-checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                      aria-label="Mark complete"
                    />
                    {editingId === todo.id ? (
                      <input
                        className="todo-text todo-edit-input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={() => saveEdit(todo.id)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            saveEdit(todo.id)
                          }
                          if (event.key === 'Escape') {
                            setEditingId(null)
                          }
                        }}
                        autoFocus
                      />
                    ) : (
                      <span className="todo-text">{todo.text}</span>
                    )}
                    <div className="todo-actions">
                      <button className="action-btn edit-btn" type="button" title="Edit task" onClick={() => startEdit(todo)}>
                        <i className="fa-solid fa-pencil" />
                      </button>
                      <button className="action-btn delete-btn" type="button" title="Delete task" onClick={() => deleteTodo(todo.id)}>
                        <i className="fa-solid fa-trash" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              {filteredTodos.length === 0 && (
                <div className="empty-state" id="emptyState">
                  <i className="fa-solid fa-mug-hot" />
                  <p>Nothing here yet — add your first task!</p>
                </div>
              )}
            </section>
          </main>
        </div>
      </div>

      <footer className="site-footer">
        <div className="footer-wave">
          <svg viewBox="0 0 1440 70" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 44.5C79.1111 21.6667 213.5 0 360 0C506.5 0 618 21.6667 760 21.6667C902 21.6667 986 0 1120 0C1254 0 1324.5 27.5 1440 49V70H0V44.5Z" fill="#16161f" />
          </svg>
        </div>

        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <a className="footer-logo" href="#">
                <div className="logo-mark" aria-hidden="true">
                  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="36" height="36" rx="10" fill="url(#footerGrad)" />
                    <path d="M10 18.5L15.5 24L26 13" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <defs>
                      <linearGradient id="footerGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#7c6dfa" />
                        <stop offset="100%" stopColor="#5546d6" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <span className="footer-logo-name">Do<span className="logo-accent">It</span></span>
              </a>
              <p className="footer-desc">A clean task manager built to help you keep focus, stay organized, and enjoy the flow.</p>
              <div className="footer-socials">
                <a href="#" className="social-btn" aria-label="Twitter"><i className="fa-brands fa-twitter" /></a>
                <a href="#" className="social-btn" aria-label="Dribbble"><i className="fa-brands fa-dribbble" /></a>
                <a href="#" className="social-btn" aria-label="Github"><i className="fa-brands fa-github" /></a>
              </div>
            </div>

            <div className="footer-col">
              <h3 className="footer-heading"><i className="fa-solid fa-link" /> Quick links</h3>
              <div className="footer-links">
                <a href="#">Home</a>
                <a href="#">Progress</a>
                <a href="#">Saved</a>
                <a href="#">Settings</a>
              </div>
            </div>

            <div className="footer-col">
              <h3 className="footer-heading"><i className="fa-solid fa-circle-check" /> Resources</h3>
              <div className="footer-links">
                <a href="#">Task tips</a>
                <a href="#">Productivity</a>
                <a href="#">FAQ</a>
              </div>
            </div>

            <div className="footer-col">
              <h3 className="footer-heading"><i className="fa-solid fa-heart" /> Built with</h3>
              <div className="footer-links">
                <a href="#">React</a>
                <a href="#">Vite</a>
                <a href="#">CSS</a>
              </div>
            </div>
          </div>

          <div className="footer-divider" />

          <div className="footer-bottom">
            <p className="footer-copy">Made with <span className="footer-heart">♥</span> for your daily workflow.</p>
            <div className="footer-stack">
              <span>React</span>
              <span>Vite</span>
              <span>CSS</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
