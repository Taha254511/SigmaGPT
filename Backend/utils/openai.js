import "dotenv/config";

// const getOpenAIAPIResponse = async(message) => {
//     const options = {
//         method: "POST",
//         headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
//         },
//         body: JSON.stringify({
//             model: "gpt-4o-mini",
//             messages: [{
//                 role: "user",
//                 content: message
//             }]
//         })
//     };

//     const response = await fetch("https://api.openai.com/v1/chat/completions", options);
//     const data = await response.json();

//     if(!response.ok) {
//         const apiMessage = data?.error?.message || `OpenAI request failed with status ${response.status}`;
//         throw new Error(apiMessage);
//     }

//     const reply = data?.choices?.[0]?.message?.content;
//     if(!reply) {
//         throw new Error("OpenAI returned an empty reply");
//     }

//     return reply;
// }

// const getGrokAPIResponse = async(message) => {
//     const options = {
//         method: "POST",
//         headers: {
//             "Content-Type": "application/json",
//             "Authorization": `Bearer ${process.env.GROK_API_KEY}`
//         },
//         body: JSON.stringify({
//             model: "grok-4.7",
//             messages: [{
//                 role: "user",
//                 content: message
//             }]
//         })
//     };

//     const response = await fetch("https://api.grok.com/v1/chat/completions", options);
//     const data = await response.json();

//     if(!response.ok) {
//         const apiMessage = data?.error?.message || data?.error || `Grok request failed with status ${response.status}`;
//         throw new Error(apiMessage);
//     }

//     const reply = data?.choices?.[0]?.message?.content;
//     if(!reply) {
//         throw new Error("Grok returned an empty reply");
//     }

//     return reply;
// }

const getGroqAPIResponse = async(messages, hasImages = false) => {
    const apiKey = (process.env.GROQ_API_KEY || process.env.GROK_API_KEY || "").trim();

    if(!apiKey) {
        throw new Error("Missing GROQ_API_KEY in Backend/.env");
    }

    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: hasImages ? "qwen/qwen3.8-27b" : "openai/gpt-oss-20b",
            messages
        })
    };

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", options);
    const data = await response.json();

    if(!response.ok) {
        const apiMessage = data?.error?.message || data?.error || `Groq request failed with status ${response.status}`;
        throw new Error(apiMessage);
    }

    const reply = data?.choices?.[0]?.message?.content;
    if(!reply) {
        throw new Error("Groq returned an empty reply");
    }

    return reply;
}

export default getGroqAPIResponse;
