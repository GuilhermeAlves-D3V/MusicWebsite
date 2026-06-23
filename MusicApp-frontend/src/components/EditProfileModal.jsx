import { useState } from "react";
import axios from "axios";
import '../css/styles.css';

function EditProfileModal({ isOpen, onClose, perfil, onProfileUpdated }) {
    const [bio, setBio] = useState(perfil?.bio || "");
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(perfil?.foto || null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const getAuthHeader = () => {
        const token = localStorage.getItem('authToken');
        return { 'Authorization': `Token ${token}` };
    };

    if (!isOpen) return null;

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('bio', bio);
            if (photo) {
                formData.append('foto', photo);
            }

            const response = await axios.put(
                'http://127.0.0.1:8000/MusicApp/api/perfil/',
                formData,
                {
                    headers: {
                        ...getAuthHeader(),
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            onProfileUpdated(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 9999,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            onClick={onClose}
        >
            <div
                style={{
                    backgroundColor: '#1a1a2e', borderRadius: '12px', padding: '30px',
                    width: '500px', maxWidth: '90%', maxHeight: '90vh',
                    overflowY: 'auto', position: 'relative'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h4 style={{color: '#fff', margin: 0}}>✏️ Edit Profile</h4>
                    <button
                        onClick={onClose}
                        style={{background: 'none', border: 'none', color: '#fff', fontSize: '24px', cursor: 'pointer', lineHeight: 1}}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Profile Photo */}
                    <div style={{marginBottom: '20px'}}>
                        <label style={{display: 'block', color: '#ccc', marginBottom: '10px'}}>Profile Photo</label>
                        <div style={{display: 'flex', justifyContent: 'center', marginBottom: '10px'}}>
                            {photoPreview ? (
                                <img
                                    src={photoPreview}
                                    alt="Preview"
                                    style={{width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover'}}
                                />
                            ) : (
                                <div style={{
                                    width: '120px', height: '120px', borderRadius: '50%',
                                    backgroundColor: '#333', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', fontSize: '40px'
                                }}>
                                    📷
                                </div>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            style={{width: '100%', color: '#ccc'}}
                        />
                    </div>

                    {/* Bio */}
                    <div style={{marginBottom: '20px'}}>
                        <label style={{display: 'block', color: '#ccc', marginBottom: '5px'}}>Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                            rows="5"
                            style={{
                                width: '100%', padding: '10px', borderRadius: '6px',
                                border: '1px solid #444', backgroundColor: '#0f0f23',
                                color: '#fff', resize: 'vertical', boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    {error && <div style={{color: '#ff6b6b', marginBottom: '15px'}}>{error}</div>}

                    <div style={{display: 'flex', gap: '10px'}}>
                        <button
                            type="submit"
                            disabled={loading}
                            className="button"
                            style={{flex: 1, padding: '12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'}}
                        >
                            {loading ? 'Saving...' : '💾 Save Changes'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            style={{
                                flex: 1, padding: '12px', borderRadius: '6px', cursor: 'pointer',
                                backgroundColor: 'transparent', border: '1px solid #666', color: '#ccc'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditProfileModal;