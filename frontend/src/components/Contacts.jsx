import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { contactsAPI, getToken } from '../utils/api'
import '../styles/Contacts.css'

export default function Contacts() {
  const navigate = useNavigate()
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingContact, setEditingContact] = useState(null)
  const [formData, setFormData] = useState({
    contactNumber: '',
    contactEmail: '',
    note: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login')
      return
    }
    fetchContacts()
  }, [navigate])

  const fetchContacts = async () => {
    try {
      const data = await contactsAPI.getAll()
      setContacts(data.contacts)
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
      if (editingContact) {
        await contactsAPI.update(editingContact.id, formData)
        setEditingContact(null)
      } else {
        await contactsAPI.create(formData)
      }
      setShowForm(false)
      setFormData({ contactNumber: '', contactEmail: '', note: '' })
      fetchContacts()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (contact) => {
    setEditingContact(contact)
    setFormData({
      contactNumber: contact.contact_number,
      contactEmail: contact.contact_email,
      note: contact.note || '',
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this contact?')) {
      try {
        await contactsAPI.delete(id)
        fetchContacts()
      } catch (err) {
        setError(err.message)
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingContact(null)
    setFormData({ contactNumber: '', contactEmail: '', note: '' })
    setError('')
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="contacts-container">
      <header className="contacts-header">
        <h1>Contacts</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          Back to Dashboard
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <button
        onClick={() => {
          setShowForm(!showForm)
          setEditingContact(null)
          setFormData({ contactNumber: '', contactEmail: '', note: '' })
        }}
        className="add-btn"
      >
        {showForm ? 'Cancel' : '+ Add Contact'}
      </button>

      {showForm && (
        <div className="form-card">
          <h3>{editingContact ? 'Edit Contact' : 'New Contact'}</h3>
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label htmlFor="contactNumber">Contact Number *</label>
              <input
                type="text"
                id="contactNumber"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Enter contact number"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contactEmail">Contact Email *</label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Enter contact email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="note">Note</label>
              <textarea
                id="note"
                name="note"
                value={formData.note}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Add a note (optional)"
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingContact ? 'Update Contact' : 'Create Contact'}
              </button>
              <button type="button" onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="contacts-grid">
        {contacts.map((contact) => (
          <div key={contact.id} className="contact-card">
            <div className="contact-header">
              <h3>{contact.contact_number}</h3>
            </div>
            <p className="contact-email">{contact.contact_email}</p>
            {contact.note && <p className="contact-note">Note: {contact.note}</p>}
            <div className="contact-meta">
              <small>Created: {new Date(contact.created_at).toLocaleDateString()}</small>
            </div>
            <div className="contact-actions">
              <button
                onClick={() => navigate(`/addresses/${contact.id}`)}
                className="address-btn"
              >
                📍 Addresses
              </button>
              <button onClick={() => handleEdit(contact)} className="edit-btn">
                ✏️ Edit
              </button>
              <button onClick={() => handleDelete(contact.id)} className="delete-btn">
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {contacts.length === 0 && !showForm && (
        <p className="empty-message">No contacts found. Add your first contact!</p>
      )}
    </div>
  )
}