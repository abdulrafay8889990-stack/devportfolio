from pathlib import Path
from html import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.pdfbase.pdfmetrics import stringWidth

OUT = Path('output/profile-brand-kit/Abdul-Rafay-LinkedIn-Instagram-Brand-Guide.pdf')
OUT.parent.mkdir(parents=True, exist_ok=True)

ink = colors.HexColor('#171922')
muted = colors.HexColor('#5D6472')
plum = colors.HexColor('#65478C')
plum_dark = colors.HexColor('#44315E')
lilac = colors.HexColor('#F2EFF7')
line = colors.HexColor('#E4DFEC')
white = colors.white

headline = 'Full-Stack Web Developer | React, AngularJS, Node.js & .NET | Responsive Web Apps | Karachi, Pakistan'
cover_tagline = 'Building clear, reliable web experiences.'
about = (
    'I am a Full-Stack Web Developer based in Karachi, Pakistan, with professional experience '
    'building and maintaining web applications and responsive user interfaces. I work across '
    'frontend and backend development, API integration, and database-driven applications.\n\n'
    'My technical background includes JavaScript, TypeScript, React, AngularJS, Node.js, ASP.NET, '
    'C#, and .NET Framework. I also have exposure to MERN-stack technologies, e-commerce platforms, '
    'Shopify, and WordPress.\n\n'
    'I enjoy translating requirements into practical, maintainable digital solutions and collaborating '
    'with technical and creative teams to deliver useful experiences. I am open to conversations about '
    'web development roles and projects.\n\n'
    'Based in Karachi, Pakistan.\n'
    'Portfolio: abdulrafay.runs-on.dev'
)
insta_bio = 'Full-Stack Web Developer\nReact | Node.js | .NET\nBuilding useful web experiences\nKarachi, Pakistan'
insta_bio_alt = 'Web Developer | React, Node.js & .NET\nKarachi, Pakistan\nPortfolio link below'

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='EyebrowX', fontName='Helvetica-Bold', fontSize=8, leading=11, textColor=plum, spaceAfter=6, tracking=1.1))
styles.add(ParagraphStyle(name='TitleX', fontName='Helvetica-Bold', fontSize=27, leading=31, textColor=ink, spaceAfter=7))
styles.add(ParagraphStyle(name='SubtitleX', fontName='Helvetica', fontSize=10, leading=15, textColor=muted, spaceAfter=13))
styles.add(ParagraphStyle(name='SectionX', fontName='Helvetica-Bold', fontSize=15, leading=19, textColor=ink))
styles.add(ParagraphStyle(name='LabelX', fontName='Helvetica-Bold', fontSize=8, leading=12, textColor=plum, tracking=.6))
styles.add(ParagraphStyle(name='BodyX', fontName='Helvetica', fontSize=9.2, leading=14, textColor=ink, spaceAfter=6))
styles.add(ParagraphStyle(name='SmallX', fontName='Helvetica', fontSize=8, leading=11, textColor=muted, spaceAfter=4))
styles.add(ParagraphStyle(name='CardX', fontName='Helvetica', fontSize=10, leading=15, textColor=ink, backColor=lilac, borderColor=line, borderWidth=.6, borderPadding=10, spaceBefore=2, spaceAfter=7))
styles.add(ParagraphStyle(name='CardLargeX', fontName='Helvetica', fontSize=9.2, leading=14, textColor=ink, backColor=lilac, borderColor=line, borderWidth=.6, borderPadding=10, spaceBefore=2, spaceAfter=7))
styles.add(ParagraphStyle(name='CenteredX', fontName='Helvetica-Bold', fontSize=10, leading=14, textColor=plum_dark, alignment=TA_CENTER, backColor=lilac, borderColor=line, borderWidth=.6, borderPadding=10, spaceBefore=2, spaceAfter=7))

def P(text, style='BodyX'):
    return Paragraph(text.replace('\n', '<br/>'), styles[style])

