import {useState, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import axios from "axios";
import EditProfileModal from "./EditProfileModal.jsx";
import '../css/styles.css';
import TopNav from "./TopNav.jsx";
import {API_BASE_URL} from "../constants/config.js";
import {getAuthHeader} from "../utils/auth.js";

const getSavedUser = () => {
    const savedUser = localStorage.getItem('userData');
    return savedUser ? JSON.parse(savedUser) : null;
};

function UserProfile() {
    const token = localStorage.getItem('authToken');
    const [user] = useState(getSavedUser);
    const [perfil, setPerfil] = useState(null);
    const [loading, setLoading] = useState(() => !!localStorage.getItem('authToken'));
    const [error, setError] = useState(() => token ? "" : "Not logged in");
    const [modalOpen, setModalOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) {
            const redirectTimer = setTimeout(() => navigate('/'), 2000);
            return () => clearTimeout(redirectTimer);
        }

        axios.get('http://127.0.0.1:8000/MusicApp/api/perfil/', {
            headers: getAuthHeader()
        }).then(res => {
            setPerfil(res.data);
            setLoading(false);
        }).catch(() => {
            setError("Failed to load profile");
            setLoading(false);
            setTimeout(() => navigate('/'), 2000);
        });
    }, [navigate, token]);

    const handleProfileUpdated = (updatedPerfil) => {
        setPerfil(updatedPerfil);
        setModalOpen(false);
    };

    const handleRemoveFavoriteArtist = async (artistId) => {
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-artist/${artistId}/remove/`,
                {}, {headers: getAuthHeader()}
            );
            setPerfil(res.data);
        } catch (err) {
            console.error("Failed to remove favorite artist", err);
        }
    };

    const handleRemoveFavoriteAlbum = async (albumId) => {
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-album/${albumId}/remove/`,
                {}, {headers: getAuthHeader()}
            );
            setPerfil(res.data);
        } catch (err) {
            console.error("Failed to remove favorite album", err);
        }
    };

    const handleRemoveFavoriteMusic = async (musicId) => {
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-music/${musicId}/remove/`,
                {}, {headers: getAuthHeader()}
            );
            setPerfil(res.data);
        } catch (err) {
            console.error("Failed to remove favorite music", err);
        }
    };

    if (loading) return <div className="profile-container"><p>Loading profile...</p></div>;
    if (error) return <div className="profile-container"><p style={{color: 'red'}}>{error}</p></div>;
    if (!user || !perfil) return <div className="profile-container"><p>No profile data found</p></div>;

    return (
        <>
            <TopNav/>
            <div className="background-image"></div>
            <div className="profile-container">

                {/* Profile Header */}
                <div className="profile-header">
                    <div className="profile-photo-section">
                        {perfil.foto ? (
                            <img src={`${API_BASE_URL}${perfil.foto}`} alt="Profile" className="profile-photo"/>
                        ) : (
                            <div className="profile-photo-placeholder">📷</div>
                        )}
                    </div>
                    <div className="profile-info">
                        <h1>{user.username}</h1>
                        {user.email && <p className="email">{user.email}</p>}
                        {perfil.bio && <p className="bio">{perfil.bio}</p>}
                        <button className="edit-button" onClick={() => setModalOpen(true)}>
                            ✏️ Edit Profile
                        </button>
                    </div>
                </div>

                {/* Favorite Artists */}
                <div className="favorites-section">
                    <h2>⭐ Favorite Artists</h2>
                    {perfil.fav_artists && perfil.fav_artists.length > 0 ? (
                        <div className="favorites-grid">
                            {perfil.fav_artists.map(artist => (
                                <div key={artist.id} className="favorite-item">
                                    {artist.photo_url && (
                                        <img
                                            src={artist.photo_url}
                                            alt={artist.name}
                                            style={{
                                                width: '60px',
                                                height: '60px',
                                                borderRadius: '50%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    )}
                                    <div className="favorite-name">{artist.name}</div>
                                    <button
                                        className="remove-btn"
                                        onClick={() => handleRemoveFavoriteArtist(artist.id)}
                                        title="Remove from favorites"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-favorites">No favorite artists yet. Go to an artist page to add some!</p>
                    )}
                </div>

                {/* Favorite Albums */}
                <div className="favorites-section">
                    <h2>💿 Favorite Albums</h2>
                    {perfil.albuns_preferidos && perfil.albuns_preferidos.length > 0 ? (
                        <div className="favorites-grid">
                            {perfil.albuns_preferidos.map(album => (
                                <div key={album.id} className="favorite-item">
                                    {album.cover_url && (
                                        <img
                                            src={album.cover_url}
                                            alt={album.title}
                                            style={{
                                                width: '60px',
                                                height: '60px',
                                                borderRadius: '6px',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    )}
                                    <div>
                                        <div className="favorite-name">{album.title}</div>
                                        <div style={{fontSize: '12px', color: '#999'}}>{album.artist?.name}</div>
                                    </div>
                                    <button
                                        className="remove-btn"
                                        onClick={() => handleRemoveFavoriteAlbum(album.id)}
                                        title="Remove from favorites"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-favorites">No favorite albums yet. Go to an album page to add some!</p>
                    )}
                </div>

                {/* Favorite Music */}
                <div className="favorites-section">
                    <h2>🎵 Favorite Music</h2>
                    {perfil.musicas_preferidas && perfil.musicas_preferidas.length > 0 ? (
                        <div className="favorites-list">
                            {perfil.musicas_preferidas.map(music => (
                                <div key={music.id} className="favorite-music-item">
                                    <div>
                                        <strong>{music.title}</strong>
                                        <p style={{margin: 0, fontSize: '13px', color: '#999'}}>{music.artist?.name}</p>
                                    </div>
                                    <button
                                        className="remove-btn"
                                        onClick={() => handleRemoveFavoriteMusic(music.id)}
                                        title="Remove from favorites"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-favorites">No favorite music yet. Go to a tracks page to add some!</p>
                    )}
                </div>

                <EditProfileModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    perfil={perfil}
                    onProfileUpdated={handleProfileUpdated}
                />
            </div>
        </>
    );
}

export default UserProfile;
