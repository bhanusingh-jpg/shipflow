from docx import Document
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY

REPO = "https://github.com/bhanusingh-jpg/shipflow"

path = r"D:\migration\disind\Bhanu_Pratap_Singh_Rathore_CV.docx"
doc = Document(path)
for p in doc.paragraphs:
    if "ShipFlow" in (p.text or "") and "Logistics" in (p.text or ""):
        if "github.com" not in p.text:
            run = p.add_run(f"    {REPO}")
            run.font.name = "Calibri"
            run._element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
            run.font.size = Pt(9)
            run.font.color.rgb = RGBColor(31, 78, 121)
            print("Updated docx project header")
        break
doc.save(path)

out_pdf = r"D:\migration\disind\Bhanu_Pratap_Singh_Rathore_CV.pdf"
pdf = SimpleDocTemplate(
    out_pdf,
    pagesize=A4,
    leftMargin=0.55 * inch,
    rightMargin=0.55 * inch,
    topMargin=0.35 * inch,
    bottomMargin=0.35 * inch,
)
navy = HexColor("#1F4E79")
gray = HexColor("#555555")
styles = getSampleStyleSheet()
styles.add(
    ParagraphStyle(
        name="Name",
        fontName="Helvetica-Bold",
        fontSize=15,
        textColor=navy,
        alignment=TA_CENTER,
        spaceAfter=2,
    )
)
styles.add(
    ParagraphStyle(
        name="Contact",
        fontName="Helvetica",
        fontSize=9,
        textColor=gray,
        alignment=TA_CENTER,
        spaceAfter=5,
    )
)
styles.add(
    ParagraphStyle(
        name="H",
        fontName="Helvetica-Bold",
        fontSize=10.5,
        textColor=navy,
        spaceBefore=6,
        spaceAfter=2,
    )
)
styles.add(
    ParagraphStyle(
        name="Body",
        fontName="Helvetica",
        fontSize=9,
        leading=11.5,
        alignment=TA_JUSTIFY,
        spaceAfter=2,
    )
)
styles.add(
    ParagraphStyle(
        name="Role",
        fontName="Helvetica-Bold",
        fontSize=9.5,
        leading=12,
        spaceBefore=4,
        spaceAfter=1,
    )
)
styles.add(
    ParagraphStyle(
        name="RoleSub",
        fontName="Helvetica",
        fontSize=8.5,
        textColor=gray,
        leading=10,
        spaceAfter=1,
    )
)
styles.add(
    ParagraphStyle(
        name="CvBullet",
        fontName="Helvetica",
        fontSize=9,
        leading=11.2,
        leftIndent=10,
        spaceAfter=1,
    )
)
styles.add(
    ParagraphStyle(
        name="Small", fontName="Helvetica", fontSize=8.5, leading=10.5, spaceAfter=1
    )
)

story = []
story.append(Paragraph("BHANU PRATAP SINGH RATHORE", styles["Name"]))
story.append(
    Paragraph(
        "Software Engineer  ·  IIT Kharagpur  ·  [Phone]  ·  [Email]  ·  [LinkedIn]",
        styles["Contact"],
    )
)
story.append(HRFlowable(width="100%", thickness=1, color=navy, spaceAfter=3))


