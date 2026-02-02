from fastapi import FastAPI, UploadFile, File, Request, Form
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pydantic import BaseModel
import os, uuid

# PDF
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

# AI SDKs
import openai
import anthropic

# -----------------------------
# ENV & APP SETUP
# -----------------------------
load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY")

openai.api_key = OPENAI_API_KEY
claude = anthropic.Anthropic(api_key=CLAUDE_API_KEY)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

templates = Jinja2Templates(directory="templates")
os.makedirs("reports", exist_ok=True)

# -----------------------------
# DASHBOARD (HTML)
# -----------------------------
@app.get("/", response_class=HTMLResponse)
def dashboard(request: Request):
    return templates.TemplateResponse(
        "dashboard.html",
        {"request": request}
    )

# -----------------------------
# UPLOAD PAGE (HTML)
# -----------------------------
@app.get("/upload", response_class=HTMLResponse)
def upload_page(request: Request):
    return templates.TemplateResponse(
        "upload.html",
        {"request": request}
    )

# -----------------------------
# FILE ANALYSIS → PDF → HTML RESULT
# -----------------------------
@app.post("/analyze", response_class=HTMLResponse)
async def analyze_file(request: Request, file: UploadFile = File(...)):
    content = await file.read()
    text = content.decode(errors="ignore")

    # 🔮 AI ANALYSIS (OpenAI)
    response = openai.ChatCompletion.create(
        model="gpt-4o-mini",
        messages=[{
            "role": "user",
            "content": f"Analyze the following document and provide insights:\n{text[:4000]}"
        }]
    )

    analysis = response.choices[0].message.content

    report_id = str(uuid.uuid4())
    pdf_path = f"reports/{report_id}.pdf"

    # 📄 PDF GENERATION
    c = canvas.Canvas(pdf_path, pagesize=A4)
    c.setFont("Helvetica", 11)

    y = 800
    for line in analysis.split("\n"):
        if y < 40:
            c.showPage()
            c.setFont("Helvetica", 11)
            y = 800
        c.drawString(40, y, line)
        y -= 16

    c.save()

    return templates.TemplateResponse(
        "result.html",
        {
            "request": request,
            "analysis": analysis,
            "report_id": report_id
        }
    )

# -----------------------------
# DOWNLOAD PDF
# -----------------------------
@app.get("/download/{report_id}")
def download_report(report_id: str):
    return FileResponse(
        path=f"reports/{report_id}.pdf",
        media_type="application/pdf",
        filename="ai-analysis-report.pdf"
    )

# -----------------------------
# AI CHAT API (OPTIONAL – SaaS READY)
# -----------------------------
class ChatRequest(BaseModel):
    message: str
    model: str  # openai | claude

@app.post("/ai/chat")
async def ai_chat(req: ChatRequest):
    if req.model == "openai":
        res = openai.ChatCompletion.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": req.message}]
        )
        return {"reply": res.choices[0].message.content}

    elif req.model == "claude":
        res = claude.messages.create(
            model="claude-3-sonnet-20240229",
            messages=[{"role": "user", "content": req.message}],
            max_tokens=500
        )
        return {"reply": res.content[0].text}

    return {"error": "Invalid model"}
