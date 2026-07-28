"""Builds the KadamOne university pitch document.

Everything stated in the output must be true of the current build. Where evidence
does not exist yet — adoption, learning outcomes — the document says so plainly and
proposes a pilot to produce it, rather than inventing numbers.

Run:  python docs/build-pitch-pdf.py
"""

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    ListFlowable,
    ListItem,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

# The application's own palette, so the document and the product match.
INK = colors.HexColor("#222632")
INK_SOFT = colors.HexColor("#5b6270")
ACCENT = colors.HexColor("#5965ce")
ACCENT_DEEP = colors.HexColor("#4853ba")
ACCENT_SOFT = colors.HexColor("#eef0ff")
SURFACE = colors.HexColor("#f6f5f1")
BORDER = colors.HexColor("#dcdee6")
GOOD = colors.HexColor("#2f8b64")
WARN = colors.HexColor("#a36a16")

OUT = Path(__file__).resolve().parent.parent / "docs" / "KadamOne-University-Pitch.pdf"
PAGE_W, PAGE_H = A4
MARGIN = 20 * mm


# --------------------------------------------------------------------------- styles
def build_styles():
    s = getSampleStyleSheet()
    add = s.add

    add(
        ParagraphStyle(
            "CoverTitle",
            fontName="Helvetica-Bold",
            fontSize=40,
            leading=44,
            textColor=INK,
            spaceAfter=6,
        )
    )
    add(
        ParagraphStyle(
            "CoverTag",
            fontName="Helvetica",
            fontSize=15,
            leading=21,
            textColor=ACCENT_DEEP,
            spaceAfter=18,
        )
    )
    add(
        ParagraphStyle(
            "CoverLede",
            fontName="Helvetica",
            fontSize=11.5,
            leading=18,
            textColor=INK_SOFT,
        )
    )
    add(
        ParagraphStyle(
            "H1",
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=25,
            textColor=INK,
            spaceBefore=4,
            spaceAfter=10,
        )
    )
    add(
        ParagraphStyle(
            "H2",
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=17,
            textColor=ACCENT_DEEP,
            spaceBefore=14,
            spaceAfter=6,
        )
    )
    add(
        ParagraphStyle(
            "Eyebrow",
            fontName="Helvetica-Bold",
            fontSize=8.5,
            leading=12,
            textColor=ACCENT,
            spaceAfter=4,
        )
    )
    add(
        ParagraphStyle(
            "Body",
            fontName="Helvetica",
            fontSize=10.2,
            leading=15.6,
            textColor=INK,
            spaceAfter=8,
            alignment=TA_LEFT,
        )
    )
    add(
        ParagraphStyle(
            "KoBullet",
            parent=s["Body"],
            fontSize=10.2,
            leading=15,
            spaceAfter=3,
        )
    )
    add(
        ParagraphStyle(
            "KoSmall",
            fontName="Helvetica",
            fontSize=8.6,
            leading=12.5,
            textColor=INK_SOFT,
        )
    )
    add(
        ParagraphStyle(
            "TableCell",
            fontName="Helvetica",
            fontSize=9,
            leading=12.8,
            textColor=INK,
        )
    )
    add(
        ParagraphStyle(
            "TableHead",
            fontName="Helvetica-Bold",
            fontSize=9,
            leading=12.8,
            textColor=colors.white,
        )
    )
    add(
        ParagraphStyle(
            "CalloutTitle",
            fontName="Helvetica-Bold",
            fontSize=10.2,
            leading=14,
            textColor=ACCENT_DEEP,
            spaceAfter=3,
        )
    )
    add(
        ParagraphStyle(
            "CalloutBody",
            fontName="Helvetica",
            fontSize=9.6,
            leading=14,
            textColor=INK,
        )
    )
    add(
        ParagraphStyle(
            "QuoteBig",
            fontName="Helvetica-Bold",
            fontSize=15,
            leading=21,
            textColor=INK,
            alignment=TA_CENTER,
        )
    )
    return s


S = build_styles()


# ------------------------------------------------------------------------ helpers
def para(text, style="Body"):
    return Paragraph(text, S[style])


def bullets(items, style="KoBullet", colour=ACCENT):
    return ListFlowable(
        [ListItem(Paragraph(i, S[style]), leftIndent=12) for i in items],
        bulletType="bullet",
        start="square",
        bulletFontSize=5,
        bulletColor=colour,
        leftIndent=14,
        spaceAfter=8,
    )


