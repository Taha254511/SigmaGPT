import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import "./Auth.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function AuthPage() {
    const { login, signup, loginWithGoogle } = useAuth();
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const googleButtonRef = useRef(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            if(mode === "signup") {
                await signup({ name, email, password });
            } else {
                await login({ email, password });
            }
        } catch(err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        if(!GOOGLE_CLIENT_ID || !googleButtonRef.current) return;

        const renderGoogleButton = () => {
            if(!window.google?.accounts?.id || !googleButtonRef.current) return;

            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: async (response) => {
                    setError("");
                    try {
                        await loginWithGoogle(response.credential);
                    } catch(err) {
                        setError(err.message);
                    }
                }
            });

            googleButtonRef.current.innerHTML = "";
            window.google.accounts.id.renderButton(googleButtonRef.current, {
                theme: "outline",
                size: "large",
                width: 320,
                text: "continue_with"
            });
        };

        if(window.google?.accounts?.id) {
            renderGoogleButton();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = renderGoogleButton;
        document.body.appendChild(script);
    }, [loginWithGoogle]);

    return (
        <div className="authPage">
            <form className="authCard" onSubmit={handleSubmit}>
                <h1>SigmaGPT</h1>
                <p>{mode === "login" ? "Login to continue" : "Create your account"}</p>

                {mode === "signup" && (
                    <input
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                )}

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {error && <div className="authError">{error}</div>}

                <button type="submit" disabled={submitting}>
                    {submitting ? "Please wait..." : mode === "login" ? "Login" : "Sign up"}
                </button>

                {GOOGLE_CLIENT_ID && (
                    <>
                        <div className="authDivider">or</div>
                        <div className="googleButton" ref={googleButtonRef}></div>
                    </>
                )}

                <button
                    type="button"
                    className="switchMode"
                    onClick={() => {
                        setMode(mode === "login" ? "signup" : "login");
                        setError("");
                    }}
                >
                    {mode === "login" ? "Need an account? Sign up" : "Already have an account? Login"}
                </button>
            </form>
        </div>
    );
}

export default AuthPage;
