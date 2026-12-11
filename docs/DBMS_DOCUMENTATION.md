# CineMatch — DBMS College Project Documentation

## 1. Project Overview
**CineMatch** is a full-stack relational movie discovery platform built with **React + Vite**, **Node.js + Express**, and **MySQL 8.0** (`mysql2` with parameterized queries).

## 2. Database Schema & Normalization (`cinematch_db`)
The database is normalized to **3NF** with **8 InnoDB tables** and **2 SQL Views**:

1. **`movies`** (`movie_id` PK) — Core film attributes (`title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`).
2. **`genres`** (`genre_id` PK, `genre_name` UNIQUE) — Normalized genre lookup table.
3. **`artists`** (`artist_id` PK, `artist_name` UNIQUE, `artist_type` ENUM) — Normalized creators/cast (`Actor`, `Actress`, `Director`, `Singer`, `Musician`).
4. **`movie_genres`** (`(movie_id, genre_id)` Composite PK, FKs with `ON DELETE CASCADE`) — Resolves M:N relationship between `movies` and `genres`.
5. **`movie_artists`** (`(movie_id, artist_id)` Composite PK, FKs with `ON DELETE CASCADE`, `role`) — Resolves M:N relationship between `movies` and `artists`.
6. **`users`** (`user_id` PK, `email` UNIQUE, `password` bcrypt hash, `role` ENUM `'user'|'admin'`).
7. **`watchlist`** (`watchlist_id` PK, `UNIQUE(user_id, movie_id)`, FKs with `ON DELETE CASCADE`) — 1:N from `users` and `movies`.
8. **`reviews`** (`review_id` PK, `UNIQUE(user_id, movie_id)`, FKs with `ON DELETE CASCADE`, `user_rating`, `review_text`).

### SQL Views
- **`v_genre_stats`**: `LEFT JOIN` across `genres`, `movie_genres`, and `movies` with `GROUP BY g.genre_id`, `COUNT`, and `ROUND(AVG(m.rating), 2)`.
- **`v_movie_summary`**: `LEFT JOIN` across `movies`, `movie_genres`, and `genres` with `GROUP_CONCAT`.

---

## 3. Key SQL Queries Used in the Application

### A. Multi-Attribute Search & Filtering (`GET /api/movies`)
Demonstrates `SELECT`, `LEFT JOIN`, `EXISTS` subqueries, `GROUP_CONCAT`, `GROUP BY`, `ORDER BY`, and `LIMIT/OFFSET` with `?` parameterized placeholders.

### B. SQL-Based Movie Recommendations (`GET /api/movies/:id/recommendations`)
```sql
SELECT
  m.movie_id, m.title, m.rating,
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
WHERE m.movie_id <> ?
GROUP BY m.movie_id
HAVING shared_genres > 0 OR shared_artists > 0
ORDER BY match_score DESC, m.rating DESC
LIMIT 6;
```

### C. Subquery Above-Average Films (`GET /api/analytics/overview`)
```sql
SELECT movie_id, title, release_year, language, rating, genres
FROM v_movie_summary
WHERE rating > (SELECT AVG(rating) FROM movies)
ORDER BY rating DESC
LIMIT 10;
```

### D. Transactional Admin CRUD (`POST /api/admin/movies`, `PUT`, `DELETE`)
Uses `beginTransaction()`, `commit()`, and `rollback()` to atomically insert/update `movies`, `movie_genres`, and `movie_artists`.

---

## 4. Viva Preparation Questions & Answers

1. **Why did you use `movie_genres` and `movie_artists` junction tables instead of storing comma-separated IDs in `movies`?**
   - Comma-separated values violate First Normal Form (1NF) and prevent foreign key constraints or efficient `JOIN`s. Junction tables model M:N relationships cleanly in 3NF.
2. **What is the difference between a Primary Key and a Foreign Key in your schema?**
   - A Primary Key (`movie_id`, `user_id`, or composite `(movie_id, genre_id)`) uniquely identifies each row. A Foreign Key enforces referential integrity between child and parent tables (with `ON DELETE CASCADE` so deleting a movie cleans up its links, watchlist rows, and reviews).
3. **Why use parameterized queries (`?`) in `mysql2`?**
   - Parameterized queries separate SQL structure from user input, preventing SQL Injection attacks.
4. **How does your SQL recommendation engine work without machine learning?**
   - It uses `LEFT JOIN` + `IN` subqueries to count shared genres and shared artists with the current film, computes a weighted `match_score`, filters with `HAVING`, and sorts by `match_score DESC`.
5. **What is the benefit of SQL Views (`v_genre_stats`, `v_movie_summary`)?**
   - Views encapsulate complex multi-table `JOIN` and `GROUP BY` logic into reusable virtual tables, simplifying backend analytics queries.
