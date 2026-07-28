from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Flowable,
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "output" / "pdf" / "KadamOne-University-Partnership-Proposal.pdf"
LOGO = ROOT / "assets" / "kadamone-logo-1024.png"

PAGE_W, PAGE_H = A4

CREAM = colors.HexColor("#FBF5EA")
PAPER = colors.HexColor("#FFFDFC")
INK = colors.HexColor("#22201E")
MUTED = colors.HexColor("#665F58")
TERRACOTTA = colors.HexColor("#C86B35")
TERRACOTTA_DARK = colors.HexColor("#934822")
PURPLE = colors.HexColor("#5D69D7")
GREEN = colors.HexColor("#587B5E")
GOLD = colors.HexColor("#E7B65C")
PALE_ORANGE = colors.HexColor("#F5E4D2")
PALE_PURPLE = colors.HexColor("#E9EBFF")
PALE_GREEN = colors.HexColor("#E7F0E6")
LINE = colors.HexColor("#DED2C4")
WHITE = colors.white


def register_fonts() -> None:
    regular = Path("C:/Windows/Fonts/segoeui.ttf")
    bold = Path("C:/Windows/Fonts/segoeuib.ttf")
    semibold = Path("C:/Windows/Fonts/seguisb.ttf")
    if regular.exists() and bold.exists():
        pdfmetrics.registerFont(TTFont("KadamBody", str(regular)))
        pdfmetrics.registerFont(TTFont("KadamBold", str(bold)))
        pdfmetrics.registerFont(TTFont("KadamSemi", str(semibold if semibold.exists() else bold)))
    else:
        pdfmetrics.registerFont(TTFont("KadamBody", "Helvetica"))
        pdfmetrics.registerFont(TTFont("KadamBold", "Helvetica-Bold"))
        pdfmetrics.registerFont(TTFont("KadamSemi", "Helvetica-Bold"))


register_fonts()

styles = getSampleStyleSheet()
styles.add(
    ParagraphStyle(
        "KTitle",
        fontName="KadamBold",
        fontSize=29,
        leading=33,
        textColor=INK,
        spaceAfter=8,
    )
)
styles.add(
    ParagraphStyle(
        "KSubtitle",
        fontName="KadamBody",
        fontSize=13,
        leading=18,
        textColor=MUTED,
        spaceAfter=16,
    )
)
styles.add(
    ParagraphStyle(
        "KH2",
        fontName="KadamBold",
        fontSize=17,
        leading=22,
        textColor=INK,
        spaceBefore=4,
        spaceAfter=8,
    )
)
styles.add(
    ParagraphStyle(
        "KH3",
        fontName="KadamSemi",
        fontSize=11.2,
        leading=14,
        textColor=TERRACOTTA_DARK,
        spaceAfter=4,
    )
)
styles.add(
    ParagraphStyle(
        "KBody",
        fontName="KadamBody",
        fontSize=9.5,
        leading=14,
        textColor=INK,
        spaceAfter=7,
    )
)
styles.add(
    ParagraphStyle(
        "KSmall",
        fontName="KadamBody",
        fontSize=7.8,
        leading=11,
        textColor=MUTED,
    )
)
styles.add(
    ParagraphStyle(
        "KCard",
        fontName="KadamBody",
        fontSize=8.8,
        leading=12.5,
        textColor=INK,
    )
)
styles.add(
    ParagraphStyle(
        "KCardTitle",
        fontName="KadamBold",
        fontSize=10,
        leading=13,
        textColor=INK,
        spaceAfter=3,
    )
)
styles.add(
    ParagraphStyle(
        "KWhiteTitle",
        fontName="KadamBold",
        fontSize=34,
        leading=39,
        textColor=WHITE,
        spaceAfter=12,
    )
)
styles.add(
    ParagraphStyle(
        "KWhiteBody",
        fontName="KadamBody",
        fontSize=13,
        leading=19,
        textColor=WHITE,
        spaceAfter=10,
    )
)
styles.add(
    ParagraphStyle(
        "KWhiteSmall",
        fontName="KadamBody",
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#FCE9DC"),
    )
)
styles.add(
    ParagraphStyle(
        "KNumber",
        fontName="KadamBold",
        fontSize=23,
        leading=25,
        textColor=TERRACOTTA,
        alignment=TA_CENTER,
    )
)
styles.add(
    ParagraphStyle(
        "KMetric",
        fontName="KadamBold",
        fontSize=16,
        leading=18,
        textColor=PURPLE,
        alignment=TA_CENTER,
    )
)
styles.add(
    ParagraphStyle(
        "KMetricLabel",
        fontName="KadamBody",
        fontSize=7.6,
        leading=10,
        textColor=MUTED,
        alignment=TA_CENTER,
    )
)
styles.add(
    ParagraphStyle(
        "KSource",
        fontName="KadamBody",
        fontSize=7.2,
        leading=10,
        textColor=MUTED,
        wordWrap="CJK",
    )
)


