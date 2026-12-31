import { useEffect, useRef, useState } from "react";
import "./VoiceInput.css";

const getSpeechRecognition = () => window.SpeechRecognition || window.webkitSpeechRecognition;

function VoiceInput({ prompt, setPrompt, disabled, onListeningChange }) {
    const recognitionRef = useRef(null);
    const basePromptRef = useRef("");
    const [listening, setListening] = useState(false);

    const setListeningState = (value) => {
        setListening(value);
        onListeningChange?.(value);
    };

    const stopListening = () => {
        recognitionRef.current?.stop();
        recognitionRef.current = null;
        setListeningState(false);
    };

    useEffect(() => {
        if(!disabled) return;
        recognitionRef.current?.stop();
        recognitionRef.current = null;
        setListening(false);
        onListeningChange?.(false);
    }, [disabled, onListeningChange]);

    useEffect(() => {
        return () => recognitionRef.current?.stop();
    }, []);

    const startListening = () => {
        const SpeechRecognition = getSpeechRecognition();
        if(!SpeechRecognition) {
            alert("Voice typing is not supported in this browser. Please use Chrome or Edge.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = navigator.language || "en-IN";
        recognition.interimResults = true;
        recognition.continuous = true;

        basePromptRef.current = prompt.trim();

        recognition.onresult = (event) => {
            let spokenText = "";
            for(let i = 0; i < event.results.length; i++) {
                spokenText += event.results[i][0].transcript;
            }

            const prefix = basePromptRef.current ? `${basePromptRef.current} ` : "";
            setPrompt(`${prefix}${spokenText}`.trim());
        };

        recognition.onerror = (event) => {
            if(event.error !== "aborted" && event.error !== "no-speech") {
                alert("Could not use the microphone. Please allow mic access and try again.");
            }
            stopListening();
        };

        recognition.onend = () => {
            recognitionRef.current = null;
            setListeningState(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setListeningState(true);
    };

    const handleClick = () => {
        if(disabled) return;
        if(listening) {
            stopListening();
        } else {
            startListening();
        }
    };

    return (
        <button
            type="button"
            className={`voiceBtn ${listening ? "listening" : ""}`}
            onClick={handleClick}
            disabled={disabled}
            title={listening ? "Stop voice typing" : "Speak to write a message"}
        >
            <i className={`fa-solid ${listening ? "fa-microphone-slash" : "fa-microphone"}`}></i>
        </button>
    );
}

export default VoiceInput;
