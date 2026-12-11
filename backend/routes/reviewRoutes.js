const express = require('express');
const { pool } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/reviews/movie/:movieId
 * Lists all reviews for a specific movie joined with reviewer name.
 */
router.get('/movie/:movieId', async (req, res, next) => {
  try {
    const movieId = parseInt(req.params.movieId, 10);
    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    const [reviews] = await pool.query(
      `SELECT r.review_id, r.user_id, r.movie_id, r.review_text, r.user_rating, r.review_date,
              u.name AS reviewer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.user_id
       WHERE r.movie_id = ?
       ORDER BY r.review_date DESC`,
      [movieId]
    );

    return res.json({ reviews });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/reviews
 * Creates or updates the authenticated user's review for a movie.
 */
router.post('/', authenticate, async (req, res, next) => {
  try {
    const movieId = parseInt(req.body.movie_id, 10);
    const userRating = parseInt(req.body.user_rating, 10);
    const reviewText = (req.body.review_text || '').trim();

    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Valid movie_id is required.' });
    }
    if (Number.isNaN(userRating) || userRating < 1 || userRating > 10) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 10.' });
    }
    if (!reviewText || reviewText.length < 3) {
      return res.status(400).json({ error: 'Review text must be at least 3 characters.' });
    }

    const [movieExists] = await pool.query('SELECT movie_id FROM movies WHERE movie_id = ?', [movieId]);
    if (movieExists.length === 0) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    await pool.query(
      `INSERT INTO reviews (user_id, movie_id, review_text, user_rating)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         review_text = VALUES(review_text),
         user_rating = VALUES(user_rating),
         review_date = CURRENT_TIMESTAMP`,
      [req.user.user_id, movieId, reviewText, userRating]
    );

    return res.status(201).json({ message: 'Review saved successfully.' });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/reviews/:reviewId
 * Deletes a review (allowed for review owner or admin).
 */
router.delete('/:reviewId', authenticate, async (req, res, next) => {
  try {
    const reviewId = parseInt(req.params.reviewId, 10);
    if (Number.isNaN(reviewId)) {
      return res.status(400).json({ error: 'Invalid review ID.' });
    }

    const [rows] = await pool.query('SELECT user_id FROM reviews WHERE review_id = ?', [reviewId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    if (rows[0].user_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own reviews.' });
    }

    await pool.query('DELETE FROM reviews WHERE review_id = ?', [reviewId]);
    return res.json({ message: 'Review deleted.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
