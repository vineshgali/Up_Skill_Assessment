const express = require('express');
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// =====================================================
// GET ALL ADDRESSES FOR A CONTACT
// =====================================================
router.get('/contact/:contactId', async (req, res) => {
  try {
    const userId = req.user.userId;
    const contactId = req.params.contactId;

    // Verify contact belongs to user
    const [contacts] = await db.execute(
      'SELECT id FROM users_contact WHERE id = ? AND user_id = ?',
      [contactId, userId]
    );

    if (contacts.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Get addresses
    const [addresses] = await db.execute(
      'SELECT * FROM contact_address WHERE contact_id = ? ORDER BY created_at DESC',
      [contactId]
    );

    res.json({ addresses });
  } catch (error) {
    console.error('Get addresses error:', error);
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

// =====================================================
// CREATE ADDRESS FOR CONTACT
// =====================================================
router.post('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { contactId, addressLine1, addressLine2, city, state, pincode, country } = req.body;

    // Validation
    if (!contactId || !addressLine1 || !city || !state || !pincode || !country) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // Verify contact belongs to user
    const [contacts] = await db.execute(
      'SELECT id FROM users_contact WHERE id = ? AND user_id = ?',
      [contactId, userId]
    );

    if (contacts.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Insert address
    const [result] = await db.execute(
      'INSERT INTO contact_address (contact_id, address_line1, address_line2, city, state, pincode, country, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [contactId, addressLine1, addressLine2, city, state, pincode, country, userId]
    );

    res.status(201).json({
      message: 'Address created successfully',
      addressId: result.insertId
    });
  } catch (error) {
    console.error('Create address error:', error);
    res.status(500).json({ error: 'Failed to create address' });
  }
});

// =====================================================
// UPDATE ADDRESS
// =====================================================
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const addressId = req.params.id;
    const { addressLine1, addressLine2, city, state, pincode, country } = req.body;

    // Verify address belongs to user's contact
    const [addresses] = await db.execute(
      `SELECT ca.id FROM contact_address ca
       JOIN users_contact uc ON ca.contact_id = uc.id
       WHERE ca.id = ? AND uc.user_id = ?`,
      [addressId, userId]
    );

    if (addresses.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    // Update address
    await db.execute(
      'UPDATE contact_address SET address_line1 = ?, address_line2 = ?, city = ?, state = ?, pincode = ?, country = ?, updated_by = ? WHERE id = ?',
      [addressLine1, addressLine2, city, state, pincode, country, userId, addressId]
    );

    res.json({ message: 'Address updated successfully' });
  } catch (error) {
    console.error('Update address error:', error);
    res.status(500).json({ error: 'Failed to update address' });
  }
});

// =====================================================
// DELETE ADDRESS
// =====================================================
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const addressId = req.params.id;

    // Verify address belongs to user's contact
    const [addresses] = await db.execute(
      `SELECT ca.id FROM contact_address ca
       JOIN users_contact uc ON ca.contact_id = uc.id
       WHERE ca.id = ? AND uc.user_id = ?`,
      [addressId, userId]
    );

    if (addresses.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    await db.execute('DELETE FROM contact_address WHERE id = ?', [addressId]);

    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

module.exports = router;