import TopNav from "./TopNav.jsx";
import {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import axios from "axios";
import '../css/styles.css';
import {getAuthHeader} from "../utils/auth.js";

function Albuns() {
    const {artistId} = useParams();
    const navigate = useNavigate();
    const [artist, setArtist] = useState(null);
    const [albums, setAlbums] = useState([]);
    const [concerts, setConcerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [favArtists, setFavArtists] = useState([]);
    const [favAlbums, setFavAlbums] = useState([]);

    // Modal de álbum
    const [selectedAlbum, setSelectedAlbum] = useState(null);
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [nota, setNota] = useState(0);
    const [comentarioAvaliacao, setComentarioAvaliacao] = useState('');
    const [avaliacaoLoading, setAvaliacaoLoading] = useState(false);
    const [avaliacaoErro, setAvaliacaoErro] = useState('');
    const [likes, setLikes] = useState({});

    const isLoggedIn = !!localStorage.getItem('authToken');
    const user = JSON.parse(localStorage.getItem('userData') || 'null');


    useEffect(() => {
        axios.get(`http://127.0.0.1:8000/MusicApp/api/artists/${artistId}/`)
            .then(response => setArtist(response.data))
            .catch(error => console.error(error));

        axios.get(`http://127.0.0.1:8000/MusicApp/api/artists/${artistId}/albums/`)
            .then(response => { setAlbums(response.data); setLoading(false); })
            .catch(error => { console.error(error); setLoading(false); });

        axios.get(`http://127.0.0.1:8000/MusicApp/api/artistas/${artistId}/concertos/`)
            .then(response => setConcerts(response.data))
            .catch(error => console.error(error));

        if (isLoggedIn) {
            axios.get('http://127.0.0.1:8000/MusicApp/api/perfil/', { headers: getAuthHeader() })
                .then(res => {
                    setFavArtists(res.data.fav_artists.map(a => a.id));
                    setFavAlbums(res.data.albuns_preferidos.map(a => a.id));
                }).catch(() => {});
        }
    }, [artistId]);

    const handleAlbumClick = (album) => {
        setSelectedAlbum(album);
        setNota(0);
        setComentarioAvaliacao('');
        setAvaliacaoErro('');
        axios.get(`http://127.0.0.1:8000/MusicApp/api/albums/${album.id}/avaliacoes/`)            .then(res => {
                setAvaliacoes(res.data);
                // Initialize likes from backend response
                const likesMap = {};
                res.data.forEach(a => {
                    likesMap[a.id] = { total: a.likes_count, liked: a.user_has_liked };
                });
                setLikes(likesMap);
            })
            .catch(err => console.error(err));
    };

    const handleCloseModal = () => {
        setSelectedAlbum(null);
        setAvaliacoes([]);
        setLikes({});
    };

    const handleSubmitAvaliacao = async () => {
        if (nota === 0) { setAvaliacaoErro('Seleciona uma nota!'); return; }
        setAvaliacaoLoading(true);
        setAvaliacaoErro('');
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/albums/${selectedAlbum.id}/avaliacoes/`,
                { nota, comentario: comentarioAvaliacao },
                { headers: getAuthHeader() }
            );
            setAvaliacoes(prev => [res.data, ...prev]);
            setNota(0);
            setComentarioAvaliacao('');
        } catch (err) {
            setAvaliacaoErro(err.response?.data?.error || 'Erro ao avaliar');
        }
        setAvaliacaoLoading(false);
    };

    const handleToggleLike = async (avaliacaoId) => {
        if (!isLoggedIn) return;
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/avaliacoes/${avaliacaoId}/like/`,
                {},
                { headers: getAuthHeader() }
            );
            setLikes(prev => ({ ...prev, [avaliacaoId]: { liked: res.data.liked, total: res.data.total } }));
        } catch (err) { console.error(err); }
    };

    const handleDeleteAvaliacao = async (avaliacaoId) => {
        try {
            await axios.delete(
                `http://127.0.0.1:8000/MusicApp/api/avaliacoes/${avaliacaoId}/`,
                { headers: getAuthHeader() }
            );
            setAvaliacoes(prev => prev.filter(a => a.id !== avaliacaoId));
        } catch (err) { console.error(err); }
    };

    const toggleFavArtist = async () => {
        if (!isLoggedIn) return;
        const isFav = favArtists.includes(parseInt(artistId));
        const url = isFav
            ? `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-artist/${artistId}/remove/`
            : `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-artist/${artistId}/add/`;
        try {
            const res = await axios.post(url, {}, { headers: getAuthHeader() });
            setFavArtists(res.data.fav_artists.map(a => a.id));
        } catch (err) { console.error(err); }
    };

    const toggleFavAlbum = async (e, albumId) => {
        e.stopPropagation();
        if (!isLoggedIn) return;
        const isFav = favAlbums.includes(albumId);
        const url = isFav
            ? `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-album/${albumId}/remove/`
            : `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-album/${albumId}/add/`;
        try {
            const res = await axios.post(url, {}, { headers: getAuthHeader() });
            setFavAlbums(res.data.albuns_preferidos.map(a => a.id));
        } catch (err) { console.error(err); }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-PT', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const StarRating = ({ value, onChange }) => (
        <div style={{ display: 'flex', gap: '8px', margin: '10px 0' }}>
            {[1, 2, 3, 4, 5].map(star => (
                <span
                    key={star}
                    onClick={() => onChange && onChange(star)}
                    style={{
                        fontSize: '28px',
                        cursor: onChange ? 'pointer' : 'default',
                        color: star <= value ? '#d4a574' : '#555',
                        transition: 'color 0.2s'
                    }}
                >★</span>
            ))}
        </div>
    );

    return (
        <>
            <TopNav/>
            <div className="albums-container">
                {artist && (
                    <div className="artist-header"
                        style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.55),rgba(18,18,18,1)), url(${artist.photo_url})` }}
                    >
                        <div className="artist-overlay">
                            <img src={artist.photo_url} alt={artist.name} className="artist-image" />
                            <div className="artist-info">
                                <h1>{artist.name}</h1>
                                <p className="artist-bio">{artist.biography}</p>
                                {isLoggedIn && (
                                    <button onClick={toggleFavArtist} style={{
                                        marginTop: '10px', padding: '8px 16px',
                                        backgroundColor: favArtists.includes(parseInt(artistId)) ? '#d4a574' : 'transparent',
                                        color: favArtists.includes(parseInt(artistId)) ? '#000' : '#d4a574',
                                        border: '2px solid #d4a574', borderRadius: '20px',
                                        cursor: 'pointer', fontWeight: 'bold'
                                    }}>
                                        {favArtists.includes(parseInt(artistId)) ? '★ Favorito' : '☆ Adicionar aos Favoritos'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {concerts.length > 0 && (
                    <div className="concerts-section">
                        <h2>🎤 Próximos Concertos</h2>
                        <div className="concerts-list">
                            {concerts.map(concert => (
                                <div key={concert.id} className="concert-item">
                                    <div className="concert-date">
                                        <span className="date-day">{new Date(concert.data).getDate()}</span>
                                        <span className="date-month">{new Date(concert.data).toLocaleDateString('pt-PT', { month: 'short' })}</span>
                                    </div>
                                    <div className="concert-details">
                                        <h4>{concert.local}</h4>
                                        <p>{formatDate(concert.data)}</p>
                                    </div>
                                    {concert.link_bilhetes && (
                                        <a href={concert.link_bilhetes} target="_blank" rel="noopener noreferrer" className="ticket-link">
                                            Comprar Bilhetes
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {loading && <p className="loading">A carregar álbuns...</p>}
                {!loading && albums.length === 0 && <p className="empty">Nenhum álbum disponível</p>}

                <div className="album-grid">
                    {albums.map(album => (
                        <div key={album.id} className="album-card" onClick={() => handleAlbumClick(album)}>
                            {album.cover_url ? (
                                <img src={album.cover_url} alt={album.title} className="album-cover" />
                            ) : (
                                <div className="album-placeholder">🎵</div>
                            )}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 4px 0' }}>
                                <p className="album-title" style={{ margin: 0, flex: 1 }}>{album.title}</p>
                                {isLoggedIn && (
                                    <button onClick={(e) => toggleFavAlbum(e, album.id)} style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        fontSize: '18px', color: favAlbums.includes(album.id) ? '#d4a574' : '#888',
                                        padding: '0 4px', flexShrink: 0
                                    }}>
                                        {favAlbums.includes(album.id) ? '★' : '☆'}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ===== MODAL DO ÁLBUM ===== */}
            {selectedAlbum && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '650px' }}>
                        <button className="close-btn" onClick={handleCloseModal}>✕</button>

                        {/* Header do álbum */}
                        <div style={{ display: 'flex', gap: '20px', padding: '30px', alignItems: 'flex-start' }}>
                            {selectedAlbum.cover_url && (
                                <img src={selectedAlbum.cover_url} alt={selectedAlbum.title}
                                    style={{ width: '120px', height: '120px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }} />
                            )}
                            <div>
                                <h2 style={{ color: '#d4a574', margin: '0 0 8px' }}>{selectedAlbum.title}</h2>
                                {selectedAlbum.release_date && (
                                    <p style={{ color: '#aaa', margin: '0 0 15px', fontSize: '0.9rem' }}>{formatDate(selectedAlbum.release_date)}</p>
                                )}
                                <button
                                    onClick={() => navigate(`/albums/${selectedAlbum.id}/tracks`)}
                                    style={{
                                        padding: '8px 20px', backgroundColor: '#d4a574', color: '#1a1410',
                                        border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold'
                                    }}
                                >
                                    🎵 Ver Músicas
                                </button>
                            </div>
                        </div>

                        {/* Avaliações */}
                        <div style={{ padding: '0 30px 30px' }}>
                            <h3 style={{ color: '#d4a574', marginBottom: '15px' }}>⭐ Avaliações ({avaliacoes.length})</h3>

                            {/* Formulário de avaliação */}
                            {isLoggedIn ? (
                                avaliacoes.find(a => a.user.username === user?.username) ? (
                                    <p style={{ color: '#aaa', fontStyle: 'italic', marginBottom: '20px' }}>Já avaliaste este álbum.</p>
                                ) : (
                                    <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '15px', marginBottom: '20px' }}>
                                        <p style={{ color: '#ccc', margin: '0 0 5px' }}>A tua avaliação:</p>
                                        <StarRating value={nota} onChange={setNota} />
                                        <textarea
                                            placeholder="Escreve um comentário (opcional)..."
                                            value={comentarioAvaliacao}
                                            onChange={e => setComentarioAvaliacao(e.target.value)}
                                            rows={3}
                                            style={{
                                                width: '100%', padding: '10px', borderRadius: '6px',
                                                border: '1px solid rgba(212,165,116,0.3)', background: 'rgba(0,0,0,0.3)',
                                                color: '#fff', resize: 'vertical', boxSizing: 'border-box', marginBottom: '10px'
                                            }}
                                        />
                                        {avaliacaoErro && <p style={{ color: '#ff6b6b', margin: '0 0 10px' }}>{avaliacaoErro}</p>}
                                        <button
                                            onClick={handleSubmitAvaliacao}
                                            disabled={avaliacaoLoading || nota === 0}
                                            style={{
                                                padding: '8px 20px', backgroundColor: '#d4a574', color: '#1a1410',
                                                border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
                                            }}
                                        >
                                            {avaliacaoLoading ? 'A enviar...' : 'Avaliar'}
                                        </button>
                                    </div>
                                )
                            ) : (
                                <p style={{ color: '#aaa', marginBottom: '20px' }}>Faz <strong style={{ color: '#d4a574' }}>login</strong> para avaliar.</p>
                            )}

                            {/* Lista de avaliações */}
                            {avaliacoes.length === 0 && (
                                <p style={{ color: '#888', fontStyle: 'italic' }}>Ainda não há avaliações. Sê o primeiro!</p>
                            )}
                            {avaliacoes.map(avaliacao => (
                                <div key={avaliacao.id} style={{
                                    background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '15px',
                                    marginBottom: '12px', border: '1px solid rgba(212,165,116,0.15)'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                        <span style={{ color: '#d4a574', fontWeight: 'bold' }}>👤 {avaliacao.user.username}</span>
                                        <StarRating value={avaliacao.nota} />
                                        <span style={{ color: '#888', fontSize: '0.8rem', flex: 1 }}>{formatDate(avaliacao.data_criacao)}</span>
                                        {user && (user.username === avaliacao.user.username || user.is_staff) && (
                                            <button onClick={() => handleDeleteAvaliacao(avaliacao.id)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}>
                                                🗑️
                                            </button>
                                        )}
                                    </div>
                                    {avaliacao.comentario && (
                                        <p style={{ color: '#ddd', margin: '0 0 10px', fontSize: '0.95rem' }}>{avaliacao.comentario}</p>
                                    )}
                                    {/* Like button */}
                                    <button
                                        onClick={() => handleToggleLike(avaliacao.id)}
                                        disabled={!isLoggedIn}
                                        style={{
                                            background: 'none', border: '1px solid rgba(212,165,116,0.3)',
                                            borderRadius: '12px', padding: '4px 12px', cursor: isLoggedIn ? 'pointer' : 'default',
                                            color: likes[avaliacao.id]?.liked ? '#d4a574' : '#888', fontSize: '0.85rem'
                                        }}
                                    >
                                        ♥ {likes[avaliacao.id]?.total || 0}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Albuns;