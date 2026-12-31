import { useRef } from "react";
import { API_URL, authHeaders } from "../auth/api.js";
import "./FileUpload.css";

function FileUpload({ files, setFiles, disabled, buttonOnly = false }) {
    const inputRef = useRef(null);

    const uploadFile = async (file) => {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(`${API_URL}/api/upload`, {
            method: "POST",
            headers: authHeaders(),
            body: formData
        });
        const data = await response.json();
        if(!response.ok) {
            throw new Error(data.error || "Upload failed");
        }
        return data;
    };

    const handleChange = async (e) => {
        const chosenFiles = Array.from(e.target.files || []).slice(0, 3);
        e.target.value = "";
        if(!chosenFiles.length) return;

        try {
            const uploaded = [];
            for(const file of chosenFiles) {
                uploaded.push(await uploadFile(file));
            }
            setFiles(prev => [...prev, ...uploaded].slice(0, 3));
        } catch(err) {
            alert(err.message);
        }
    };

    if(buttonOnly) {
        return (
            <>
                <input
                    ref={inputRef}
                    type="file"
                    hidden
                    multiple
                    accept="image/*,.pdf,.txt,.md,.csv,.json,.docx"
                    onChange={handleChange}
                />
                <button
                    type="button"
                    className="attachBtn"
                    disabled={disabled}
                    onClick={() => inputRef.current?.click()}
                    title="Upload image or document"
                >
                    <i className="fa-solid fa-paperclip"></i>
                </button>
            </>
        );
    }

    if(!files.length) return null;

    return (
        <div className="fileUpload">
            <div className="fileChips">
                {files.map(file => (
                    <span className="fileChip" key={file.fileId}>
                        <i className={file.kind === "image" ? "fa-solid fa-image" : "fa-solid fa-file"}></i>
                        {file.originalName}
                        <button
                            type="button"
                            onClick={() => setFiles(prev => prev.filter(item => item.fileId !== file.fileId))}
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>
        </div>
    );
}

export default FileUpload;
