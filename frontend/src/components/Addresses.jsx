import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { addressesAPI, contactsAPI, getToken } from '../utils/api'
import '../styles/Contacts.css'

export default function Addresses() {
  const navigate = useNavigate()
  const { contactId } = useParams()
  const [contact, setContact] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [formData, setFormData] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login')
      return
    }
    fetchData()
  }, [navigate, contactId])

  const fetchData = async () => {
    try {
      const [contactData, addressesData] = await Promise.all([
        contactsAPI.getById(contactId),
        addressesAPI.getByContactId(contactId),
      ])
      setContact(contactData.contact)
      setAddresses(addressesData.addresses)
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
      const addressData = { ...formData, contactId: parseInt(contactId) }
      
      if (editingAddress) {
        await addressesAPI.update(editingAddress.id, addressData)
        setEditingAddress(null)
      } else {
        await addressesAPI.create(addressData)
      }
      
      setShowForm(false)
      setFormData({
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        country: '',
      })
      fetchData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = (address) => {
    setEditingAddress(address)
    setFormData({
      addressLine1: address.address_line1,
      addressLine2: address.address_line2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this address?')) {
      try {
        await addressesAPI.delete(id)
        fetchData()
      } catch (err) {
        setError(err.message)
      }
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingAddress(null)
    setFormData({
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: '',
    })
    setError('')
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="contacts-container">
      <header className="contacts-header">
        <div>
          <h1>Addresses</h1>
          {contact && (
            <p className="subtitle">
              Contact: {contact.contact_number} ({contact.contact_email})
            </p>
          )}
        </div>
        <button onClick={() => navigate('/contacts')} className="back-btn">
          Back to Contacts
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <button
        onClick={() => {
          setShowForm(!showForm)
          setEditingAddress(null)
          setFormData({
            addressLine1: '',
            addressLine2: '',
            city: '',
            state: '',
            pincode: '',
            country: '',
          })
        }}
        className="add-btn"
      >
        {showForm ? 'Cancel' : '+ Add Address'}
      </button>

      {showForm && (
        <div className="form-card">
          <h3>{editingAddress ? 'Edit Address' : 'New Address'}</h3>
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label htmlFor="addressLine1">Address Line 1 *</label>
              <input
                type="text"
                id="addressLine1"
                name="addressLine1"
                value={formData.addressLine1}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Street address"
              />
            </div>

            <div className="form-group">
              <label htmlFor="addressLine2">Address Line 2</label>
              <input
                type="text"
                id="addressLine2"
                name="addressLine2"
                value={formData.addressLine2}
                onChange={handleChange}
                className="form-input"
                placeholder="Apartment, suite, etc. (optional)"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City *</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="City"
                />
              </div>

              <div className="form-group">
                <label htmlFor="state">State *</label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="State"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="pincode">Pincode *</label>
                <input
                  type="text"
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Pincode"
                />
              </div>

              <div className="form-group">
                <label htmlFor="country">Country *</label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Country"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn">
                {editingAddress ? 'Update Address' : 'Create Address'}
              </button>
              <button type="button" onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="contacts-grid">
        {addresses.map((address) => (
          <div key={address.id} className="contact-card">
            <div className="address-content">
              <p className="address-line">{address.address_line1}</p>
              {address.address_line2 && (
                <p className="address-line">{address.address_line2}</p>
              )}
              <p className="address-line">
                {address.city}, {address.state} {address.pincode}
              </p>
              <p className="address-line">{address.country}</p>
            </div>
            <div className="contact-meta">
              <small>Created: {new Date(address.created_at).toLocaleDateString()}</small>
            </div>
            <div className="contact-actions">
              <button onClick={() => handleEdit(address)} className="edit-btn">
                ✏️ Edit
              </button>
              <button onClick={() => handleDelete(address.id)} className="delete-btn">
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {addresses.length === 0 && !showForm && (
        <p className="empty-message">No addresses found. Add the first address!</p>
      )}
    </div>
  )
}