def table(rows, widths, head=True, zebra=True):
    data = []
    for r_i, row in enumerate(rows):
        style = "TableHead" if (head and r_i == 0) else "TableCell"
        data.append([Paragraph(str(c), S[style]) for c in row])

    t = Table(data, colWidths=widths, repeatRows=1 if head else 0, hAlign="LEFT")
    cmds = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, BORDER),
    ]
    if head:
        cmds += [
            ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
            ("LINEBELOW", (0, 0), (-1, 0), 0, colors.white),
        ]
    if zebra:
        for i in range(1 if head else 0, len(data)):
            if (i - (1 if head else 0)) % 2 == 1:
                cmds.append(("BACKGROUND", (0, i), (-1, i), SURFACE))
    t.setStyle(TableStyle(cmds))
    return t


def callout(title, body, tone=ACCENT):
    tint = ACCENT_SOFT if tone == ACCENT else colors.HexColor("#fff6df")
    inner = [Paragraph(title, S["CalloutTitle"]), Paragraph(body, S["CalloutBody"])]
    t = Table([[inner]], colWidths=[PAGE_W - 2 * MARGIN], hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), tint),
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ("LINEBEFORE", (0, 0), (0, -1), 3, tone),
            ]
        )
    )
    return KeepTogether([Spacer(1, 4), t, Spacer(1, 10)])


def section(number, eyebrow, title):
    return [
        Spacer(1, 2),
        para(f"{number} &nbsp;·&nbsp; {eyebrow.upper()}", "Eyebrow"),
        para(title, "H1"),
    ]


