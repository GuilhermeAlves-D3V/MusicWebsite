import { useState } from "react";
import axios from "axios";
import '../css/styles.css';

function AuthModal({ isOpen, toggle, type, onAuthSuccess }) {
    const isSignIn = type === "signin";
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (isSignIn) {
                const response = await axios.post(
                    'http://127.0.0.1:8000/MusicApp/api/auth/login/',
                    { username, password }
                );
                onAuthSuccess(response.data);
                setUsername("");
                setPassword("");
                toggle();
            } else {
                await axios.post(
                    'http://127.0.0.1:8000/MusicApp/api/auth/signup/',
                    { username, email, password }
                );
                const loginResponse = await axios.post(
                    'http://127.0.0.1:8000/MusicApp/api/auth/login/',
                    { username, password }
                );
                onAuthSuccess(loginResponse.data);
                setUsername("");
                setEmail("");
                setPassword("");
                toggle();
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={toggle}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="modal-header">
                    <h4 className="modal-title">
                        {isSignIn ? 'Sign In' : 'Create Account'}
                    </h4>
                    <button onClick={toggle} className="modal-close-btn">
                        ×
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>

                    {/* Username field */}
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input
                            type="text"
                            className="input-area"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    {/* Email field (signup only) */}
                    {!isSignIn && (
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="input-area"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    )}

                    {/* Password field */}
                    <div className="form-group-last">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="input-area"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <div className="error-message">{error}</div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="button"
                    >
                        {loading ? 'Loading...' : (isSignIn ? 'Entrar' : 'Registrar')}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AuthModal;