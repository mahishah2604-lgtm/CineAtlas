const tmdb = (path) => `https://image.tmdb.org/t/p/w500${path}`
const tmdbBackdrop = (path) => `https://image.tmdb.org/t/p/original${path}`

export const fallbackMovies = [
  {
    id: 'inception-2010',
    title: 'Inception',
    poster: tmdb('/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg'),
    backdrop: tmdbBackdrop('/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg'),
    rating: 8.8,
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    year: 2010,
    runtime: 148,
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
    directors: ['Christopher Nolan'],
    quotes: ["You mustn't be afraid to dream a little bigger, darling."],
    reviews: [{ user_name: 'Maya', rating: 9.4, content: 'A layered blockbuster that still rewards repeat watches.', spoiler: false }],
    related_movies: ['the-dark-knight-2008', 'interstellar-2014', 'shutter-island-2010'],
    overview: 'A thief who steals corporate secrets through dream-sharing technology is offered a chance to erase his criminal history.',
    trailer: 'https://www.youtube.com/embed/YoHD9XEInc0',
  },
  {
    id: 'the-dark-knight-2008',
    title: 'The Dark Knight',
    poster: tmdb('/qJ2tW6WMUDux911r6m7haRef0WH.jpg'),
    backdrop: tmdbBackdrop('/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg'),
    rating: 9.0,
    genres: ['Action', 'Crime', 'Drama'],
    year: 2008,
    runtime: 152,
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine'],
    directors: ['Christopher Nolan'],
    quotes: ['Why so serious?'],
    reviews: [{ user_name: 'Theo', rating: 9.7, content: 'A crime epic disguised as a superhero film.', spoiler: false }],
    related_movies: ['inception-2010', 'the-godfather-1972', 'the-matrix-1999'],
    overview: 'Batman faces the Joker, a criminal force determined to plunge Gotham into chaos.',
    trailer: 'https://www.youtube.com/embed/EXeTwQWrcwY',
  },
  {
    id: 'the-shawshank-redemption-1994',
    title: 'The Shawshank Redemption',
    poster: tmdb('/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg'),
    backdrop: tmdbBackdrop('/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg'),
    rating: 9.3,
    genres: ['Drama'],
    year: 1994,
    runtime: 142,
    cast: ['Tim Robbins', 'Morgan Freeman', 'Bob Gunton'],
    directors: ['Frank Darabont'],
    quotes: ['Get busy living, or get busy dying.'],
    reviews: [{ user_name: 'Nora', rating: 9.8, content: 'A humane classic with impossible staying power.', spoiler: false }],
    related_movies: ['forrest-gump-1994', 'the-godfather-1972', 'pulp-fiction-1994'],
    overview: 'Two imprisoned men bond over years, finding dignity and hope inside a brutal prison.',
    trailer: 'https://www.youtube.com/embed/6hB3S9bIaco',
  },
  {
    id: 'the-godfather-1972',
    title: 'The Godfather',
    poster: tmdb('/3bhkrj58Vtu7enYsRolD1fZdja1.jpg'),
    backdrop: tmdbBackdrop('/tmU7GeKVybMWFButWEGl2M4GeiP.jpg'),
    rating: 9.2,
    genres: ['Crime', 'Drama'],
    year: 1972,
    runtime: 175,
    cast: ['Marlon Brando', 'Al Pacino', 'James Caan'],
    directors: ['Francis Ford Coppola'],
    quotes: ["I'm gonna make him an offer he can't refuse."],
    reviews: [{ user_name: 'Elena', rating: 9.6, content: 'Operatic, intimate, and still towering.', spoiler: false }],
    related_movies: ['the-dark-knight-2008', 'pulp-fiction-1994', 'the-shawshank-redemption-1994'],
    overview: 'The aging patriarch of a crime dynasty transfers control of his empire to his reluctant son.',
    trailer: 'https://www.youtube.com/embed/UaVTIH8mujA',
  },
  {
    id: 'the-matrix-1999',
    title: 'The Matrix',
    poster: tmdb('/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg'),
    backdrop: tmdbBackdrop('/icmmSD4vTTDKOq2vvdulafOGw93.jpg'),
    rating: 8.7,
    genres: ['Action', 'Sci-Fi'],
    year: 1999,
    runtime: 136,
    cast: ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'],
    directors: ['Lana Wachowski', 'Lilly Wachowski'],
    quotes: ['There is no spoon.'],
    reviews: [{ user_name: 'Sam', rating: 9.0, content: 'A cyberpunk action film that rewired pop cinema.', spoiler: false }],
    related_movies: ['inception-2010', 'blade-runner-2049-2017', 'the-dark-knight-2008'],
    overview: 'A hacker discovers reality is a simulation and joins a rebellion against its controllers.',
    trailer: 'https://www.youtube.com/embed/vKQi3bBA1y8',
  },
  {
    id: 'interstellar-2014',
    title: 'Interstellar',
    poster: tmdb('/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'),
    backdrop: tmdbBackdrop('/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg'),
    rating: 8.7,
    genres: ['Adventure', 'Drama', 'Sci-Fi'],
    year: 2014,
    runtime: 169,
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    directors: ['Christopher Nolan'],
    quotes: ["Love is the one thing we're capable of perceiving that transcends dimensions."],
    reviews: [{ user_name: 'Arjun', rating: 9.1, content: 'Cosmic scale with a human pulse.', spoiler: false }],
    related_movies: ['inception-2010', 'arrival-2016', 'dune-part-two-2024'],
    overview: "Explorers travel through a wormhole near Saturn searching for humanity's next home.",
    trailer: 'https://www.youtube.com/embed/zSWdZVtXT7E',
  },
  {
    id: 'forrest-gump-1994',
    title: 'Forrest Gump',
    poster: tmdb('/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg'),
    backdrop: tmdbBackdrop('/qdIMHd4sEfJSckfVJfKQvisL02a.jpg'),
    rating: 8.8,
    genres: ['Drama', 'Romance'],
    year: 1994,
    runtime: 142,
    cast: ['Tom Hanks', 'Robin Wright', 'Gary Sinise'],
    directors: ['Robert Zemeckis'],
    quotes: ['Life is like a box of chocolates.'],
    reviews: [{ user_name: 'Ira', rating: 8.9, content: 'A sweeping American fable with a huge heart.', spoiler: false }],
    related_movies: ['the-shawshank-redemption-1994', 'pulp-fiction-1994', 'interstellar-2014'],
    overview: 'An Alabama man witnesses and influences decades of American history while holding onto love and kindness.',
    trailer: 'https://www.youtube.com/embed/bLvqoHBptjg',
  },
  {
    id: 'the-lord-of-the-rings-the-return-of-the-king-2003',
    title: 'The Lord of the Rings: The Return of the King',
    poster: tmdb('/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg'),
    backdrop: tmdbBackdrop('/2u7zbn8EudG6kLlBzUYqP8RyFU4.jpg'),
    rating: 9.0,
    genres: ['Adventure', 'Fantasy', 'Drama'],
    year: 2003,
    runtime: 201,
    cast: ['Elijah Wood', 'Viggo Mortensen', 'Ian McKellen'],
    directors: ['Peter Jackson'],
    quotes: ['I can’t carry it for you, but I can carry you.'],
    reviews: [{ user_name: 'Vik', rating: 9.5, content: 'A monumental finale with real emotional weight.', spoiler: false }],
    related_movies: ['interstellar-2014', 'dune-part-two-2024', 'the-matrix-1999'],
    overview: 'The final battle for Middle-earth begins as Frodo and Sam approach Mount Doom.',
    trailer: 'https://www.youtube.com/embed/r5X-hFf6Bwo',
  },
  {
    id: 'shutter-island-2010',
    title: 'Shutter Island',
    poster: tmdb('/kve20tXwUZpu4GUX8l6X7Z4jmL6.jpg'),
    backdrop: tmdbBackdrop('/zJDMuXQDraHjtF53wikmyBQIcYe.jpg'),
    rating: 8.2,
    genres: ['Mystery', 'Thriller', 'Drama'],
    year: 2010,
    runtime: 138,
    cast: ['Leonardo DiCaprio', 'Mark Ruffalo', 'Ben Kingsley'],
    directors: ['Martin Scorsese'],
    quotes: ['Which would be worse: to live as a monster or die as a good man?'],
    reviews: [{ user_name: 'Leo', rating: 8.7, content: 'A bruised psychological maze with storm-cloud atmosphere.', spoiler: false }],
    related_movies: ['inception-2010', 'the-dark-knight-2008', 'the-matrix-1999'],
    overview: 'A U.S. Marshal investigates a disappearance at a remote psychiatric facility.',
    trailer: 'https://www.youtube.com/embed/5iaYLCiq5RM',
  },
  {
    id: 'pulp-fiction-1994',
    title: 'Pulp Fiction',
    poster: tmdb('/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg'),
    backdrop: tmdbBackdrop('/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg'),
    rating: 8.9,
    genres: ['Crime', 'Drama'],
    year: 1994,
    runtime: 154,
    cast: ['John Travolta', 'Uma Thurman', 'Samuel L. Jackson'],
    directors: ['Quentin Tarantino'],
    quotes: ['They call it a Royale with cheese.'],
    reviews: [{ user_name: 'Maya', rating: 9.0, content: 'Still sharp, funny, and structurally electric.', spoiler: false }],
    related_movies: ['the-godfather-1972', 'forrest-gump-1994', 'the-shawshank-redemption-1994'],
    overview: 'Interlocking Los Angeles crime stories collide with wit, violence, and pop-culture rhythm.',
    trailer: 'https://www.youtube.com/embed/s7EdQ4FqbhY',
  },
]

