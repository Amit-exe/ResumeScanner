import os
import io
import json
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pdfplumber
import pytesseract
from PIL import Image
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Allow CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI Client (Expects OPENAI_API_KEY in env)
# If not set, it will raise an error when called.
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            text = ""
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
        return text
    except Exception as e:
        print(f"Error extracting PDF: {e}")
        return ""

def extract_text_from_image(file_bytes: bytes) -> str:
    try:
        image = Image.open(io.BytesIO(file_bytes))
        # Tesseract needs to be installed on the system (brew install tesseract on Mac)
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        print(f"Error extracting Image: {e}")
        return ""

@app.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    # 1. Read file content
    content = await file.read()
    filename = file.filename.lower()
    extracted_text = ""

    # 2. Extract Text based on file type
    if filename.endswith(".pdf"):
        extracted_text = extract_text_from_pdf(content)
    elif filename.endswith((".png", ".jpg", ".jpeg")):
        extracted_text = extract_text_from_image(content)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format. Use PDF or Image.")

    if not extracted_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file.")

    # 3. Process with OpenAI
    try:
        system_prompt = """
        You are a resume parser. Extract the following fields from the resume text text:
        - Name
        - Email
        - Phone Number
        - Skills (as a list)
        - Years of Experience
        - Education (degree, major, institution)
        - Current/Last Job
        - Companies Worked At (as a list)
        
        Return the result correctly formatted as a JSON object. 
        Do not include markdown formatting (like ```json), just the raw JSON string.
        If a field is not found, use null or "Not Found".
        """

        response = client.chat.completions.create(
            model="gpt-3.5-turbo", # or gpt-4
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": extracted_text}
            ],
            temperature=0
        )
        
        gpt_response = response.choices[0].message.content.strip()
        
        # Cleanup in case GPT adds markdown code blocks
        if gpt_response.startswith("```"):
            gpt_response = gpt_response.strip("`").replace("json", "").strip()

        parsed_data = json.loads(gpt_response)
        print(parsed_data)
        return {
            "message": "Resume processed successfully",
            "data": parsed_data
        }

    except Exception as e:
        print(f"OpenAI Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Resume Parser API is running"}
