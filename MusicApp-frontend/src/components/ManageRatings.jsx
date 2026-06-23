import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import '../css/styles.css';

function ManageRatings() {
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('authToken');

    const getAuthHeader = useCallback(() => ({
        'Authorization': `Token ${token}`
    }), [token]);

   useEffect(() => {
       axios.get('http://127.0.0.1:8000/MusicApp/api/avaliacoes/',
           { headers: getAuthHeader() })
           .then(res => {
               setAvaliacoes(res.data);
               setLoading(false);
           })
           .catch(err => {
               console.error(err);
               setLoading(false);
           });
   }, [getAuthHeader]);

    const handleDeleteAvaliacao = async (avaliacaoId) => {
        if (window.confirm('Delete this rating?')) {
            try {
                await axios.delete(
                    `http://127.0.0.1:8000/MusicApp/api/avaliacoes/${avaliacaoId}/`,
                    { headers: getAuthHeader() }
                );
                setAvaliacoes(prev => prev.filter(a => a.id !== avaliacaoId));
                alert('Rating deleted');
            } catch (err) {
                alert('Error deleting rating');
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
            <h2>⭐ Gerir Avaliações</h2>

            {loading && <p>A carregar avaliações...</p>}

            {!loading && avaliacoes.length === 0 && (
                <p style={{ color: '#888' }}>Nenhuma avaliação para gerir</p>
            )}

            {!loading && avaliacoes.length > 0 && (
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginTop: '20px'
                }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #d4a574' }}>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Utilizador</th>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Nota</th>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Comentário</th>
                            <th style={{ textAlign: 'left', padding: '10px', color: '#d4a574' }}>Data</th>
                            <th style={{ textAlign: 'center', padding: '10px', color: '#d4a574' }}>Ação</th>
                        </tr>
                    </thead>
                    <tbody>
                        {avaliacoes.map(avaliacao => (
                            <tr key={avaliacao.id} style={{ borderBottom: '1px solid rgba(212,165,116,0.2)' }}>
                                <td style={{ padding: '10px', color: '#fff' }}>{avaliacao.user.username}</td>
                                <td style={{ padding: '10px', color: '#ddd' }}>{'⭐'.repeat(avaliacao.nota)} ({avaliacao.nota}/5)</td>
                                <td style={{ padding: '10px', color: '#ddd', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {avaliacao.comentario || '—'}
                                </td>
                                <td style={{ padding: '10px', color: '#aaa', fontSize: '0.9rem' }}>
                                    {formatDate(avaliacao.data_criacao)}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                    <button
                                        onClick={() => handleDeleteAvaliacao(avaliacao.id)}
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

export default ManageRatings;
