const express = require('express');
const { pool } = require('../config/db');

const router = express.Router();

/**
 * GET /api/analytics/overview
 * Demonstrates SQL Views (v_genre_stats, v_movie_summary), aggregates, GROUP BY, and subqueries.
 */
router.get('/overview', async (req, res, next) => {
  try {
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM movies) AS total_movies,
        (SELECT COUNT(*) FROM artists) AS total_artists,
        (SELECT COUNT(*) FROM artists WHERE artist_type = 'Director') AS total_directors,
        (SELECT COUNT(*) FROM genres) AS total_genres,
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM reviews) AS total_reviews,
        (SELECT COUNT(*) FROM watchlist) AS total_watchlist,
        (SELECT ROUND(AVG(rating), 2) FROM movies) AS avg_movie_rating,
        (SELECT COUNT(*) FROM movies WHERE is_featured = 1) AS featured_count
    `);

    const [genreStats] = await pool.query(
      'SELECT genre_name, total_movies, avg_rating FROM v_genre_stats ORDER BY total_movies DESC, avg_rating DESC'
    );

    const [languageStats] = await pool.query(`
      SELECT language, COUNT(*) AS total_movies, ROUND(AVG(rating), 2) AS avg_rating
      FROM movies
      GROUP BY language
      ORDER BY total_movies DESC, avg_rating DESC
    `);

    const [artistTypeStats] = await pool.query(`
      SELECT artist_type, COUNT(*) AS total_artists
      FROM artists
      GROUP BY artist_type
      ORDER BY total_artists DESC
    `);

    const [directorStats] = await pool.query(`
      SELECT a.artist_id, a.artist_name, COUNT(ma.movie_id) AS film_count, ROUND(AVG(m.rating), 2) AS avg_rating
      FROM artists a
      JOIN movie_artists ma ON a.artist_id = ma.artist_id
      JOIN movies m ON ma.movie_id = m.movie_id
      WHERE a.artist_type = 'Director'
      GROUP BY a.artist_id, a.artist_name
      ORDER BY film_count DESC, avg_rating DESC
      LIMIT 8
    `);

    const [actorStats] = await pool.query(`
      SELECT a.artist_id, a.artist_name, a.artist_type, COUNT(ma.movie_id) AS film_count, ROUND(AVG(m.rating), 2) AS avg_rating
      FROM artists a
      JOIN movie_artists ma ON a.artist_id = ma.artist_id
      JOIN movies m ON ma.movie_id = m.movie_id
      WHERE a.artist_type IN ('Actor', 'Actress')
      GROUP BY a.artist_id, a.artist_name, a.artist_type
      ORDER BY film_count DESC, avg_rating DESC
      LIMIT 8
    `);

    const [releaseTrends] = await pool.query(`
      SELECT
        CONCAT(decade_start, 's') AS decade,
        COUNT(*) AS total_movies,
        ROUND(AVG(rating), 2) AS avg_rating
      FROM (
        SELECT FLOOR(release_year / 10) * 10 AS decade_start, rating
        FROM movies
      ) t
      GROUP BY decade_start
      ORDER BY decade_start ASC
    `);

    const [aboveAverageMovies] = await pool.query(`
      SELECT movie_id, title, release_year, language, rating, genres
      FROM v_movie_summary
      WHERE rating > (SELECT AVG(rating) FROM movies)
      ORDER BY rating DESC, release_year DESC
      LIMIT 10
    `);

    return res.json({
      counts,
      genreStats,
      languageStats,
      artistTypeStats,
      directorStats,
      actorStats,
      releaseTrends,
      aboveAverageMovies
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
