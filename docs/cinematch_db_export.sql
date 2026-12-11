-- CineMatch MySQL Schema & Catalog Export (without user credentials)
CREATE DATABASE IF NOT EXISTS cinematch_db;
USE cinematch_db;

DROP TABLE IF EXISTS `movies`;
CREATE TABLE `movies` (
  `movie_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text,
  `release_year` int NOT NULL,
  `language` varchar(30) NOT NULL,
  `country` varchar(40) NOT NULL,
  `duration` int DEFAULT NULL COMMENT 'minutes',
  `rating` decimal(3,1) DEFAULT NULL,
  `poster_url` varchar(300) DEFAULT NULL,
  `trailer_url` varchar(300) DEFAULT NULL,
  `movie_type` varchar(60) DEFAULT NULL,
  `is_featured` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`movie_id`),
  CONSTRAINT `movies_chk_1` CHECK ((`rating` between 0 and 10))
) ENGINE=InnoDB AUTO_INCREMENT=56 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `genres`;
CREATE TABLE `genres` (
  `genre_id` int NOT NULL AUTO_INCREMENT,
  `genre_name` varchar(30) NOT NULL,
  PRIMARY KEY (`genre_id`),
  UNIQUE KEY `genre_name` (`genre_name`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `artists`;
CREATE TABLE `artists` (
  `artist_id` int NOT NULL AUTO_INCREMENT,
  `artist_name` varchar(80) NOT NULL,
  `artist_type` enum('Actor','Actress','Director','Singer','Musician') NOT NULL,
  PRIMARY KEY (`artist_id`),
  UNIQUE KEY `artist_name` (`artist_name`)
) ENGINE=InnoDB AUTO_INCREMENT=64 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `movie_genres`;
CREATE TABLE `movie_genres` (
  `movie_id` int NOT NULL,
  `genre_id` int NOT NULL,
  PRIMARY KEY (`movie_id`,`genre_id`),
  KEY `genre_id` (`genre_id`),
  CONSTRAINT `movie_genres_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
  CONSTRAINT `movie_genres_ibfk_2` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`genre_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `movie_artists`;
CREATE TABLE `movie_artists` (
  `movie_id` int NOT NULL,
  `artist_id` int NOT NULL,
  `role` varchar(40) DEFAULT NULL,
  PRIMARY KEY (`movie_id`,`artist_id`),
  KEY `artist_id` (`artist_id`),
  CONSTRAINT `movie_artists_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
  CONSTRAINT `movie_artists_ibfk_2` FOREIGN KEY (`artist_id`) REFERENCES `artists` (`artist_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(80) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password` varchar(100) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `watchlist`;
CREATE TABLE `watchlist` (
  `watchlist_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `added_date` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`watchlist_id`),
  UNIQUE KEY `user_id` (`user_id`,`movie_id`),
  UNIQUE KEY `uq_watchlist_user_movie` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `watchlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `watchlist_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (
  `review_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `review_text` text,
  `user_rating` int DEFAULT NULL,
  `review_date` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`review_id`),
  UNIQUE KEY `uq_reviews_user_movie` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`movie_id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_chk_1` CHECK ((`user_rating` between 1 and 10))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (1, 'Inception', 'A thief enters dreams to plant an idea.', 2010, 'English', 'USA', 148, '8.8', 'https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg', 'https://www.youtube.com/results?search_query=Inception+official+trailer', 'Sci-Fi Thriller', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (2, 'The Dark Knight', 'Batman faces the chaos of the Joker.', 2008, 'English', 'USA', 152, '9.0', 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg', 'https://www.youtube.com/results?search_query=The+Dark+Knight+official+trailer', 'Superhero Action', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (3, 'Interstellar', 'Explorers travel through a wormhole to save humanity.', 2014, 'English', 'USA', 169, '8.7', 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg', 'https://www.youtube.com/results?search_query=Interstellar+official+trailer', 'Sci-Fi Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (4, 'Parasite', 'A poor family infiltrates a wealthy household.', 2019, 'Korean', 'South Korea', 132, '8.5', 'https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png', 'https://www.youtube.com/results?search_query=Parasite+official+trailer', 'Dark Comedy Thriller', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (5, '3 Idiots', 'Three engineering friends challenge the rat race.', 2009, 'Hindi', 'India', 170, '8.4', 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg', 'https://www.youtube.com/results?search_query=3+Idiots+official+trailer', 'Comedy Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (6, 'Dangal', 'A father trains his daughters to be wrestlers.', 2016, 'Hindi', 'India', 161, '8.3', 'https://upload.wikimedia.org/wikipedia/en/9/99/Dangal_Poster.jpg', 'https://www.youtube.com/results?search_query=Dangal+official+trailer', 'Sports Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (7, 'RRR', 'Two revolutionaries fight British rule.', 2022, 'Telugu', 'India', 187, '7.8', 'https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg', 'https://www.youtube.com/results?search_query=RRR+official+trailer', 'Period Action', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (8, 'Baahubali: The Beginning', 'A young man discovers his royal destiny.', 2015, 'Telugu', 'India', 159, '8.0', 'https://upload.wikimedia.org/wikipedia/en/5/5f/Baahubali_The_Beginning_poster.jpg', 'https://www.youtube.com/results?search_query=Baahubali:+The+Beginning+official+trailer', 'Epic Fantasy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (9, 'KGF Chapter 2', 'Rocky rises to rule the gold fields.', 2022, 'Kannada , hindi', 'India', 168, '6.0', 'https://upload.wikimedia.org/wikipedia/en/d/d0/K.G.F_Chapter_2.jpg', 'https://www.youtube.com/results?search_query=KGF+Chapter+2+official+trailer', 'Action Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (10, 'Dilwale Dulhania Le Jayenge', 'Two travellers fall in love across Europe.', 1995, 'Hindi', 'India', 189, '8.0', 'https://upload.wikimedia.org/wikipedia/en/8/80/Dilwale_Dulhania_Le_Jayenge_poster.jpg', 'https://www.youtube.com/results?search_query=Dilwale+Dulhania+Le+Jayenge+official+trailer', 'Romantic Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (11, 'Andhadhun', 'A blind pianist witnesses a murder.', 2018, 'Hindi', 'India', 139, '8.2', 'https://upload.wikimedia.org/wikipedia/en/4/47/Andhadhun_poster.jpg', 'https://www.youtube.com/results?search_query=Andhadhun+official+trailer', 'Crime Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (12, 'Zindagi Na Milegi Dobara', 'Three friends take a life-changing road trip.', 2011, 'Hindi', 'India', 155, '8.2', 'https://upload.wikimedia.org/wikipedia/en/1/17/Zindagi_Na_Milegi_Dobara.jpg', 'https://www.youtube.com/results?search_query=Zindagi+Na+Milegi+Dobara+official+trailer', 'Road Comedy Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (13, 'Titanic', 'A love story aboard the doomed ship.', 1997, 'English', 'USA', 195, '7.9', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/RMS_Titanic_3_%28cropped_to_ship%29.jpg/3840px-RMS_Titanic_3_%28cropped_to_ship%29.jpg', 'https://www.youtube.com/results?search_query=Titanic+official+trailer', 'Romantic Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (14, 'The Notebook', 'A couple\'s love story spans decades.', 2004, 'English', 'USA', 123, '7.8', 'https://upload.wikimedia.org/wikipedia/en/8/86/Posternotebook.jpg', 'https://www.youtube.com/results?search_query=The+Notebook+official+trailer', 'Romantic Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (15, 'La La Land', 'A pianist and an actress chase dreams in LA.', 2016, 'English', 'USA', 128, '8.0', 'https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png', 'https://www.youtube.com/results?search_query=La+La+Land+official+trailer', 'Musical Romance', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (16, 'Shutter Island', 'A marshal investigates a vanished patient.', 2010, 'English', 'USA', 138, '8.2', 'https://upload.wikimedia.org/wikipedia/en/7/76/Shutterislandposter.jpg', 'https://www.youtube.com/results?search_query=Shutter+Island+official+trailer', 'Psychological Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (17, 'Gone Girl', 'A wife disappears and her husband is suspected.', 2014, 'English', 'USA', 149, '8.1', 'https://upload.wikimedia.org/wikipedia/en/0/05/Gone_Girl_Poster.jpg', 'https://www.youtube.com/results?search_query=Gone+Girl+official+trailer', 'Psychological Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (18, 'Se7en', 'Detectives hunt a serial killer using seven sins.', 1995, 'English', 'USA', 127, '8.6', 'https://upload.wikimedia.org/wikipedia/en/6/68/Seven_%28movie%29_poster.jpg', 'https://www.youtube.com/results?search_query=Se7en+official+trailer', 'Crime Thriller', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (19, 'The Conjuring', 'Paranormal investigators help a haunted family.', 2013, 'English', 'USA', 112, '7.5', 'https://upload.wikimedia.org/wikipedia/en/8/8c/The_Conjuring_poster.jpg', 'https://www.youtube.com/results?search_query=The+Conjuring+official+trailer', 'Supernatural Horror', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (20, 'Get Out', 'A visit to his girlfriend\'s family turns sinister.', 2017, 'English', 'USA', 104, '7.7', 'https://upload.wikimedia.org/wikipedia/en/a/a3/Get_Out_poster.png', 'https://www.youtube.com/results?search_query=Get+Out+official+trailer', 'Social Horror', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (21, 'Spirited Away', 'A girl works in a spirit bathhouse.', 2001, 'Japanese', 'Japan', 125, '8.6', 'https://upload.wikimedia.org/wikipedia/en/d/db/Spirited_Away_Japanese_poster.png', 'https://www.youtube.com/results?search_query=Spirited+Away+official+trailer', 'Fantasy Animation', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (22, 'Your Name', 'Two teenagers mysteriously swap bodies.', 2016, 'Japanese', 'Japan', 106, '8.4', 'https://upload.wikimedia.org/wikipedia/en/0/0b/Your_Name_poster.png', 'https://www.youtube.com/results?search_query=Your+Name+official+trailer', 'Romantic Fantasy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (23, 'Toy Story', 'Toys come alive when humans leave.', 1995, 'English', 'USA', 81, '8.3', 'https://upload.wikimedia.org/wikipedia/en/1/13/Toy_Story.jpg', 'https://www.youtube.com/results?search_query=Toy+Story+official+trailer', 'Animation Comedy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (24, 'The Lion King', 'A lion cub must reclaim his kingdom.', 1994, 'English', 'USA', 88, '8.5', 'https://upload.wikimedia.org/wikipedia/en/3/3d/The_Lion_King_poster.jpg', 'https://www.youtube.com/results?search_query=The+Lion+King+official+trailer', 'Animation Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (25, 'Pulp Fiction', 'Interlocking stories of LA criminals.', 1994, 'English', 'USA', 154, '8.9', 'https://upload.wikimedia.org/wikipedia/en/0/06/Pulp_Fiction_%28Soundtrack%29.png', 'https://www.youtube.com/results?search_query=Pulp+Fiction+official+trailer', 'Crime Thriller', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (26, 'The Godfather', 'The aging head of a mafia family passes on power.', 1972, 'English', 'USA', 175, '9.2', 'https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg', 'https://www.youtube.com/results?search_query=The+Godfather+official+trailer', 'Crime Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (27, 'Forrest Gump', 'A simple man witnesses decades of history.', 1994, 'English', 'USA', 142, '8.8', 'https://upload.wikimedia.org/wikipedia/en/6/67/Forrest_Gump_poster.jpg', 'https://www.youtube.com/results?search_query=Forrest+Gump+official+trailer', 'Romantic Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (28, 'The Shawshank Redemption', 'A banker befriends a fellow inmate.', 1994, 'English', 'USA', 142, '9.3', 'https://upload.wikimedia.org/wikipedia/en/8/81/ShawshankRedemptionMoviePoster.jpg', 'https://www.youtube.com/results?search_query=The+Shawshank+Redemption+official+trailer', 'Prison Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (29, 'Gladiator', 'A betrayed general seeks revenge in Rome.', 2000, 'English', 'USA', 155, '8.5', 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gladiators_from_the_Zliten_mosaic_3.JPG', 'https://www.youtube.com/results?search_query=Gladiator+official+trailer', 'Historical Action', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (30, 'Mad Max: Fury Road', 'A desert chase to escape a tyrant.', 2015, 'English', 'Australia', 120, '8.1', 'https://upload.wikimedia.org/wikipedia/en/6/6e/Mad_Max_Fury_Road.jpg', 'https://www.youtube.com/results?search_query=Mad+Max:+Fury+Road+official+trailer', 'Post-Apocalyptic Action', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (31, 'Avengers: Endgame', 'The Avengers assemble for a final stand.', 2019, 'English', 'USA', 181, '8.4', 'https://upload.wikimedia.org/wikipedia/en/8/8a/Avengers_Endgame_Encore_poster.jpg', 'https://www.youtube.com/results?search_query=Avengers:+Endgame+official+trailer', 'Superhero Action', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (32, 'Oppenheimer', 'The story of the atomic bomb\'s creator.', 2023, 'English', 'USA', 180, '8.3', 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg', 'https://www.youtube.com/results?search_query=Oppenheimer+official+trailer', 'Biographical Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (33, 'Pushpa: The Rise', 'A labourer rises in the sandalwood smuggling trade.', 2021, 'Telugu', 'India', 179, '7.6', 'https://upload.wikimedia.org/wikipedia/commons/0/04/Maredumilli.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=original', 'https://www.youtube.com/results?search_query=Pushpa:+The+Rise+official+trailer', 'Action Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (34, 'Vikram', 'A special agent hunts a masked gang.', 2022, 'Tamil', 'India', 175, '8.3', 'https://upload.wikimedia.org/wikipedia/en/9/93/Vikram_2022_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=original', 'https://www.youtube.com/results?search_query=Vikram+official+trailer', 'Action Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (35, 'Kantara', 'A village, its deity and a forest conflict.', 2022, 'Kannada', 'India', 148, '8.2', 'https://upload.wikimedia.org/wikipedia/en/8/84/Kantara_poster.jpeg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=original', 'https://www.youtube.com/results?search_query=Kantara+official+trailer', 'Mythological Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (36, 'Drishyam', 'A man protects his family after a crime.', 2015, 'Hindi', 'India', 163, '8.2', 'https://upload.wikimedia.org/wikipedia/commons/7/76/Ajay_Devgn%2C_Tabu_%26_Shriya_Saran_snapped_at_promotions_of_%27Drishyam%27.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=original', 'https://www.youtube.com/results?search_query=Drishyam+official+trailer', 'Crime Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (37, 'Queen', 'A jilted bride goes on her honeymoon alone.', 2014, 'Hindi', 'India', 146, '8.2', 'https://upload.wikimedia.org/wikipedia/en/4/45/QueenMoviePoster7thMarch.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=original', 'https://www.youtube.com/results?search_query=Queen+official+trailer', 'Comedy Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (38, 'Barfi!', 'A deaf-mute man\'s tender love stories.', 2012, 'Hindi', 'India', 151, '8.1', 'https://placehold.co/400x600/120b24/e5b567?text=Barfi!', 'https://www.youtube.com/results?search_query=Barfi!+official+trailer', 'Romantic Comedy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (39, 'Jab We Met', 'A heartbroken businessman meets a chatterbox.', 2007, 'Hindi', 'India', 138, '7.9', 'https://placehold.co/400x600/120b24/e5b567?text=Jab+We+Met', 'https://www.youtube.com/results?search_query=Jab+We+Met+official+trailer', 'Romantic Comedy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (40, 'Tumbbad', 'A family\'s greed for a hidden treasure.', 2018, 'Hindi', 'India', 104, '8.2', 'https://placehold.co/400x600/120b24/e5b567?text=Tumbbad', 'https://www.youtube.com/results?search_query=Tumbbad+official+trailer', 'Horror Fantasy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (41, 'Gangs of Wasseypur', 'A decades-long coal-belt gang feud.', 2012, 'Hindi', 'India', 160, '8.2', 'https://placehold.co/400x600/120b24/e5b567?text=Gangs+of+Wasseypur', 'https://www.youtube.com/results?search_query=Gangs+of+Wasseypur+official+trailer', 'Crime Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (42, 'Lagaan', 'Villagers play cricket to cancel their taxes.', 2001, 'Hindi', 'India', 224, '8.1', 'https://upload.wikimedia.org/wikipedia/en/b/b6/Lagaan.jpg', 'https://www.youtube.com/results?search_query=Lagaan+official+trailer', 'Period Sports Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (43, 'Kahaani', 'A pregnant woman searches for her missing husband.', 2012, 'Hindi', 'India', 122, '8.1', 'https://upload.wikimedia.org/wikipedia/en/f/f2/Kahaani_poster.jpg', 'https://www.youtube.com/results?search_query=Kahaani+official+trailer', 'Mystery Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (44, 'Aashiqui 2', 'A singer\'s fall and his protege\'s rise.', 2013, 'Hindi', 'India', 132, '6.6', 'https://placehold.co/400x600/120b24/e5b567?text=Aashiqui+2', 'https://www.youtube.com/results?search_query=Aashiqui+2+official+trailer', 'Romantic Drama', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (45, 'Jersey', 'A failed cricketer returns for his son.', 2019, 'Telugu', 'India', 160, '8.5', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Flag_of_Jersey.svg/1280px-Flag_of_Jersey.svg.png', 'https://www.youtube.com/results?search_query=Jersey+official+trailer', 'Sports Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (46, '96', 'Old classmates reunite after 22 years.', 2018, 'Tamil', 'India', 158, '8.5', 'https://placehold.co/400x600/120b24/e5b567?text=96', 'https://www.youtube.com/results?search_query=96+official+trailer', 'Romantic Drama', 1);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (47, 'Manjummel Boys', 'Friends rescue a companion from a cave.', 2024, 'Malayalam', 'India', 135, '8.3', 'https://placehold.co/400x600/120b24/e5b567?text=Manjummel+Boys', 'https://www.youtube.com/results?search_query=Manjummel+Boys+official+trailer', 'Survival Thriller', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (48, 'Amelie', 'A shy waitress secretly improves others\' lives.', 2001, 'French', 'France', 122, '8.3', 'https://upload.wikimedia.org/wikipedia/en/5/53/Amelie_poster.jpg', 'https://www.youtube.com/results?search_query=Amelie+official+trailer', 'Romantic Comedy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (49, 'Pan\'s Labyrinth', 'A girl enters a fantasy world during war.', 2006, 'Spanish', 'Spain', 118, '8.2', 'https://upload.wikimedia.org/wikipedia/en/6/67/Pan%27s_Labyrinth.jpg', 'https://www.youtube.com/results?search_query=Pan\'s+Labyrinth+official+trailer', 'Dark Fantasy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (50, 'Train to Busan', 'Passengers fight a zombie outbreak on a train.', 2016, 'Korean', 'South Korea', 118, '7.6', 'https://upload.wikimedia.org/wikipedia/en/9/95/Train_to_Busan.jpg', 'https://www.youtube.com/results?search_query=Train+to+Busan+official+trailer', 'Zombie Horror', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (51, 'Coco', 'A boy journeys to the Land of the Dead.', 2017, 'English', 'USA', 105, '8.4', 'https://upload.wikimedia.org/wikipedia/en/9/98/Coco_%282017_film%29_poster.jpg', 'https://www.youtube.com/results?search_query=Coco+official+trailer', 'Animation Fantasy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (52, 'Knives Out', 'A detective probes a novelist\'s death.', 2019, 'English', 'USA', 130, '7.9', 'https://upload.wikimedia.org/wikipedia/en/1/1f/Knives_Out_poster.jpeg', 'https://www.youtube.com/results?search_query=Knives+Out+official+trailer', 'Mystery Comedy', 0);
INSERT INTO `movies` (`movie_id`, `title`, `description`, `release_year`, `language`, `country`, `duration`, `rating`, `poster_url`, `trailer_url`, `movie_type`, `is_featured`) VALUES (53, 'Rockstar', 'A singer\'s heartbreak fuels his art.', 2011, 'Hindi', 'India', 159, '7.7', 'https://upload.wikimedia.org/wikipedia/en/6/68/Rockstar-Movie-Poster.jpg', 'https://www.youtube.com/results?search_query=Rockstar+official+trailer', 'Musical Romance', 0);

INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (1, 'Action');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (10, 'Animation');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (2, 'Comedy');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (11, 'Crime');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (7, 'Drama');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (9, 'Fantasy');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (5, 'Horror');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (13, 'Musical');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (8, 'Mystery');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (3, 'Romance');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (6, 'Sci-Fi');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (12, 'Sports');
INSERT INTO `genres` (`genre_id`, `genre_name`) VALUES (4, 'Thriller');

INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (1, 'Christopher Nolan', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (2, 'Leonardo DiCaprio', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (3, 'Christian Bale', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (4, 'Matthew McConaughey', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (5, 'Cillian Murphy', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (6, 'Bong Joon-ho', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (7, 'Song Kang-ho', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (8, 'Rajkumar Hirani', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (9, 'Aamir Khan', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (10, 'Kareena Kapoor', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (11, 'Nitesh Tiwari', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (12, 'Ashutosh Gowariker', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (13, 'A. R. Rahman', 'Musician');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (14, 'S. S. Rajamouli', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (15, 'N. T. Rama Rao Jr.', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (16, 'Prabhas', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (17, 'James Cameron', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (18, 'Kate Winslet', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (19, 'Celine Dion', 'Singer');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (20, 'Martin Scorsese', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (21, 'Damien Chazelle', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (22, 'Emma Stone', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (23, 'Ryan Gosling', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (24, 'David Fincher', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (25, 'Brad Pitt', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (26, 'Rosamund Pike', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (27, 'Hayao Miyazaki', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (28, 'Quentin Tarantino', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (29, 'John Travolta', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (30, 'Francis Ford Coppola', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (31, 'Marlon Brando', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (32, 'Frank Darabont', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (33, 'Tim Robbins', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (34, 'Ridley Scott', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (35, 'Russell Crowe', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (36, 'Lokesh Kanagaraj', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (37, 'Kamal Haasan', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (38, 'Vikas Bahl', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (39, 'Kangana Ranaut', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (40, 'Imtiaz Ali', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (41, 'Ranbir Kapoor', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (42, 'Shahid Kapoor', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (43, 'Sriram Raghavan', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (44, 'Ayushmann Khurrana', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (45, 'Mohit Suri', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (46, 'Aditya Roy Kapur', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (47, 'Arijit Singh', 'Singer');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (48, 'Aditya Chopra', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (49, 'Shah Rukh Khan', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (50, 'Kajol', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (51, 'Sujoy Ghosh', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (52, 'Vidya Balan', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (53, 'Sukumar', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (54, 'Allu Arjun', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (55, 'Anurag Basu', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (56, 'Priyanka Chopra', 'Actress');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (57, 'Pritam', 'Musician');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (58, 'Zoya Akhtar', 'Director');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (59, 'Hrithik Roshan', 'Actor');
INSERT INTO `artists` (`artist_id`, `artist_name`, `artist_type`) VALUES (60, 'Katrina Kaif', 'Actress');

INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (2, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (7, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (9, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (29, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (30, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (31, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (33, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (34, 1);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (4, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (5, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (12, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (23, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (37, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (38, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (39, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (48, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (52, 2);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (10, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (13, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (14, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (15, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (22, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (27, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (38, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (39, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (44, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (46, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (48, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (53, 3);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (1, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (4, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (11, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (16, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (17, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (18, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (25, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (34, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (35, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (36, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (43, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (47, 4);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (19, 5);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (20, 5);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (40, 5);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (50, 5);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (1, 6);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (3, 6);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (3, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (5, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (6, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (9, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (10, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (12, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (13, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (14, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (24, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (26, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (27, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (28, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (32, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (33, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (37, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (41, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (42, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (44, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (45, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (46, 7);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (43, 8);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (52, 8);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (8, 9);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (21, 9);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (22, 9);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (40, 9);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (49, 9);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (51, 9);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (21, 10);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (23, 10);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (24, 10);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (51, 10);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (11, 11);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (18, 11);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (25, 11);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (26, 11);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (36, 11);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (41, 11);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (6, 12);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (42, 12);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (45, 12);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (15, 13);
INSERT INTO `movie_genres` (`movie_id`, `genre_id`) VALUES (53, 13);

INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (1, 1, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (1, 2, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (2, 1, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (2, 3, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (3, 1, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (3, 4, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (4, 6, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (4, 7, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (5, 8, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (5, 9, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (5, 10, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (6, 9, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (6, 11, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (7, 14, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (7, 15, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (8, 14, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (8, 16, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (10, 48, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (10, 49, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (10, 50, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (11, 43, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (11, 44, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (12, 58, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (12, 59, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (12, 60, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (13, 2, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (13, 17, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (13, 18, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (13, 19, 'Playback');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (15, 21, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (15, 22, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (15, 23, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (16, 2, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (16, 20, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (17, 24, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (17, 26, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (18, 24, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (18, 25, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (21, 27, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (25, 28, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (25, 29, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (26, 30, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (26, 31, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (28, 32, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (28, 33, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (29, 34, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (29, 35, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (32, 1, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (32, 5, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (33, 53, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (33, 54, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (34, 36, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (34, 37, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (37, 38, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (37, 39, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (38, 41, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (38, 55, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (38, 56, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (38, 57, 'Composer');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (39, 10, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (39, 40, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (39, 42, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (42, 9, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (42, 12, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (42, 13, 'Composer');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (43, 51, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (43, 52, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (44, 45, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (44, 46, 'Lead');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (44, 47, 'Playback');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (53, 13, 'Composer');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (53, 40, 'Director');
INSERT INTO `movie_artists` (`movie_id`, `artist_id`, `role`) VALUES (53, 41, 'Lead');

CREATE OR REPLACE VIEW `v_genre_stats` AS
SELECT g.genre_name, COUNT(mg.movie_id) AS total_movies, ROUND(AVG(m.rating), 2) AS avg_rating
FROM genres g LEFT JOIN movie_genres mg ON g.genre_id = mg.genre_id LEFT JOIN movies m ON mg.movie_id = m.movie_id GROUP BY g.genre_id;

CREATE OR REPLACE VIEW `v_movie_summary` AS
SELECT m.movie_id, m.title, m.release_year, m.language, m.rating, GROUP_CONCAT(g.genre_name ORDER BY g.genre_name ASC SEPARATOR ',') AS genres
FROM movies m LEFT JOIN movie_genres mg ON m.movie_id = mg.movie_id LEFT JOIN genres g ON mg.genre_id = g.genre_id GROUP BY m.movie_id;
