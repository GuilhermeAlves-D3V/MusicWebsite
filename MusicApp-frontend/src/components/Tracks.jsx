import {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import axios from "axios";
import TopNav from "./TopNav.jsx";
import '../css/styles.css';
import {getAuthHeader} from "../utils/auth.js";

function Tracks() {
    const {albumId} = useParams();
    const navigate = useNavigate();
    const [album, setAlbum] = useState(null);
    const [tracks, setTracks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [previewUrls, setPreviewUrls] = useState({});
    const [loadingPreview, setLoadingPreview] = useState({});
    const [favMusic, setFavMusic] = useState([]);

    // Avaliações por música
    const [avaliacoesMap, setAvaliacoesMap] = useState({});
    const [expandedTrack, setExpandedTrack] = useState(null);
    const [notaMap, setNotaMap] = useState({});
    const [comentarioMap, setComentarioMap] = useState({});
    const [likesMap, setLikesMap] = useState({});
    const [erroMap, setErroMap] = useState({});

    const isLoggedIn = !!localStorage.getItem('authToken');
    const user = JSON.parse(localStorage.getItem('userData') || 'null');


    useEffect(() => {
        axios.get(`http://127.0.0.1:8000/MusicApp/api/albums/${albumId}/`)
            .then(response => setAlbum(response.data))
            .catch(error => console.error(error));

        axios.get(`http://127.0.0.1:8000/MusicApp/api/albums/${albumId}/music/`)
            .then(response => { setTracks(response.data); setLoading(false); })
            .catch(error => { console.error(error); setLoading(false); });

        if (isLoggedIn) {
            axios.get('http://127.0.0.1:8000/MusicApp/api/perfil/', { headers: getAuthHeader() })
                .then(res => setFavMusic(res.data.musicas_preferidas.map(m => m.id)))
                .catch(() => {});
        }
    }, [albumId]);

    const handlePlay = (trackId) => {
        if (previewUrls[trackId]) return;
        setLoadingPreview(prev => ({...prev, [trackId]: true}));
        axios.get(`http://127.0.0.1:8000/MusicApp/api/music/${trackId}/preview/`)
            .then(response => {
                setPreviewUrls(prev => ({...prev, [trackId]: response.data.preview_url}));
                setLoadingPreview(prev => ({...prev, [trackId]: false}));
            })
            .catch(error => {
                console.error("Failed to get preview:", error);
                setLoadingPreview(prev => ({...prev, [trackId]: false}));
            });
    };

    const toggleFavMusic = async (e, musicId) => {
        e.stopPropagation();
        if (!isLoggedIn) return;
        const isFav = favMusic.includes(musicId);
        const url = isFav
            ? `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-music/${musicId}/remove/`
            : `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-music/${musicId}/add/`;
        try {
            const res = await axios.post(url, {}, {headers: getAuthHeader()});
            setFavMusic(res.data.musicas_preferidas.map(m => m.id));
        } catch (err) { console.error(err); }
    };

    const handleExpandTrack = async (trackId) => {
        if (expandedTrack === trackId) { setExpandedTrack(null); return; }
        setExpandedTrack(trackId);
        if (!avaliacoesMap[trackId]) {
            const res = await axios.get(`http://127.0.0.1:8000/MusicApp/api/music/${trackId}/avaliacoes/`);
            setAvaliacoesMap(prev => ({...prev, [trackId]: res.data}));
            const lm = {};
            res.data.forEach(a => { lm[a.id] = { total: a.likes_count, liked: a.user_has_liked }; });
            setLikesMap(prev => ({...prev, ...lm}));
        }
    };

    const handleSubmitAvaliacao = async (trackId) => {
        const nota = notaMap[trackId] || 0;
        if (nota === 0) { setErroMap(prev => ({...prev, [trackId]: 'Seleciona uma nota!'})); return; }
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/music/${trackId}/avaliacoes/`,
                { nota, comentario: comentarioMap[trackId] || '' },
                { headers: getAuthHeader() }
            );
            setAvaliacoesMap(prev => ({...prev, [trackId]: [res.data, ...(prev[trackId] || [])]}));
            setNotaMap(prev => ({...prev, [trackId]: 0}));
            setComentarioMap(prev => ({...prev, [trackId]: ''}));
            setErroMap(prev => ({...prev, [trackId]: ''}));
        } catch (err) {
            setErroMap(prev => ({...prev, [trackId]: err.response?.data?.error || 'Erro ao avaliar'}));
        }
    };

    const handleToggleLike = async (avaliacaoId) => {
        if (!isLoggedIn) return;
        const res = await axios.post(
            `http://127.0.0.1:8000/MusicApp/api/avaliacoes/${avaliacaoId}/like/`,
            {}, { headers: getAuthHeader() }
        );
        setLikesMap(prev => ({...prev, [avaliacaoId]: { liked: res.data.liked, total: res.data.total }}));
    };

    const handleDeleteAvaliacao = async (trackId, avaliacaoId) => {
        await axios.delete(`http://127.0.0.1:8000/MusicApp/api/avaliacoes/${avaliacaoId}/`, { headers: getAuthHeader() });
        setAvaliacoesMap(prev => ({...prev, [trackId]: prev[trackId].filter(a => a.id !== avaliacaoId)}));
    };

    const StarRating = ({ value, onChange }) => (
        <div style={{ display: 'flex', gap: '6px', margin: '6px 0' }}>
            {[1, 2, 3, 4, 5].map(star => (
                <span key={star} onClick={() => onChange && onChange(star)} style={{
                    fontSize: '22px', cursor: onChange ? 'pointer' : 'default',
                    color: star <= value ? '#d4a574' : '#555', transition: 'color 0.2s'
                }}>★</span>
            ))}
        </div>
    );

    const formatDate = (dateString) => new Date(dateString).toLocaleDateString('pt-PT', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    return (
        <>
            <TopNav/>
            {/* ← estética do Diogo mantida */}
            <div className="tracks-container" style={{
                backgroundImage: album?.cover_url
                    ? `
                        linear-gradient(to right, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.45) 18%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.45) 82%, rgba(0,0,0,0.96) 100%),
                        linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.65) 55%, rgba(0,0,0,0.96) 100%),
                        url(${album.cover_url})
                    `
                    : undefined
            }}>
                {album && (
                    <>
                        <h1>{album.title}</h1>
                        <p className="artist-name">por {album.artist.name}</p>
                    </>
                )}

                {loading && <p className="loading">A carregar músicas...</p>}
                {!loading && tracks.length === 0 && <p className="empty">Nenhuma música disponível</p>}

                <div className="tracks-list">
                    {tracks.map((track, index) => (
                        <div key={track.id} className="track-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                            {/* Linha principal */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div className="track-info">
                                    <span className="track-number">{index + 1}</span>
                                    <div>
                                        <p className="track-title">{track.title}</p>
                                        <p className="track-artist">{track.artist.name}</p>
                                    </div>
                                </div>

                                <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                                    {/* Botão avaliação */}
                                    <button
                                        onClick={() => handleExpandTrack(track.id)}
                                        style={{
                                            background: 'none', border: '1px solid rgba(212,165,116,0.4)',
                                            borderRadius: '12px', padding: '4px 10px',
                                            color: '#d4a574', cursor: 'pointer', fontSize: '12px'
                                        }}
                                    >
                                        {expandedTrack === track.id ? '▲ Fechar' : '⭐ Avaliar'}
                                    </button>

                                    {/* Favorito */}
                                    {isLoggedIn && (
                                        <button onClick={(e) => toggleFavMusic(e, track.id)} style={{
                                            padding: '4px 10px',
                                            backgroundColor: favMusic.includes(track.id) ? '#d4a574' : 'transparent',
                                            color: favMusic.includes(track.id) ? '#000' : '#d4a574',
                                            border: '1px solid #d4a574', borderRadius: '12px',
                                            cursor: 'pointer', fontSize: '12px'
                                        }}>
                                            {favMusic.includes(track.id) ? '★' : '☆'}
                                        </button>
                                    )}

                                    {/* Play */}
                                    {track.deezer_track_id ? (
                                        previewUrls[track.id] ? (
                                            <audio controls className="track-player" autoPlay>
                                                <source src={previewUrls[track.id]} type="audio/mpeg"/>
                                            </audio>
                                        ) : (
                                            <button className="play-btn" onClick={() => handlePlay(track.id)}
                                                disabled={loadingPreview[track.id]}>
                                                {loadingPreview[track.id] ? '⏳' : '▶️ Play'}
                                            </button>
                                        )
                                    ) : (
                                        <p className="no-preview">Sem preview</p>
                                    )}
                                </div>
                            </div>

                            {/* Secção de avaliações expandível */}
                            {expandedTrack === track.id && (
                                <div style={{
                                    marginTop: '15px', padding: '15px',
                                    background: 'rgba(0,0,0,0.2)', borderRadius: '8px',
                                    borderTop: '1px solid rgba(212,165,116,0.15)'
                                }}>
                                    <h4 style={{ color: '#d4a574', margin: '0 0 12px' }}>
                                        ⭐ Avaliações ({(avaliacoesMap[track.id] || []).length})
                                    </h4>

                                    {isLoggedIn ? (
                                        (avaliacoesMap[track.id] || []).find(a => a.user.username === user?.username) ? (
                                            <p style={{ color: '#aaa', fontStyle: 'italic', marginBottom: '12px' }}>Já avaliaste esta música.</p>
                                        ) : (
                                            <div style={{ marginBottom: '15px' }}>
                                                <StarRating
                                                    value={notaMap[track.id] || 0}
                                                    onChange={(v) => setNotaMap(prev => ({...prev, [track.id]: v}))}
                                                />
                                                <textarea
                                                    placeholder="Comentário (opcional)..."
                                                    value={comentarioMap[track.id] || ''}
                                                    onChange={e => setComentarioMap(prev => ({...prev, [track.id]: e.target.value}))}
                                                    rows={2}
                                                    style={{
                                                        width: '100%', padding: '8px', borderRadius: '6px',
                                                        border: '1px solid rgba(212,165,116,0.3)',
                                                        background: 'rgba(0,0,0,0.3)', color: '#fff',
                                                        resize: 'vertical', boxSizing: 'border-box', marginBottom: '8px'
                                                    }}
                                                />
                                                {erroMap[track.id] && <p style={{ color: '#ff6b6b', margin: '0 0 8px' }}>{erroMap[track.id]}</p>}
                                                <button onClick={() => handleSubmitAvaliacao(track.id)} style={{
                                                    padding: '6px 16px', backgroundColor: '#d4a574',
                                                    color: '#1a1410', border: 'none', borderRadius: '6px',
                                                    cursor: 'pointer', fontWeight: 'bold'
                                                }}>
                                                    Avaliar
                                                </button>
                                            </div>
                                        )
                                    ) : (
                                        <p style={{ color: '#aaa', marginBottom: '12px' }}>
                                            Faz <strong style={{ color: '#d4a574' }}>login</strong> para avaliar.
                                        </p>
                                    )}

                                    {(avaliacoesMap[track.id] || []).length === 0 && (
                                        <p style={{ color: '#888', fontStyle: 'italic' }}>Ainda não há avaliações.</p>
                                    )}
                                    {(avaliacoesMap[track.id] || []).map(avaliacao => (
                                        <div key={avaliacao.id} style={{
                                            background: 'rgba(0,0,0,0.2)', borderRadius: '8px',
                                            padding: '12px', marginBottom: '10px',
                                            border: '1px solid rgba(212,165,116,0.15)'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                                <span style={{ color: '#d4a574', fontWeight: 'bold' }}>👤 {avaliacao.user.username}</span>
                                                <StarRating value={avaliacao.nota} />
                                                <span style={{ color: '#888', fontSize: '0.8rem', flex: 1 }}>{formatDate(avaliacao.data_criacao)}</span>
                                                {user && (user.username === avaliacao.user.username || user.is_staff) && (
                                                    <button onClick={() => handleDeleteAvaliacao(track.id, avaliacao.id)}
                                                        style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.6 }}>
                                                        🗑️
                                                    </button>
                                                )}
                                            </div>
                                            {avaliacao.comentario && (
                                                <p style={{ color: '#ddd', margin: '0 0 8px', fontSize: '0.9rem' }}>{avaliacao.comentario}</p>
                                            )}
                                            <button onClick={() => handleToggleLike(avaliacao.id)} disabled={!isLoggedIn} style={{
                                                background: 'none', border: '1px solid rgba(212,165,116,0.3)',
                                                borderRadius: '12px', padding: '3px 10px',
                                                cursor: isLoggedIn ? 'pointer' : 'default',
                                                color: likesMap[avaliacao.id]?.liked ? '#d4a574' : '#888',
                                                fontSize: '0.8rem'
                                            }}>
                                                ♥ {likesMap[avaliacao.id]?.total || 0}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <button onClick={() => navigate(-1)} className="back-button">← Voltar</button>
            </div>
        </>
    );
}

export default Tracks;