const express = require('express');
const { pool } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/watchlist
 * Returns all movies in the logged-in user's watchlist.
 */
router.get('/', authenticate, async (req, res, next) => {
  try {
    const [items] = await pool.query(
      `SELECT
         w.watchlist_id,
         w.added_date,
         m.movie_id,
         m.title,
         m.release_year,
         m.language,
         m.country,
         m.duration,
         m.rating,
         m.poster_url,
         m.movie_type,
         GROUP_CONCAT(DISTINCT g.genre_name ORDER BY g.genre_name SEPARATOR ', ') AS genres
       FROM watchlist w
       JOIN movies m ON w.movie_id = m.movie_id
       LEFT JOIN movie_genres mg ON m.movie_id = mg.movie_id
       LEFT JOIN genres g ON mg.genre_id = g.genre_id
       WHERE w.user_id = ?
       GROUP BY w.watchlist_id, m.movie_id
       ORDER BY w.added_date DESC`,
      [req.user.user_id]
    );

    return res.json({ watchlist: items });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/watchlist
 * Adds a movie to the user's watchlist.
 */
router.post('/', authenticate, async (req, res, next) => {
  try {
    const movieId = parseInt(req.body.movie_id, 10);
    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Valid movie_id is required.' });
    }

    const [movieExists] = await pool.query('SELECT movie_id FROM movies WHERE movie_id = ?', [movieId]);
    if (movieExists.length === 0) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    await pool.query(
      'INSERT IGNORE INTO watchlist (user_id, movie_id) VALUES (?, ?)',
      [req.user.user_id, movieId]
    );

    return res.status(201).json({ message: 'Added to your watchlist.', movie_id: movieId });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/watchlist/:movieId
 * Removes a movie from the user's watchlist.
 */
router.delete('/:movieId', authenticate, async (req, res, next) => {
  try {
    const movieId = parseInt(req.params.movieId, 10);
    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    await pool.query(
      'DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?',
      [req.user.user_id, movieId]
    );

    return res.json({ message: 'Removed from your watchlist.', movie_id: movieId });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
