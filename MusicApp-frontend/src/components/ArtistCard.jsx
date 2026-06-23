import '../css/styles.css';
import {useNavigate} from "react-router-dom";


function ArtistCard({artist_image, artist_id}) {
    const navigate = useNavigate();

    const handleArtistClick = () => {
        navigate(`/artists/${artist_id}/albums`);
    };
    return (
        <>
            <img className="artist-photo" onClick={handleArtistClick} src={artist_image} alt="foto do artista"/>
        </>);

}

export default ArtistCard;