def h(t):
    story.append(Paragraph(t.upper(), styles["H"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=navy, spaceAfter=3))


def b(t):
    story.append(Paragraph("• " + t, styles["CvBullet"]))


h("Professional Summary")
story.append(
    Paragraph(
        "Backend software engineer building reliable systems for logistics and shipping. "
        "I work on the services that run order creation, partner handoff, tracking updates, and cancellations in production. "
        "My focus is making multi-step booking flows resilient (using workflow orchestration), integrating external courier APIs, "
        "and fixing live issues so business teams are not blocked when partners or infrastructure fail.",
        styles["Body"],
    )
)

h("Work Experience")
story.append(Paragraph("CargoDham Freight Technologies  |  Software Engineer", styles["Role"]))
story.append(Paragraph("Nov 2025 – Present", styles["RoleSub"]))
b(
    "Develop and evolve the combined CargoDham backend portal—one system for bookings, courier handoff, labels, tracking, and cancel."
)
b(
    "Scaled courier partner integrations to 30+ carriers on one common layer (create / cancel / label / tracking); clear errors, no silent drops."
)
b(
    "Owned reliability across 5 production booking services—diagnosed live hangs and partner API failures so business teams stay unblocked."
)
b("Drove end-to-end partner UAT → live booking for new carriers, shortening time-to-first-shipment.")

story.append(Paragraph("Smile  |  Software Engineer", styles["Role"]))
story.append(Paragraph("Jul 2025 – Nov 2025", styles["RoleSub"]))
b("Built an event/ingestion service to keep core backend systems in sync reliably.")
b(
    "Integrated logistics partner APIs (Baral, India Post, Uniuni) for shipment creation and cancellation."
)
b(
    "Implemented Temporal-based workflows for asynchronous operations—improving reliability and fault tolerance."
)
b(
    "Supported end-to-end partner onboarding from API-doc analysis through production deployment and monitoring."
)

h("Projects")
story.append(
    Paragraph(
        "<b>ShipFlow — End-to-End Logistics Booking Portal</b> · NestJS · MongoDB · React · Docker",
        styles["Role"],
    )
)
story.append(
    Paragraph(
        f'<link href="{REPO}">github.com/bhanusingh-jpg/shipflow</link>',
        styles["RoleSub"],
    )
)
b(
    "Full-stack logistics portal (auth + admin UI + APIs): create → partner handoff → label → tracking → cancel."
)
b(
    "Partner-adapter factory with 3 mock couriers + step-based orchestration; partner rule failures surface clearly."
)
b("Docker Compose demo with JWT auth — interview-ready local walkthrough.")

h("Education")
story.append(
    Paragraph(
        "<b>Indian Institute of Technology (IIT) Kharagpur</b> — B.Tech · CGPA 7.88/10 · 2021–2025",
        styles["Small"],
    )
)
story.append(
    Paragraph(
        "CBSE XII – Bright India Public School, Ajmer – 95% (2020)  |  CBSE X – Maheshwari Public School, Ajmer – 93.8% (2018)",
        styles["Small"],
    )
)

h("Skills")
story.append(
    Paragraph(
        "<b>Languages & Frameworks:</b> TypeScript, JavaScript, NestJS, Node.js, Python, C/C++",
        styles["Small"],
    )
)
story.append(
    Paragraph(
        "<b>Backend & Systems:</b> Temporal.io, Microservices, REST APIs, MongoDB, Distributed workflows, Partner API integrations",
        styles["Small"],
    )
)
story.append(
    Paragraph(
        "<b>Cloud & Tooling:</b> AWS (ECS, CloudWatch), Docker, Git/GitHub, Postman, Log-driven RCA",
        styles["Small"],
    )
)

h("Awards & Achievements")
b("JEE Advanced 2021 – 98.10 percentile (among ~2.5 lakh shortlisted)")
b("JEE Mains 2021 – 99.58 percentile (among ~9 lakh candidates)")
b("Bronze Medalist (2×), Men’s Basketball – All India Inter-IIT Sports Meet")
b("Silver – Udghosh (IIT Kanpur) basketball; Gold – Open IIT Basketball Tournament 2023")

h("Positions of Responsibility")
story.append(
    Paragraph(
        "<b>Captain | Inter-IIT Basketball Team | IIT Kharagpur</b> · Aug 2023 – Apr 2024",
        styles["Small"],
    )
)
b("Led team to Inter-IIT bronze; selected 12-player squad; managed ~₹1L budget; raised 50k+ via alumni.")
story.append(
    Paragraph(
        "<b>Coordinator | Radhakrishnan Hall of Residence</b> · Aug 2023 – Aug 2024",
        styles["Small"],
    )
)
b(
    "Renovated 3 sports grounds/courts; 6+ events for 650+ boarders; managed INR 0.8Mn+ budget (~15% YoY cost cut)."
)

pdf.build(story)
print("WROTE", out_pdf)
