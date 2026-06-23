import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import TopNav from './TopNav.jsx';
import '../css/styles.css';
import {getAuthHeader} from "../utils/auth.js";

export default function AllAlbums() {
    const [albums, setAlbums] = useState([]);
    const [loading, setLoading] = useState(true);
    const [favAlbums, setFavAlbums] = useState([]);
    const navigate = useNavigate();

    const isLoggedIn = !!localStorage.getItem('authToken');


    useEffect(() => {
        axios.get('http://127.0.0.1:8000/MusicApp/api/albums/')
            .then(res => {
                setAlbums(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });

        if (isLoggedIn) {
            axios.get('http://127.0.0.1:8000/MusicApp/api/perfil/', {
                headers: getAuthHeader()
            }).then(res => {
                setFavAlbums(res.data.albuns_preferidos.map(a => a.id));
            }).catch(() => {});
        }
    }, [isLoggedIn]);

    const handleAlbumClick = (albumId) => {
        navigate(`/albums/${albumId}/tracks`);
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
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            <TopNav/>
            <div className="albuns-background-image"></div>
            <div className="albums-container">
                {loading ? (
                    <div className="loading">Loading...</div>
                ) : albums.length === 0 ? (
                    <div className="empty">No albums found</div>
                ) : (
                    <div className="album-grid">
                        {albums.map((album) => (
                            <div
                                key={album.id}
                                className="album-card"
                                onClick={() => handleAlbumClick(album.id)}
                            >
                                {album.cover_url ? (
                                    <img
                                        src={album.cover_url}
                                        alt={album.title}
                                        className="album-cover"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                ) : (
                                    <div className="album-placeholder">🎵</div>
                                )}
                                {/* Star inline with title */}
                                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 4px 0'}}>
                                    <p className="album-title" style={{margin: 0, flex: 1}}>{album.title}</p>
                                    {isLoggedIn && (
                                        <button
                                            onClick={(e) => toggleFavAlbum(e, album.id)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '18px',
                                                color: favAlbums.includes(album.id) ? '#d4a574' : '#888',
                                                padding: '0 4px',
                                                flexShrink: 0
                                            }}
                                            title={favAlbums.includes(album.id) ? 'Remove from favorites' : 'Add to favorites'}
                                        >
                                            {favAlbums.includes(album.id) ? '★' : '☆'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
