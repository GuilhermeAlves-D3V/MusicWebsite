import { useState, useEffect } from 'react';
import axios from 'axios';
import TopNav from './TopNav.jsx';
import '../css/styles.css';
import {API_BASE_URL} from "../constants/config.js";

export default function Articles() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [comentarios, setComentarios] = useState([]);
    const [novoComentario, setNovoComentario] = useState('');
    const [comentarioLoading, setComentarioLoading] = useState(false);

    const user = JSON.parse(localStorage.getItem('userData') || 'null');
    const token = localStorage.getItem('authToken');

    const getAuthHeader = () => ({ 'Authorization': `Token ${token}` });

    useEffect(() => {
        axios.get('http://127.0.0.1:8000/MusicApp/api/artigos/')
            .then(res => { setArticles(res.data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, []);

    const handleOpenArticle = (article) => {
        setSelectedArticle(article);
        setNovoComentario('');
        // Buscar comentários do artigo
        axios.get(`http://127.0.0.1:8000/MusicApp/api/artigos/${article.id}/comentarios/`)
            .then(res => setComentarios(res.data))
            .catch(err => console.error(err));
    };

    const handleCloseArticle = () => {
        setSelectedArticle(null);
        setComentarios([]);
        setNovoComentario('');
    };

    const handleSubmitComentario = async () => {
        if (!novoComentario.trim()) return;
        setComentarioLoading(true);
        try {
            const res = await axios.post(
                `http://127.0.0.1:8000/MusicApp/api/artigos/${selectedArticle.id}/comentarios/`,
                { texto: novoComentario },
                { headers: getAuthHeader() }
            );
            setComentarios(prev => [res.data, ...prev]);
            setNovoComentario('');
        } catch (err) {
            console.error(err);
        }
        setComentarioLoading(false);
    };

    const handleDeleteComentario = async (comentarioId) => {
        try {
            await axios.delete(
                `http://127.0.0.1:8000/MusicApp/api/comentarios/${comentarioId}/`,
                { headers: getAuthHeader() }
            );
            setComentarios(prev => prev.filter(c => c.id !== comentarioId));
        } catch (err) {
            console.error(err);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-PT', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    return (
        <>
            <TopNav />
            <div className="articles-container">
                {loading && <div className="loading">A carregar artigos...</div>}
                {!loading && articles.length === 0 && (
                    <div className="empty">Nenhum artigo disponível</div>
                )}

                {!loading && (
                    <div className="articles-grid">
                        {articles.map((article) => (
                            <div
                                key={article.id}
                                className="article-card"
                                onClick={() => handleOpenArticle(article)}
                            >
                                {article.capa_artigo ? (
                                    <img   src={`${API_BASE_URL}${article.capa_artigo}`} alt={article.titulo} className="article-cover" />
                                ) : (
                                    <div className="article-placeholder">📰</div>
                                )}
                                <div className="article-info">
                                    <h3>{article.titulo}</h3>
                                    <p className="article-author">Por {article.autor}</p>
                                    <p className="article-date">{formatDate(article.data_publicacao)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {selectedArticle && (
                    <div className="modal-overlay" onClick={handleCloseArticle}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <button className="close-btn" onClick={handleCloseArticle}>✕</button>

                            {selectedArticle.capa_artigo && (
                                <img src={`http://127.0.0.1:8000${selectedArticle.capa_artigo}`} alt={selectedArticle.titulo} className="modal-cover" />
                            )}

                            <div className="modal-body">
                                <h2>{selectedArticle.titulo}</h2>
                                <div className="modal-meta">
                                    <span>Por {selectedArticle.autor}</span>
                                    <span>{formatDate(selectedArticle.data_publicacao)}</span>
                                </div>
                                <div className="modal-content-text">
                                    {selectedArticle.conteudo}
                                </div>

                                {/* ===== SECÇÃO DE COMENTÁRIOS ===== */}
                                <div className="comments-section">
                                    <h3>💬 Comentários ({comentarios.length})</h3>

                                    {/* Formulário — só para utilizadores autenticados */}
                                    {user ? (
                                        <div className="comment-form">
                                            <textarea
                                                placeholder="Escreve um comentário..."
                                                value={novoComentario}
                                                onChange={(e) => setNovoComentario(e.target.value)}
                                                rows={3}
                                            />
                                            <button
                                                onClick={handleSubmitComentario}
                                                disabled={comentarioLoading || !novoComentario.trim()}
                                            >
                                                {comentarioLoading ? 'A enviar...' : 'Comentar'}
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="login-prompt">
                                            Faz <strong>login</strong> para comentar.
                                        </p>
                                    )}

                                    {/* Lista de comentários */}
                                    <div className="comments-list">
                                        {comentarios.length === 0 && (
                                            <p className="no-comments">Ainda não há comentários. Sê o primeiro!</p>
                                        )}
                                        {comentarios.map((c) => (
                                            <div key={c.id} className="comment-item">
                                                <div className="comment-header">
                                                    <span className="comment-author">👤 {c.user.username}</span>
                                                    <span className="comment-date">{formatDate(c.data_criacao)}</span>
                                                    {/* Apagar — só o próprio ou staff */}
                                                    {user && (user.username === c.user.username || user.is_staff) && (
                                                        <button
                                                            className="comment-delete"
                                                            onClick={() => handleDeleteComentario(c.id)}
                                                        >
                                                            🗑️
                                                        </button>
                                                    )}
                                                </div>
                                                <p className="comment-text">{c.texto}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}