import { useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import "./Settings.css";

function SettingsPanel({ onClose }) {
    const { user, deleteAccount } = useAuth();
    const [view, setView] = useState("menu");
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const handleDelete = async () => {
        setDeleting(true);
        setError("");
        try {
            await deleteAccount();
        } catch(err) {
            setError(err.message);
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    return (
        <div className="settingsOverlay" onClick={onClose}>
            <div className="settingsCard" onClick={(e) => e.stopPropagation()}>
                <div className="settingsHeader">
                    {view === "account" ? (
                        <button type="button" className="settingsBack" onClick={() => setView("menu")}>
                            <i className="fa-solid fa-arrow-left"></i>
                        </button>
                    ) : <span></span>}
                    <h2>{view === "account" ? "Account info" : "Settings"}</h2>
                    <button type="button" className="settingsClose" onClick={onClose}>×</button>
                </div>

                {view === "menu" && (
                    <button type="button" className="settingsOption" onClick={() => setView("account")}>
                        <i className="fa-solid fa-user"></i>
                        Account info
                    </button>
                )}

                {view === "account" && (
                    <div className="accountInfo">
                        <div className="accountRow">
                            <span>Username</span>
                            <strong>{user?.name}</strong>
                        </div>
                        <div className="accountRow">
                            <span>Email</span>
                            <strong>{user?.email}</strong>
                        </div>

                        {error && <p className="settingsError">{error}</p>}

                        <button
                            type="button"
                            className="deleteAccountBtn"
                            onClick={() => setConfirmDelete(true)}
                        >
                            Delete account
                        </button>
                    </div>
                )}
            </div>

            {confirmDelete && (
                <div className="confirmOverlay" onClick={(e) => e.stopPropagation()}>
                    <div className="confirmCard">
                        <h3>Do you want to delete your account?</h3>
                        <p>This will permanently delete your chats and files.</p>
                        <div className="confirmActions">
                            <button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                                Cancel
                            </button>
                            <button type="button" className="confirmDeleteBtn" onClick={handleDelete} disabled={deleting}>
                                {deleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SettingsPanel;