# ------------------------------------------------------------------- page furniture
def cover_page(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(SURFACE)
    canvas.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    # Accent band down the left edge.
    canvas.setFillColor(ACCENT)
    canvas.rect(0, 0, 9 * mm, PAGE_H, stroke=0, fill=1)
    # Brand mark.
    canvas.setFillColor(ACCENT)
    canvas.roundRect(MARGIN, PAGE_H - 44 * mm, 18 * mm, 18 * mm, 5 * mm, stroke=0, fill=1)
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica-Bold", 22)
    canvas.drawCentredString(MARGIN + 9 * mm, PAGE_H - 38 * mm, "K")
    canvas.setFillColor(INK_SOFT)
    canvas.setFont("Helvetica", 8.5)
    canvas.drawString(MARGIN, 14 * mm, "KadamOne  ·  kadamone.vercel.app  ·  Version 1.2.1")
    canvas.restoreState()


def content_page(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(colors.white)
    canvas.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.4)
    canvas.line(MARGIN, PAGE_H - 15 * mm, PAGE_W - MARGIN, PAGE_H - 15 * mm)
    canvas.setFillColor(ACCENT)
    canvas.setFont("Helvetica-Bold", 8.5)
    canvas.drawString(MARGIN, PAGE_H - 12.5 * mm, "KadamOne")
    canvas.setFillColor(INK_SOFT)
    canvas.setFont("Helvetica", 8.5)
    canvas.drawString(MARGIN + 20 * mm, PAGE_H - 12.5 * mm, "University pitch and product overview")
    canvas.line(MARGIN, 15 * mm, PAGE_W - MARGIN, 15 * mm)
    canvas.setFont("Helvetica", 8)
    canvas.drawString(MARGIN, 10.5 * mm, "One clear step, every day.")
    canvas.drawRightString(PAGE_W - MARGIN, 10.5 * mm, f"{doc.page - 1}")
    canvas.restoreState()


def build():
    doc = BaseDocTemplate(
        str(OUT),
        pagesize=A4,
        title="KadamOne — University Pitch and Product Overview",
        author="KadamOne",
        subject="A free, offline-first academic and career planner for Indian computing students",
        leftMargin=MARGIN,
        rightMargin=MARGIN,
        topMargin=MARGIN,
        bottomMargin=MARGIN,
    )
    cover_frame = Frame(MARGIN, MARGIN, PAGE_W - 2 * MARGIN, PAGE_H - 2 * MARGIN, id="cover")
    body_frame = Frame(
        MARGIN, 20 * mm, PAGE_W - 2 * MARGIN, PAGE_H - 20 * mm - 22 * mm, id="body"
    )
    doc.addPageTemplates(
        [
            PageTemplate(id="Cover", frames=[cover_frame], onPage=cover_page),
            PageTemplate(id="Content", frames=[body_frame], onPage=content_page),
        ]
    )
    doc.build(story())
    print(f"Written: {OUT}")


# ------------------------------------------------------------------------- content
def story():
    f = []
    W = PAGE_W - 2 * MARGIN

    # ---------------------------------------------------------------- cover
    f += [
        Spacer(1, 52 * mm),
        para("KadamOne", "CoverTitle"),
        para("One clear step, every day.", "CoverTag"),
        para(
            "A free, offline-first academic and career operating system for students in "
            "Indian computing and IT programmes — and a proposal for a departmental pilot.",
            "CoverLede",
        ),
        Spacer(1, 14 * mm),
    ]
    cover_facts = [
        ["Prepared for", "Heads of Department, CSE / IT / BCA / MCA and allied computing programmes"],
        ["Product status", "Version 1.2.1 — working Windows and Android builds, released for beta testing"],
        ["Cost to the institution", "None. The student product is free and requires no institutional purchase."],
        ["Student data", "Stored on the student's own device. No accounts, no telemetry, no institutional data collection."],
        ["Licence", "MIT-licensed source, published at github.com/XaaneAPI/Kadam"],
    ]
    f += [table(cover_facts, [38 * mm, W - 38 * mm], head=False)]
    f += [
        Spacer(1, 10 * mm),
        para(
            "This document contains no adoption figures, testimonials or efficacy claims, "
            "because none exist yet. Section 11 sets out exactly what a pilot would measure.",
            "KoSmall",
        ),
        NextPageTemplate("Content"),
        PageBreak(),
    ]

    # ------------------------------------------------------- 1. executive summary
    f += section("01", "Executive summary", "The problem is not effort. It is the decision.")
    f += [
        para(
            "Most computing students in India are not failing for lack of work. They open a laptop "
            "facing six subjects, two deadlines, a half-finished project and a vague worry about "
            "internships — and the hardest thing in the day is deciding what to do first. That "
            "decision gets made badly, or avoided, and the cost compounds silently across a degree."
        ),
        para(
            "<b>KadamOne makes that decision and shows its reasoning.</b> It converts a student's "
            "syllabus, deadlines, projects and career goals into one realistic next step, "
            "recalculated daily, explained in plain language, and stored entirely on their own "
            "machine. It works with no internet, no account and no payment."
        ),
    ]
    f += [
        table(
            [
                ["What it replaces", "What it adds"],
                [
                    "Scattered notes, group chats and a half-used diary",
                    "One daily plan that fits the hours the student actually has",
                ],
                [
                    "Deadlines discovered the night before",
                    "Deadline, exam and prerequisite pressure priced into every decision",
                ],
                [
                    "Re-reading notes and mistaking recognition for understanding",
                    "Topic mastery that only advances on demonstrated evidence",
                ],
                [
                    "A missed week that quietly ends the plan",
                    "A capped, reviewable recovery plan the student approves",
                ],
                [
                    "Third year with nothing to show an interviewer",
                    "A running record of finished projects and practice",
                ],
            ],
            [W / 2, W / 2],
        )
    ]
    f += [
        callout(
            "The single sentence version",
            "A student who uses KadamOne always knows what to do next, why it was chosen, and what "
            "evidence they have actually accumulated — without the department buying, hosting or "
            "administering anything.",
        )
    ]

    # -------------------------------------------------------------- 2. the problem
    f += [PageBreak()]
    f += section("02", "The problem", "Four failures that a timetable cannot fix")
    f += [
        para(
            "These are structural, not motivational. They recur across institutions regardless of "
            "how good the teaching is, because they sit in the gap between the syllabus and the "
            "student's week."
        )
    ]
    problems = [
        (
            "Prioritisation",
            "A student holds six subjects, coursework, labs and career preparation at once, with no "
            "method for ranking them. Urgency wins over importance, so foundational topics are "
            "deferred until they block something later.",
        ),
        (
            "False mastery",
            "Re-reading produces a feeling of familiarity that is easily mistaken for competence. "
            "The gap only surfaces in an exam hall or an interview, when it is expensive.",
        ),
        (
            "Fragile plans",
            "Illness, travel or a festival week destroys a study plan, and most students do not "
            "rebuild it. One missed week becomes an abandoned semester of intent.",
        ),
        (
            "Invisible progress",
            "Employability is built from finished projects and demonstrable practice. Students "
            "accumulate neither record nor evidence, and arrive at placement season unable to "
            "answer what they have actually done.",
        ),
    ]
    for title, body in problems:
        f += [
            para(title, "H2"),
            para(body),
        ]
    f += [
        callout(
            "Why this matters to a department",
            "Each of these lands on faculty as remedial teaching, as backlog management, and as "
            "students who are academically adequate but not placement-ready. None of them is "
            "solved by adding another lecture.",
            WARN,
        )
    ]

    # ------------------------------------------------------------ 3. what it is
    f += [PageBreak()]
    f += section("03", "The product", "What KadamOne actually is")
    f += [
        para(
            "A desktop and Android application that runs locally. Not a portal, not an LMS, not a "
            "chatbot. The department installs nothing and administers nothing."
        ),
        para("Every capability below works offline, free, with no AI involved:", "Body"),
    ]
    features = [
        ["Capability", "What it does"],
        [
            "Deterministic daily planner",
            "Ranks work by deadline urgency, academic importance, prerequisite impact, exam "
            "proximity and demonstrated weakness, then fits it inside the student's stated capacity. "
            "Every item carries its reason.",
        ],
        [
            "Holiday &amp; missed-day recovery",
            "Finds displaced work, protects urgent deadlines and prerequisites, delays optional work "
            "first, and caps added minutes per day. The student approves the plan before it applies.",
        ],
        [
            "Evidence-based mastery",
            "Topics move through introduced → guided practice → solved independently → retained → "
            "applied. A checkbox cannot promote a topic; only recorded evidence can.",
        ],
        [
            "Curriculum with provenance",
            "Every syllabus pack records its source, access date and verification status. A generic "
            "roadmap is never displayed as an official syllabus.",
        ],
        [
            "Attendance, marks, SGPA &amp; CGPA",
            "Configurable to the institution's own grading rules and attendance threshold. Nothing is "
            "hardcoded to one university's scheme.",
        ],
        [
            "Projects &amp; evidence vault",
            "Milestones, repository links, reports and reflections, from first-year mini projects to "
            "the final-year capstone. Exportable as a portfolio.",
        ],
        [
            "Internship readiness ladder",
            "Six explainable levels. Each locked level lists the missing evidence and the next three "
            "actions. Always labelled an estimate.",
        ],
        [
            "Exam mode, calculator, journal",
            "Remaining-syllabus prioritisation, an offline scientific calculator, and one plain "
            "Markdown journal file per day in the student's Documents folder.",
        ],
    ]
    f += [table(features, [48 * mm, W - 48 * mm])]

    # ---------------------------------------------- 4. why it is new in the market
    f += [PageBreak()]
    f += section("04", "Market position", "Why this is genuinely different")
    f += [
        para(
            "The study-tools market is crowded, but it is crowded in four specific places. KadamOne "
            "sits in none of them."
        )
    ]
    market = [
        ["Category", "Examples of the approach", "The gap KadamOne fills"],
        [
            "Generic task managers",
            "Notion, Todoist, Google Calendar",
            "They store what you type. They cannot rank an assignment against a prerequisite, and "
            "they never tell you what to do next.",
        ],
        [
            "Video course platforms",
            "Coursework marketplaces and MOOC apps",
            "They deliver content, not a plan. They do not know your syllabus, your deadlines or "
            "what you have already failed to retain.",
        ],
        [
            "AI chat tutors",
            "General assistants and homework apps",
            "They answer questions on demand, but the student must already know what to ask. They "
            "also stop working when credit or connectivity runs out.",
        ],
        [
            "Institutional LMS",
            "Moodle, ERP portals",
            "Built for administration and compliance, not for a student's Tuesday evening. Adoption "
            "is mandatory and engagement is low.",
        ],
    ]
    f += [table(market, [30 * mm, 42 * mm, W - 72 * mm])]

    f += [para("Four things are, together, unusual:", "H2")]
    f += [
        bullets(
            [
                "<b>Deterministic, explainable planning.</b> The decision comes from a rule engine, "
                "not a language model. It produces the same answer for the same inputs, and can "
                "always state its reason. Nothing important depends on AI being available or correct.",
                "<b>Offline-first and local-only by construction.</b> No account, no server, no "
                "telemetry. Unplug the internet and nothing changes. This is architecture, not a "
                "privacy promise in a policy document.",
                "<b>Mastery gated on evidence.</b> The product refuses to let a student mark "
                "themselves competent. Most tools optimise for the feeling of progress; this one "
                "deliberately does not.",
                "<b>Recovery as a first-class feature.</b> Almost every planner assumes the plan is "
                "followed. KadamOne assumes it will not be, and makes recovering from a lost week a "
                "designed, capped, reviewable operation.",
            ]
        )
    ]
    f += [
        callout(
            "Honest positioning",
            "None of the individual features is unprecedented. The combination — deterministic "
            "planning, evidence-gated mastery, offline-by-default, and free for the student — is "
            "what we have not found packaged together for this specific audience.",
        )
    ]

    # ------------------------------------------------------- 5. why a student uses it
    f += [PageBreak()]
    f += section("05", "The student case", "Why a student would keep using it")
    f += [
        para(
            "Adoption fails when a tool costs more effort than it returns in the first week. The "
            "design targets that directly."
        )
    ]
    f += [
        bullets(
            [
                "<b>It is useful on day one.</b> Onboarding asks six short questions and produces a "
                "real first day. It does not demand the entire syllabus before anything works, and "
                "'I don't know yet' is a valid answer to almost everything.",
                "<b>It reduces decisions, not adds them.</b> The home screen shows one next action "
                "with its reason. A beginner can identify what to do in under five seconds.",
                "<b>It never shames.</b> No guilt-based streaks, no manipulative notifications, no "
                "'you are behind everyone'. A missed week produces a recovery plan, not a penalty.",
                "<b>It is honest about outcomes.</b> No guaranteed placements, no invented scores. "
                "Readiness is explicitly labelled an estimate from the student's own evidence.",
                "<b>The data stays theirs.</b> Journals are plain Markdown files they can read "
                "without the app installed. Backup and export are one click. Nothing is held hostage.",
                "<b>It costs nothing.</b> The entire academic product is free permanently — not a "
                "trial, and not a crippled tier.",
            ]
        )
    ]

    # -------------------------------------------------- 6. why a university adopts it
    f += [PageBreak()]
    f += section("06", "The institutional case", "Why a department would recommend it")
    f += [
        para(
            "The proposal is not that the institution buys, hosts or mandates anything. It is that a "
            "department recommends a free tool to its students and observes what happens."
        )
    ]
    inst = [
        ["Concern", "How KadamOne answers it"],
        [
            "Procurement and budget",
            "No purchase, no licence negotiation, no invoice. The student product is free and always "
            "will be.",
        ],
        [
            "IT effort and hosting",
            "Nothing to deploy. The application runs on the student's own device with no institutional "
            "server, database or integration.",
        ],
        [
            "Student data liability",
            "The institution never receives, stores or processes student data through KadamOne. There "
            "is nothing to secure and nothing to breach, because no institutional data flows exist.",
        ],
        [
            "Academic integrity",
            "The core planning product involves no content generation. AI features are optional, "
            "clearly labelled, and cannot advance a student's recorded mastery.",
        ],
        [
            "Curriculum accuracy",
            "Every pack is labelled with its verification status. Generic content is never presented "
            "as the institution's official syllabus, so the department is not misrepresented.",
        ],
        [
            "Placement readiness",
            "The evidence vault and readiness ladder give students — and their mentors — a concrete "
            "record of finished work rather than a self-assessment.",
        ],
        [
            "Reversibility",
            "If it does not help, students stop using it. There is no contract, no lock-in and no "
            "migration cost.",
        ],
    ]
    f += [table(inst, [42 * mm, W - 42 * mm])]

    # ------------------------------------------------------------- 7. privacy
    f += [PageBreak()]
    f += section("07", "Privacy and governance", "What leaves the device, and when")
    f += [
        para(
            "This section is written for whoever in the institution asks the data-protection "
            "question, and is deliberately specific."
        )
    ]
    privacy = [
        ["Action", "What is transmitted", "Destination"],
        ["All planning, marks, attendance, journals", "Nothing", "Stays on the device"],
        ["Opening the app", "Nothing", "—"],
        ["Checking for updates", "The installed version number", "The KadamOne website"],
        [
            "Using an optional AI feature",
            "The topic or question asked, and the chosen level",
            "The AI provider, to generate a response",
        ],
        [
            "Buying the optional subscription",
            "Payment details entered in the provider's own interface",
            "The payment provider — never KadamOne",
        ],
    ]
    f += [table(privacy, [46 * mm, W - 46 * mm - 40 * mm, 40 * mm])]
    f += [
        para("Commitments that are enforced by architecture, not policy:", "H2"),
        bullets(
            [
                "No account, email or phone number is required to use the free product.",
                "No analytics or usage tracking in the core application.",
                "Student content is never sold, and never used to train models without explicit, "
                "revocable consent.",
                "Incognito tutoring sessions are held in memory only — not written to the database, "
                "journals, backups or logs.",
                "Uninstalling asks before touching student data, and keeps it by default.",
            ],
            colour=GOOD,
        ),
    ]
    f += [
        callout(
            "Stated plainly",
            "When a student uses a hosted AI feature, that request does leave their machine and the "
            "provider's own retention policy applies. Zero local storage is not the same as zero "
            "retention at the provider, and the product says so in the interface rather than implying "
            "otherwise.",
            WARN,
        )
    ]

    # -------------------------------------------------------------- 8. free vs pro
    f += [PageBreak()]
    f += section("08", "Commercial model", "Free forever, with one optional subscription")
    f += [
        para(
            "The commercial model is deliberately arranged so that no student is disadvantaged by "
            "being unable to pay. Everything that constitutes the academic product is free."
        )
    ]
    f += [
        table(
            [
                ["Free forever — ₹0", "KadamOne Pro — ₹149 per month"],
                [
                    "Planner, calendar and reminders<br/>"
                    "Syllabus, subjects and prerequisites<br/>"
                    "Attendance, marks, SGPA and CGPA<br/>"
                    "Projects, milestones and evidence vault<br/>"
                    "Exam mode and holiday recovery<br/>"
                    "Mastery tracking and revision<br/>"
                    "Internship readiness ladder<br/>"
                    "Markdown journal and calculator<br/>"
                    "Companion and local device voice<br/>"
                    "Backup, export and portfolio export",
                    "Personalised explanations of a topic<br/>"
                    "Generated practice sets<br/>"
                    "Answer review and feedback<br/>"
                    "Adaptive tutoring by performance band<br/>"
                    "Assignment decomposition<br/>"
                    "Mock interviews and code explanation<br/><br/>"
                    "<i>Cancel any time. If the subscription lapses, the internet drops or the "
                    "provider fails, everything in the free column is unaffected.</i>",
                ],
            ],
            [W / 2, W / 2],
        )
    ]
    f += [
        callout(
            "No 'unlimited' claim",
            "Hosted generation costs real money per request, so it is metered and said to be metered. "
            "We would rather state a limit than advertise an unlimited service we cannot honour.",
        )
    ]

    # ------------------------------------------------------------ 9. technical facts
    f += [PageBreak()]
    f += section("09", "Technical summary", "What it is built on, and what is verified")
    tech = [
        ["Area", "Detail"],
        ["Platforms", "Windows 10 and 11 (x64) and Android 8+ (arm64), from one shared codebase"],
        ["Architecture", "Tauri 2 and Rust with a strict TypeScript and React interface"],
        ["Local storage", "SQLite with versioned migrations; journals as atomic Markdown writes"],
        ["Installed size", "≈3 MB Windows installer, ≈15 MB Android package"],
        ["Student prerequisites", "None. No Git, Node.js, Rust, Python, Visual Studio or developer mode"],
        ["Source licence", "MIT, published at github.com/XaaneAPI/Kadam"],
        ["Automated tests", "91 application tests and 9 storage-layer tests currently passing"],
        ["Release integrity", "SHA-256 published for every artifact; the install script verifies it and stops on mismatch"],
        ["Accessibility", "Full keyboard navigation, visible focus, screen-reader labels, reduced-motion support"],
    ]
    f += [table(tech, [42 * mm, W - 42 * mm])]

    f += [
        para("Known limitations, stated deliberately:", "H2"),
        bullets(
            [
                "The installers are not yet code-signed, so Windows SmartScreen and Android Play "
                "Protect will warn on first install. This is the absence of a purchased certificate, "
                "not a detection of anything harmful. Checksum verification is provided instead.",
                "Curriculum packs shipped today are generic roadmaps, not official university "
                "syllabi. Institution-verified packs require the institution's own input.",
                "iOS and a web build are not available.",
                "There is no accounts portal yet, so the optional subscription is currently a "
                "device-bound unlock rather than a cross-device login.",
            ],
            colour=WARN,
        ),
    ]

    # ----------------------------------------------------------------- 10. rollout
    f += [PageBreak()]
    f += section("10", "Adoption", "What a department would actually do")
    f += [
        para(
            "Deliberately lightweight. No integration work, no committee, no institutional systems "
            "touched."
        )
    ]
    steps = [
        ("1", "Review", "A faculty member installs it and completes onboarding. Fifteen minutes."),
        (
            "2",
            "Choose a cohort",
            "One section, ideally first or second year, where study habits are still forming.",
        ),
        (
            "3",
            "Share the link",
            "Students download it themselves from the site. No accounts to provision, no licences to "
            "distribute.",
        ),
        (
            "4",
            "One orientation session",
            "Twenty minutes to walk through onboarding and the first focus session.",
        ),
        (
            "5",
            "Observe for one semester",
            "Collect the measures in section 11. Students keep their data regardless of the outcome.",
        ),
    ]
    rows = [["", "Step", "What it involves"]]
    for n, t, d in steps:
        rows.append([f"<b>{n}</b>", f"<b>{t}</b>", d])
    f += [table(rows, [10 * mm, 40 * mm, W - 50 * mm])]

    # ---------------------------------------------------------------- 11. evidence
    f += section("11", "Evidence", "What we do not yet know")
    f += [
        para(
            "<b>KadamOne has no efficacy data, no adoption figures and no user testimonials, because "
            "it has not yet been used at scale.</b> Any document claiming otherwise at this stage "
            "would be inventing them."
        ),
        para("A semester-long pilot could honestly measure:", "Body"),
        bullets(
            [
                "Proportion of the cohort still using it after four, eight and twelve weeks.",
                "Self-reported clarity about what to study next, before and after.",
                "Number of projects taken to a documented, finished state.",
                "Assignment submission timeliness against a comparable cohort.",
                "Attendance against the institution's own threshold.",
                "Qualitative faculty observation of preparedness in labs and vivas.",
            ]
        ),
        para(
            "We would rather run that pilot and publish an unflattering result than market an "
            "unmeasured claim.",
            "Body",
        ),
    ]

    # ------------------------------------------------------------------ 12. closing
    f += [PageBreak()]
    f += [Spacer(1, 24 * mm)]
    f += [para("One clear step, every day.", "QuoteBig"), Spacer(1, 8 * mm)]
    f += [
        para(
            "Students do not need a perfect plan. They need the next honest hour, and something "
            "that remembers the rest for them.",
            "CoverLede",
        ),
        Spacer(1, 12 * mm),
    ]
    f += section("12", "Next steps", "What we are asking for")
    f += [
        bullets(
            [
                "Fifteen minutes to install it and form your own view.",
                "Permission to run a one-semester pilot with a single section.",
                "If it helps, a short written note we may quote. If it does not, tell us why.",
            ]
        ),
        Spacer(1, 6 * mm),
    ]
    f += [
        table(
            [
                ["Website", "kadamone.vercel.app"],
                ["Source code", "github.com/XaaneAPI/Kadam (MIT licensed)"],
                ["Terms, licence and privacy", "kadamone.vercel.app/terms"],
                ["Version described here", "1.2.1"],
            ],
            [48 * mm, W - 48 * mm],
            head=False,
        )
    ]
    f += [
        Spacer(1, 8 * mm),
        para(
            "KadamOne does not guarantee grades, internships or placements. Readiness indicators are "
            "estimates based on evidence students record themselves. Curriculum content is labelled "
            "with its source; where it differs from an institution's official documents, the official "
            "document is correct.",
            "KoSmall",
        ),
    ]
    return f


if __name__ == "__main__":
    build()
