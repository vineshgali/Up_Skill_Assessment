import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import Contacts from './components/Contacts'
import Addresses from './components/Addresses'
import Tasks from './components/Tasks'
import './App.css'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('authToken')
  
  if (!token) {
    return <Navigate to="/login" replace />
  }
  
  // Check token expiry
  const timestamp = localStorage.getItem('tokenTimestamp')
  if (timestamp) {
    const elapsed = Date.now() - parseInt(timestamp)
    const fifteenMinutes = 15 * 60 * 1000
    
    if (elapsed > fifteenMinutes) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('tokenTimestamp')
      localStorage.removeItem('user')
      return <Navigate to="/login" replace />
    }
  }
  
  return children
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/contacts"
          element={
            <ProtectedRoute>
              <Contacts />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/addresses/:contactId"
          element={
            <ProtectedRoute>
              <Addresses />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />
        
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  )
}

export default App