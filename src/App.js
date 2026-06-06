import { useState, useEffect, useRef, useCallback } from "react";
import {
  FiSearch, FiX, FiStar, FiClock, FiCalendar, FiFilm,
  FiChevronRight, FiArrowLeft, FiLoader, FiAlertCircle,
  FiTv, FiAward, FiUsers, FiGlobe, FiMenu, FiHome,
  FiTrendingUp, FiBookmark, FiInfo, FiChevronLeft,
  FiPlay, FiHeart,
} from "react-icons/fi";

const API_KEY = "d0dadc8";
const BASE_URL = "https://www.omdbapi.com/";

const fetchMovies = async (query, page = 1) => {
  const res = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${page}`);
  return res.json();
};
const fetchMovieDetail = async (imdbID) => {
  const res = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`);
  return res.json();
};
const ratingColor = (r) => {
  const n = parseFloat(r);
  if (n >= 7.5) return "#f0c040";
  if (n >= 5.5) return "#e07b30";
  return "#e05050";
};

/* ── CATEGORIES ── */
const CATEGORIES = [
  { id: "action",    label: "Action",    icon: "", query: "action",    color: "#e05050" },
  { id: "adventure", label: "Adventure", icon: "", query: "adventure", color: "#e07b30" },
  { id: "horror",    label: "Horror",    icon: "", query: "horror",    color: "#9b30e0" },
  { id: "thriller",  label: "Thriller",  icon: "", query: "thriller",  color: "#3080e0" },
  { id: "comedy",    label: "Comedy",    icon: "", query: "comedy",    color: "#30c080" },
  { id: "romantic",  label: "Romantic",  icon: "", query: "romance",   color: "#e03080" },
  { id: "seasons",   label: "TV Series", icon: "", query: "series",    color: "#30b0e0" },
  { id: "animation", label: "Animation", icon: "", query: "animation", color: "#c0a030" },
];

const HERO_SLIDES = [
  { title: "Inception", year: "2010", tagline: "Your mind is the scene of the crime", bg: "linear-gradient(135deg, #0a0a1a 0%, #1a1040 50%, #0a0a0f 100%)" },
  { title: "Interstellar", year: "2014", tagline: "Mankind was born on Earth. It was never meant to die here.", bg: "linear-gradient(135deg, #0a0a0f 0%, #0a2040 50%, #001020 100%)" },
  { title: "The Dark Knight", year: "2008", tagline: "Why so serious?", bg: "linear-gradient(135deg, #0a0a0f 0%, #1a0a0a 50%, #0f0f0f 100%)" },
];

/* ── COMPONENTS ── */
function TypeBadge({ type }) {
  const label = type === "series" ? "Series" : type === "game" ? "Game" : "Film";
  const Icon = type === "series" ? FiTv : FiFilm;
  return (
    <span className={`type-badge type-badge--${type || "movie"}`}>
      <Icon size={10} />{label}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="movie-card skeleton-card">
      <div className="skeleton skeleton-poster" />
      <div className="movie-card__info">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-meta" />
      </div>
    </div>
  );
}

function MovieCard({ movie, onClick }) {
  const hasPoster = movie.Poster && movie.Poster !== "N/A";
  return (
    <article className="movie-card" onClick={() => onClick(movie.imdbID)}>
      <div className="movie-card__poster-wrap">
        {hasPoster ? (
          <img src={movie.Poster} alt={movie.Title} className="movie-card__poster" loading="lazy" />
        ) : (
          <div className="movie-card__poster movie-card__poster--fallback">
            <FiFilm size={36} opacity={0.2} />
          </div>
        )}
        <div className="movie-card__overlay">
          <button className="movie-card__play"><FiPlay size={16} /></button>
          <span className="movie-card__cta">View Details <FiChevronRight size={12} /></span>
        </div>
        <div className="movie-card__top-badge">
          <TypeBadge type={movie.Type} />
        </div>
      </div>
      <div className="movie-card__info">
        <h3 className="movie-card__title">{movie.Title}</h3>
        <div className="movie-card__meta">
          <span className="movie-card__year"><FiCalendar size={10} /> {movie.Year}</span>
        </div>
      </div>
    </article>
  );
}

function CategoryRow({ category, onMovieClick }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    fetchMovies(category.query).then((data) => {
      if (data.Response === "True") setMovies(data.Search || []);
      setLoading(false);
    });
  }, [category.query]);

  const scroll = (dir) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 600, behavior: "smooth" });
    }
  };

  return (
    <section className="category-row">
      <div className="category-row__header">
        <div className="category-row__label">
          <span className="category-row__icon">{category.icon}</span>
          <h2 className="category-row__title" style={{ "--cat-color": category.color }}>
            {category.label}
          </h2>
          <span className="category-row__line" style={{ background: category.color }} />
        </div>
        <div className="category-row__nav">
          <button className="scroll-btn" onClick={() => scroll(-1)}><FiChevronLeft size={16} /></button>
          <button className="scroll-btn" onClick={() => scroll(1)}><FiChevronRight size={16} /></button>
        </div>
      </div>
      <div className="category-row__track" ref={scrollRef}>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : movies.map((m) => <MovieCard key={m.imdbID} movie={m} onClick={onMovieClick} />)
        }
      </div>
    </section>
  );
}

