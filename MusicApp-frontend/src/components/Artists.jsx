import TopNav from "./TopNav.jsx";
import axios from "axios";
import {useEffect, useState} from "react";
import ArtistCard from "./ArtistCard.jsx";
import '../css/styles.css';
import {getAuthHeader} from "../utils/auth.js";

function Artists() {
    const [artists, setArtists] = useState([]);
    const [favArtists, setFavArtists] = useState([]);

    const isLoggedIn = !!localStorage.getItem('authToken');


    useEffect(() => {
        axios.get('http://127.0.0.1:8000/MusicApp/api/artists/')
            .then(response => setArtists(response.data))
            .catch(error => console.error(error));

        if (isLoggedIn) {
            axios.get('http://127.0.0.1:8000/MusicApp/api/perfil/', {
                headers: getAuthHeader()
            }).then(res => {
                setFavArtists(res.data.fav_artists.map(a => a.id));
            }).catch(() => {});
        }
    }, [isLoggedIn]);

    const toggleFavArtist = async (e, artistId) => {
        e.stopPropagation();
        if (!isLoggedIn) return;
        const isFav = favArtists.includes(artistId);
        const url = isFav
            ? `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-artist/${artistId}/remove/`
            : `http://127.0.0.1:8000/MusicApp/api/perfil/favorite-artist/${artistId}/add/`;
        try {
            const res = await axios.post(url, {}, { headers: getAuthHeader() });
            setFavArtists(res.data.fav_artists.map(a => a.id));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            <TopNav/>
            <div className="artists-background-image"></div>
            <div className="artists-grid">
                {artists.map((artist) => (
                    <div key={artist.id} className="artist-item">
                        <ArtistCard artist_image={artist.photo_url} artist_id={artist.id} />
                        {/* Star inline with artist name */}
                        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'}}>
                            <p className="artist-name" style={{margin: 0}}>{artist.name}</p>
                            {isLoggedIn && (
                                <button
                                    onClick={(e) => toggleFavArtist(e, artist.id)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '18px',
                                        color: favArtists.includes(artist.id) ? '#d4a574' : '#888',
                                        padding: 0,
                                        lineHeight: 1
                                    }}
                                    title={favArtists.includes(artist.id) ? 'Remove from favorites' : 'Add to favorites'}
                                >
                                    {favArtists.includes(artist.id) ? '★' : '☆'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

export default Artists;
