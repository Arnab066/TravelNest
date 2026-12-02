import express from 'express';
import { createReview, getReviewsForProperty } from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createReview);
router.get('/property/:id', getReviewsForProperty);
router.get('/listing/:id', getReviewsForProperty);

export default router;
