import {useState, useEffect} from "react";
import {NavLink, useNavigate} from 'react-router-dom';
import '../css/styles.css';
import AuthModal from "./AuthModal.jsx";
import axios from "axios";

const getSavedUser = () => {
    const savedUser = localStorage.getItem('userData');
    return savedUser ? JSON.parse(savedUser) : null;
};

function TopNav() {
    const [modal, setModal] = useState(false);
    const [type, setType] = useState("signin");
    const [user, setUser] = useState(getSavedUser);
    const navigate = useNavigate();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState(null);
    const [open, setOpen] = useState(false);

    const toggle = () => setModal(!modal);

    const handleOpen = (authType) => {
        setType(authType);
        toggle();
    };

    useEffect(() => {
        if (!query.trim()) return;

        const searchTimer = setTimeout(async () => {
            try {
                const res = await axios.get(`http://127.0.0.1:8000/MusicApp/api/search/?q=${query}`);
                setResults(res.data);
                setOpen(true);
            } catch (e) {
                console.error("Erro na pesquisa", e);
            }
        }, 300);

        return () => clearTimeout(searchTimer);
    }, [query]);

    const handleSearchChange = (event) => {
        const value = event.target.value;
        setQuery(value);
        if (!value.trim()) {
            setResults(null);
            setOpen(false);
        }
    };

    const goTo = (path) => {
        setOpen(false);
        setQuery("");
        navigate(path);
    };

    const hasResults = results && (results.artists?.length || results.albums?.length || results.music?.length);

    const handleAuthSuccess = (userData) => {
        localStorage.setItem('authToken', userData.token);
        localStorage.setItem('userData', JSON.stringify({
            id: userData.id,
            username: userData.username,
            email: userData.email,
            is_staff: userData.is_staff
        }));
        setUser(userData);
    };

    const handleLogout = () => {
        const token = localStorage.getItem('authToken');
        axios.post('http://127.0.0.1:8000/MusicApp/api/auth/logout/', {}, {
            headers: {'Authorization': `Token ${token}`}
        }).finally(() => {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
            setUser(null);
            navigate('/');
        });
    };

    return (
        <header>
            <nav className="top-nav-container">
                <div className="logo">
                    <NavLink to="/" className="logo-link">MusicApp</NavLink>
                </div>

                <div className="nav-links">
                    {user ? (
                        <>
                            <a
                                className="nav-item"
                                style={{color: '#d4a574', fontWeight: 'bold', cursor: 'pointer'}}
                                onClick={() => navigate('/profile')}
                            >
                                👤 {user.username}
                            </a>
                            <a className="nav-item" style={{cursor: 'pointer'}} onClick={handleLogout}>Logout</a>
                        </>
                    ) : (
                        <>
                            <a className="nav-item" onClick={() => handleOpen("signin")}>Sign In</a>
                            <a className="nav-item" onClick={() => handleOpen("signup")}>Create Account</a>
                        </>
                    )}
                    <NavLink to="/albuns" className="nav-item">Álbuns</NavLink>
                    <NavLink to="/artists" className="nav-item">Artistas</NavLink>
                    <NavLink to="/articles" className="nav-item">Artigos</NavLink>
                    <NavLink to="/members" className="nav-item">Members</NavLink>
                    <NavLink to="/concertos" className="nav-item">Concertos</NavLink>
                    {/* Only show Staff Dashboard to staff users */}
                    {user?.is_staff && (
                        <NavLink to="/staff-dashboard" className="nav-item">Staff</NavLink>
                    )}
                </div>

                <div className="search-wrapper" style={{position: 'relative'}}>
    <img className="search-icon"
         src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAABlUlEQVR4AcSUiXHCMBBFSRoJVBKoJFAJUAmkEugEUonznsbrkcfyEUMGRl+W9/q7y1rvi3/+vY6gqqoDuADXje0EDn8tuFMBQdbgRqA9WAPXkm0L9upAyBENrxZB7XjBxYBXnps3fjxXYAeUqbOySSQtAgKcgOtMXIMbcMH5DpIM5RG4wtZzLxoCsre/ZnclmNkWndBpJ/Gy9inahbAhQPABXN9uI4gqPkfsFjlB9NTsxvzutYEV18fyIycoWxSktGkWwWQneu/ISn12G0JeQfTe+R/yUfflBn7A4MoJ7L1V+KE5KUVHsnc8/b8c3V67cG4I6r7GeMYXuyWg4ygk9iOM9phQxOl9NgRaQKKTX62VOCFm67UhDJ4yx9Yxldw7KggRd1eLQDUkBt9wthr/RN+F5Ef0K2BrfE9JUKXvuHRXh0ATAthfr4YdZwMKr448kFVoLmxprlOWUCRImpENYisYJZlNID8kZj1I8hDBFJKHCXpIHApVrcsuCeZuWbscDKcvhXpKBSkSmySgCY7oeRUYrIRfAAAA///cp7p+AAAABklEQVQDAJksojGKkqSVAAAAAElFTkSuQmCC"
         alt="lupa"
    />
    <input
        type="text"
        className="search-bar"
        value={query}
        onChange={handleSearchChange}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Pesquisar..."
    />
    {open && results && (
        <div className="search-dropdown">
            {results.artists?.map(a => (
                <div key={`artist-${a.id}`} className="search-result-item" onClick={() => goTo(`/artists/${a.id}/albums`)}>
                     <span className="result-type">Artista</span> {a.name}
                </div>
            ))}
            {results.albums?.map(a => (
                <div key={`album-${a.id}`} className="search-result-item" onClick={() => goTo(`/albums/${a.id}/tracks`)}>
                     <span className="result-type">Álbum</span> {a.title}
                </div>
            ))}
            {results.music?.map(m => (
                <div key={`music-${m.id}`} className="search-result-item" onClick={() => goTo(`/albums/${m.album}/tracks`)}>
                     <span className="result-type">Música</span> {m.title}
                </div>
            ))}
            {!hasResults && (
                <div className="search-no-results">Sem resultados para "{query}"</div>
            )}
        </div>
    )}
</div>
                <AuthModal
                    isOpen={modal}
                    toggle={toggle}
                    type={type}
                    onAuthSuccess={handleAuthSuccess}
                />
            </nav>
        </header>
    );
}

export default TopNav;
