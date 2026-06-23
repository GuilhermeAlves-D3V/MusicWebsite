import {useState} from 'react';
import axios from 'axios';
import '../css/styles.css';

function ImportFromDeezer({getAuthHeader}) {
    const [step, setStep] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedArtist, setSelectedArtist] = useState(null);
    const [albums, setAlbums] = useState([]);
    const [selectedAlbums, setSelectedAlbums] = useState([]);
    const [tracks, setTracks] = useState([]);
    const [tracksByAlbum, setTracksByAlbum] = useState({});
    const [selectedTracks, setSelectedTracks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            setMessage('Enter artist name');
            return;
        }
        setLoading(true);
        try {
            const res = await axios.get(`http://127.0.0.1:8000/MusicApp/api/deezer_search/?q=${searchQuery}`);
            setSearchResults(res.data.data || []);
            setMessage('');
        } catch (err) {
            setMessage('Search failed');
        }
        setLoading(false);
    };

    const handleSelectArtist = async (artist) => {
        setSelectedArtist(artist);
        setLoading(true);
        try {
            const res = await axios.get(`http://127.0.0.1:8000/MusicApp/api/deezer_artist_albums/${artist.id}/`);
            setAlbums(res.data.data || []);
            setStep(2);
            setMessage('');
        } catch (err) {
            setMessage('Failed to get albums');
        }
        setLoading(false);
    };

    const toggleAlbumSelection = (album) => {
        setSelectedAlbums(prev =>
            prev.find(a => a.id === album.id) ? prev.filter(a => a.id !== album.id) : [...prev, album]
        );
    };

    const handleGetTracks = async () => {
        if (selectedAlbums.length === 0) {
            setMessage('Select at least one album');
            return;
        }
        setLoading(true);
        try {
            let allTracks = [];
            const tracksMap = {};
            for (const album of selectedAlbums) {
                const res = await axios.get(`http://127.0.0.1:8000/MusicApp/api/deezer_artist_tracks/${album.id}/`);
                const albumTracks = res.data.data || [];
                albumTracks.forEach(track => {
                    tracksMap[track.id] = album.id;
                });
                allTracks = [...allTracks, ...albumTracks];
            }
            setTracks(allTracks);
            setTracksByAlbum(tracksMap);
            setSelectedTracks(allTracks.map(t => t.id));
            setStep(3);
            setMessage('');
        } catch (err) {
            setMessage('Failed to get tracks');
        }
        setLoading(false);
    };

    const toggleTrackSelection = (trackId) => {
        setSelectedTracks(prev =>
            prev.includes(trackId) ? prev.filter(id => id !== trackId) : [...prev, trackId]
        );
    };

    const handleSaveAll = async () => {
        setLoading(true);
        try {
            // 1. Check if artist already exists
            let artistId = null;
            const allArtists = await axios.get('http://127.0.0.1:8000/MusicApp/api/artists/', {headers: getAuthHeader()});
            const existing = allArtists.data.find(a => a.deezer_id === selectedArtist.id);
            if (existing) {
                artistId = existing.id;
            } else {
                const artistRes = await axios.post('http://127.0.0.1:8000/MusicApp/api/artists/', {
                    name: selectedArtist.name,
                    biography: selectedArtist.biography || '',
                    photo_url: selectedArtist.picture_xl || selectedArtist.picture || '',
                    deezer_id: selectedArtist.id,
                    genre: []
                }, {headers: getAuthHeader()});
                artistId = artistRes.data.id;
            }

            // 2. Add selected albums
            const savedAlbums = [];
            for (const album of selectedAlbums) {
                const albumRes = await axios.post('http://127.0.0.1:8000/MusicApp/api/albums/', {
                    title: album.title,
                    artist: artistId,
                    release_date: album.release_date || null,
                    cover_url: album.cover_xl || album.cover || '',
                    deezer_id: album.id
                }, {headers: getAuthHeader()});
                savedAlbums.push(albumRes.data);
            }

            // 3. Add selected tracks
            for (const track of tracks) {
                if (selectedTracks.includes(track.id)) {
                    const albumDeezerIdForTrack = tracksByAlbum[track.id];
                    if (!albumDeezerIdForTrack) continue;
                    const albumRecord = savedAlbums.find(ab => ab.deezer_id === albumDeezerIdForTrack);
                    if (!albumRecord) continue;

                    await axios.post('http://127.0.0.1:8000/MusicApp/api/music/', {
                        title: track.title,
                        artist: artistId,
                        album: albumRecord.id,
                        deezer_track_id: track.id,
                        deezer_id: track.id,
                        duration: track.duration || 0,
                    }, {headers: getAuthHeader()});
                }
            }

            setMessage('✓ Artist, albums, and tracks saved successfully!');
            setTimeout(() => {
                setStep(1);
                setSearchQuery('');
                setSearchResults([]);
                setSelectedArtist(null);
                setAlbums([]);
                setSelectedAlbums([]);
                setTracks([]);
                setTracksByAlbum({});
                setSelectedTracks([]);
            }, 2000);
        } catch (err) {
            setMessage(`Error: ${err.response?.data?.detail || err.response?.data?.error || err.message}`);
        }
        setLoading(false);
    };
    // Cole aqui as funções antigas: handleSearch, handleSelectArtist, handleSaveAll, etc.
    // Nota: O token e as validações ficam no componente pai (StaffDashboard).

    return (
        <div className="tab-content">
           {step === 1 && (
                    <div className="step">
                        <h2>Step 1: Search Artist</h2>
                        <div className="search-box">
                            <input
                                type="text"
                                placeholder="Enter artist name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            <button onClick={handleSearch} disabled={loading}>
                                {loading ? 'Searching...' : 'Search'}
                            </button>
                        </div>
                        {searchResults.length > 0 && (
                            <div className="results">
                                {searchResults.map((artist) => (
                                    <div key={artist.id} className="artist-card">
                                        <img src={artist.picture_xl || artist.picture} alt={artist.name}/>
                                        <div>
                                            <h3>{artist.name}</h3>
                                            <button onClick={() => handleSelectArtist(artist)} className="btn-select">
                                                Select & Get Albums
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {step === 2 && (
                    <div className="step">
                        <h2>Step 2: Select Albums for {selectedArtist?.name}</h2>
                        <div className="albums-grid">
                            {albums.map((album) => (
                                <div
                                    key={album.id}
                                    className={`album-item ${selectedAlbums.find(a => a.id === album.id) ? 'selected' : ''}`}
                                    onClick={() => toggleAlbumSelection(album)}
                                >
                                    <img src={album.cover_xl || album.cover} alt={album.title}/>
                                    <p>{album.title}</p>
                                    <span className="check">✓</span>
                                </div>
                            ))}
                        </div>
                        <div className="buttons">
                            <button onClick={() => setStep(1)} className="btn-back">← Back</button>
                            <button onClick={handleGetTracks} disabled={loading || selectedAlbums.length === 0}
                                    className="btn-next">
                                {loading ? 'Getting Tracks...' : `Get Tracks (${selectedAlbums.length} albums)`}
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="step">
                        <h2>Step 3: Select Tracks ({selectedTracks.length}/{tracks.length})</h2>
                        <div className="tracks-list">
                            {tracks.map((track) => (
                                <div
                                    key={track.id}
                                    className={`track-item ${selectedTracks.includes(track.id) ? 'selected' : ''}`}
                                    onClick={() => toggleTrackSelection(track.id)}
                                >
                                    <input type="checkbox" checked={selectedTracks.includes(track.id)}
                                           onChange={() => toggleTrackSelection(track.id)}/>
                                    <span>{track.title}</span>
                                    <span
                                        className="duration">{Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, '0')}</span>
                                </div>
                            ))}
                        </div>
                        <div className="buttons">
                            <button onClick={() => setStep(2)} className="btn-back">← Back</button>
                            <button onClick={() => setStep(4)} disabled={selectedTracks.length === 0}
                                    className="btn-next">
                                Review & Save →
                            </button>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="step">
                        <h2>Step 4: Review & Save</h2>
                        <div className="review">
                            <div className="review-item"><strong>Artist:</strong> {selectedArtist?.name}</div>
                            <div className="review-item"><strong>Albums:</strong> {selectedAlbums.length}</div>
                            <div className="review-item"><strong>Tracks:</strong> {selectedTracks.length}</div>
                        </div>
                        <div className="buttons">
                            <button onClick={() => setStep(3)} className="btn-back">← Back</button>
                            <button onClick={handleSaveAll} disabled={loading} className="btn-save">
                                {loading ? 'Saving...' : '✓ Save All to Database'}
                            </button>
                        </div>
                    </div>
                )}

                {message && <div className={`message ${message.includes('✓') ? 'success' : 'error'}`}>{message}</div>}
        </div>
    );
}

export default ImportFromDeezer;