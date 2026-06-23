import {useState, useEffect} from "react";
import axios from "axios";
import '../css/styles.css';
import {API_BASE_URL} from "../constants/config.js";
import {getAuthHeader} from "../utils/auth.js";

function CreateArticle() {

    const [titulo, setTitulo] = useState("");
    const [conteudo, setConteudo] = useState("");
    const [autor, setAutor] = useState("");
    const [capa, setCapa] = useState(null);

    const [articles, setArticles] = useState([]);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");


    // Buscar artigos
    const fetchArticles = () => {
        axios.get("http://127.0.0.1:8000/MusicApp/api/artigos/")
            .then(res => setArticles(res.data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const formData = new FormData();

            formData.append("titulo", titulo);
            formData.append("conteudo", conteudo);
            formData.append("autor", autor);

            if (capa) {
                formData.append("capa_artigo", capa);
            }

            await axios.post(
                "http://127.0.0.1:8000/MusicApp/api/artigos/",
                formData,
                {
                    headers: {
                        ...getAuthHeader(),
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setMessage("✅ Artigo criado com sucesso!");

            setTitulo("");
            setConteudo("");
            setAutor("");
            setCapa(null);

            fetchArticles();

        } catch (error) {
            console.error(error);
            setMessage("❌ Erro ao criar artigo");
        } finally {
            setLoading(false);
        }
    };

    // Apagar artigo
    const handleDeleteArticle = async (articleId) => {
        try {

            await axios.delete(
                `http://127.0.0.1:8000/MusicApp/api/artigos/${articleId}/`,
                {
                    headers: getAuthHeader()
                }
            );
            setArticles(prev =>
                prev.filter(article => article.id !== articleId)
            );
        } catch (error) {
            console.error(error);
            alert("Erro ao apagar artigo");
        }
    };

    return (
        <div className="tab-content">
            <form className="article-form" onSubmit={handleSubmit}>

                <h2>Criar Novo Artigo</h2>

                <div className="form-group">
                    <label>Título</label>

                    <input
                        type="text"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Autor</label>

                    <input
                        type="text"
                        value={autor}
                        onChange={(e) => setAutor(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Conteúdo</label>

                    <textarea
                        rows="10"
                        value={conteudo}
                        onChange={(e) => setConteudo(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Capa do Artigo</label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setCapa(e.target.files[0])}
                    />
                </div>

                <button
                    type="submit"
                    className="submit-btn"
                    disabled={loading}
                >
                    {loading ? "A criar..." : "Criar Artigo"}
                </button>

                {message && (
                    <p className="form-message">
                        {message}
                    </p>
                )}

            </form>

            <div className="manage-articles">
                <h2>Artigos Existentes</h2>
                {articles.length === 0 && (<p>Nenhum artigo disponível.</p>)}

                {articles.map(article => (
                    <div
                        key={article.id}
                        className="manage-article-card"
                    >

                        <div className="manage-article-left">

                            {article.capa_artigo ? (
                                <img
                                    src={`${API_BASE_URL}${article.capa_artigo}`}
                                    alt={article.titulo}
                                    className="manage-article-image"
                                />
                            ) : (
                                <div className="manage-article-placeholder">
                                    📰
                                </div>
                            )}

                            <div>
                                <h3>{article.titulo}</h3>
                                <p>Por {article.autor}</p>
                            </div>

                        </div>

                        <button
                            className="delete-article-btn"
                            onClick={() => handleDeleteArticle(article.id)}
                        >
                            🗑️ Apagar
                        </button>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default CreateArticle;