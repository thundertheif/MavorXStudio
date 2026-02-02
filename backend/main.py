from fastapi import FastAPI, UploadFile, File, Request, Form
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.templating import Jinja2Templates
from dotenv import load_dotenv
from openai import OpenAI
import anthropic
import os, uuid
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

# -----------------------------
# ENV & CLIENT SETUP
# -----------------------------
load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY")

openai_client = OpenAI(api_key=OPENAI_API_KEY)
claude_client = anthropic.Anthropic(api_key=CLAUDE_API_KEY)

# -----------------------------
# APP SETUP
# -----------------------------
app = FastAPI()
templates = Jinja2Templates(directory="templates")

os.makedirs("reports", exist_ok=True)

# -----------------------------
# DASHBOARD
# -----------------------------
@app.get("/", response_class=HTMLResponse)
def dashboard(request: Request):
    return templates.TemplateResponse("dashboard.html", {"request": request})

# -----------------------------
# UPLOAD PAGE
# -----------------------------
@app.get("/upload", response_class=HTMLResponse)
def upload_page(request: Request):
    return templates.TemplateResponse("upload.html", {"request": request})

# -----------------------------
# ANALYZE FILE (OPENAI / CLAUDE)
# -----------------------------
@app.post("/analyze", response_class=HTMLResponse)
async def analyze(
    request: Request,
    file: UploadFile = File(...),
    model: str = Form(...)  # openai | claude
):
    content = await file.read()
    text = content.decode(errors="ignore")[:4000]

    # -----------------------------
    # AI ANALYSIS
    # -----------------------------
    if model == "openai":
        ai_response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "user",
                    "content": f"Analyze this document and provide insights:\n{text}"
                }
            ]
        )
        analysis = ai_response.choices[0].message.content

    elif model == "claude":
        ai_response = claude_client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=800,
            messages=[
                {
                    "role": "user",
                    "content": f"Analyze this document and provide insights:\n{text}"
                }
            ]
        )
        analysis = ai_response.content[0].text

    else:
        analysis = "Invalid model selected."

    # -----------------------------
    # PDF GENERATION
    # -----------------------------
    report_id = str(uuid.uuid4())
    pdf_path = f"reports/{report_id}.pdf"

    c = canvas.Canvas(pdf_path, pagesize=A4)
    c.setFont("Helvetica", 11)
    y = 800

    for line in analysis.split("\n"):
        if y < 50:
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
            "report_id": report_id,
            "model": model.upper()
        }
    )

# -----------------------------
# DOWNLOAD PDF
# -----------------------------
@app.get("/download/{report_id}")
def download(report_id: str):
    return FileResponse(
        f"reports/{report_id}.pdf",
        media_type="application/pdf",
        filename="ai-report.pdf"
    )
