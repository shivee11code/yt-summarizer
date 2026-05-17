from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
import re, json, os
from dotenv import load_dotenv
from youtube_transcript_api import YouTubeTranscriptApi

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI(title="YouTube AI Summarizer API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class SummarizeRequest(BaseModel):
    url: str
    language: str = "English"
    summary_length: str = "medium"

class ChatRequest(BaseModel):
    url: str
    question: str
    transcript: str

def extract_video_id(url):
    for pattern in [r"(?:v=|\/)([0-9A-Za-z_-]{11}).*", r"(?:youtu\.be\/)([0-9A-Za-z_-]{11})"]:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise HTTPException(status_code=400, detail="Invalid YouTube URL")

def get_transcript(video_id):
    try:
        ytt = YouTubeTranscriptApi()
        fetched = ytt.fetch(video_id)
        return [{"text": s.text, "start": s.start} for s in fetched]
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Transcript not available: {str(e)}")

def ask(prompt):
    response = client.models.generate_content(model="gemini-1.5-flash-8b", contents=prompt)
    return response.text

@app.get("/")
def root():
    return {"message": "YouTube AI Summarizer API is running!"}

@app.post("/summarize")
async def summarize(req: SummarizeRequest):
    video_id = extract_video_id(req.url)
    transcript_data = get_transcript(video_id)
    transcript_text = " ".join([e["text"] for e in transcript_data])
    timed = "\n".join([f"[{int(e['start']//60):02d}:{int(e['start']%60):02d}] {e['text']}" for e in transcript_data])
    length_map = {"short": "3-5 bullet points", "medium": "2-3 paragraphs", "detailed": "5-7 paragraphs"}
    prompt = f"""Analyze this YouTube transcript and respond ONLY with valid JSON, no markdown, no extra text.
Transcript: {transcript_text[:12000]}
Timed transcript: {timed[:8000]}
Respond with EXACTLY this JSON structure:
{{"title":"video title","summary":"{length_map.get(req.summary_length,'2-3 paragraphs')} in {req.language}","key_points":["p1","p2","p3","p4","p5"],"chapters":[{{"timestamp":"00:00","title":"ch1","description":"desc"}},{{"timestamp":"02:30","title":"ch2","description":"desc"}}],"sentiment":{{"overall":"positive","score":0.75,"tone":"educational"}},"quiz":[{{"question":"q1","options":["A) a","B) b","C) c","D) d"],"answer":"A","explanation":"reason"}},{{"question":"q2","options":["A) a","B) b","C) c","D) d"],"answer":"B","explanation":"reason"}},{{"question":"q3","options":["A) a","B) b","C) c","D) d"],"answer":"C","explanation":"reason"}}],"tags":["t1","t2","t3","t4","t5"],"duration_estimate":"~10 minutes","difficulty_level":"intermediate"}}"""
    text = re.sub(r"^```json\s*|\s*```$", "", ask(prompt).strip())
    try:
        result = json.loads(text)
    except:
        raise HTTPException(status_code=500, detail="Failed to parse AI response")
    result["video_id"] = video_id
    result["transcript"] = transcript_text[:5000]
    return result

@app.post("/chat")
async def chat(req: ChatRequest):
    answer = ask(f"Answer based on this transcript only:\n{req.transcript[:8000]}\n\nQuestion: {req.question}")
    return {"answer": answer}

@app.post("/translate")
async def translate(data: dict):
    result = ask(f"Translate to {data.get('language','Hindi')}. Return only translated text:\n\n{data.get('summary','')}")
    return {"translated": result}
