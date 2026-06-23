export const getAuthHeader = () => ({
        'Authorization': `Token ${localStorage.getItem('authToken')}`
    });