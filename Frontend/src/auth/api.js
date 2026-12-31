export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

export const getToken = () => localStorage.getItem("sigmagpt_token");

export const authHeaders = (extra = {}) => {
    const token = getToken();
    return {
        ...extra,
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
};
