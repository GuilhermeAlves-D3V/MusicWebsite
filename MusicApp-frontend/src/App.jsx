import './App.css'
import {BrowserRouter, Route, Routes} from "react-router-dom";
import Homepage from "./components/Homepage.jsx";
import Artists from "./components/Artists.jsx";
import Articles from "./components/Articles.jsx";
import Albuns from "./components/Albuns.jsx";
import Tracks from "./components/Tracks.jsx";
import StaffDashboard from "./components/StaffDashboard.jsx";
import AllAlbums from "./components/AllAlbums.jsx";
import UserProfile from "./components/UserProfile.jsx";
import Members from "./components/Members.jsx";
import Concertos from './components/Concertos.jsx';
import MemberProfilePage from "./components/MemberProfilePage.jsx";

function App() {
    return (
        <>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Homepage/>}/>
                    <Route path="/artists" element={<Artists/>}/>
                    <Route path="/artists/:artistId/albums" element={<Albuns/>}/>
                    <Route path="/albums/:albumId/tracks" element={<Tracks/>}/>
                    <Route path="/albuns" element={<AllAlbums/>}/>
                    <Route path="/members" element={<Members/>}/>
                    <Route path="/articles" element={<Articles/>}/>
                    <Route path="/staff-dashboard" element={<StaffDashboard/>}/>
                    <Route path="/profile" element={<UserProfile/>}/>
                    <Route path="/member/:userId" element={<MemberProfilePage />} />
                    <Route path="/concertos" element={<Concertos />} />
                    <Route path="/staff-dashboard" element={<StaffDashboard/>}/>
                    <Route path="/staff-dashboard/import" element={<StaffDashboard/>}/>
                    <Route path="/staff-dashboard/comments" element={<StaffDashboard/>}/>
                    <Route path="/staff-dashboard/article" element={<StaffDashboard/>}/>
                    <Route path="/staff-dashboard/ratings" element={<StaffDashboard/>}/>
                    <Route path="/staff-dashboard/concertos" element={<StaffDashboard/>}/>
                </Routes>
            </BrowserRouter>
        </>
    )
}

export default App
