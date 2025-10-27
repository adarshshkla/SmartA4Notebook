from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from datetime import datetime
import easyocr
import io
from PIL import Image

app = FastAPI(title="Smart A4 Notebook API")

# CORS so frontend (React) can call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # later restrict to your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = MongoClient("mongodb://localhost:27017")
db = client["smart_notebook"]
notes = db["notes"]

reader = easyocr.Reader(['en'])

@app.get("/")
def root():
    return {"message": "FastAPI backend is running 🚀"}

@app.post("/process_note")
async def process_note(file: UploadFile = File(...)):
    contents = await file.read()
    image = Image.open(io.BytesIO(contents))
    result = reader.readtext(contents, detail=0)
    text = "\n".join(result)

    note = {"text": text, "created_at": datetime.now()}
    notes.insert_one(note)
    return {"extracted_text": text, "note_id": str(note["_id"])}
