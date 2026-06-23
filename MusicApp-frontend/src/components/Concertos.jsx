import { useEffect, useState } from 'react';
import axios from 'axios';
import TopNav from './TopNav.jsx';
import '../css/styles.css';

function Concertos() {
    const [concertos, setConcertos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('http://127.0.0.1:8000/MusicApp/api/concertos/')
            .then(res => {
                setConcertos(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-PT', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <>
            <TopNav />
            <div style={{
                background: '#000',
                minHeight: '100vh',
                padding: '40px 20px',
                color: '#fff'
            }}>
                <h1 style={{
                    textAlign: 'center',
                    fontSize: '2.5rem',
                    marginBottom: '40px',
                    color: '#d4a574'
                }}>🎵 Concertos</h1>

                {loading && <p style={{ textAlign: 'center' }}>A carregar concertos...</p>}

                {!loading && concertos.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#888' }}>Nenhum concerto disponível</p>
                )}

                <div style={{
                    maxWidth: '1000px',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px'
                }}>
                    {concertos.map(concerto => (
                        <div
                            key={concerto.id}
                            style={{
                                background: 'rgba(15, 15, 15, 0.8)',
                                padding: '20px',
                                borderRadius: '12px',
                                border: '1px solid rgba(212, 165, 116, 0.3)',
                                display: 'flex',
                                gap: '20px',
                                alignItems: 'center'
                            }}
                        >
                            {/* Date */}
                            <div style={{
                                background: 'linear-gradient(135deg, #d4a574 0%, #b8860b 100%)',
                                color: '#000',
                                padding: '15px',
                                borderRadius: '8px',
                                textAlign: 'center',
                                minWidth: '80px'
                            }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                                    {new Date(concerto.data).getDate()}
                                </div>
                                <div style={{ fontSize: '0.9rem', marginTop: '5px' }}>
                                    {new Date(concerto.data).toLocaleDateString('pt-PT', { month: 'short' }).toUpperCase()}
                                </div>
                            </div>

                            {/* Info */}
                            <div style={{ flex: 1 }}>
                                <h3 style={{
                                    margin: '0 0 8px',
                                    color: '#d4a574',
                                    fontSize: '1.3rem'
                                }}>
                                    {concerto.artista.name}
                                </h3>
                                <p style={{
                                    margin: '0 0 8px',
                                    color: '#ccc',
                                    fontSize: '1rem'
                                }}>
                                    📍 {concerto.local}
                                </p>
                                <p style={{
                                    margin: '0',
                                    color: '#aaa',
                                    fontSize: '0.9rem'
                                }}>
                                    {formatDate(concerto.data)}
                                </p>
                            </div>

                            {/* Ticket Button */}
                            {concerto.link_bilhetes && (
                                <a
                                    href={concerto.link_bilhetes}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        background: '#d4a574',
                                        color: '#000',
                                        padding: '10px 20px',
                                        borderRadius: '8px',
                                        textDecoration: 'none',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s'
                                    }}
                                    onMouseEnter={e => e.target.style.background = '#e8b98a'}
                                    onMouseLeave={e => e.target.style.background = '#d4a574'}
                                >
                                    Bilhetes
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default Concertos;