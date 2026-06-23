import {useEffect, useState} from "react";
import axios from "axios";
import TopNav from "./TopNav";
import "../css/styles.css";
import {API_BASE_URL} from "../constants/config.js";
import {useNavigate} from "react-router-dom";

function Members() {

    const [perfis, setPerfis] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {

        axios.get("http://127.0.0.1:8000/MusicApp/api/perfis/")
            .then(res => {
                setPerfis(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });

    }, []);

    return (
        <>
            <TopNav/>
            <div className="members-background-image"></div>
            <div className="members-page">
                <h1 className="members-title">
                    A nossa comunidade
                </h1>

                {loading && (
                    <p className="members-loading">
                        A carregar membros...
                    </p>
                )}

                {!loading && perfis.length === 0 && (
                    <p className="members-empty">
                        Nenhum membro encontrado.
                    </p>
                )}

                <div className="members-grid">

                    {perfis.map(perfil => (

                        <div
                            key={perfil.id}
                            className="member-card"
                            onClick={() => navigate(`/member/${perfil.user.id}`)}
                            style={{ cursor: 'pointer' }}
                        >

                            <div className="member-header">

                                {perfil.foto ? (
                                    <img
                                        src={`${API_BASE_URL}${perfil.foto}`}
                                        alt={perfil.user.username}
                                        className="member-avatar"
                                    />
                                ) : (
                                    <div className="member-avatar-placeholder">
                                        👤
                                    </div>
                                )}

                                <div className="member-info">

                                    <h2 className="member-name">
                                        {perfil.user.username}
                                    </h2>

                                    {perfil.bio ? (
                                        <p className="member-bio">
                                            {perfil.bio}
                                        </p>
                                    ) : (
                                        <p className="member-no-bio">
                                            Sem biografia
                                        </p>
                                    )}

                                </div>

                            </div>

                            <div className="member-section">

                                <h3 className="section-title">
                                    🎵 Artistas Favoritos
                                </h3>

                                {perfil.fav_artists.length === 0 ? (
                                    <p className="empty-favorites">
                                        Sem artistas favoritos
                                    </p>
                                ) : (
                                    <div className="favorite-artists">

                                        {perfil.fav_artists.map(artist => (

                                            <div
                                                key={artist.id}
                                                className="artist-tag clickable-artist"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/artists/${artist.id}/albums`);
                                                }}
                                            >
                                                {artist.name}
                                            </div>

                                        ))}

                                    </div>
                                )}

                            </div>

                        </div>

                    ))}

                </div>

            </div>
        </>
    );
}

export default Members;