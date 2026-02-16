const express = require('express');
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// =====================================================
// HELPER FUNCTION: Format date to MySQL format
// =====================================================
const formatDateForMySQL = (dateString) => {
  if (!dateString) return null;
  
  // If it's already in YYYY-MM-DD format, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }
  
  // Convert ISO date to YYYY-MM-DD
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return null; // Invalid date
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

// =====================================================
// GET ALL TASKS FOR USER
// =====================================================
router.get('/', async (req, res) => {
  try {
    const userId = req.user.userId;

    const [tasks] = await db.execute(
      `SELECT ut.*, uc.contact_number, uc.contact_email 
       FROM users_task ut
       LEFT JOIN users_contact uc ON ut.contact_id = uc.id
       WHERE ut.user_id = ?
       ORDER BY ut.due_date ASC, ut.created_at DESC`,
      [userId]
    );

    res.json({ tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// =====================================================
// CREATE TASK
// =====================================================
router.post('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { contactId, title, description, status, dueDate } = req.body;

    // Validation
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // If contactId provided, verify it belongs to user
    if (contactId) {
      const [contacts] = await db.execute(
        'SELECT id FROM users_contact WHERE id = ? AND user_id = ?',
        [contactId, userId]
      );

      if (contacts.length === 0) {
        return res.status(400).json({ error: 'Contact must belong to user' });
      }
    }

    // Format date for MySQL
    const formattedDueDate = formatDateForMySQL(dueDate);

    // Insert task
    const [result] = await db.execute(
      'INSERT INTO users_task (user_id, contact_id, title, description, status, due_date, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, contactId || null, title, description || null, status || 'pending', formattedDueDate, userId]
    );

    res.status(201).json({
      message: 'Task created successfully',
      taskId: result.insertId
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// =====================================================
// UPDATE TASK - FIXED VERSION WITH DATE FORMATTING
// =====================================================
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const taskId = req.params.id;
    const { title, description, status, dueDate, contactId } = req.body;

    // Verify task belongs to user
    const [tasks] = await db.execute(
      'SELECT id FROM users_task WHERE id = ? AND user_id = ?',
      [taskId, userId]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // If contactId provided and not null, verify it belongs to user
    if (contactId) {
      const [contacts] = await db.execute(
        'SELECT id FROM users_contact WHERE id = ? AND user_id = ?',
        [contactId, userId]
      );

      if (contacts.length === 0) {
        return res.status(400).json({ error: 'Contact must belong to user' });
      }
    }

    // Format date for MySQL
    const formattedDueDate = formatDateForMySQL(dueDate);

    // Update task - handle null values properly
    const [result] = await db.execute(
      `UPDATE users_task 
       SET title = ?, 
           description = ?, 
           status = ?, 
           due_date = ?, 
           contact_id = ?, 
           updated_by = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title, 
        description || null, 
        status || 'pending', 
        formattedDueDate, 
        contactId || null, 
        userId, 
        taskId
      ]
    );

    res.json({ 
      message: 'Task updated successfully',
      affectedRows: result.affectedRows
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Failed to update task', details: error.message });
  }
});

// =====================================================
// DELETE TASK
// =====================================================
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const taskId = req.params.id;

    const [tasks] = await db.execute(
      'SELECT id FROM users_task WHERE id = ? AND user_id = ?',
      [taskId, userId]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await db.execute('DELETE FROM users_task WHERE id = ?', [taskId]);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;