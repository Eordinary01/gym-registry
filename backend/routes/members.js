const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  updateMemberPlan,
  updateMemberStats,
  deleteMember,
  getExpiringMembers,
  getGymStats,
  bulkUpdateStatus
} = require('../controllers/memberControllers');

const router = express.Router();

// All member routes are protected
router.use(authMiddleware);

// Statistics routes (should come before parameterized routes)
router.get('/stats', getGymStats);
router.get('/expiring', getExpiringMembers);

// CRUD routes
router.get('/', getAllMembers);
router.post('/', createMember);
router.get('/:id', getMemberById);
router.put('/:id', updateMember);
router.delete('/:id', deleteMember);

// Specialized update routes
router.put('/:id/plan', updateMemberPlan);
router.put('/:id/stats', updateMemberStats);

// Bulk operations
router.patch('/bulk/status', bulkUpdateStatus);

module.exports = router;