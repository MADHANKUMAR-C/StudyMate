# StudyMate Colab API Setup

## 🚀 Quick Start in Google Colab

### 1. Install Dependencies
\`\`\`python
!pip install fastapi uvicorn pyngrok transformers torch accelerate
\`\`\`

### 2. Setup ngrok (one-time)
\`\`\`python
# Get your free ngrok token from https://ngrok.com/
!ngrok config add-authtoken 32rSd6B2UgcOzufHc50Sp8rr7pL_2nEU8NLqN79beHbA3MH4e
\`\`\`

### 3. Run the API
\`\`\`python
!python colab_api.py
\`\`\`

### 4. Copy the ngrok URL
Look for output like: `🌐 Public URL: https://1234abcd.ngrok-free.app`

## 📡 API Endpoints

- **POST /generate/** - Generate text with the Granite model
- **GET /health/** - Check if the model is loaded and ready
- **GET /model-info/** - Get model information
- **GET /docs** - Interactive API documentation

## 🔧 Usage Example

\`\`\`python
import requests

url = "https://2f90e8549c16.ngrok-free.app/"
data = {
    "prompt": "What is machine learning?",
    "max_tokens": 150,
    "temperature": 0.7,
    "context": "This is a technical document about AI..."
}

response = requests.post(url, json=data)
print(response.json()["response"])
\`\`\`

## ⚠️ Important Notes

- Keep your Colab session active
- ngrok URLs change when you restart
- Use GPU runtime for better performance
- Model takes 2-3 minutes to load initially
