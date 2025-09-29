from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForCausalLM
import torch
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
import logging
import psutil
import gc
from contextlib import asynccontextmanager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global variables for model and tokenizer
tokenizer = None
model = None
device = None
model_name = None

def check_system_resources():
    """Check if system has enough resources for the model"""
    # Get available RAM
    memory = psutil.virtual_memory()
    available_gb = memory.available / (1024**3)
    
    # Get GPU memory if available
    gpu_memory_gb = 0
    if torch.cuda.is_available():
        gpu_memory_gb = torch.cuda.get_device_properties(0).total_memory / (1024**3)
    
    logger.info(f"Available RAM: {available_gb:.1f} GB")
    if torch.cuda.is_available():
        logger.info(f"GPU Memory: {gpu_memory_gb:.1f} GB")
    
    return available_gb, gpu_memory_gb

def select_model():
    """Select appropriate model based on available resources"""
    available_ram, gpu_memory = check_system_resources()
    
    # Model requirements (approximate)
    models = [
        {
            "name": "microsoft/DialoGPT-small",
            "ram_req": 1.0,
            "gpu_req": 0.5,
            "description": "Small conversational model (117M params)"
        },
        {
            "name": "microsoft/DialoGPT-medium", 
            "ram_req": 2.0,
            "gpu_req": 1.0,
            "description": "Medium conversational model (345M params)"
        },
        {
            "name": "ibm-granite/granite-3.3-2b-instruct",
            "ram_req": 8.0,
            "gpu_req": 4.0,
            "description": "IBM Granite 3.3B instruct model"
        }
    ]
    
    # Select the largest model that fits
    selected_model = models[0]  # Default to smallest
    
    for model_info in reversed(models):  # Start from largest
        if torch.cuda.is_available():
            if gpu_memory >= model_info["gpu_req"]:
                selected_model = model_info
                break
        else:
            if available_ram >= model_info["ram_req"]:
                selected_model = model_info
                break
    
    logger.info(f"Selected model: {selected_model['name']}")
    logger.info(f"Description: {selected_model['description']}")
    
    return selected_model["name"]

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global tokenizer, model, device, model_name
    
    logger.info("🔍 Checking system resources...")
    check_system_resources()
    
    logger.info("🤖 Selecting appropriate model...")
    model_name = select_model()
    
    device = "cuda" if torch.cuda.is_available() else "cpu"
    logger.info(f"Using device: {device}")
    
    try:
        # Clear any existing models from memory
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        gc.collect()
        
        # Load tokenizer
        logger.info("📚 Loading tokenizer...")
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        
        # Add padding token if missing
        if tokenizer.pad_token is None:
            tokenizer.pad_token = tokenizer.eos_token
        
        # Load model with conservative settings
        logger.info("🧠 Loading model (this may take a few minutes)...")
        
        model_kwargs = {
            "low_cpu_mem_usage": True,
            "torch_dtype": torch.float16 if torch.cuda.is_available() else torch.float32,
        }
        
        if torch.cuda.is_available():
            model_kwargs["device_map"] = "auto"
        
        model = AutoModelForCausalLM.from_pretrained(model_name, **model_kwargs)
        
        if not torch.cuda.is_available():
            model.to(device)
        
        # Test generation to ensure model works
        logger.info("🧪 Testing model...")
        test_input = tokenizer("Hello", return_tensors="pt").to(device)
        with torch.no_grad():
            test_output = model.generate(**test_input, max_new_tokens=5, do_sample=False)
        
        logger.info("✅ Model loaded and tested successfully!")
        logger.info(f"Model: {model_name}")
        logger.info(f"Device: {device}")
        
    except Exception as e:
        logger.error(f"❌ Failed to load model: {e}")
        logger.info("💡 Try installing missing dependencies or use a smaller model")
        raise e
    
    yield
    
    # Shutdown
    logger.info("🔄 Shutting down...")
    if torch.cuda.is_available():
        torch.cuda.empty_cache()

app = FastAPI(title="StudyMate Local AI API", version="2.0.0", lifespan=lifespan)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 100
    temperature: float = 0.7

class GenerateResponse(BaseModel):
    response: str
    status: str = "success"
    model: str = ""

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    return {
        "status": "healthy",
        "model": model_name,
        "device": device,
        "cuda_available": torch.cuda.is_available(),
        "memory_usage": f"{psutil.virtual_memory().percent}%"
    }

@app.post("/generate", response_model=GenerateResponse)
async def generate_text(request: GenerateRequest):
    """Generate text using the loaded model"""
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        logger.info(f"📝 Generating response for: {request.prompt[:50]}...")
        
        # Prepare input with proper formatting
        if "granite" in model_name.lower():
            # Format for Granite models
            formatted_prompt = f"<|user|>\n{request.prompt}\n<|assistant|>\n"
        else:
            formatted_prompt = request.prompt
        
        inputs = tokenizer(formatted_prompt, return_tensors="pt", padding=True, truncation=True, max_length=512).to(device)
        
        # Generate response
        with torch.no_grad():
            outputs = model.generate(
                **inputs,
                max_new_tokens=min(request.max_tokens, 200),  # Cap max tokens
                temperature=request.temperature,
                do_sample=True,
                pad_token_id=tokenizer.pad_token_id,
                eos_token_id=tokenizer.eos_token_id,
                repetition_penalty=1.1,
                no_repeat_ngram_size=3
            )
        
        # Decode response
        generated_text = tokenizer.decode(outputs[0], skip_special_tokens=True)
        
        # Extract only the new generated part
        response_text = generated_text[len(formatted_prompt):].strip()
        
        # Clean up response
        if response_text.startswith(request.prompt):
            response_text = response_text[len(request.prompt):].strip()
        
        logger.info("✅ Response generated successfully")
        
        return GenerateResponse(
            response=response_text,
            model=model_name
        )
        
    except Exception as e:
        logger.error(f"❌ Generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "StudyMate Local AI API",
        "model": model_name if model_name else "Not loaded",
        "status": "ready" if model else "loading",
        "endpoints": {
            "health": "/health",
            "generate": "/generate"
        }
    }

if __name__ == "__main__":
    print("🚀 StudyMate Local AI Server v2.0")
    print("=" * 50)
    print("📋 This server will:")
    print("   • Check your system resources")
    print("   • Select the best model for your hardware")
    print("   • Provide detailed loading progress")
    print("   • Handle errors gracefully")
    print()
    print("🔗 Server will be available at: http://localhost:8000")
    print("📊 Health check: http://localhost:8000/health")
    print("🤖 Generate endpoint: http://localhost:8000/generate")
    print("=" * 50)
    
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