function HeroSection({ onSearch }) {
  const [slide, setSlide] = useState(0);
  const [inputVal, setInputVal] = useState("");

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e) => {
    e?.preventDefault();
    if (inputVal.trim()) onSearch(inputVal);
  };

  const current = HERO_SLIDES[slide];

  return (
    <div className="hero" style={{ background: current.bg }}>
      <div className="hero__particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="hero__particle" style={{ "--i": i }} />
        ))}
      </div>
      <div className="hero__content">
        <div className="hero__badge">🎬 Now Trending</div>
        <h1 className="hero__title">{current.title}</h1>
        <p className="hero__tagline">"{current.tagline}"</p>
        <p className="hero__year">{current.year}</p>

        <form className="hero__search" onSubmit={handleSearch}>
          <div className="hero__search-box">
            <FiSearch size={18} />
            <input
              type="text"
              placeholder="Search movies, series, games..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              autoComplete="off"
            />
            {inputVal && (
              <button type="button" onClick={() => setInputVal("")}><FiX size={14} /></button>
            )}
          </div>
          <button type="submit" className="hero__search-btn">
            <FiSearch size={15} /> Search
          </button>
        </form>

        <div className="hero__suggestions">
          {["Inception", "Breaking Bad", "The Dark Knight", "Interstellar"].map((s) => (
            <button key={s} className="suggestion-pill" onClick={() => onSearch(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="hero__dots">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            className={`hero__dot ${i === slide ? "hero__dot--active" : ""}`}
            onClick={() => setSlide(i)}
          />
        ))}
      </div>
    </div>
  );
}

function Navbar({ onNavigate, currentPage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { id: "home", label: "Home", icon: FiHome },
    { id: "trending", label: "Trending", icon: FiTrendingUp },
    { id: "search", label: "Search", icon: FiSearch },
    { id: "watchlist", label: "Watchlist", icon: FiBookmark },
    { id: "about", label: "About", icon: FiInfo },
  ];

  return (
    <nav className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="navbar__inner">
        <div className="navbar__logo" onClick={() => onNavigate("home")}>
          <FiFilm size={20} />
          <span>CINEMIX</span>
        </div>

        <ul className={`navbar__links ${menuOpen ? "navbar__links--open" : ""}`}>
          {navLinks.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                className={`navbar__link ${currentPage === id ? "navbar__link--active" : ""}`}
                onClick={() => { onNavigate(id); setMenuOpen(false); }}
              >
                <Icon size={14} /> {label}
              </button>
            </li>
          ))}
        </ul>

        <div className="navbar__right">
          <button className="navbar__search-icon" onClick={() => onNavigate("search")}>
            <FiSearch size={18} />
          </button>
          <button className="navbar__menu" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
}

