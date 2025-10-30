import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup,
  reorderGroups,
} from '../controllers/groupController.js';

const router = Router();

router.use(protect);

router.route('/').get(getGroups).post(createGroup);
router.put('/reorder', reorderGroups);
router.route('/:id').put(updateGroup).delete(deleteGroup);

export default router;
