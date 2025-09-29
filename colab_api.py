from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM
import torch
from pyngrok import ngrok
import uvicorn
import threading

app = FastAPI(title="StudyMate Granite API", version="1.0.0")

class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 200
    temperature: float = 0.7
    context: str = ""

class GenerateResponse(BaseModel):
    response: str
    model_info: str
    device: str

model_name = "ibm-granite/granite-3.3-2b-instruct"
device = "cuda" if torch.cuda.is_available() else "cpu"
tokenizer = None
model = None

def load_model():
    """Load the Granite model with proper error handling"""
    global tokenizer, model
    try:
        print("Loading IBM Granite 3.3-2B model...")
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForCausalLM.from_pretrained(
            model_name, 
            torch_dtype=torch.float16, 
            device_map="auto"
        ).to(device)
        print(f"Model loaded successfully on {device}")
        return True
    except Exception as e:
        print(f"Error loading model: {e}")
        return False

@app.post("/generate/", response_model=GenerateResponse)
async def generate(request: GenerateRequest):
    if not model or not tokenizer:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        if request.context:
            formatted_prompt = f"""Context: {request.context}

Question: {request.prompt}

Answer:"""
        else:
            formatted_prompt = request.prompt
        
        inputs = tokenizer(formatted_prompt, return_tensors="pt").to(device)
        
        with torch.no_grad():
            output = model.generate(
                **inputs, 
                max_new_tokens=request.max_tokens,
                temperature=request.temperature,
                do_sample=True,
                pad_token_id=tokenizer.eos_token_id
            )
        
        generated_text = tokenizer.decode(output[0], skip_special_tokens=True)
        response_text = generated_text[len(formatted_prompt):].strip()
        
        return GenerateResponse(
            response=response_text,
            model_info=model_name,
            device=device
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation error: {str(e)}")

@app.get("/health/")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "device": device,
        "model_name": model_name
    }

@app.get("/model-info/")
async def model_info():
    return {
        "model_name": model_name,
        "device": device,
        "model_loaded": model is not None,
        "gpu_available": torch.cuda.is_available()
    }

def start_server():
    """Start the FastAPI server"""
    uvicorn.run(app, host="0.0.0.0", port=8000)

if __name__ == "__main__":
    print("Starting StudyMate Granite API...")
    
    # Load model first
    if load_model():
        print("Model loaded successfully!")
        
        # Start ngrok tunnel
        try:
            public_url = ngrok.connect(8000)
            print(f"🌐 Public URL: {public_url}")
            print(f"📋 API Documentation: {public_url}/docs")
            print(f"🔍 Health Check: {public_url}/health/")
        except Exception as e:
            print(f"Error starting ngrok: {e}")
        
        # Start server
        start_server()
    else:
        print("Failed to load model. Exiting...")
