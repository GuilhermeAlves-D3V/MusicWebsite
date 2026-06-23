import { useNavigate, useLocation } from 'react-router-dom';
import '../css/styles.css';
import TopNav from "./TopNav.jsx";
import ImportDeezer from './ImportFromDeezer.jsx';
import AnalyzeComments from './AnalyzeComments.jsx';
import CreateArticle from './CreateArticle.jsx';
import ManageRatings from './ManageRatings.jsx';
import AddConcerto from './AddConcerto.jsx';

export default function StaffDashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const token = localStorage.getItem('authToken');

    if (!token || !userData.is_staff) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <h2>🚫 Acesso Negado</h2>
                <p>Esta página é apenas para staff.</p>
                <button onClick={() => navigate('/')} style={{ padding: '10px 20px', marginTop: '20px' }}>
                    ← Voltar ao início
                </button>
            </div>
        );
    }

    const getAuthHeader = () => ({
        'Authorization': `Token ${token}`
    });

    const currentPath = location.pathname;

    return (
        <>
            <TopNav />
            <div className="staff-dashboard">
                <div className="dashboard-header">
                    <h1>🎵 Staff Dashboard</h1>
                </div>

                {currentPath === '/staff-dashboard' && (
                    <div className="squares-grid">
                        <div className="menu-square" onClick={() => navigate('/staff-dashboard/import')}>
                            <span className="icon">💿</span>
                            <h3>Adicionar Música</h3>
                            <p>Importar artistas, álbuns e faixas do Deezer</p>
                        </div>

                        <div className="menu-square" onClick={() => navigate('/staff-dashboard/comments')}>
                            <span className="icon">💬</span>
                            <h3>Analisar Comentários</h3>
                            <p>Gerir e moderar o feedback dos utilizadores</p>
                        </div>

                        <div className="menu-square" onClick={() => navigate('/staff-dashboard/article')}>
                            <span className="icon">✍️</span>
                            <h3>Artigos</h3>
                            <p>Escrever novas publicações e notícias</p>
                        </div>

                        <div className="menu-square" onClick={() => navigate('/staff-dashboard/ratings')}>
                            <span className="icon">⭐</span>
                            <h3>Gerir Avaliações</h3>
                            <p>Moderar e apagar avaliações de utilizadores</p>
                        </div>

                        <div className="menu-square" onClick={() => navigate('/staff-dashboard/concertos')}>
                            <span className="icon">🎤</span>
                            <h3>Concertos</h3>
                            <p>Adicionar e gerir concertos</p>
                        </div>
                    </div>
                )}

                {currentPath === '/staff-dashboard/import' && <ImportDeezer getAuthHeader={getAuthHeader} />}
                {currentPath === '/staff-dashboard/comments' && <AnalyzeComments />}
                {currentPath === '/staff-dashboard/article' && <CreateArticle />}
                {currentPath === '/staff-dashboard/ratings' && <ManageRatings />}
                {currentPath === '/staff-dashboard/concertos' && <AddConcerto />}

                {currentPath !== '/staff-dashboard' && (
                    <div className="back-button-wrapper">
                        <button className="btn-back-menu" onClick={() => navigate('/staff-dashboard')}>
                            ← Voltar ao Menu
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}