import { useCallback, useEffect, useRef, useState } from 'react'
import api from './services/api'
import './App.css'

const statuses = ['To Do', 'In Progress', 'Completed']
const priorities = ['Low', 'Medium', 'High']
const blank = () => ({ title: '', description: '', status: 'To Do', priority: 'Medium', dueDate: '', assigneeEmail: '' })
const readSession = () => {
  try {
    const session = JSON.parse(sessionStorage.getItem('taskflow') || 'null')
    return session?.token && session?.user?.id && session?.user?.name ? session : null
  } catch {
    return null
  }
}
const errorText = e => e.response?.data?.message || 'Request failed. Check the API connection.'
const dateLabel = d => d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : 'No due date'
const symbol = { 'To Do': '○', 'In Progress': '◐', Completed: '✓' }

export default function App() {
  const [session, setSession] = useState(readSession)
  const [mode, setMode] = useState('login')
  const [credentials, setCredentials] = useState({ name: '', email: '', password: '' })
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)
  const [modal, setModal] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [scope, setScope] = useState('All')
  const [error, setError] = useState('')
  const [taskError, setTaskError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(Boolean(session))
  const dialogRef = useRef(null)
  const modalOpenerRef = useRef(null)

  const logout = useCallback((message = '') => {
    sessionStorage.removeItem('taskflow')
    setSession(null)
    setTasks([])
    setModal(false)
    setError(message)
    setTaskError('')
    setNotice('')
    setSearch('')
    setFilter('All')
    setScope('All')
  }, [])

  const reloadTasks = useCallback(async () => {
    setLoading(true)
    setTaskError('')
    try {
      const response = await api.get('/tasks')
      setTasks(response.data.data)
    } catch (requestError) {
      setTaskError(errorText(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!session) return
    let active = true
    api.get('/tasks').then(response => {
      if (active) setTasks(response.data.data)
    }).catch(requestError => {
      if (active) setTaskError(errorText(requestError))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [session])

  useEffect(() => {
    const handleExpiredSession = () => logout('Your session expired. Please sign in again.')
    window.addEventListener('taskflow:session-expired', handleExpiredSession)
    return () => window.removeEventListener('taskflow:session-expired', handleExpiredSession)
  }, [logout])

  useEffect(() => {
    if (!modal) return
    const dialog = dialogRef.current
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const getFocusable = () => [...(dialog?.querySelectorAll(focusableSelector) || [])]
    getFocusable()[0]?.focus()

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setModal(false)
        return
      }

      if (event.key !== 'Tab') return
      const focusable = getFocusable()
      if (!focusable.length) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (modalOpenerRef.current?.isConnected) modalOpenerRef.current.focus()
      modalOpenerRef.current = null
    }
  }, [modal])

  async function authenticate(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (mode === 'register') {
        await api.post('/auth/register', credentials)
        setMode('login')
        setNotice('Account created. Sign in to continue.')
        setCredentials(current => ({ ...current, password: '' }))
      } else {
        const response = await api.post('/auth/login', credentials)
        sessionStorage.setItem('taskflow', JSON.stringify(response.data))
        setLoading(true)
        setTaskError('')
        setSession(response.data)
        setCredentials({ name: '', email: '', password: '' })
      }
    } catch (requestError) {
      setError(errorText(requestError))
    } finally {
      setBusy(false)
    }
  }

  function openCreate(event) {
    modalOpenerRef.current = event.currentTarget
    setEditing(null)
    setForm(blank())
    setError('')
    setModal(true)
  }

  function edit(task, event) {
    modalOpenerRef.current = event.currentTarget
    setEditing(task._id)
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate?.slice(0, 10) || '',
      assigneeEmail: task.assignee?.email || ''
    })
    setError('')
    setModal(true)
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (!form.title.trim()) {
        setError('Title is required')
        return
      }
      const payload = { ...form, title: form.title.trim(), dueDate: form.dueDate || null }
      if (editing) await api.put('/tasks/' + editing, payload)
      else await api.post('/tasks', payload)
      setModal(false)
      setNotice('Task saved.')
      await reloadTasks()
    } catch (requestError) {
      setError(errorText(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function remove(task) {
    if (!window.confirm('Delete this task?')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api.delete('/tasks/' + task._id)
      setNotice('Task deleted.')
      await reloadTasks()
    } catch (requestError) {
      setError(errorText(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(task, status) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api.put('/tasks/' + task._id, { status })
      setNotice('Status updated.')
      await reloadTasks()
    } catch (requestError) {
      setError(errorText(requestError))
    } finally {
      setBusy(false)
    }
  }

  const field = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const visible = tasks.filter(task =>
    (filter === 'All' || task.status === filter) &&
    (scope === 'All' || task.assignee?._id === session?.user.id) &&
    (task.title + ' ' + (task.description || '')).toLowerCase().includes(search.toLowerCase())
  )

  return <div className="app">
    <header className="topbar">
      <div className="brand">
        <span className="logo" aria-hidden="true">✓</span>
        <div><strong>TaskFlow</strong><small>WORKSPACE</small></div>
      </div>
      {session && <div className="account">
        <span className="avatar" aria-hidden="true">{session.user.name[0]?.toUpperCase()}</span>
        <span>{session.user.name}</span>
        <button className="ghost" onClick={() => logout()}>Sign out</button>
      </div>}
    </header>

    {!session ? <main className="auth-wrap">
      <section className="auth-card">
        <div className="eyebrow">TASKFLOW WORKSPACE</div>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p className="muted">Organize work and keep your team moving.</p>
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="notice" role="status">{notice}</p>}
        <form onSubmit={authenticate}>
          {mode === 'register' && <label>Name
            <input required maxLength={100} autoComplete="name" value={credentials.name} onChange={event => setCredentials({ ...credentials, name: event.target.value })} />
          </label>}
          <label>Email
            <input type="email" required autoComplete="email" value={credentials.email} onChange={event => setCredentials({ ...credentials, email: event.target.value })} />
          </label>
          <label>Password
            <input type="password" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={credentials.password} onChange={event => setCredentials({ ...credentials, password: event.target.value })} />
          </label>
          <button className="primary wide" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Register'}</button>
        </form>
        <button className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setNotice('') }}>
          {mode === 'login' ? 'Create an account' : 'Already registered? Sign in'}
        </button>
      </section>
    </main> : <main className="workspace">
      <div className="heading">
        <div>
          <div className="eyebrow">WORKSPACE / OVERVIEW</div>
          <h1>Task dashboard</h1>
          <p className="muted">Plan, assign and track your work in one place.</p>
        </div>
        <button className="primary" onClick={openCreate}>＋ New task</button>
      </div>
      {error && !modal && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status" aria-live="polite">{notice}</p>}
      <div className="stats" aria-label="Task counts">
        {['All', ...statuses].map((status, index) => <button
          key={status}
          className={'stat stat' + index}
          aria-pressed={filter === status}
          onClick={() => setFilter(status)}
        >
          <span>{status === 'All' ? 'Total tasks' : status}</span>
          <strong>{status === 'All' ? tasks.length : tasks.filter(task => task.status === status).length}</strong>
          <small>{filter === status ? 'Showing tasks' : 'View tasks →'}</small>
        </button>)}
      </div>

      <section className="board-section" aria-labelledby="board-title">
        <div className="board-head">
          <div><h2 id="board-title">Task board</h2><p className="muted">Your created and assigned tasks</p></div>
          <div className="filters">
            <input aria-label="Search tasks" placeholder="Search tasks…" value={search} onChange={event => setSearch(event.target.value)} />
            <select aria-label="Filter status" value={filter} onChange={event => setFilter(event.target.value)}>
              {['All', ...statuses].map(status => <option key={status} value={status}>{status === 'All' ? 'All statuses' : status}</option>)}
            </select>
            <select aria-label="Filter assignment" value={scope} onChange={event => setScope(event.target.value)}>
              <option value="All">All tasks</option><option value="Mine">Assigned to me</option>
            </select>
          </div>
        </div>

        {loading ? <div className="state-card" role="status" aria-live="polite">
          <span className="state-spinner" aria-hidden="true" />
          <p>Loading your tasks…</p>
        </div> : taskError ? <div className="state-card state-error" role="alert">
          <h3>Tasks couldn’t be loaded</h3>
          <p>{taskError}</p>
          <button className="secondary" onClick={reloadTasks}>Try again</button>
        </div> : tasks.length === 0 ? <div className="state-card">
          <h3>Your board is ready</h3>
          <p>Create a task to start organizing your work.</p>
          <button className="primary" onClick={openCreate}>＋ Create your first task</button>
        </div> : visible.length === 0 ? <div className="state-card">
          <h3>No matching tasks</h3>
          <p>Try changing your search or filters.</p>
          <button className="secondary" onClick={() => { setSearch(''); setFilter('All'); setScope('All') }}>Clear filters</button>
        </div> : <div className="board-scroll" role="region" aria-label="Task board by status" tabIndex={0}>
          <div className="board">
            {statuses.filter(status => filter === 'All' || filter === status).map(status => {
              const laneTasks = visible.filter(task => task.status === status)
              return <section className="lane" key={status} aria-labelledby={`lane-${statuses.indexOf(status)}`}>
                <div className="lane-head">
                  <span className={`dot dot-${statuses.indexOf(status)}`} aria-hidden="true" />
                  <h3 id={`lane-${statuses.indexOf(status)}`}>{status}</h3>
                  <span className="count" aria-label={`${laneTasks.length} tasks`}>{laneTasks.length}</span>
                </div>
                <div className="lane-tasks">
                  {laneTasks.map(task => <article className="task" key={task._id}>
                    <div className="task-top">
                      <span className={`pill ${task.priority.toLowerCase()}`}>{task.priority} priority</span>
                      <span className="status-icon" aria-hidden="true">{symbol[status]}</span>
                    </div>
                    <h4>{task.title}</h4>
                    {task.description && <p className="desc">{task.description}</p>}
                    <div className="task-meta">
                      <span className="task-due"><span aria-hidden="true">◷</span>{dateLabel(task.dueDate)}</span>
                      <span className="assignee">
                        <span className="assignee-avatar" aria-hidden="true">{task.assignee?.name?.[0]?.toUpperCase() || '—'}</span>
                        <span className="assignee-name">{task.assignee?.name || 'Unassigned'}</span>
                      </span>
                    </div>
                    <div className="task-actions">
                      {String(task.owner) === session.user.id && <>
                        <button disabled={busy} onClick={event => edit(task, event)}>Edit</button>
                        <button disabled={busy} className="delete" onClick={() => remove(task)}>Delete</button>
                      </>}
                      <select aria-label={`Change status of ${task.title}`} disabled={busy} value={task.status} onChange={event => changeStatus(task, event.target.value)}>
                        {statuses.map(option => <option key={option}>{option}</option>)}
                      </select>
                    </div>
                  </article>)}
                  {laneTasks.length === 0 && <p className="empty">No tasks in this status.</p>}
                </div>
              </section>
            })}
          </div>
        </div>}
      </section>
    </main>}

    {modal && <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) setModal(false) }}>
      <section className="modal" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">
        <div className="modal-head">
          <div>
            <h2 id="modal-title">{editing ? 'Edit task' : 'Create a task'}</h2>
            <p id="modal-description" className="muted">Add details and choose who should work on this task.</p>
          </div>
          <button className="close" aria-label="Close dialog" onClick={() => setModal(false)}>×</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <form onSubmit={save}>
          <label>Title
            <input required maxLength={150} value={form.title} onChange={event => field('title', event.target.value)} placeholder="What needs to be done?" />
            <span className="form-hint">{form.title.length}/150 characters</span>
          </label>
          <label>Description
            <textarea maxLength={2000} value={form.description} onChange={event => field('description', event.target.value)} placeholder="Add task details" />
            <span className="form-hint">{form.description.length}/2000 characters</span>
          </label>
          <div className="form-row">
            <label>Status
              <select value={form.status} onChange={event => field('status', event.target.value)}>
                {statuses.map(status => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>Priority
              <select value={form.priority} onChange={event => field('priority', event.target.value)}>
                {priorities.map(priority => <option key={priority}>{priority}</option>)}
              </select>
            </label>
          </div>
          <label>Due date<input type="date" value={form.dueDate} onChange={event => field('dueDate', event.target.value)} /></label>
          <label>Assign to (registered email, optional)
            <input type="email" value={form.assigneeEmail} onChange={event => field('assigneeEmail', event.target.value)} placeholder="teammate@example.com" />
            <span className="form-hint">Leave blank to make this task unassigned.</span>
          </label>
          <div className="modal-actions">
            <button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create task'}</button>
          </div>
        </form>
      </section>
    </div>}
  </div>
}
