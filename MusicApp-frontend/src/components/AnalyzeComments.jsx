import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function AnalyzeComments() {
    const [comentarios, setComentarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('authToken');

    const getAuthHeader = useCallback(() => ({
        'Authorization': `Token ${token}`
    }), [token]);

    useEffect(() => {
        // Fetch all comments
        axios.get('http://127.0.0.1:8000/MusicApp/api/comentarios/',
            { headers: getAuthHeader() }  // ← ADD THIS!
        )
            .then(res => {
                setComentarios(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [getAuthHeader]);

    const handleDeleteComentario = async (comentarioId) => {
        if (window.confirm('Delete this comment?')) {
            try {
                await axios.delete(
                    `http://127.0.0.1:8000/MusicApp/api/comentarios/${comentarioId}/`,
                    { headers: getAuthHeader() }
                );
                setComentarios(prev => prev.filter(c => c.id !== comentarioId));
                alert('Comment deleted');
            } catch (err) {
                alert('Error deleting comment');
                console.error(err);
            }
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-PT', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="tab-content">
            <h2>💬 Moderar Comentários</h2>

            {loading && <p>A carregar comentários...</p>}

            {!loading && comentarios.length === 0 && (
                <p style={{ color: '#888' }}>Nenhum comentário para moderar</p>
            )}

            {!loading && comentarios.length > 0 && (
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginTop: '20px'
                }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #d4a574' }}>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Utilizador</th>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Comentário</th>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Artigo</th>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Data</th>
                            <th style={{ textAlign: 'center', padding: '10px', color: '#d4a574' }}>Ação</th>
                        </tr>
                    </thead>
                    <tbody>
                        {comentarios.map(comentario => (
                            <tr key={comentario.id} style={{ borderBottom: '1px solid rgba(212,165,116,0.2)' }}>
                                <td style={{ padding: '10px', color: '#fff' }}>{comentario.user.username}</td>
                                <td style={{ padding: '10px', color: '#ddd', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {comentario.texto}
                                </td>
                                <td style={{ padding: '10px', color: '#ddd' }}>{comentario.artigo.titulo}</td>
                                <td style={{ padding: '10px', color: '#aaa', fontSize: '0.9rem' }}>
                                    {formatDate(comentario.data_criacao)}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                    <button
                                        onClick={() => handleDeleteComentario(comentario.id)}
                                        style={{
                                            background: '#ff6b6b',
                                            color: '#fff',
                                            border: 'none',
                                            padding: '6px 12px',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem'
                                        }}
                                    >
                                        Apagar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default AnalyzeComments;