def footer(canvas, doc):
    canvas.saveState()
    w, h = A4
    canvas.setFillColor(plum)
    canvas.rect(0, h-3*mm, w, 3*mm, stroke=0, fill=1)
    canvas.setStrokeColor(line)
    canvas.setLineWidth(.6)
    canvas.line(18*mm, 14*mm, w-18*mm, 14*mm)
    canvas.setFont('Helvetica', 7.5)
    canvas.setFillColor(muted)
    canvas.drawString(18*mm, 9*mm, 'ABDUL RAFAY  |  SOCIAL PROFILE COPY')
    canvas.drawRightString(w-18*mm, 9*mm, f'{doc.page}')
    canvas.restoreState()

def section_header(num, title):
    t = Table([[P(num, 'LabelX'), P(title, 'SectionX')]], colWidths=[13*mm, 155*mm])
    t.spaceBefore = 3*mm
    t.spaceAfter = 2*mm
    t.setStyle(TableStyle([
        ('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),0),
        ('RIGHTPADDING',(0,0),(-1,-1),3),('TOPPADDING',(0,0),(-1,-1),0),
        ('BOTTOMPADDING',(0,0),(-1,-1),0),
    ]))
    return t

def field(label, value, style='CardX', note=None):
    parts = [P(label, 'LabelX'), Spacer(1, 2*mm), P(value, style)]
    if note:
        parts.append(P(note, 'SmallX'))
    parts.append(Spacer(1, 2*mm))
    return KeepTogether(parts)

story = [
    P('PROFILE BRAND KIT  /  LINKEDIN + INSTAGRAM', 'EyebrowX'),
    P('A clear, consistent\nprofessional profile.', 'TitleX'),
    P('Copy-ready titles, headlines, About text, and Instagram bios based on the skills and experience listed in your portfolio.', 'SubtitleX'),
    section_header('01', 'LinkedIn'),
    field('PROFILE TITLE', 'Full-Stack Web Developer'),
    field('HEADLINE  |  101 CHARACTERS', escape(headline)),
    field('COVER BANNER TAGLINE', escape(cover_tagline), 'CenteredX'),
    field('ABOUT  |  COPY AND PASTE', escape(about), 'CardLargeX'),
    Spacer(1, 2*mm),
    P('Suggested Featured link: https://abdulrafay.runs-on.dev', 'SmallX'),
    PageBreak(),
    P('INSTAGRAM  /  SHORT-FORM BRANDING', 'EyebrowX'),
    P('Keep the same message\nacross your profiles.', 'TitleX'),
    P('Use your name field for searchable context, keep the bio easy to scan, and place the live portfolio in Instagram’s website field.', 'SubtitleX'),
    section_header('02', 'Instagram'),
    field('NAME FIELD', 'Abdul Rafay | Web Developer'),
    field('CATEGORY', 'Software Developer (or the closest available professional category)', 'BodyX'),
    field('BIO OPTION A  |  COMPACT', escape(insta_bio), note=f'{len(insta_bio)} characters including line breaks; within the 150-character bio limit.'),
    field('BIO OPTION B  |  WITH PORTFOLIO PROMPT', escape(insta_bio_alt), note=f'{len(insta_bio_alt)} characters including line breaks; within the 150-character bio limit.'),
    field('WEBSITE FIELD', 'https://abdulrafay.runs-on.dev'),
    section_header('03', 'One consistent brand line'),
    Spacer(1, 2*mm),
    P('Full-Stack Web Developer in Karachi, building responsive, maintainable web applications across frontend, backend, APIs, and databases.', 'CardLargeX'),
    Spacer(1, 2*mm),
    P('Before publishing', 'SectionX'),
    P('Confirm your portfolio URL is live and correct. Add it to LinkedIn Featured/contact info and Instagram’s website field. Keep role dates and platform experience accurate when you update either profile.', 'BodyX'),
    P('All wording in this guide is prepared for you to paste. It does not make changes to LinkedIn or Instagram.', 'SmallX'),
]

doc = SimpleDocTemplate(
    str(OUT), pagesize=A4, rightMargin=19*mm, leftMargin=19*mm,
    topMargin=16*mm, bottomMargin=19*mm,
    title='Abdul Rafay LinkedIn and Instagram Brand Guide',
    author='Abdul Rafay', subject='Copy-ready professional social profile wording'
)
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT.resolve())
print('headline_chars=', len(headline))
print('instagram_bio_a_chars=', len(insta_bio))
print('instagram_bio_b_chars=', len(insta_bio_alt))

