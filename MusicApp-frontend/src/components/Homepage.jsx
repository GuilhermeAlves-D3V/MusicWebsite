import TopNav from "./TopNav.jsx";
import '../css/styles.css';


function Homepage() {
    return (
        <div className="homepage-container">
            <TopNav />
            <div className="welcome-message">
                <h1>Welcome to MusicApp!</h1>
                <p>Discover your favorite artists and songs.</p>
            </div>
            <div className="bar-image"></div>

        </div>
    );
}

export default Homepage;