const express = require('express');
const { pool } = require('../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireAdmin);

function validateMoviePayload(body) {
  const title = (body.title || '').trim();
  const releaseYear = parseInt(body.release_year, 10);
  const language = (body.language || '').trim();
  const country = (body.country || '').trim();
  const duration = body.duration ? parseInt(body.duration, 10) : null;
  const rating = body.rating !== undefined && body.rating !== '' ? parseFloat(body.rating) : null;

  if (!title) return { error: 'Movie title is required.' };
  if (Number.isNaN(releaseYear) || releaseYear < 1888 || releaseYear > 2100) {
    return { error: 'Valid release_year (1888–2100) is required.' };
  }
  if (!language) return { error: 'Language is required.' };
  if (!country) return { error: 'Country is required.' };
  if (rating !== null && (Number.isNaN(rating) || rating < 0 || rating > 10)) {
    return { error: 'Rating must be between 0 and 10.' };
  }

  return {
    data: {
      title,
      description: (body.description || '').trim() || null,
      release_year: releaseYear,
      language,
      country,
      duration: Number.isNaN(duration) ? null : duration,
      rating,
      poster_url: (body.poster_url || '').trim() || null,
      trailer_url: (body.trailer_url || '').trim() || null,
      movie_type: (body.movie_type || '').trim() || null,
      is_featured: body.is_featured ? 1 : 0,
      genre_ids: Array.isArray(body.genre_ids) ? body.genre_ids.map(Number).filter(Boolean) : [],
      artists: Array.isArray(body.artists) ? body.artists : []
    }
  };
}

/**
 * POST /api/admin/movies
 * Creates a movie along with its genre and artist associations inside a transaction.
 */
router.post('/movies', async (req, res, next) => {
  const validation = validateMoviePayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }
  const d = validation.data;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO movies
        (title, description, release_year, language, country, duration, rating, poster_url, trailer_url, movie_type, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.title, d.description, d.release_year, d.language, d.country,
        d.duration, d.rating, d.poster_url, d.trailer_url, d.movie_type, d.is_featured
      ]
    );
    const movieId = result.insertId;

    for (const genreId of d.genre_ids) {
      await conn.query(
        'INSERT IGNORE INTO movie_genres (movie_id, genre_id) VALUES (?, ?)',
        [movieId, genreId]
      );
    }

    for (const item of d.artists) {
      const artistId = parseInt(item.artist_id, 10);
      if (!Number.isNaN(artistId)) {
        await conn.query(
          'INSERT IGNORE INTO movie_artists (movie_id, artist_id, role) VALUES (?, ?, ?)',
          [movieId, artistId, (item.role || '').trim() || null]
        );
      }
    }

    await conn.commit();
    return res.status(201).json({ message: 'Movie created successfully.', movie_id: movieId });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
});

/**
 * PUT /api/admin/movies/:id
 * Updates a movie and optionally replaces its genre/artist links inside a transaction.
 */
router.put('/movies/:id', async (req, res, next) => {
  const movieId = parseInt(req.params.id, 10);
  if (Number.isNaN(movieId)) {
    return res.status(400).json({ error: 'Invalid movie ID.' });
  }

  const validation = validateMoviePayload(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }
  const d = validation.data;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [updateRes] = await conn.query(
      `UPDATE movies
       SET title = ?, description = ?, release_year = ?, language = ?, country = ?,
           duration = ?, rating = ?, poster_url = ?, trailer_url = ?, movie_type = ?, is_featured = ?
       WHERE movie_id = ?`,
      [
        d.title, d.description, d.release_year, d.language, d.country,
        d.duration, d.rating, d.poster_url, d.trailer_url, d.movie_type, d.is_featured,
        movieId
      ]
    );

    if (updateRes.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Movie not found.' });
    }

    if (Array.isArray(req.body.genre_ids)) {
      await conn.query('DELETE FROM movie_genres WHERE movie_id = ?', [movieId]);
      for (const genreId of d.genre_ids) {
        await conn.query(
          'INSERT IGNORE INTO movie_genres (movie_id, genre_id) VALUES (?, ?)',
          [movieId, genreId]
        );
      }
    }

    if (Array.isArray(req.body.artists)) {
      await conn.query('DELETE FROM movie_artists WHERE movie_id = ?', [movieId]);
      for (const item of d.artists) {
        const artistId = parseInt(item.artist_id, 10);
        if (!Number.isNaN(artistId)) {
          await conn.query(
            'INSERT IGNORE INTO movie_artists (movie_id, artist_id, role) VALUES (?, ?, ?)',
            [movieId, artistId, (item.role || '').trim() || null]
          );
        }
      }
    }

    await conn.commit();
    return res.json({ message: 'Movie updated successfully.', movie_id: movieId });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
});

/**
 * DELETE /api/admin/movies/:id
 * Deletes a movie (cascades to movie_genres, movie_artists, watchlist, reviews).
 */
router.delete('/movies/:id', async (req, res, next) => {
  try {
    const movieId = parseInt(req.params.id, 10);
    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    const [delRes] = await pool.query('DELETE FROM movies WHERE movie_id = ?', [movieId]);
    if (delRes.affectedRows === 0) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    return res.json({ message: 'Movie deleted successfully.', movie_id: movieId });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/users
 * Lists registered users with their review and watchlist activity counts.
 */
router.get('/users', async (req, res, next) => {
  try {
    const [users] = await pool.query(`
      SELECT
        u.user_id,
        u.name,
        u.email,
        u.role,
        COUNT(DISTINCT w.watchlist_id) AS watchlist_count,
        COUNT(DISTINCT r.review_id) AS review_count
      FROM users u
      LEFT JOIN watchlist w ON u.user_id = w.user_id
      LEFT JOIN reviews r ON u.user_id = r.user_id
      GROUP BY u.user_id
      ORDER BY u.user_id ASC
    `);
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