export const fallbackSections = {
  trending: fallbackMovies.slice(0, 10),
  top_rated: [...fallbackMovies].sort((a, b) => b.rating - a.rating).slice(0, 10),
  upcoming: fallbackMovies.slice(5, 10),
  newest: [...fallbackMovies].sort((a, b) => b.year - a.year).slice(0, 10),
}

const tmdbById = new Map(fallbackMovies.map((movie) => [movie.id, movie]))

export function normalizeMovie(movie) {
  const tmdbMovie = tmdbById.get(movie?.id)
  if (!movie) return movie
  if (!tmdbMovie) return movie
  return {
    ...movie,
    poster: tmdbMovie.poster,
    backdrop: tmdbMovie.backdrop,
    quotes: movie.quotes?.length ? movie.quotes : tmdbMovie.quotes,
    trailer: movie.trailer || tmdbMovie.trailer,
  }
}

export function normalizeMovies(movies = []) {
  return movies.map(normalizeMovie)
}

export function normalizeSections(sections) {
  return {
    trending: normalizeMovies(sections.trending || []),
    top_rated: normalizeMovies(sections.top_rated || []),
    upcoming: normalizeMovies(sections.upcoming || []),
    newest: normalizeMovies(sections.newest || []),
  }
}

export function fallbackSearch(query = '') {
  const q = query.trim().toLowerCase()
  if (!q) return fallbackMovies
  return fallbackMovies.filter((movie) => {
    const haystack = [movie.title, movie.year, ...(movie.genres || []), ...(movie.cast || []), ...(movie.directors || [])]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}