class SectionLabel(Flowable):
    def __init__(self, text: str, width: float = 51 * mm):
        super().__init__()
        self.text = text.upper()
        self.width = width
        self.height = 8 * mm

    def draw(self):
        self.canv.setFillColor(TERRACOTTA)
        self.canv.roundRect(0, 0, self.width, 6.5 * mm, 3.25 * mm, fill=1, stroke=0)
        self.canv.setFillColor(WHITE)
        self.canv.setFont("KadamBold", 7.5)
        self.canv.drawCentredString(self.width / 2, 2.1 * mm, self.text)


class AccentRule(Flowable):
    def __init__(self):
        super().__init__()
        self.height = 4 * mm

    def draw(self):
        self.canv.setStrokeColor(LINE)
        self.canv.setLineWidth(0.7)
        self.canv.line(0, 2 * mm, 170 * mm, 2 * mm)
        self.canv.setStrokeColor(TERRACOTTA)
        self.canv.setLineWidth(2.5)
        self.canv.line(0, 2 * mm, 24 * mm, 2 * mm)


def p(text: str, style: str = "KBody") -> Paragraph:
    return Paragraph(text, styles[style])


def section(label: str, title: str, subtitle: str) -> list:
    return [
        SectionLabel(label),
        Spacer(1, 2 * mm),
        p(title, "KTitle"),
        p(subtitle, "KSubtitle"),
        AccentRule(),
        Spacer(1, 3 * mm),
    ]


def bullet(text: str, accent=TERRACOTTA) -> Table:
    dot = Table([[""]], colWidths=[3.2 * mm], rowHeights=[3.2 * mm])
    dot.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), accent),
                ("BOX", (0, 0), (-1, -1), 0, accent),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]
        )
    )
    table = Table(
        [[dot, p(text, "KCard")]],
        colWidths=[6 * mm, 160 * mm],
        hAlign="LEFT",
    )
    table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 2),
                ("TOPPADDING", (0, 0), (-1, -1), 2),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    return table


def card(title: str, body: str, fill=CREAM, accent=TERRACOTTA) -> Table:
    content = [
        [Table([[""]], colWidths=[7 * mm], rowHeights=[7 * mm], style=[("BACKGROUND", (0, 0), (-1, -1), accent)]), p(title, "KCardTitle")],
        ["", p(body, "KCard")],
    ]
    table = Table(content, colWidths=[10 * mm, 70 * mm], rowHeights=[9 * mm, None])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), fill),
                ("BOX", (0, 0), (-1, -1), 0.5, LINE),
                ("ROUNDEDCORNERS", [5]),
                ("SPAN", (1, 1), (1, 1)),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    return table


def two_cards(left: Table, right: Table) -> Table:
    t = Table([[left, right]], colWidths=[84 * mm, 84 * mm], hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
            ]
        )
    )
    return t


