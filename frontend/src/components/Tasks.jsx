import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { tasksAPI, contactsAPI, getToken } from '../utils/api'
import '../styles/Tasks.css'

export default function Tasks() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    dueDate: '',
    contactId: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login')
      return
    }
    fetchData()
  }, [navigate])

  const fetchData = async () => {
    try {
      const [tasksData, contactsData] = await Promise.all([
        tasksAPI.getAll(),
        contactsAPI.getAll(),
      ])
      setTasks(tasksData.tasks)
      setContacts(contactsData.contacts)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const taskData = {
        ...formData,
        contactId: formData.contactId ? parseInt(formData.contactId) : null,
      }

      if (editingTask) {
        await tasksAPI.update(editingTask.id, taskData)
        setEditingTask(null)
      } else {
        await tasksAPI.create(taskData)
      }

      setShowForm(false)
      setFormData({
        title: '',
        description: '',
        status: 'pending',
        dueDate: '',
        contactId: '',
      })
      fetchData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      dueDate: task.due_date || '',
      contactId: task.contact_id || '',
    })
    setShowForm(true)
  }

  const handleStatusChange = async (taskId, newStatus) => {
  try {
    const task = tasks.find((t) => t.id === taskId)
    
    // Pass all required fields to the update API
    await tasksAPI.update(taskId, {
      title: task.title,
      description: task.description || '',
      status: newStatus,
      dueDate: task.due_date || null,
      contactId: task.contact_id || null,
    })
    
    // Refresh tasks to show updated status
    fetchData()
  } catch (err) {
    setError(err.message)
  }
}

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.delete(id)
        fetchData()
      } catch (err) {
        setError(err.message)
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingTask(null)
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      dueDate: '',
      contactId: '',
    })
    setError('')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'status-completed'
      case 'in_progress':
        return 'status-progress'
      default:
        return 'status-pending'
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="tasks-container">
      <header className="tasks-header">
        <h1>Tasks</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <button
        onClick={() => {
          setShowForm(!showForm)
          setEditingTask(null)
          setFormData({
            title: '',
            description: '',
            status: 'pending',
            dueDate: '',
            contactId: '',
          })
        }}
        className="add-btn"
      >
        {showForm ? 'Cancel' : '+ Add Task'}
      </button>

      {showForm && (
        <div className="form-card">
          <h3>{editingTask ? 'Edit Task' : 'New Task'}</h3>
          <form onSubmit={handleSubmit} className="task-form">
            <div className="form-group">
              <label htmlFor="title">Task Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Enter task title"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Enter task description (optional)"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="dueDate">Due Date</label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="contactId">Related Contact (Optional)</label>
              <select
                id="contactId"
                name="contactId"
                value={formData.contactId}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">No Contact</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.contact_number} - {c.contact_email}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingTask ? 'Update Task' : 'Create Task'}
              </button>
              <button type="button" onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="task-list">
        {tasks.map((task) => (
          <div key={task.id} className="task-card">
            <div className="task-header">
              <h3>{task.title}</h3>
              <span className={`task-status ${getStatusColor(task.status)}`}>
                {task.status.replace('_', ' ')}
              </span>
            </div>

            {task.description && <p className="task-description">{task.description}</p>}

            {task.contact_number && (
              <p className="task-contact">
                📞 Contact: {task.contact_number}
              </p>
            )}

            {task.due_date && (
              <p className="task-due-date">
                📅 Due: {new Date(task.due_date).toLocaleDateString()}
              </p>
            )}

            <div className="task-meta">
              <small>Created: {new Date(task.created_at).toLocaleDateString()}</small>
            </div>

            <div className="task-actions">
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                className="status-select"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button onClick={() => handleEdit(task)} className="edit-btn">
                ✏️ Edit
              </button>
              <button onClick={() => handleDelete(task.id)} className="delete-btn">
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && !showForm && (
        <p className="empty-message">No tasks found. Add your first task!</p>
      )}
    </div>
  )
}