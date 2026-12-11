const express = require('express');
const { pool } = require('../config/db');

const router = express.Router();

const SORT_MAP = {
  rating_desc: 'm.rating DESC, m.release_year DESC',
  rating_asc: 'm.rating ASC, m.release_year DESC',
  year_desc: 'm.release_year DESC, m.rating DESC',
  year_asc: 'm.release_year ASC, m.rating DESC',
  title_asc: 'm.title ASC'
};

/**
 * GET /api/movies/filters
 * Returns distinct filter options directly from the database.
 */
router.get('/filters', async (req, res, next) => {
  try {
    const [genres] = await pool.query(
      'SELECT genre_id, genre_name FROM genres ORDER BY genre_name ASC'
    );
    const [languages] = await pool.query(
      'SELECT DISTINCT language FROM movies WHERE language IS NOT NULL ORDER BY language ASC'
    );
    const [countries] = await pool.query(
      'SELECT DISTINCT country FROM movies WHERE country IS NOT NULL ORDER BY country ASC'
    );
    const [years] = await pool.query(
      'SELECT DISTINCT release_year FROM movies ORDER BY release_year DESC'
    );
    const [artists] = await pool.query(
      'SELECT artist_id, artist_name, artist_type FROM artists ORDER BY artist_name ASC'
    );

    const artistsByType = {
      Actor: [],
      Actress: [],
      Director: [],
      Singer: [],
      Musician: []
    };
    for (const a of artists) {
      if (artistsByType[a.artist_type]) {
        artistsByType[a.artist_type].push(a);
      }
    }

    return res.json({
      genres,
      languages: languages.map((r) => r.language),
      countries: countries.map((r) => r.country),
      years: years.map((r) => r.release_year),
      artistsByType
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/movies
 * Supports search + multi-dimensional filtering (genre, actor, actress, singer,
 * director, musician, language, country, release_year, minRating, featured) and sorting.
 */
router.get('/', async (req, res, next) => {
  try {
    const {
      search,
      genre,
      actor,
      actress,
      singer,
      director,
      musician,
      language,
      country,
      year,
      minRating,
      featured,
      sort = 'rating_desc',
      limit = '60',
      page = '1'
    } = req.query;

    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(`(
        m.title LIKE ?
        OR m.description LIKE ?
        OR m.movie_type LIKE ?
        OR EXISTS (
          SELECT 1
          FROM movie_artists ma_s
          JOIN artists a_s ON ma_s.artist_id = a_s.artist_id
          WHERE ma_s.movie_id = m.movie_id AND a_s.artist_name LIKE ?
        )
      )`);
      params.push(term, term, term, term);
    }

    if (genre && genre.trim()) {
      conditions.push(`EXISTS (
        SELECT 1
        FROM movie_genres mg_f
        JOIN genres g_f ON mg_f.genre_id = g_f.genre_id
        WHERE mg_f.movie_id = m.movie_id AND (g_f.genre_name = ? OR g_f.genre_id = ?)
      )`);
      params.push(genre.trim(), Number(genre) || 0);
    }

    const artistFilters = [
      { value: actor, type: 'Actor' },
      { value: actress, type: 'Actress' },
      { value: singer, type: 'Singer' },
      { value: director, type: 'Director' },
      { value: musician, type: 'Musician' }
    ];

    for (const af of artistFilters) {
      if (af.value && af.value.trim()) {
        conditions.push(`EXISTS (
          SELECT 1
          FROM movie_artists ma_f
          JOIN artists a_f ON ma_f.artist_id = a_f.artist_id
          WHERE ma_f.movie_id = m.movie_id
            AND a_f.artist_type = ?
            AND (a_f.artist_name = ? OR a_f.artist_id = ?)
        )`);
        params.push(af.type, af.value.trim(), Number(af.value) || 0);
      }
    }

    if (language && language.trim()) {
      conditions.push('m.language = ?');
      params.push(language.trim());
    }

    if (country && country.trim()) {
      conditions.push('m.country = ?');
      params.push(country.trim());
    }

    if (year && !Number.isNaN(Number(year))) {
      conditions.push('m.release_year = ?');
      params.push(Number(year));
    }

    if (minRating && !Number.isNaN(Number(minRating))) {
      conditions.push('m.rating >= ?');
      params.push(Number(minRating));
    }

    if (featured === '1' || featured === 'true') {
      conditions.push('m.is_featured = 1');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = SORT_MAP[sort] || SORT_MAP.rating_desc;
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 60, 1), 100);
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const offset = (parsedPage - 1) * parsedLimit;

    const countSql = `SELECT COUNT(*) AS total FROM movies m ${whereClause}`;
    const [[{ total }]] = await pool.query(countSql, params);

    const dataSql = `
      SELECT
        m.movie_id,
        m.title,
        m.description,
        m.release_year,
        m.language,
        m.country,
        m.duration,
        m.rating,
        m.poster_url,
        m.trailer_url,
        m.movie_type,
        m.is_featured,
        GROUP_CONCAT(DISTINCT g.genre_name ORDER BY g.genre_name SEPARATOR ', ') AS genres
      FROM movies m
      LEFT JOIN movie_genres mg ON m.movie_id = mg.movie_id
      LEFT JOIN genres g ON mg.genre_id = g.genre_id
      ${whereClause}
      GROUP BY m.movie_id
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;
    const [movies] = await pool.query(dataSql, [...params, parsedLimit, offset]);

    return res.json({
      total,
      page: parsedPage,
      limit: parsedLimit,
      movies
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/movies/:id/recommendations
 * SQL-based recommendation engine using shared genres + shared artists + rating.
 */
router.get('/:id/recommendations', async (req, res, next) => {
  try {
    const movieId = parseInt(req.params.id, 10);
    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    const sql = `
      SELECT
        m.movie_id,
        m.title,
        m.release_year,
        m.language,
        m.country,
        m.rating,
        m.poster_url,
        m.movie_type,
        GROUP_CONCAT(DISTINCT g_all.genre_name ORDER BY g_all.genre_name SEPARATOR ', ') AS genres,
        COUNT(DISTINCT mg_match.genre_id) AS shared_genres,
        COUNT(DISTINCT ma_match.artist_id) AS shared_artists,
        (COUNT(DISTINCT mg_match.genre_id) * 2 + COUNT(DISTINCT ma_match.artist_id) * 3 + COALESCE(m.rating, 0) * 0.25) AS match_score
      FROM movies m
      LEFT JOIN movie_genres mg_match
        ON m.movie_id = mg_match.movie_id
        AND mg_match.genre_id IN (SELECT genre_id FROM movie_genres WHERE movie_id = ?)
      LEFT JOIN movie_artists ma_match
        ON m.movie_id = ma_match.movie_id
        AND ma_match.artist_id IN (SELECT artist_id FROM movie_artists WHERE movie_id = ?)
      LEFT JOIN movie_genres mg_all ON m.movie_id = mg_all.movie_id
      LEFT JOIN genres g_all ON mg_all.genre_id = g_all.genre_id
      WHERE m.movie_id <> ?
      GROUP BY m.movie_id
      HAVING shared_genres > 0 OR shared_artists > 0
      ORDER BY match_score DESC, m.rating DESC
      LIMIT 6
    `;

    const [recommendations] = await pool.query(sql, [movieId, movieId, movieId]);
    return res.json({ recommendations });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/movies/:id
 * Returns full movie details, genres, cast & crew, and aggregate review score.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const movieId = parseInt(req.params.id, 10);
    if (Number.isNaN(movieId)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    const [movies] = await pool.query(
      'SELECT * FROM movies WHERE movie_id = ?',
      [movieId]
    );
    if (movies.length === 0) {
      return res.status(404).json({ error: 'Movie not found.' });
    }

    const [genres] = await pool.query(
      `SELECT g.genre_id, g.genre_name
       FROM genres g
       JOIN movie_genres mg ON g.genre_id = mg.genre_id
       WHERE mg.movie_id = ?
       ORDER BY g.genre_name ASC`,
      [movieId]
    );

    const [artists] = await pool.query(
      `SELECT a.artist_id, a.artist_name, a.artist_type, ma.role
       FROM artists a
       JOIN movie_artists ma ON a.artist_id = ma.artist_id
       WHERE ma.movie_id = ?
       ORDER BY FIELD(a.artist_type, 'Director', 'Actor', 'Actress', 'Musician', 'Singer'), a.artist_name ASC`,
      [movieId]
    );

    const [[reviewStats]] = await pool.query(
      `SELECT COUNT(*) AS review_count, ROUND(AVG(user_rating), 1) AS avg_user_rating
       FROM reviews
       WHERE movie_id = ?`,
      [movieId]
    );

    return res.json({
      movie: movies[0],
      genres,
      artists,
      reviewStats
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