function DetailModal({ imdbID, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const overlayRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    fetchMovieDetail(imdbID).then((d) => { setDetail(d); setLoading(false); });
  }, [imdbID]);

  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={(e) => e.target === overlayRef.current && onClose()}>
      <div className="modal">
        <button className="modal__close" onClick={onClose}><FiX size={20} /></button>
        {loading ? (
          <div className="modal__loading"><FiLoader size={32} className="spin" /></div>
        ) : !detail || detail.Response === "False" ? (
          <div className="modal__error"><FiAlertCircle size={32} /><p>Could not load details.</p></div>
        ) : (
          <div className="modal__content">
            <div className="modal__left">
              {detail.Poster && detail.Poster !== "N/A" ? (
                <img src={detail.Poster} alt={detail.Title} className="modal__poster" />
              ) : (
                <div className="modal__poster modal__poster--fallback"><FiFilm size={60} opacity={0.2} /></div>
              )}
              {detail.imdbRating && detail.imdbRating !== "N/A" && (
                <div className="modal__rating-big" style={{ "--badge-color": ratingColor(detail.imdbRating) }}>
                  <FiStar size={16} /><span>{detail.imdbRating}</span><small>/ 10</small>
                </div>
              )}
            </div>
            <div className="modal__right">
              <div className="modal__badges">
                <TypeBadge type={detail.Type} />
                {detail.Rated && detail.Rated !== "N/A" && <span className="rated-badge">{detail.Rated}</span>}
              </div>
              <h2 className="modal__title">{detail.Title}</h2>
              <p className="modal__year-line">{detail.Year}</p>
              <p className="modal__plot">{detail.Plot}</p>
              <div className="modal__meta-grid">
                {detail.Runtime && detail.Runtime !== "N/A" && (
                  <div className="meta-item"><FiClock size={14} /><span>{detail.Runtime}</span></div>
                )}
                {detail.Genre && detail.Genre !== "N/A" && (
                  <div className="meta-item"><FiFilm size={14} /><span>{detail.Genre}</span></div>
                )}
                {detail.Language && detail.Language !== "N/A" && (
                  <div className="meta-item"><FiGlobe size={14} /><span>{detail.Language}</span></div>
                )}
                {detail.Awards && detail.Awards !== "N/A" && (
                  <div className="meta-item meta-item--full"><FiAward size={14} /><span>{detail.Awards}</span></div>
                )}
              </div>
              {detail.Director && detail.Director !== "N/A" && (
                <div className="modal__crew">
                  <span className="crew-label">Director</span>
                  <span className="crew-value">{detail.Director}</span>
                </div>
              )}
              {detail.Actors && detail.Actors !== "N/A" && (
                <div className="modal__crew">
                  <FiUsers size={13} /><span className="crew-value">{detail.Actors}</span>
                </div>
              )}
              {detail.Ratings && detail.Ratings.length > 0 && (
                <div className="modal__scores">
                  {detail.Ratings.map((r) => (
                    <div key={r.Source} className="score-pill">
                      <span className="score-pill__source">{r.Source.replace("Internet Movie Database", "IMDb")}</span>
                      <span className="score-pill__value">{r.Value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SearchPage({ initialQuery, onMovieClick }) {
  const [inputVal, setInputVal] = useState(initialQuery || "");
  const [query, setQuery] = useState(initialQuery || "");
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef(null);

  const search = useCallback(async (q, pg = 1) => {
    if (!q.trim()) return;
    setLoading(true); setError("");
    if (pg === 1) setMovies([]);
    try {
      const data = await fetchMovies(q, pg);
      if (data.Response === "True") {
        setMovies((prev) => pg === 1 ? data.Search : [...prev, ...data.Search]);
        setTotalResults(parseInt(data.totalResults, 10));
      } else {
        setError(data.Error || "No results found."); setMovies([]); setTotalResults(0);
      }
    } catch { setError("Network error."); }
    finally { setLoading(false); setHasSearched(true); }
  }, []);

  useEffect(() => { if (initialQuery) search(initialQuery, 1); }, [initialQuery]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!inputVal.trim()) return;
    setQuery(inputVal); setPage(1); search(inputVal, 1);
  };

  const handleLoadMore = () => { const n = page + 1; setPage(n); search(query, n); };

  return (
    <div className="search-page">
      <div className="search-page__header">
        <h1 className="search-page__title">Search</h1>
        <p className="search-page__sub">Discover millions of movies, series & more</p>
      </div>
      <section className="search-section">
        <form className="search-form" onSubmit={handleSubmit}>
          <div className="search-box">
            <FiSearch className="search-box__icon" size={18} />
            <input
              ref={inputRef}
              className="search-box__input"
              type="text"
              placeholder="Search movies, series, games..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              autoComplete="off"
            />
            {inputVal && (
              <button type="button" className="search-box__clear" onClick={() => setInputVal("")}>
                <FiX size={16} />
              </button>
            )}
          </div>
          <button type="submit" className="search-btn" disabled={loading}>
            {loading && page === 1 ? <FiLoader className="spin" size={16} /> : <><FiSearch size={15} /> Search</>}
          </button>
        </form>
      </section>
      <main className="main">
        {hasSearched && !loading && !error && movies.length > 0 && (
          <div className="results-bar">
            Showing <strong>{movies.length}</strong> of <strong>{totalResults}</strong> for <em>"{query}"</em>
          </div>
        )}
        {error && (
          <div className="empty-state">
            <FiAlertCircle size={40} className="empty-state__icon" />
            <p className="empty-state__title">{error}</p>
          </div>
        )}
        {!hasSearched && (
          <div className="hero-suggestions" style={{ justifyContent: "flex-start", padding: "20px 0" }}>
            {["Inception", "Breaking Bad", "The Dark Knight", "Interstellar", "Avatar", "Avengers"].map((s) => (
              <button key={s} className="suggestion-pill" onClick={() => { setInputVal(s); setQuery(s); setPage(1); search(s, 1); }}>{s}</button>
            ))}
          </div>
        )}
        {movies.length > 0 && (
          <div className="movie-grid">
            {movies.map((m) => <MovieCard key={m.imdbID} movie={m} onClick={onMovieClick} />)}
            {loading && Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={`sk-${i}`} />)}
          </div>
        )}
        {!loading && movies.length < totalResults && movies.length > 0 && (
          <div className="load-more-wrap">
            <button className="load-more-btn" onClick={handleLoadMore}>Load More <FiChevronRight size={15} /></button>
          </div>
        )}
      </main>
    </div>
  );
}

/* ── MAIN APP ── */
export default function App() {
  const [page, setPage] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedID, setSelectedID] = useState(null);

  const handleSearch = (q) => {
    setSearchQuery(q);
    setPage("search");
  };

  const handleNavigate = (id) => {
    setPage(id);
    if (id !== "search") setSearchQuery("");
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <div className="app__grain" />
        <Navbar onNavigate={handleNavigate} currentPage={page} />

        {page === "home" && (
          <>
            <HeroSection onSearch={handleSearch} />
            <div className="categories-section">
              <div className="categories-section__header">
                <h2 className="categories-section__title">Browse by Category</h2>
                <p className="categories-section__sub">Explore thousands of titles across every genre</p>
              </div>
              <div className="category-chips">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    className="category-chip"
                    style={{ "--cat-color": cat.color }}
                    onClick={() => handleSearch(cat.query)}
                  >
                    <span>{cat.icon}</span> {cat.label}
                  </button>
                ))}
              </div>
              {CATEGORIES.map((cat) => (
                <CategoryRow key={cat.id} category={cat} onMovieClick={setSelectedID} />
              ))}
            </div>
          </>
        )}

        {page === "search" && (
          <div style={{ paddingTop: "70px" }}>
            <SearchPage initialQuery={searchQuery} onMovieClick={setSelectedID} />
          </div>
        )}

        {page === "trending" && (
          <div style={{ paddingTop: "70px" }}>
            <SearchPage initialQuery="trending 2024" onMovieClick={setSelectedID} />
          </div>
        )}

        {(page === "watchlist" || page === "about") && (
          <div className="placeholder-page">
            <div className="placeholder-page__inner">
              <FiHeart size={48} />
              <h2>{page === "watchlist" ? "Your Watchlist" : "About CINEMIX"}</h2>
              <p>{page === "watchlist" ? "Save movies to watch later. Coming soon!" : "CINEMIX — Discover the universe of cinema. Built with React & OMDB API."}</p>
              <button className="search-btn" onClick={() => setPage("home")}>
                <FiHome size={15} /> Go Home
              </button>
            </div>
          </div>
        )}

        {selectedID && (
          <DetailModal imdbID={selectedID} onClose={() => setSelectedID(null)} />
        )}
      </div>
    </>
  );
}

/* ── CSS ── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0a0a0f;
    --surface: #121218;
    --surface2: #1a1a24;
    --border: rgba(255,255,255,0.07);
    --text: #e8e8f0;
    --text-muted: #7070a0;
    --accent: #c8a24a;
    --accent-glow: rgba(200,162,74,0.18);
    --red: #e05050;
    --radius: 12px;
    --radius-sm: 8px;
    --font-display: 'Bebas Neue', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --transition: 0.22s cubic-bezier(0.4,0,0.2,1);
  }
  html { scroll-behavior: smooth; }
  body { font-family: var(--font-body); background: var(--bg); color: var(--text); min-height: 100vh; -webkit-font-smoothing: antialiased; }

  .app { position: relative; min-height: 100vh; overflow-x: hidden; }
  .app__grain {
    pointer-events: none; position: fixed; inset: 0; z-index: 999;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
    opacity: 0.45;
  }

  /* ── NAVBAR ── */
  .navbar {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    padding: 0 24px;
    transition: background var(--transition), backdrop-filter var(--transition), border-color var(--transition);
    border-bottom: 1px solid transparent;
  }
  .navbar--scrolled {
    background: rgba(10,10,15,0.92);
    backdrop-filter: blur(20px);
    border-color: var(--border);
  }
  .navbar__inner {
    max-width: 1300px; margin: 0 auto;
    display: flex; align-items: center; gap: 32px;
    height: 66px;
  }
  .navbar__logo {
    display: flex; align-items: center; gap: 9px;
    font-family: var(--font-display); font-size: 28px; letter-spacing: 5px;
    color: var(--accent); cursor: pointer; flex-shrink: 0;
    transition: opacity var(--transition);
  }
  .navbar__logo:hover { opacity: 0.8; }
  .navbar__links {
    display: flex; align-items: center; gap: 4px;
    list-style: none; flex: 1;
  }
  .navbar__link {
    display: flex; align-items: center; gap: 6px;
    background: none; border: none; cursor: pointer;
    color: var(--text-muted); font-family: var(--font-body); font-size: 13px; font-weight: 500;
    padding: 8px 14px; border-radius: 8px;
    transition: all var(--transition);
  }
  .navbar__link:hover { color: var(--text); background: var(--surface); }
  .navbar__link--active { color: var(--accent); background: var(--accent-glow); }
  .navbar__right { margin-left: auto; display: flex; align-items: center; gap: 8px; }
  .navbar__search-icon {
    display: none; background: none; border: none; cursor: pointer;
    color: var(--text-muted); padding: 8px; border-radius: 8px;
    transition: color var(--transition);
  }
  .navbar__search-icon:hover { color: var(--accent); }
  .navbar__menu {
    display: none; background: none; border: none; cursor: pointer;
    color: var(--text-muted); padding: 8px; transition: color var(--transition);
  }
  .navbar__menu:hover { color: var(--text); }

  /* ── HERO ── */
  .hero {
    min-height: 100vh; position: relative; overflow: hidden;
    display: flex; align-items: center;
    transition: background 1.5s ease;
  }
  .hero__particles { position: absolute; inset: 0; pointer-events: none; }
  .hero__particle {
    position: absolute;
    width: 2px; height: 2px;
    background: var(--accent);
    border-radius: 50%;
    opacity: 0;
    left: calc(var(--i) * 5.2%);
    top: calc((var(--i) * 13%) % 100%);
    animation: particle-float calc(4s + var(--i) * 0.3s) ease-in-out infinite;
    animation-delay: calc(var(--i) * 0.4s);
  }
  @keyframes particle-float {
    0%, 100% { opacity: 0; transform: translateY(0) scale(1); }
    50% { opacity: 0.6; transform: translateY(-40px) scale(1.5); }
  }
  .hero__content {
    position: relative; z-index: 2;
    max-width: 780px; margin: 0 auto;
    padding: 120px 24px 80px;
    text-align: center;
    animation: fadeUp 0.8s ease;
  }
  .hero__badge {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--accent-glow); border: 1px solid rgba(200,162,74,0.3);
    color: var(--accent); font-size: 11px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase;
    padding: 5px 14px; border-radius: 50px; margin-bottom: 24px;
  }
  .hero__title {
    font-family: var(--font-display); font-size: clamp(64px, 10vw, 110px);
    letter-spacing: 6px; color: var(--text); line-height: 0.95;
    text-shadow: 0 0 80px rgba(200,162,74,0.15);
    margin-bottom: 16px;
  }
  .hero__tagline {
    font-size: 15px; color: var(--text-muted); font-style: italic;
    max-width: 500px; margin: 0 auto 8px; line-height: 1.6;
  }
  .hero__year {
    font-size: 12px; color: var(--accent); font-weight: 600; letter-spacing: 2px;
    margin-bottom: 40px;
  }
  .hero__search {
    display: flex; gap: 10px; max-width: 600px; margin: 0 auto 24px;
  }
  .hero__search-box {
    flex: 1; display: flex; align-items: center; gap: 10px;
    background: rgba(18,18,24,0.8); backdrop-filter: blur(10px);
    border: 1px solid var(--border); border-radius: var(--radius); padding: 0 16px;
    transition: border-color var(--transition), box-shadow var(--transition);
  }
  .hero__search-box:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
  .hero__search-box svg { color: var(--text-muted); flex-shrink: 0; }
  .hero__search-box input {
    flex: 1; background: transparent; border: none; outline: none;
    color: var(--text); font-family: var(--font-body); font-size: 15px; padding: 14px 0;
  }
  .hero__search-box input::placeholder { color: var(--text-muted); }
  .hero__search-box button {
    background: none; border: none; cursor: pointer; color: var(--text-muted);
    display: flex; align-items: center; padding: 4px; border-radius: 50%;
    transition: color var(--transition);
  }
  .hero__search-box button:hover { color: var(--text); }
  .hero__search-btn {
    display: flex; align-items: center; gap: 7px;
    background: var(--accent); border: none; cursor: pointer;
    color: #1a1200; font-family: var(--font-body); font-size: 14px; font-weight: 600;
    padding: 0 24px; border-radius: var(--radius);
    transition: background var(--transition), transform var(--transition); white-space: nowrap;
  }
  .hero__search-btn:hover { background: #e0b850; }
  .hero__search-btn:active { transform: scale(0.97); }
  .hero__suggestions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .hero__dots {
    position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
    display: flex; gap: 8px; z-index: 2;
  }
  .hero__dot {
    width: 6px; height: 6px; border-radius: 50%; border: none; cursor: pointer;
    background: rgba(255,255,255,0.2); transition: all var(--transition);
  }
  .hero__dot--active { background: var(--accent); width: 20px; border-radius: 3px; }

  /* ── CATEGORIES ── */
  .categories-section { padding: 60px 0 80px; }
  .categories-section__header { text-align: center; margin-bottom: 32px; padding: 0 24px; }
  .categories-section__title {
    font-family: var(--font-display); font-size: 40px; letter-spacing: 3px; color: var(--text);
    margin-bottom: 8px;
  }
  .categories-section__sub { font-size: 14px; color: var(--text-muted); }
  .category-chips {
    display: flex; gap: 10px; flex-wrap: wrap;
    justify-content: center; padding: 0 24px 40px; max-width: 1300px; margin: 0 auto;
  }
  .category-chip {
    display: flex; align-items: center; gap: 7px;
    background: var(--surface); border: 1px solid var(--border);
    color: var(--text-muted); font-family: var(--font-body); font-size: 13px; font-weight: 500;
    padding: 9px 18px; border-radius: 50px; cursor: pointer;
    transition: all var(--transition);
  }
  .category-chip:hover {
    border-color: var(--cat-color); color: var(--cat-color);
    background: color-mix(in srgb, var(--cat-color) 10%, var(--surface));
    box-shadow: 0 0 20px color-mix(in srgb, var(--cat-color) 20%, transparent);
  }

  /* ── CATEGORY ROW ── */
  .category-row { margin-bottom: 48px; }
  .category-row__header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 24px; margin-bottom: 18px; max-width: 1300px; margin-left: auto; margin-right: auto;
  }
  .category-row__label { display: flex; align-items: center; gap: 12px; }
  .category-row__icon { font-size: 22px; }
  .category-row__title {
    font-family: var(--font-display); font-size: 26px; letter-spacing: 2px;
    color: var(--cat-color, var(--text));
  }
  .category-row__line { height: 2px; width: 40px; border-radius: 2px; display: block; }
  .category-row__nav { display: flex; gap: 6px; }
  .scroll-btn {
    width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
    background: var(--surface); border: 1px solid var(--border);
    color: var(--text-muted); display: flex; align-items: center; justify-content: center;
    transition: all var(--transition);
  }
  .scroll-btn:hover { border-color: var(--accent); color: var(--accent); }
  .category-row__track {
    display: flex; gap: 14px; overflow-x: auto; padding: 4px 24px 12px;
    scrollbar-width: none;
    scroll-snap-type: x mandatory;
  }
  .category-row__track::-webkit-scrollbar { display: none; }
  .category-row__track .movie-card { flex-shrink: 0; width: 160px; scroll-snap-align: start; }

  /* ── MOVIE CARD ── */
  .movie-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
    overflow: hidden; cursor: pointer;
    transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
    animation: fadeUp 0.35s ease both;
  }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .movie-card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.5); border-color: rgba(200,162,74,0.3); }
  .movie-card__poster-wrap { position: relative; aspect-ratio: 2/3; overflow: hidden; }
  .movie-card__poster { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; display: block; }
  .movie-card:hover .movie-card__poster { transform: scale(1.05); }
  .movie-card__poster--fallback {
    width: 100%; height: 100%; background: var(--surface2);
    display: flex; align-items: center; justify-content: center; color: var(--text-muted);
  }
  .movie-card__overlay {
    position: absolute; inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%);
    opacity: 0; transition: opacity var(--transition);
    display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 14px; gap: 8px;
  }
  .movie-card:hover .movie-card__overlay { opacity: 1; }
  .movie-card__play {
    width: 40px; height: 40px; border-radius: 50%;
    background: var(--accent); border: none; cursor: pointer;
    display: flex; align-items: center; justify-content: center; color: #1a1200;
    transform: scale(0.8); transition: transform var(--transition);
  }
  .movie-card:hover .movie-card__play { transform: scale(1); }
  .movie-card__cta {
    display: flex; align-items: center; gap: 4px;
    color: rgba(255,255,255,0.7); font-size: 11px; font-weight: 500; letter-spacing: 0.3px;
  }
  .movie-card__top-badge { position: absolute; top: 8px; left: 8px; }
  .movie-card__info { padding: 10px 11px 12px; }
  .movie-card__title {
    font-size: 12px; font-weight: 500; line-height: 1.4; margin-bottom: 5px;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .movie-card__meta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .movie-card__year { display: flex; align-items: center; gap: 3px; font-size: 11px; color: var(--text-muted); }

  /* ── BADGES ── */
  .type-badge {
    display: inline-flex; align-items: center; gap: 3px;
    font-size: 10px; font-weight: 500; letter-spacing: 0.3px;
    padding: 2px 6px; border-radius: 4px; text-transform: uppercase;
  }
  .type-badge--movie { background: rgba(100,140,255,0.12); color: #88aaff; border: 1px solid rgba(100,140,255,0.3); }
  .type-badge--series { background: rgba(100,220,180,0.12); color: #66ddbb; border: 1px solid rgba(100,220,180,0.3); }
  .type-badge--game { background: rgba(220,120,255,0.12); color: #dd88ff; border: 1px solid rgba(220,120,255,0.3); }
  .rated-badge {
    font-size: 10px; font-weight: 600; letter-spacing: 0.5px; padding: 2px 7px; border-radius: 4px;
    background: var(--surface2); border: 1px solid var(--border); color: var(--text-muted);
  }

  /* ── SKELETON ── */
  .skeleton {
    background: linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%);
    background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 6px;
  }
  @keyframes shimmer { to { background-position: -200% 0; } }
  .skeleton-card { cursor: default; pointer-events: none; }
  .skeleton-poster { aspect-ratio: 2/3; border-radius: 0; }
  .skeleton-title { height: 12px; margin: 10px 11px 8px; }
  .skeleton-meta { height: 10px; margin: 0 11px 12px; width: 60%; }

  /* ── SUGGESTION PILLS ── */
  .suggestion-pill {
    background: rgba(18,18,24,0.7); backdrop-filter: blur(8px);
    border: 1px solid var(--border); color: var(--text-muted);
    font-family: var(--font-body); font-size: 12px;
    padding: 7px 15px; border-radius: 50px; cursor: pointer;
    transition: all var(--transition);
  }
  .suggestion-pill:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-glow); }

  /* ── SEARCH PAGE ── */
  .search-page { max-width: 1300px; margin: 0 auto; padding: 40px 24px 0; }
  .search-page__header { margin-bottom: 28px; }
  .search-page__title { font-family: var(--font-display); font-size: 48px; letter-spacing: 3px; margin-bottom: 4px; }
  .search-page__sub { font-size: 14px; color: var(--text-muted); }
  .search-section { padding: 0 0 32px; max-width: 100%; }
  .search-form { display: flex; gap: 10px; }
  .search-box {
    flex: 1; display: flex; align-items: center; gap: 10px;
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 0 16px;
    transition: border-color var(--transition), box-shadow var(--transition);
  }
  .search-box:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
  .search-box__icon { color: var(--text-muted); flex-shrink: 0; }
  .search-box__input {
    flex: 1; background: transparent; border: none; outline: none;
    color: var(--text); font-family: var(--font-body); font-size: 15px; padding: 14px 0;
  }
  .search-box__input::placeholder { color: var(--text-muted); }
  .search-box__clear {
    background: none; border: none; cursor: pointer; color: var(--text-muted);
    display: flex; align-items: center; transition: color var(--transition); padding: 4px; border-radius: 50%;
  }
  .search-box__clear:hover { color: var(--text); }
  .search-btn {
    display: flex; align-items: center; gap: 7px;
    background: var(--accent); border: none; cursor: pointer;
    color: #1a1200; font-family: var(--font-body); font-size: 14px; font-weight: 600; letter-spacing: 0.5px;
    padding: 0 22px; border-radius: var(--radius);
    transition: background var(--transition), transform var(--transition); white-space: nowrap;
  }
  .search-btn:hover { background: #e0b850; }
  .search-btn:active { transform: scale(0.97); }
  .search-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .main { padding: 0 0 80px; }
  .results-bar { font-size: 13px; color: var(--text-muted); padding: 0 0 20px; border-bottom: 1px solid var(--border); margin-bottom: 28px; }
  .results-bar strong { color: var(--text); }
  .results-bar em { color: var(--accent); font-style: normal; }
  .movie-grid {
    display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 18px;
  }
  .empty-state { text-align: center; padding: 80px 20px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
  .empty-state__icon { color: var(--text-muted); }
  .empty-state__title { font-size: 16px; color: var(--text-muted); max-width: 300px; }
  .load-more-wrap { text-align: center; margin-top: 40px; }
  .load-more-btn {
    display: inline-flex; align-items: center; gap: 7px;
    background: transparent; border: 1px solid var(--border);
    color: var(--text-muted); font-family: var(--font-body); font-size: 14px;
    padding: 12px 28px; border-radius: 50px; cursor: pointer; transition: all var(--transition);
  }
  .load-more-btn:hover { border-color: var(--accent); color: var(--accent); box-shadow: 0 0 20px var(--accent-glow); }

  /* ── MODAL ── */
  .modal-overlay {
    position: fixed; inset: 0; z-index: 1000;
    background: rgba(0,0,0,0.85); backdrop-filter: blur(12px);
    display: flex; align-items: center; justify-content: center; padding: 20px;
    animation: fadeIn 0.2s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal {
    background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
    width: 100%; max-width: 800px; max-height: 90vh; overflow-y: auto; position: relative;
    animation: slideUp 0.28s cubic-bezier(0.34,1.56,0.64,1);
    scrollbar-width: thin; scrollbar-color: var(--border) transparent;
  }
  @keyframes slideUp { from { opacity: 0; transform: translateY(30px) scale(0.97); } to { opacity: 1; transform: none; } }
  .modal__close {
    position: sticky; top: 14px; left: calc(100% - 50px); float: right; margin: 14px 14px 0 0;
    background: var(--surface2); border: 1px solid var(--border); color: var(--text-muted); border-radius: 50%;
    width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all var(--transition); z-index: 2;
  }
  .modal__close:hover { border-color: var(--red); color: var(--red); }
  .modal__loading, .modal__error {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 16px; padding: 80px 20px; color: var(--text-muted);
  }
  .modal__content { display: flex; gap: 0; padding: 0 0 28px; }
  .modal__left {
    width: 200px; flex-shrink: 0; padding: 28px 0 0 28px;
    display: flex; flex-direction: column; gap: 14px; align-items: center;
  }
  .modal__poster { width: 100%; border-radius: var(--radius); display: block; object-fit: cover; aspect-ratio: 2/3; }
  .modal__poster--fallback {
    aspect-ratio: 2/3; width: 100%; background: var(--surface2); border-radius: var(--radius);
    display: flex; align-items: center; justify-content: center; color: var(--text-muted);
  }
  .modal__rating-big {
    display: flex; align-items: center; gap: 6px; color: var(--badge-color);
    font-size: 20px; font-weight: 700; background: rgba(0,0,0,0.3);
    border: 1px solid var(--badge-color); padding: 8px 14px; border-radius: var(--radius-sm);
    width: 100%; justify-content: center;
  }
  .modal__rating-big small { font-size: 12px; color: var(--text-muted); }
  .modal__right { flex: 1; padding: 28px 28px 0; display: flex; flex-direction: column; gap: 14px; }
  .modal__badges { display: flex; gap: 8px; flex-wrap: wrap; }
  .modal__title { font-family: var(--font-display); font-size: 34px; letter-spacing: 1px; line-height: 1.1; color: var(--text); }
  .modal__year-line { font-size: 13px; color: var(--text-muted); margin-top: -8px; }
  .modal__plot { font-size: 14px; color: #b0b0d0; line-height: 1.7; border-left: 2px solid var(--accent); padding-left: 14px; }
  .modal__meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .meta-item {
    display: flex; align-items: flex-start; gap: 7px; font-size: 13px; color: var(--text-muted);
    background: var(--surface2); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 10px;
  }
  .meta-item svg { flex-shrink: 0; margin-top: 1px; color: var(--accent); }
  .meta-item--full { grid-column: 1 / -1; }
  .modal__crew { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; }
  .modal__crew svg { color: var(--text-muted); margin-top: 2px; flex-shrink: 0; }
  .crew-label { color: var(--text-muted); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; min-width: 56px; }
  .crew-value { color: var(--text); }
  .modal__scores { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
  .score-pill { background: var(--surface2); border: 1px solid var(--border); border-radius: 6px; padding: 6px 11px; display: flex; flex-direction: column; gap: 2px; }
  .score-pill__source { font-size: 10px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
  .score-pill__value { font-size: 14px; font-weight: 600; color: var(--accent); }

  /* ── PLACEHOLDER ── */
  .placeholder-page {
    min-height: 100vh; display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .placeholder-page__inner {
    text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px;
    max-width: 400px;
  }
  .placeholder-page__inner svg { color: var(--accent); }
  .placeholder-page__inner h2 { font-family: var(--font-display); font-size: 36px; letter-spacing: 2px; }
  .placeholder-page__inner p { font-size: 14px; color: var(--text-muted); line-height: 1.6; }

  /* ── SPIN ── */
  .spin { animation: spin 0.8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── RESPONSIVE ── */
  @media (max-width: 768px) {
    .navbar__links {
      position: fixed; top: 66px; left: 0; right: 0;
      background: rgba(10,10,15,0.97); backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border);
      flex-direction: column; padding: 12px; gap: 4px;
      display: none;
    }
    .navbar__links--open { display: flex; }
    .navbar__link { width: 100%; justify-content: flex-start; padding: 12px 16px; border-radius: 10px; }
    .navbar__menu { display: flex; }
    .navbar__search-icon { display: flex; }
    .hero__title { font-size: clamp(48px, 12vw, 80px); }
    .hero__search { flex-direction: column; }
    .hero__search-btn { padding: 14px; justify-content: center; }
    .modal__content { flex-direction: column; }
    .modal__left { width: 100%; padding: 20px 20px 0; flex-direction: row; align-items: flex-start; }
    .modal__poster { width: 120px; }
    .modal__right { padding: 16px 20px 0; }
    .modal__title { font-size: 26px; }
    .modal__meta-grid { grid-template-columns: 1fr; }
    .movie-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
  }
  @media (max-width: 480px) {
    .category-row__track .movie-card { width: 140px; }
    .movie-grid { grid-template-columns: repeat(2, 1fr); }
  }
`;
