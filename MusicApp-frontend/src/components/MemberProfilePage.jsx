import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import TopNav from './TopNav.jsx';
import '../css/styles.css';
import { API_BASE_URL } from '../constants/config.js';

function MemberProfilePage() {
    const { userId } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [perfil, setPerfil] = useState(null);
    const [comentarios, setComentarios] = useState([]);
    const [avaliacoes, setAvaliacoes] = useState([]);

    useEffect(() => {
        axios.get(`http://127.0.0.1:8000/MusicApp/api/users/${userId}/`)
            .then(res => {
                setUser(res.data.user);
                setPerfil(res.data.perfil);
                setComentarios(res.data.comentarios);
                setAvaliacoes(res.data.avaliacoes);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [userId]);

    if (loading) {
        return (
            <>
                <TopNav />
                <div className="profile-state">A carregar perfil...</div>
            </>
        );
    }

    if (!user) {
        return (
            <>
                <TopNav />
                <div className="profile-state">
                    Utilizador não encontrado
                </div>
            </>
        );
    }

    return (
        <>
            <TopNav />
            <div className="member-profile-background-image"></div>
            <div className="member-profile-page">

                {/* HEADER */}
                <div className="profile-header">

                    <div className="profile-avatar">
                        {perfil?.foto ? (
                            <img
                                src={`${API_BASE_URL}${perfil.foto}`}
                                alt={user.username}
                            />
                        ) : (
                            <div className="avatar-placeholder">👤</div>
                        )}
                    </div>

                    <div className="profile-info">
                        <h1>{user.username}</h1>
                        <p className="email">{user.email}</p>

                        {perfil?.bio && (
                            <p className="bio">{perfil.bio}</p>
                        )}

                        {perfil?.fav_artists?.length > 0 && (
                            <div className="fav-section">
                                <h3>🎵 Artistas favoritos</h3>

                                <div className="fav-artists">
                                    {perfil.fav_artists.map(artist => (
                                        <span
                                            key={artist.id}
                                            className="artist-chip"
                                            onClick={() =>
                                                navigate(`/artists/${artist.id}/albums`)
                                            }
                                        >
                                            {artist.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* COMMENTS */}
                <div className="section">
                    <h2>💬 Comentários ({comentarios.length})</h2>

                    {comentarios.length === 0 ? (
                        <p className="empty">Nenhum comentário</p>
                    ) : (
                        <div className="list">
                            {comentarios.map(c => (
                                <div key={c.id} className="card">
                                    <div className="card-header">
                                        <strong>📰 {c.artigo.titulo}</strong>
                                        <span>{new Date(c.data_criacao).toLocaleDateString()}</span>
                                    </div>
                                    <p>{c.texto}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* RATINGS */}
                <div className="section">
                    <h2>⭐ Avaliações ({avaliacoes.length})</h2>

                    {avaliacoes.length === 0 ? (
                        <p className="empty">Nenhuma avaliação</p>
                    ) : (
                        <div className="list">
                            {avaliacoes.map(a => (
                                <div key={a.id} className="card">
                                    <div className="card-header">
                                        <strong>
                                            {a.album
                                                ? `💿 ${a.album.title}`
                                                : `🎵 ${a.musica.title}`}
                                        </strong>
                                        <span>
                                            {new Date(a.data_criacao).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="stars">
                                        {'★'.repeat(a.nota)}{'☆'.repeat(5 - a.nota)}
                                    </div>

                                    {a.comentario && <p>{a.comentario}</p>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </>
    );
}

export default MemberProfilePage;