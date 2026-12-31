import { useEffect, useState } from "react";
import { API_URL, authHeaders } from "../auth/api.js";
import "./FileUpload.css";

function AttachmentPreview({ attachments }) {
    const [previews, setPreviews] = useState({});

    useEffect(() => {
        let cancelled = false;
        const objectUrls = [];

        const loadImages = async () => {
            const nextPreviews = {};
            for(const attachment of attachments || []) {
                if(attachment.kind !== "image") continue;

                const response = await fetch(`${API_URL}/api/upload/${attachment.fileId}`, {
                    headers: authHeaders()
                });
                if(!response.ok) continue;

                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                objectUrls.push(url);
                nextPreviews[attachment.fileId] = url;
            }

            if(!cancelled) setPreviews(nextPreviews);
        };

        loadImages();

        return () => {
            cancelled = true;
            objectUrls.forEach(url => URL.revokeObjectURL(url));
        };
    }, [attachments]);

    if(!attachments?.length) return null;

    return (
        <div className="attachmentPreview">
            {attachments.map(attachment => (
                attachment.kind === "image" && previews[attachment.fileId] ? (
                    <img
                        key={attachment.fileId}
                        src={previews[attachment.fileId]}
                        alt={attachment.originalName}
                    />
                ) : (
                    <span className="fileChip" key={attachment.fileId}>
                        <i className={attachment.kind === "image" ? "fa-solid fa-image" : "fa-solid fa-file"}></i>
                        {attachment.originalName}
                    </span>
                )
            ))}
        </div>
    );
}

export default AttachmentPreview;
