# 🧠 TextExtract – AI-Powered OCR & Translation Platform

🚀 **TextExtract** is a modern full-stack web application that extracts and translates text from images and PDFs using AI.  
It’s designed for fast, secure, and accurate text extraction and translation — all within your browser.

---

## 📖 Overview

TextExtract enables users to:
- 📁 Upload image or PDF files (drag & drop or camera capture)
- 🔍 Automatically extract text using **Tesseract.js**
- 🌐 Translate extracted text into multiple languages using **Google Translate API**
- ✍️ Edit the extracted text directly in the browser
- 📥 Download the result as `.txt`, `.docx`, or `.pdf`
- 📊 View usage analytics and extraction history

---

## 🧩 Features

✅ Secure user authentication (JWT + bcrypt)  
✅ Real-time text extraction (OCR)  
✅ PDF-to-image conversion for OCR  
✅ Multi-language translation  
✅ Editable text area with live translation  
✅ Download results in multiple formats  
✅ Usage tracking and analytics dashboard  
✅ Responsive, clean, and fast UI  

---

## ⚙️ Working of the Application

### 👉 **Frontend (React + TypeScript + Vite)**
- Built with **React**, **TypeScript**, and **Vite** for blazing-fast performance  
- Authentication with real-time form validation  
- File upload (drag & drop or camera input)  
- Editable text area for extracted text  
- Language dropdown for instant translation  
- Download as `.txt`, `.docx`, or `.pdf`  
- Real-time notifications for process status  
- Dashboard with analytics charts  

### 👉 **Backend (Node.js + Express + MySQL)**
- Authentication handled using **JWT** and **bcrypt**  
- File uploads managed with **Multer**  
- OCR processing with **Tesseract.js**  
- PDF-to-image conversion using **pdf-poppler**  
- Translation via **Google Translate API**  
- MySQL used to store users, history, and analytics  
- Temporary files automatically cleaned up for privacy  
- Centralized error handling and JSON responses  

---

## 🧰 **Tech Stack**

| Layer | Technologies |
|-------|---------------|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, Axios, jsPDF, docx, React Dropzone |
| **Backend** | Node.js, Express.js, MySQL, JWT, bcrypt, Multer, Tesseract.js, pdf-poppler |
| **Other Tools** | dotenv, Google Translate API, CORS |

---
## 🌐 **Preview Frontend**: https://ocr-text-extractor.netlify.app/
---
## 💡 What I Learned

- Building a full-stack OCR + Translation pipeline  
- Managing authentication securely  
- Handling file uploads & async operations  
- Working with multi-page PDFs  
- Creating dynamic dashboards with analytics  
- Optimizing frontend for speed & usability  

---

## 👨‍💻 Authors
**Muhammad Sohaib and Zainab Abbas**  
📧 Email: zainab.abbas.3495@gmail.com
🔗 linkedin:https://www.linkedin.com/in/zainab2006?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app
