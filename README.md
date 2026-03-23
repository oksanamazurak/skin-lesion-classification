# Skin Lesion Classification

Web app for classifying skin lesions using three AI models:
- **Baseline CNN** - Classic convolutional neural network
- **Vision Transformer (ViT)** - Modern attention-based architecture  
- **YOLO v8** - Object detection model adapted for classification

##  Quick Start

### Backend
```bash
pip install -r requirements.txt
cd backend
python app.py
```
Server runs on `http://localhost:8000`

### Frontend
```bash
cd frontend
npm install
npm start
```
App runs on `http://localhost:3000`

## � Project Structure
```
skin-lesion-classification/
├── backend/
│   ├── app.py              # FastAPI server
│   └── models/             # Model files (.pkl)
├── frontend/
│   └── src/
│       └── App.js          # React component
└── requirements.txt
```

## 📡 API Endpoints

- `GET /` - Available models info
- `POST /predict` - All models predictions
- `POST /predict/{model}` - Single model prediction (`cnn`, `vit`, `yolo`)

## Classes (7 types)
1. Melanocytic nevus
2. Melanoma  
3. Basal cell carcinoma
4. Actinic keratosis
5. Benign keratosis
6. Dermatofibroma
7. Vascular lesion

## ⚠️ Disclaimer
This is a **demo application** - not for medical diagnosis. Always consult a dermatologist.

## Tech Stack
**Backend:** FastAPI, OpenCV  
**Frontend:** React, TailwindCSS, Axios
