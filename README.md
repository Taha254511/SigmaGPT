# 🤖 SigmaGPT

A full-stack **ChatGPT-style AI chat app** built with the **MERN stack**. Users can sign up, chat with an AI model, upload images and documents, type with voice, and manage their account from a clean dark interface.

I started this project with the **OpenAI API**. Because OpenAI is paid, I switched the chat backend to **Groq**, which gives fast model responses without that paid OpenAI setup.

---
## 🚀 Live Demo

🔗 **Website:** https://sigmagpt-app.vercel.app

---
## 📸 Screenshots

### Login Page

<img width="1916" height="1005" alt="Screenshot 2026-12-31 161533" src="https://github.com/user-attachments/assets/47946a09-fcdb-441a-b8fa-3d41bed0632b" />


### New Chat

<img width="1917" height="1027" alt="Screenshot 2026-12-31 161637" src="https://github.com/user-attachments/assets/bdd90790-3150-4142-a14f-810fb2716b9a" />

### Chat Reply and Settings

<img width="1907" height="1017" alt="Screenshot 2026-12-31 161803" src="https://github.com/user-attachments/assets/4d1dd92b-f108-4aa2-9c1d-1c1ccd5f6567" />

### Account Info

<img width="1917" height="1010" alt="Screenshot 2026-12-31 161815" src="https://github.com/user-attachments/assets/5ec05dd9-e991-433a-992c-6dfed19569cd" />

---
## ✨ Features

- 🔐 User Authentication (Sign Up / Login / Logout)
- 💬 AI Chat with saved conversation threads
- 🧵 Create, open, and delete chats from the sidebar
- 📝 Markdown replies with code highlighting
- 📎 Upload images and documents (PDF, TXT, MD, CSV, JSON, DOCX)
- 🖼️ Image understanding for attached pictures
- 🎤 Voice typing into the message box
- ➖ Thin line after a reply finishes, so you know the answer is complete
- ⚙️ Settings with account info
- 🗑️ Delete account with a confirmation step
- 💾 MongoDB Atlas database
- ☁️ Deployed on Vercel

---
## 🚀 Tech Stack

- **Frontend:** React.js, Vite, CSS3, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** JWT, bcryptjs
- **AI Provider:** Groq API
- **File Uploads:** Multer, pdf-parse, Mammoth
- **Deployment:** Vercel
- **Version Control:** Git & GitHub

---
## 📁 Project Structure

```text
SigmaGPT/
├── Backend/
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Thread.js
│   │   ├── UploadedFile.js
│   │   └── User.js
│   ├── routes/
│   │   ├── account.js
│   │   ├── auth.js
│   │   ├── chat.js
│   │   └── upload.js
│   ├── utils/
│   │   ├── chatMessages.js
│   │   ├── fileParser.js
│   │   ├── openai.js
│   │   └── token.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── Frontend/
│   ├── src/
│   │   ├── auth/
│   │   ├── settings/
│   │   ├── upload/
│   │   ├── voice/
│   │   ├── App.jsx
│   │   ├── Chat.jsx
│   │   ├── ChatWindow.jsx
│   │   └── Sidebar.jsx
│   ├── package.json
│   └── vercel.json
│
├── screenshots/
│   ├── login.png
│   ├── new-chat.png
│   ├── chat-settings.png
│   └── account-info.png
├── .gitignore
└── README.md
