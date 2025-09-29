# StudyMate Local Server Setup

## Quick Start

1. **Install Dependencies**
   \`\`\`bash
   pip install fastapi uvicorn transformers torch
   \`\`\`

2. **For GPU Support (Recommended)**
   \`\`\`bash
   pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
   \`\`\`

3. **Run the Server**
   \`\`\`bash
   python scripts/local_granite_server.py
   \`\`\`

4. **Wait for Model Loading**
   - The server will download the IBM Granite model (~5GB) on first run
   - Wait for "Model loaded successfully" message
   - Server will be available at http://localhost:8000

5. **Connect from StudyMate**
   - Go to the Upload page in StudyMate
   - Click "Connect to Local Server" in the AI Model Status card
   - Start uploading PDFs and asking questions!

## Troubleshooting

- **Out of Memory**: Use CPU mode or reduce batch size
- **Slow Performance**: Enable GPU support with CUDA
- **Connection Failed**: Make sure the server is running on port 8000
- **Model Download Issues**: Check internet connection and disk space

## System Requirements

- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 10GB free space for model files
- **GPU**: Optional but recommended (NVIDIA with CUDA support)
