import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI, getToken } from '../utils/api'
import '../styles/Dashboard.css'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Check authentication
    const token = getToken()
    if (!token) {
      navigate('/login')
      return
    }

    // Get user from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }

    // Auto-logout after 15 minutes - check every minute
    const checkTokenExpiry = setInterval(() => {
      const timestamp = localStorage.getItem('tokenTimestamp')
      if (timestamp) {
        const elapsed = Date.now() - parseInt(timestamp)
        if (elapsed > 15 * 60 * 1000) {
          alert('Session expired. Please login again.')
          authAPI.logout()
        }
      }
    }, 60000) // Check every minute

    return () => clearInterval(checkTokenExpiry)
  }, [navigate])

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      authAPI.logout()
    }
  }

  if (!user) return <div className="loading">Loading...</div>

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        <div className="dashboard-welcome">
          <h2>Welcome, {user.fullName}!</h2>
          <p>Email: {user.email}</p>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card" onClick={() => navigate('/contacts')}>
            <div className="card-icon">👥</div>
            <h3>Contacts</h3>
            <p>Manage your contacts and addresses</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate('/tasks')}>
            <div className="card-icon">✓</div>
            <h3>Tasks</h3>
            <p>View and manage your tasks</p>
          </div>
        </div>
      </div>
    </div>
  )
}