def metric(value: str, label: str) -> Table:
    t = Table([[p(value, "KMetric")], [p(label, "KMetricLabel")]], colWidths=[39 * mm])
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), PALE_PURPLE),
                ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD0FF")),
                ("TOPPADDING", (0, 0), (-1, 0), 8),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 8),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    return t


def page_background(canvas, doc):
    canvas.saveState()
    if doc.page == 1:
        canvas.setFillColor(TERRACOTTA_DARK)
        canvas.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
        canvas.setFillColor(TERRACOTTA)
        canvas.circle(PAGE_W - 25 * mm, PAGE_H - 32 * mm, 52 * mm, fill=1, stroke=0)
        canvas.setFillColor(PURPLE)
        canvas.circle(PAGE_W - 12 * mm, 25 * mm, 32 * mm, fill=1, stroke=0)
        canvas.setFillColor(GOLD)
        canvas.circle(15 * mm, 18 * mm, 10 * mm, fill=1, stroke=0)
    else:
        canvas.setFillColor(PAPER)
        canvas.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
        canvas.setFillColor(TERRACOTTA)
        canvas.rect(0, PAGE_H - 7 * mm, PAGE_W, 7 * mm, fill=1, stroke=0)
        canvas.setStrokeColor(LINE)
        canvas.setLineWidth(0.5)
        canvas.line(20 * mm, 14 * mm, PAGE_W - 20 * mm, 14 * mm)
        canvas.setFont("KadamBody", 7.3)
        canvas.setFillColor(MUTED)
        canvas.drawString(20 * mm, 9 * mm, "KadamOne University Partnership Proposal")
        canvas.drawRightString(PAGE_W - 20 * mm, 9 * mm, f"29 July 2026  |  {doc.page}")
    canvas.restoreState()


