import { useState, useEffect } from 'react';
import axios from 'axios';

function AddConcerto() {
    const [formData, setFormData] = useState({
        artista: '',
        local: '',
        data: '',
        link_bilhetes: ''
    });
    const [concertos, setConcertos] = useState([]);
    const [artists, setArtists] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const token = localStorage.getItem('authToken');

    const getAuthHeader = () => ({
        'Authorization': `Token ${token}`
    });

    // Load artists and concertos on mount
    useEffect(() => {
        loadArtists();
        loadConcertos();
    }, []);

    const loadArtists = () => {
        axios.get('http://127.0.0.1:8000/MusicApp/api/artists/')
            .then(res => setArtists(res.data))
            .catch(err => console.error(err));
    };

    const loadConcertos = () => {
        axios.get('http://127.0.0.1:8000/MusicApp/api/concertos/')
            .then(res => {
                console.log('Concertos loaded:', res.data);
                setConcertos(res.data);
            })
            .catch(err => console.error(err));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        if (!formData.artista || !formData.local || !formData.data) {
            setMessage('❌ Preenche todos os campos obrigatórios');
            setLoading(false);
            return;
        }

        try {
            const dataToSend = {
                artista: parseInt(formData.artista),
                local: formData.local,
                data: formData.data,
                link_bilhetes: formData.link_bilhetes || null
            };

            if (editingId) {
                // Update existing
                await axios.put(
                    `http://127.0.0.1:8000/MusicApp/api/concertos/${editingId}/`,
                    dataToSend,
                    { headers: getAuthHeader() }
                );
                setMessage('✅ Concerto atualizado com sucesso!');
                setEditingId(null);
            } else {
                // Create new
                await axios.post(
                    'http://127.0.0.1:8000/MusicApp/api/concertos/',
                    dataToSend,
                    { headers: getAuthHeader() }
                );
                setMessage('✅ Concerto adicionado com sucesso!');
            }

            setFormData({ artista: '', local: '', data: '', link_bilhetes: '' });
            loadConcertos();
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error('Full error:', err.response?.data || err.message);
            setMessage(`❌ Erro: ${err.response?.data?.detail || 'Erro ao guardar concerto'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (concerto) => {
        console.log('Editing concerto:', concerto);

        // Handle both cases: artista as object or as ID
        const artistaId = typeof concerto.artista === 'object'
            ? concerto.artista.id
            : concerto.artista;

        setFormData({
            artista: artistaId.toString(),
            local: concerto.local,
            data: concerto.data,
            link_bilhetes: concerto.link_bilhetes || ''
        });
        setEditingId(concerto.id);
        window.scrollTo(0, 0);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem a certeza que quer apagar este concerto?')) return;

        try {
            await axios.delete(
                `http://127.0.0.1:8000/MusicApp/api/concertos/${id}/`,
                { headers: getAuthHeader() }
            );
            setMessage('✅ Concerto apagado com sucesso!');
            loadConcertos();
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error(err);
            setMessage('❌ Erro ao apagar concerto');
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setFormData({ artista: '', local: '', data: '', link_bilhetes: '' });
    };

    const getArtistName = (artista) => {
        if (typeof artista === 'object' && artista.name) {
            return artista.name;
        }
        const artist = artists.find(a => a.id === artista);
        return artist ? artist.name : 'Desconhecido';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-PT');
    };

    return (
        <div className="tab-content" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>
                {editingId ? '✏️ Editar Concerto' : '🎤 Adicionar Concerto'}
            </h2>

            <form onSubmit={handleSubmit} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '15px',
                marginBottom: '50px',
                background: 'rgba(0, 0, 0, 0.2)',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid rgba(212, 165, 116, 0.2)'
            }}>
                <div>
                    <label style={{ color: '#d4a574', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Artista *
                    </label>
                    <select
                        name="artista"
                        value={formData.artista}
                        onChange={handleChange}
                        required
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            background: 'rgba(0, 0, 0, 0.3)',
                            color: '#fff',
                            boxSizing: 'border-box',
                            fontSize: '14px'
                        }}
                    >
                        <option value="">Seleciona um artista</option>
                        {artists.map(artist => (
                            <option key={artist.id} value={artist.id}>
                                {artist.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label style={{ color: '#d4a574', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Local *
                    </label>
                    <input
                        type="text"
                        name="local"
                        value={formData.local}
                        onChange={handleChange}
                        placeholder="Ex: Coliseu dos Recreios"
                        required
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            background: 'rgba(0, 0, 0, 0.3)',
                            color: '#fff',
                            boxSizing: 'border-box',
                            fontSize: '14px'
                        }}
                    />
                </div>

                <div>
                    <label style={{ color: '#d4a574', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Data *
                    </label>
                    <input
                        type="date"
                        name="data"
                        value={formData.data}
                        onChange={handleChange}
                        required
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            background: 'rgba(0, 0, 0, 0.3)',
                            color: '#fff',
                            boxSizing: 'border-box',
                            fontSize: '14px'
                        }}
                    />
                </div>

                <div>
                    <label style={{ color: '#d4a574', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                        Link Bilhetes (opcional)
                    </label>
                    <input
                        type="url"
                        name="link_bilhetes"
                        value={formData.link_bilhetes}
                        onChange={handleChange}
                        placeholder="https://..."
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            background: 'rgba(0, 0, 0, 0.3)',
                            color: '#fff',
                            boxSizing: 'border-box',
                            fontSize: '14px'
                        }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            flex: 1,
                            background: '#d4a574',
                            color: '#000',
                            padding: '12px',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 'bold',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.6 : 1,
                            fontSize: '14px'
                        }}
                    >
                        {loading ? 'A guardar...' : editingId ? 'Atualizar' : 'Adicionar'}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={handleCancel}
                            style={{
                                flex: 1,
                                background: '#666',
                                color: '#fff',
                                padding: '12px',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: '14px'
                            }}
                        >
                            Cancelar
                        </button>
                    )}
                </div>

                {message && (
                    <p style={{
                        textAlign: 'center',
                        color: message.includes('✅') ? '#4caf50' : '#ff6b6b',
                        marginTop: '10px',
                        fontWeight: 'bold'
                    }}>
                        {message}
                    </p>
                )}
            </form>

            {/* Manage Section */}
            <h3 style={{ color: '#d4a574', marginTop: '40px', textAlign: 'center' }}>
                📋 Concertos Existentes
            </h3>

            {concertos.length === 0 ? (
                <p style={{ color: '#888', textAlign: 'center' }}>Nenhum concerto adicionado ainda</p>
            ) : (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                }}>
                    {concertos.map(concerto => (
                        <div
                            key={concerto.id}
                            style={{
                                background: 'rgba(0, 0, 0, 0.3)',
                                padding: '15px',
                                borderRadius: '8px',
                                border: '1px solid rgba(212, 165, 116, 0.2)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '15px'
                            }}
                        >
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <strong style={{ color: '#d4a574', display: 'block', marginBottom: '5px' }}>
                                    {getArtistName(concerto.artista)}
                                </strong>
                                <p style={{ margin: '5px 0', color: '#ccc', fontSize: '0.9rem' }}>
                                    📍 {concerto.local}
                                </p>
                                <p style={{ margin: '5px 0', color: '#aaa', fontSize: '0.85rem' }}>
                                    📅 {formatDate(concerto.data)}
                                </p>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                                <button
                                    onClick={() => handleEdit(concerto)}
                                    style={{
                                        background: '#4a90e2',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '8px 12px',
                                        borderRadius: '5px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        fontSize: '12px',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    ✏️ Editar
                                </button>
                                <button
                                    onClick={() => handleDelete(concerto.id)}
                                    style={{
                                        background: '#e74c3c',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '8px 12px',
                                        borderRadius: '5px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        fontSize: '12px',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    🗑️ Apagar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AddConcerto;