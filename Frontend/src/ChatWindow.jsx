import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import {ScaleLoader} from "react-spinners";
import { API_URL, authHeaders } from "./auth/api.js";
import { useAuth } from "./auth/AuthContext.jsx";
import FileUpload from "./upload/FileUpload.jsx";
import VoiceInput from "./voice/VoiceInput.jsx";
import SettingsPanel from "./settings/SettingsPanel.jsx";

function ChatWindow() {
    const {prompt, setPrompt, reply, setReply, currThreadId, setPrevChats, setNewChat} = useContext(MyContext);
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [files, setFiles] = useState([]);
    const [listening, setListening] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);

    const getReply = async () => {
        if((!prompt.trim() && !files.length) || loading) return;

        setLoading(true);
        setNewChat(false);

        console.log("message ", prompt, " threadId ", currThreadId);
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: prompt,
                threadId: currThreadId,
                fileIds: files.map(file => file.fileId)
            })
        };

        try {
            const response = await fetch(`${API_URL}/api/chat`, {
                ...options,
                headers: authHeaders(options.headers)
            });
            const res = await response.json();
            console.log(res);
            if(!response.ok || !res.reply) {
                setReply(res.error || "No reply from Groq");
            } else {
                setReply(res.reply);
            }
        } catch(err) {
            console.log(err);
        }
        setLoading(false);
    }

    //Append new chat to prevChats
    useEffect(() => {
        if((prompt || files.length) && reply) {
            setPrevChats(prevChats => (
                [...prevChats, {
                    role: "user",
                    content: prompt || "Please analyze the attached file.",
                    attachments: files
                },{
                    role: "assistant",
                    content: reply
                }]
            ));
        }

        setPrompt("");
        setFiles([]);
    }, [reply]);


    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    }

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>SigmaGPT <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon" title={user?.name}><i className="fa-solid fa-user"></i></span>
                </div>
            </div>
            {
                isOpen && 
                <div className="dropDown">
                    <div className="dropDownItem" onClick={() => { setIsOpen(false); setSettingsOpen(true); }}><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem" onClick={logout}><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</div>
                </div>
            }
            {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
            <Chat loading={loading}></Chat>

            <ScaleLoader color="#fff" loading={loading}>
            </ScaleLoader>
            
            <div className="chatInput">
                <FileUpload files={files} setFiles={setFiles} disabled={loading} />
                <div className="inputBox">
                    <FileUpload files={files} setFiles={setFiles} disabled={loading} buttonOnly />
                    <input placeholder={listening ? "Listening..." : "Ask anything"}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
                    >
                           
                    </input>
                    <VoiceInput
                        prompt={prompt}
                        setPrompt={setPrompt}
                        disabled={loading}
                        onListeningChange={setListening}
                    />
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                <p className="info">
                    SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    )
}

export default ChatWindow;