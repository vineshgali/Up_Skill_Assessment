const express = require('express');
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// =====================================================
// GET ALL CONTACTS FOR LOGGED-IN USER
// =====================================================
router.get('/', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [contacts] = await db.execute(
      'SELECT * FROM users_contact WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    res.json({ contacts });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// =====================================================
// GET SINGLE CONTACT
// =====================================================
router.get('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const contactId = req.params.id;

    const [contacts] = await db.execute(
      'SELECT * FROM users_contact WHERE id = ? AND user_id = ?',
      [contactId, userId]
    );

    if (contacts.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    res.json({ contact: contacts[0] });
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ error: 'Failed to fetch contact' });
  }
});

// =====================================================
// CREATE NEW CONTACT
// =====================================================
router.post('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { contactNumber, contactEmail, note } = req.body;

    // Validation
    if (!contactNumber || !contactEmail) {
      return res.status(400).json({ error: 'Contact number and email are required' });
    }

    // Check for duplicate contact number for this user
    const [existing] = await db.execute(
      'SELECT id FROM users_contact WHERE user_id = ? AND contact_number = ?',
      [userId, contactNumber]
    );

    if (existing.length > 0) {
      return res.status(409).json({ error: 'Contact number already exists for this user' });
    }

    // Insert contact
    const [result] = await db.execute(
      'INSERT INTO users_contact (user_id, contact_number, contact_email, note, created_by) VALUES (?, ?, ?, ?, ?)',
      [userId, contactNumber, contactEmail, note || null, userId]
    );

    res.status(201).json({
      message: 'Contact created successfully',
      contactId: result.insertId
    });
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ error: 'Failed to create contact' });
  }
});

// =====================================================
// UPDATE CONTACT
// =====================================================
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const contactId = req.params.id;
    const { contactNumber, contactEmail, note } = req.body;

    // Verify ownership
    const [contacts] = await db.execute(
      'SELECT id FROM users_contact WHERE id = ? AND user_id = ?',
      [contactId, userId]
    );

    if (contacts.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Update contact
    await db.execute(
      'UPDATE users_contact SET contact_number = ?, contact_email = ?, note = ?, updated_by = ? WHERE id = ?',
      [contactNumber, contactEmail, note, userId, contactId]
    );

    res.json({ message: 'Contact updated successfully' });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Failed to update contact' });
  }
});

// =====================================================
// DELETE CONTACT
// =====================================================
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const contactId = req.params.id;

    // Verify ownership
    const [contacts] = await db.execute(
      'SELECT id FROM users_contact WHERE id = ? AND user_id = ?',
      [contactId, userId]
    );

    if (contacts.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Delete contact (cascade will delete addresses)
    await db.execute('DELETE FROM users_contact WHERE id = ?', [contactId]);

    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Failed to delete contact' });
  }
});

module.exports = router;