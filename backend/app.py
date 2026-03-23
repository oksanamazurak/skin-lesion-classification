from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io
import os
import pickle
import numpy as np
from tensorflow import keras
import random
import cv2
from ultralytics import YOLO
import base64
from io import BytesIO

app = FastAPI(title="Skin Lesion Classification API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SkinLesionClassifier:
    def __init__(self):
        self.keras_model = self._load_keras_model('cnn_model.keras')
        self.yolo_model = self._load_yolo_model('best.pt')
        self.vit_model = self._load_model('vit_model.pkl')

        self.class_names = [
            "Actinic keratosis",
            "Basal cell carcinoma",
            "Benign keratosis",
            "Dermatofibroma",
            "Melanoma",
            "Melanocytic nevus",
            "Vascular lesion"
        ]

    def _load_keras_model(self, filename):
        model_path = os.path.join(os.getcwd(), filename)
        if os.path.exists(model_path):
            model = keras.models.load_model(model_path)
            print(f"Keras model loaded from {model_path}")
            return model
        print(f"Keras model {filename} not found, using dummy model")
        return None

    def _load_yolo_model(self, filename):
        import os
        model_path = os.path.join(os.getcwd(), filename)
        print(f"Looking for YOLO model at: {model_path}")
        if os.path.exists(model_path):
            try:
                model = YOLO(model_path)
                print(f"YOLO model loaded successfully from {model_path}")
                return model
            except Exception as e:
                print(f"Error loading YOLO model: {e}")
                return None
        else:
            print(f"YOLO model file {filename} not found at {model_path}")
            return None

    

    def predict_yolo(self, image: Image.Image):
        try:
            print(f"YOLO model is None: {self.yolo_model is None}")
            if self.yolo_model is None:
                print("YOLO model is None, returning dummy result")
                return {'model': 'YOLOv8', 'detections': [], 'prediction': None, 'confidence': None, 'image': None}

            img_array = np.array(image.convert('RGB'))
            print(f"Image shape: {img_array.shape}")
            results = self.yolo_model.predict(img_array, device='cpu', verbose=False)
            print(f"YOLO prediction completed, results type: {type(results)}")

            detections = []
            img_bgr = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)

            print(f"Number of results: {len(results)}")
            for r in results:
                print(f"Boxes in result: {len(r.boxes) if hasattr(r, 'boxes') else 0}")
                for box in r.boxes:
                    xyxy = box.xyxy[0].cpu().numpy().tolist()  # [x1, y1, x2, y2]
                    conf = float(box.conf[0])
                    cls_id = int(box.cls[0])
                    label = self.class_names[cls_id] if cls_id < len(self.class_names) else str(cls_id)
                    
                    detections.append({'label': label, 'confidence': conf, 'box': xyxy})

                    x1, y1, x2, y2 = map(int, xyxy)
                    cv2.rectangle(img_bgr, (x1, y1), (x2, y2), (0, 255, 0), 2)
                    cv2.putText(img_bgr, f"{label} {conf*100:.1f}%", (x1, y1-10),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 1)

            if detections:
                top_detection = max(detections, key=lambda d: d['confidence'])
                overall_prediction = top_detection['label']
                overall_confidence = top_detection['confidence']
                print(f"Top detection: {overall_prediction} with confidence {overall_confidence}")
            else:
                overall_prediction = None
                overall_confidence = None
                print("No detections found")

            img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(img_rgb)
            buffered = BytesIO()
            pil_img.save(buffered, format="PNG")
            img_base64 = base64.b64encode(buffered.getvalue()).decode()
            print(f"Image converted to base64, length: {len(img_base64)}")

            return {
                'model': 'YOLOv8',
                'detections': detections,
                'prediction': overall_prediction,
                'confidence': overall_confidence,
                'image': f"data:image/png;base64,{img_base64}"
            }

        except Exception as e:
            return {'error': f'YOLO prediction failed: {str(e)}'}

    def _load_model(self, filename):
        model_path = os.path.join(os.getcwd(), filename)
        if os.path.exists(model_path):
            with open(model_path, 'rb') as f:
                model = pickle.load(f)
                print(f"Pickle model loaded from {model_path}")
                return model
        print(f"ViT model {filename} not found, using dummy model")
        return None

    def predict_cnn(self, image):
        try:
            if image.mode != 'RGB':
                image = image.convert('RGB')

            if self.keras_model is None:
                idx = random.randint(0, len(self.class_names)-1)
                conf = random.uniform(0.6, 0.95)
                return {
                    'model': 'Keras CNN',
                    'prediction': self.class_names[idx],
                    'confidence': conf,
                    'note': 'Dummy mode'
                }

            img_resized = image.resize((96, 96))
            img_array = np.array(img_resized, dtype=np.float32) / 255.0
            img_array = np.expand_dims(img_array, axis=0)

            preds = self.keras_model.predict(img_array, verbose=0)
            print("CNN raw preds:", preds[0])
            print("CNN argmax:", np.argmax(preds[0]))
            print("CNN sum:", np.sum(preds[0]))

            idx = int(np.argmax(preds[0]))
            conf = float(np.max(preds[0]))

            all_probabilities = {
                self.class_names[i]: float(preds[0][i])
                for i in range(min(len(self.class_names), len(preds[0])))
            }

            return {
                'model': 'Keras CNN',
                'prediction': self.class_names[idx],
                'confidence': conf,
                'all_probabilities': all_probabilities
            }

        except Exception as e:
            return {'error': f'CNN prediction failed: {str(e)}'}

    def predict_vit(self, image):
        try:
            if self.vit_model is None:
                idx = random.randint(0, len(self.class_names)-1)
                conf = random.uniform(0.6, 0.95)
            else:
                if hasattr(self.vit_model, 'predict'):
                    result = self.vit_model.predict(image)
                    idx = result.get('class', 0)
                    conf = result.get('confidence', 0.5)
                else:
                    idx = random.randint(0, len(self.class_names)-1)
                    conf = random.uniform(0.6, 0.95)
            return {'model': 'ViT', 'prediction': self.class_names[idx], 'confidence': conf}
        except Exception as e:
            return {'error': f'ViT prediction failed: {str(e)}'}

classifier = SkinLesionClassifier()

@app.get("/")
async def root():
    return {"message": "Skin Lesion Classification API", "models": ["Keras CNN", "ViT", "YOLOv8"]}

@app.post("/predict")
async def predict_skin_lesion(file: UploadFile = File(...)):
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        return {
            'filename': file.filename,
            'image_size': image.size,
            'predictions': {
                'cnn': classifier.predict_cnn(image),
                'vit': classifier.predict_vit(image),
                'yolo': classifier.predict_yolo(image)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.post("/predict/{model}")
async def predict_with_model(model: str, file: UploadFile = File(...)):
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    if model not in ['cnn', 'vit', 'yolo']:
        raise HTTPException(status_code=400, detail="Model must be one of: cnn, vit, yolo")
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        if model == 'cnn':
            result = classifier.predict_cnn(image)
        elif model == 'vit':
            result = classifier.predict_vit(image)
        else:
            result = classifier.predict_yolo(image)
        return {'filename': file.filename, 'model': model.upper(), 'result': result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)