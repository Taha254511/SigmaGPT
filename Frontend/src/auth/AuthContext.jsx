import { createContext, useContext, useEffect, useState } from "react";
import { API_URL, authHeaders, getToken } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const saveSession = (data) => {
        localStorage.setItem("sigmagpt_token", data.token);
        setUser(data.user);
    };

    const signup = async ({ name, email, password }) => {
        const response = await fetch(`${API_URL}/api/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.error || "Signup failed");
        saveSession(data);
    };

    const login = async ({ email, password }) => {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.error || "Login failed");
        saveSession(data);
    };

    const loginWithGoogle = async (credential) => {
        const response = await fetch(`${API_URL}/api/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential })
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.error || "Google login failed");
        saveSession(data);
    };

    const logout = () => {
        localStorage.removeItem("sigmagpt_token");
        setUser(null);
    };

    const deleteAccount = async () => {
        const response = await fetch(`${API_URL}/api/account`, {
            method: "DELETE",
            headers: authHeaders()
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.error || "Failed to delete account");
        logout();
    };

    useEffect(() => {
        const restoreSession = async () => {
            if(!getToken()) {
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_URL}/api/auth/me`, {
                    headers: authHeaders()
                });
                const data = await response.json();
                if(!response.ok) {
                    localStorage.removeItem("sigmagpt_token");
                    setUser(null);
                } else {
                    setUser(data.user);
                }
            } catch(err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, signup, login, loginWithGoogle, logout, deleteAccount }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