def build() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=18 * mm,
        bottomMargin=20 * mm,
        title="KadamOne University Partnership Proposal",
        author="XaaneAPI",
        subject="Institution adoption, pilot, licensing, and publication proposal",
        creator="KadamOne",
    )
    story = []

    # Cover
    story.append(Spacer(1, 12 * mm))
    if LOGO.exists():
        story.append(Image(str(LOGO), width=28 * mm, height=28 * mm))
    story.append(Spacer(1, 13 * mm))
    story.append(p("KADAMONE", "KWhiteSmall"))
    story.append(Spacer(1, 4 * mm))
    story.append(p("A student operating system universities can publish.", "KWhiteTitle"))
    story.append(
        p(
            "Partnership proposal for an institution-branded, local-first academic and career companion for Indian computing students.",
            "KWhiteBody",
        )
    )
    story.append(Spacer(1, 16 * mm))
    cover_box = Table(
        [
            [p("THE PROPOSITION", "KWhiteSmall")],
            [
                p(
                    "Turn approved curriculum, deadlines, attendance risk, projects, and available study time into one explainable next step - without making essential student support depend on AI.",
                    "KWhiteBody",
                )
            ],
        ],
        colWidths=[145 * mm],
    )
    cover_box.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.Color(1, 1, 1, alpha=0.10)),
                ("BOX", (0, 0), (-1, -1), 0.7, colors.Color(1, 1, 1, alpha=0.35)),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 9),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
            ]
        )
    )
    story.append(cover_box)
    story.append(Spacer(1, 29 * mm))
    story.append(p("Prepared for university and college decision-makers", "KWhiteBody"))
    story.append(p("Open-source base | Institution edition | 12-week pilot", "KWhiteSmall"))
    story.append(PageBreak())

    # Executive
    story += section(
        "Executive proposition",
        "The daily decision layer missing between an ERP and a student.",
        "KadamOne is not another content portal. It helps a student decide what deserves the next honest hour, then shows why.",
    )
    metrics = Table(
        [[metric("90", "frontend tests passed"), metric("6", "Rust storage tests passed"), metric("0", "account required for core use"), metric("1", "clear next action")]],
        colWidths=[42 * mm] * 4,
    )
    metrics.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 1), ("RIGHTPADDING", (0, 0), (-1, -1), 1)]))
    story.append(metrics)
    story.append(Spacer(1, 6 * mm))
    story.append(
        two_cards(
            card(
                "Institution value",
                "A configurable student support application that reflects approved curriculum, grading, attendance, resources, and project expectations while keeping academic authority with the institution.",
                PALE_ORANGE,
                TERRACOTTA,
            ),
            card(
                "Student value",
                "A realistic plan, missed-day recovery, academic-risk visibility, project evidence, and career preparation in one private application that still works without internet or paid AI.",
                PALE_PURPLE,
                PURPLE,
            ),
        )
    )
    story.append(Spacer(1, 5 * mm))
    story.append(p("<b>Recommended decision:</b> approve a bounded, non-credit-bearing pilot after academic, privacy, security, accessibility, and release review. Begin with one department and one admission batch.", "KBody"))
    story.append(bullet("<b>Open-source evaluation:</b> inspect the MIT-licensed code and evidence before procurement."))
    story.append(bullet("<b>Configured pilot:</b> use one approved regulation/batch with 100-500 volunteer students."))
    story.append(bullet("<b>Institution publication:</b> proceed only after signing, metadata, real-device, security, accessibility, and support gates pass."))
    story.append(PageBreak())

    # Problem
    story += section(
        "The problem",
        "Students carry the integration burden.",
        "Timetables, attendance, assignments, projects, exam preparation, and career evidence are fragmented across systems. The student must reconcile them every day.",
    )
    problem_table = Table(
        [
            [p("FRAGMENT", "KH3"), p("STUDENT QUESTION", "KH3"), p("KADAMONE RESPONSE", "KH3")],
            [p("Syllabus and prerequisites", "KCard"), p("What must I understand first?", "KCard"), p("Source-labelled curriculum and prerequisite graph", "KCard")],
            [p("Deadlines and exams", "KCard"), p("What is urgent and important?", "KCard"), p("Explainable deterministic priority", "KCard")],
            [p("Limited study time", "KCard"), p("What can actually fit today?", "KCard"), p("Capacity limits and workload balancing", "KCard")],
            [p("Missed days", "KCard"), p("How do I recover without overload?", "KCard"), p("Capped, approved redistribution", "KCard")],
            [p("Projects and careers", "KCard"), p("What evidence can I show?", "KCard"), p("Milestones, testing, reflection, portfolio evidence", "KCard")],
        ],
        colWidths=[46 * mm, 52 * mm, 70 * mm],
        repeatRows=1,
    )
    problem_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), INK),
                ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
                ("GRID", (0, 0), (-1, -1), 0.4, LINE),
                ("BACKGROUND", (0, 1), (-1, -1), CREAM),
                ("BACKGROUND", (0, 2), (-1, 2), PAPER),
                ("BACKGROUND", (0, 4), (-1, 4), PAPER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(problem_table)
    story.append(Spacer(1, 7 * mm))
    story.append(
        two_cards(
            card("What KadamOne is", "A private decision, planning, recovery, evidence, and reflection layer for the student.", PALE_GREEN, GREEN),
            card("What it is not", "An ERP, examination authority, surveillance product, accreditation claim, or placement guarantee.", PALE_ORANGE, TERRACOTTA),
        )
    )
    story.append(PageBreak())

    # Capabilities
    story += section(
        "Product",
        "A complete offline core, with AI kept optional.",
        "Hosted generation can add tutoring, but the product remains useful when credits, internet, GPU capacity, or providers are unavailable.",
    )
    feature_rows = [
        [
            card("Plan and recover", "Daily and weekly planning, reason labels, workload caps, focus sessions, holidays, and missed-day redistribution.", PALE_ORANGE, TERRACOTTA),
            card("Track academics", "Subjects, prerequisites, attendance targets, marks, credits, SGPA, CGPA, exams, and revision.", PALE_PURPLE, PURPLE),
        ],
        [
            card("Build evidence", "Projects, milestones, repositories, testing evidence, individual contribution, reflection, and portfolio summaries.", PALE_GREEN, GREEN),
            card("Prepare for careers", "Readiness gates reveal missing evidence without pretending to predict recruitment outcomes.", CREAM, GOLD),
        ],
        [
            card("Own the data", "Local storage, Markdown journals, backups, exports, offline calculator, and no core account.", PALE_PURPLE, PURPLE),
            card("Add optional tutoring", "Structured lessons, deterministic learner bands, quotas, incognito sessions, and provider fallback.", PALE_ORANGE, TERRACOTTA),
        ],
    ]
    features = Table(feature_rows, colWidths=[84 * mm, 84 * mm], rowHeights=[48 * mm] * 3)
    features.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 1), ("RIGHTPADDING", (0, 0), (-1, -1), 1), ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    story.append(features)
    story.append(PageBreak())

    # Architecture
    story += section(
        "Privacy architecture",
        "Local by default. Networked only by explicit feature.",
        "The institution can pilot the core product without first building a central store of students' journals, marks, tasks, and project notes.",
    )
    local_box = Table(
        [[p("STUDENT DEVICE", "KH3")], [p("<b>Local academic data</b><br/>Profile, curriculum, plans, attendance, marks, projects, journal, calculator, backups", "KCard")], [p("<b>Deterministic engines</b><br/>Planning, recovery, mastery, readiness, grades, recurrence", "KCard")]],
        colWidths=[74 * mm],
    )
    remote_box = Table(
        [[p("OPTIONAL HOSTED BOUNDARY", "KH3")], [p("<b>Application API</b><br/>Authentication, entitlement, quotas, validation, metadata-only metering", "KCard")], [p("<b>Private inference</b><br/>Selected model, safety, fallback, no core dependency", "KCard")]],
        colWidths=[74 * mm],
    )
    for box, fill, border in [(local_box, PALE_GREEN, GREEN), (remote_box, PALE_PURPLE, PURPLE)]:
        box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), fill), ("BOX", (0, 0), (-1, -1), 1, border), ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 9), ("TOPPADDING", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 9), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    arch = Table([[local_box, p("HTTPS<br/>only when used", "KSmall"), remote_box]], colWidths=[75 * mm, 18 * mm, 75 * mm])
    arch.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("ALIGN", (1, 0), (1, 0), "CENTER"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)]))
    story.append(arch)
    story.append(Spacer(1, 8 * mm))
    story.append(p("<b>Incognito tutoring:</b> conversation state remains volatile in the client and content is excluded from local persistence. Network transmission still occurs when remote inference is enabled, so the institution must approve the provider and retention boundary.", "KBody"))
    story.append(bullet("Do not centralise local academic content merely because a later integration makes collection possible.", GREEN))
    story.append(bullet("Use anonymous or aggregate pilot measures wherever a personal data flow is not necessary.", GREEN))
    story.append(bullet("Define roles, purpose, notice, retention, security, grievance, breach, and deletion before accounts or analytics.", GREEN))
    story.append(PageBreak())

    # Institution edition
    story += section(
        "Institution edition",
        "Publish the institution's rules, not a generic claim.",
        "The product can be configured around programme, regulation, grading, attendance, resource, and support governance while retaining transparent source status.",
    )
    layers = [
        ("Identity", "Institution name, edition name, colours, icon, publisher, domain, support channel"),
        ("Academic", "Programme catalogue, regulation/batch, official source links, subjects, credits, grading, attendance"),
        ("Student support", "Resource links, project templates, readiness evidence, orientation, help and grievance route"),
        ("Distribution", "Windows and Android signing, store accounts, version policy, checksums, rollback"),
        ("Optional services", "Identity, sponsored AI, approved reports, integrations, support SLA"),
    ]
    layer_rows = []
    for index, (name, body) in enumerate(layers, start=1):
        layer_rows.append([p(str(index), "KNumber"), p(f"<b>{name}</b><br/>{body}", "KCard")])
    layer_table = Table(layer_rows, colWidths=[18 * mm, 148 * mm], rowHeights=[25 * mm] * len(layer_rows))
    layer_table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), CREAM), ("GRID", (0, 0), (-1, -1), 0.4, LINE), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8)]))
    story.append(layer_table)
    story.append(Spacer(1, 6 * mm))
    story.append(p("Every curriculum pack must state its source, source date, verification status, programme, regulation, version, checksum, and review date. A generic roadmap must remain visibly generic.", "KBody"))
    story.append(PageBreak())

    # Pilot
    story += section(
        "Pilot",
        "Twelve weeks, one department, measured decisions.",
        "A bounded pilot creates evidence without prematurely turning a student-support experiment into a campus-wide dependency.",
    )
    timeline_data = [
        [p("WEEKS", "KH3"), p("WORK", "KH3"), p("EXIT EVIDENCE", "KH3")],
        [p("0-2", "KNumber"), p("<b>Governance and due diligence</b><br/>Academic, privacy, security, accessibility, support, release, and risk review", "KCard"), p("Signed pilot charter<br/>Risk register<br/>Named owners", "KCard")],
        [p("2-4", "KNumber"), p("<b>Configuration</b><br/>Programme, curriculum, grading, attendance, resources, branding, and support", "KCard"), p("Approved pack<br/>Configuration checksum", "KCard")],
        [p("5", "KNumber"), p("<b>Orientation</b><br/>Staff and student training, support rehearsal, backup and privacy explanation", "KCard"), p("Trained cohort<br/>Tested support route", "KCard")],
        [p("6-11", "KNumber"), p("<b>Live pilot</b><br/>100-500 volunteers, fortnightly review, no hidden grading or discipline use", "KCard"), p("Issue log<br/>Aggregate findings", "KCard")],
        [p("12", "KNumber"), p("<b>Evaluation</b><br/>Academic, technical, accessibility, privacy, student, and support review", "KCard"), p("Findings report<br/>Go/no-go decision", "KCard")],
    ]
    timeline = Table(timeline_data, colWidths=[25 * mm, 91 * mm, 51 * mm], repeatRows=1)
    timeline.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), INK), ("TEXTCOLOR", (0, 0), (-1, 0), WHITE), ("GRID", (0, 0), (-1, -1), 0.4, LINE), ("BACKGROUND", (0, 1), (-1, -1), CREAM), ("BACKGROUND", (0, 2), (-1, 2), PAPER), ("BACKGROUND", (0, 4), (-1, 4), PAPER), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7), ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    story.append(timeline)
    story.append(PageBreak())

    # Metrics
    story += section(
        "Evaluation",
        "Measure clarity and reliability before claiming outcomes.",
        "The pilot should evaluate behaviours the application can plausibly influence and avoid causal claims about marks or placements.",
    )
    story.append(
        two_cards(
            card("Student decision quality", "Can students identify the next academic action and explain why it matters?", PALE_ORANGE, TERRACOTTA),
            card("Recovery and risk", "Do students respond earlier to deadlines, missed days, attendance thresholds, and weak units?", PALE_PURPLE, PURPLE),
        )
    )
    story.append(Spacer(1, 4 * mm))
    story.append(
        two_cards(
            card("Evidence production", "Are projects, testing evidence, reflections, and portfolio-ready records completed more consistently?", PALE_GREEN, GREEN),
            card("Operational quality", "What are the crash, support, accessibility, backup, data-loss, and uninstall findings?", CREAM, GOLD),
        )
    )
    story.append(Spacer(1, 7 * mm))
    story.append(p("<b>Data-minimised method</b>", "KH2"))
    story.append(bullet("Prefer voluntary surveys and aggregate non-content measures.", GREEN))
    story.append(bullet("Do not upload journal text, task names, marks, project content, or AI prompts for pilot analytics.", GREEN))
    story.append(bullet("Do not use activity as a hidden disciplinary or academic grading input.", GREEN))
    story.append(bullet("Treat marks, retention, internships, and placements as contextual long-term outcomes, not guaranteed attribution.", GREEN))
    story.append(PageBreak())

    # Commercial/licence
    story += section(
        "Commercial and licence model",
        "Open-source rights stay open. Services are scoped separately.",
        "The MIT licence supports inspection, modification, and publication. It does not create implementation, hosting, support, signing, or service-level obligations.",
    )
    commercial = Table(
        [
            [p("LAYER", "KH3"), p("RIGHT OR SERVICE", "KH3"), p("COMMERCIAL TREATMENT", "KH3")],
            [p("Software source", "KCard"), p("MIT-licensed KadamOne repository", "KCard"), p("Open-source rights retained", "KCard")],
            [p("Institution configuration", "KCard"), p("Curriculum, rules, resources, branding", "KCard"), p("Scoped implementation", "KCard")],
            [p("Release engineering", "KCard"), p("Signing, installers, store preparation, evidence", "KCard"), p("Milestone-based service", "KCard")],
            [p("Maintenance", "KCard"), p("Updates, support hours, response targets", "KCard"), p("Annual service schedule", "KCard")],
            [p("Hosted AI", "KCard"), p("Inference, quotas, metering, safety, fallback", "KCard"), p("Budget ceiling and usage schedule", "KCard")],
            [p("Custom integration", "KCard"), p("Identity, ERP/LMS links, approved reporting", "KCard"), p("Separate scope and data review", "KCard")],
        ],
        colWidths=[40 * mm, 72 * mm, 55 * mm],
        repeatRows=1,
    )
    commercial.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), INK), ("TEXTCOLOR", (0, 0), (-1, 0), WHITE), ("GRID", (0, 0), (-1, -1), 0.4, LINE), ("BACKGROUND", (0, 1), (-1, -1), CREAM), ("BACKGROUND", (0, 2), (-1, 2), PAPER), ("BACKGROUND", (0, 4), (-1, 4), PAPER), ("BACKGROUND", (0, 6), (-1, 6), PAPER), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7), ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    story.append(commercial)
    story.append(Spacer(1, 6 * mm))
    story.append(p("Pricing should be quoted only after programme count, student count, platforms, support hours, infrastructure, AI budget, taxes, and procurement terms are agreed. No unlimited AI or outcome guarantee is implied.", "KBody"))
    story.append(PageBreak())

    # Readiness
    story += section(
        "Publication readiness",
        "A strong engineering base, not yet a certified campus product.",
        "The institution should require the following gates before its name appears as publisher.",
    )
    readiness_rows = [
        ("PASSING NOW", "Frontend build, 90 tests, lint, formatting, server build/integration/audit, six Rust storage and migration tests", GREEN),
        ("WINDOWS GATE", "Fresh metadata-correct KadamOne build, code signing, clean install/upgrade/uninstall, backup and SmartScreen validation", TERRACOTTA),
        ("ANDROID GATE", "Real-device matrix, lifecycle, storage, notifications, accessibility, signing, App Bundle, and store testing", TERRACOTTA),
        ("SECURITY GATE", "Threat model, external penetration test, applicable advisory resolution, secrets, incident, rollback, and vulnerability channel", TERRACOTTA),
        ("AI GATE", "Identity, target GPU, model bake-off, privacy boundary, abuse controls, quotas, cost, and operational monitoring", PURPLE),
        ("PUBLIC CLAIMS", "Real downloads/checksums, consistent Android status, support contact, legal approval, privacy and accessibility statements", GOLD),
    ]
    for label, body, accent in readiness_rows:
        box = Table([[p(label, "KH3"), p(body, "KCard")]], colWidths=[34 * mm, 132 * mm])
        box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), CREAM), ("LINEBEFORE", (0, 0), (0, 0), 4, accent), ("BOX", (0, 0), (-1, -1), 0.4, LINE), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
        story.append(box)
        story.append(Spacer(1, 2.5 * mm))
    story.append(PageBreak())

    # Next step
    story += section(
        "Partnership request",
        "Begin with due diligence, not a campus-wide promise.",
        "KadamOne is ready for a structured institutional conversation and bounded evaluation.",
    )
    steps = [
        ("01", "Nominate owners", "Academic, IT/security, privacy, accessibility, student support, procurement, and product."),
        ("02", "Run a two-week workshop", "Review code, curriculum governance, data flows, claims, platforms, risks, and pilot scope."),
        ("03", "Approve a pilot charter", "One department, one batch, 100-500 volunteers, core offline first, measurable exit gates."),
        ("04", "Publish only after evidence", "Signing, security, accessibility, support, legal, metadata, Android, and website gates."),
    ]
    for number, title, body in steps:
        row = Table([[p(number, "KNumber"), p(f"<b>{title}</b><br/>{body}", "KCard")]], colWidths=[22 * mm, 144 * mm], rowHeights=[28 * mm])
        row.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), CREAM), ("BOX", (0, 0), (-1, -1), 0.5, LINE), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8)]))
        story.append(row)
        story.append(Spacer(1, 3 * mm))
    story.append(Spacer(1, 7 * mm))
    closing = Table(
        [[p("ONE CLEAR STEP, EVERY DAY.", "KWhiteBody")], [p("Proposed next action: a two-week due-diligence workshop leading to a signed 12-week pilot charter.", "KWhiteSmall")]],
        colWidths=[166 * mm],
    )
    closing.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), TERRACOTTA_DARK), ("LEFTPADDING", (0, 0), (-1, -1), 12), ("RIGHTPADDING", (0, 0), (-1, -1), 12), ("TOPPADDING", (0, 0), (-1, -1), 10), ("BOTTOMPADDING", (0, 0), (-1, -1), 10)]))
    story.append(closing)
    story.append(PageBreak())

    # References
    story += section(
        "Appendix",
        "Sources and legal status.",
        "Primary sources accessed 29 July 2026. Policy alignment does not imply endorsement, accreditation, or approval.",
    )
    sources = [
        ("UGC Curriculum and Credit Framework for Undergraduate Programmes", "https://www.ugc.gov.in/KeyInitiative?ID=yiPY1rgAlvz9%2F1chFf86gg%3D%3D"),
        ("UGC Learning Outcomes-based Curriculum Framework", "https://www.ugc.gov.in/e-book/locf/files/basic-html/index.html"),
        ("National Education Policy 2020", "https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English_0.pdf"),
        ("Digital Personal Data Protection Act, 2023", "https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf"),
        ("Digital Personal Data Protection Rules, 2025", "https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa"),
    ]
    for idx, (label, url) in enumerate(sources, 1):
        story.append(p(f"<b>{idx}. {label}</b><br/>{url}", "KSource"))
        story.append(Spacer(1, 2 * mm))
    story.append(Spacer(1, 5 * mm))
    story.append(p("<b>Licence:</b> KadamOne source code is distributed under the MIT License. This proposal, the university agreement draft, and the policy notes are not legal advice. Institution publication requires completed party details, commercial schedules, data roles, liability terms, governing law, and counsel review.", "KBody"))
    story.append(p("<b>Verified current status:</b> the source build and automated checks pass. The renamed Windows release needs a fresh metadata-correct rebuild before publication. Android is a beta artifact pending real-device and store validation. The public website's redistribution restrictions must be reconciled with the repository's MIT License. No external penetration test, code-signing validation, regulatory certification, production AI model selection, or university partnership is claimed.", "KBody"))

    doc.build(story, onFirstPage=page_background, onLaterPages=page_background)
    print(OUTPUT)


if __name__ == "__main__":
    build()
