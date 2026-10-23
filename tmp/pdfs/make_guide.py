from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.lib.colors import HexColor

out = r'output/profile-brand-kit/Abdul-Rafay-Social-and-Portfolio-Guide.pdf'
ink=HexColor('#20202A'); plum=HexColor('#65478C'); muted=HexColor('#626273'); pale=HexColor('#F3F0F8'); line=HexColor('#E5E1EB'); green=HexColor('#24735B')
doc=SimpleDocTemplate(out,pagesize=A4,rightMargin=19*mm,leftMargin=19*mm,topMargin=18*mm,bottomMargin=18*mm,title='Abdul Rafay Social and Portfolio Guide',author='Abdul Rafay')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='TitleX',parent=styles['Title'],fontName='Helvetica-Bold',fontSize=25,leading=30,textColor=ink,alignment=TA_LEFT,spaceAfter=5))
styles.add(ParagraphStyle(name='SubX',parent=styles['Normal'],fontSize=10,leading=15,textColor=muted,spaceAfter=14))
styles.add(ParagraphStyle(name='H1X',parent=styles['Heading1'],fontSize=16,leading=20,textColor=ink,spaceBefore=9,spaceAfter=8))
styles.add(ParagraphStyle(name='H2X',parent=styles['Heading2'],fontSize=11,leading=14,textColor=plum,spaceBefore=6,spaceAfter=4))
styles.add(ParagraphStyle(name='BodyX',parent=styles['BodyText'],fontSize=9.2,leading=14,textColor=ink,spaceAfter=6))
styles.add(ParagraphStyle(name='SmallX',parent=styles['BodyText'],fontSize=8.2,leading=12,textColor=muted,spaceAfter=4))
styles.add(ParagraphStyle(name='CodeX',parent=styles['Code'],fontName='Courier',fontSize=8.2,leading=12,textColor=ink,backColor=pale,borderPadding=7,spaceBefore=3,spaceAfter=7))
styles.add(ParagraphStyle(name='QuoteX',parent=styles['BodyText'],fontSize=9.2,leading=14,textColor=ink,backColor=pale,borderPadding=9,leftIndent=4,rightIndent=4,spaceBefore=2,spaceAfter=8))
def P(s,style='BodyX'): return Paragraph(s,styles[style])
def footer(canvas,doc):
    canvas.saveState(); w,h=A4
    canvas.setStrokeColor(line); canvas.setLineWidth(.6); canvas.line(19*mm,13*mm,w-19*mm,13*mm)
    canvas.setFont('Helvetica',7.5); canvas.setFillColor(muted)
    canvas.drawString(19*mm,8.5*mm,'ABDUL RAFAY  |  PROFILE & PORTFOLIO NOTES')
    canvas.drawRightString(w-19*mm,8.5*mm,str(doc.page)); canvas.restoreState()
story=[]
story += [P('Social Profile and Portfolio Guide','TitleX'),P('Copy-ready Instagram and LinkedIn wording, plus a practical checklist for publishing the profile and changing the portfolio URL.','SubX')]
story += [P('Instagram','H1X'),P('<b>Name:</b> Abdul Rafay | Web Developer','BodyX'),P('<b>Suggested bio</b>','H2X'),P('Full-Stack Web Developer<br/>Building useful, responsive web experiences<br/>React | AngularJS | Node.js | .NET<br/>Karachi, Pakistan<br/>Portfolio: abdulrafay.runs-on.dev','QuoteX'),P('<b>Short option</b>','H2X'),P('Web Developer | React, Node.js &amp; .NET<br/>Karachi, Pakistan | Building for the web<br/>Portfolio link in profile','QuoteX'),P('<b>Profile settings</b>','H2X'),P('Set the website/link field to <link href="https://abdulrafay.runs-on.dev" color="#65478C">https://abdulrafay.runs-on.dev</link>. Pick the closest available professional category, such as Software Developer or Programmer. Keep the handle <b>@rafaydev_</b> if you want continuity.','BodyX')]
story += [P('LinkedIn','H1X'),P('<b>Headline</b>','H2X'),P('Full-Stack Web Developer | React, AngularJS, Node.js, ASP.NET &amp; .NET | Karachi, Pakistan','QuoteX'),P('<b>About</b>','H2X'),P('I am a Full-Stack Web Developer based in Karachi, Pakistan, with professional experience building and maintaining web applications and responsive user interfaces. My technical background includes JavaScript, TypeScript, React, AngularJS, Node.js, ASP.NET, C# and .NET, as well as databases, API integration, and e-commerce and content platforms. I enjoy turning requirements into practical, maintainable digital experiences and collaborating with teams to ship useful work.<br/><br/>I am open to conversations about web development roles and projects.<br/><br/>Portfolio: <link href="https://abdulrafay.runs-on.dev" color="#65478C">https://abdulrafay.runs-on.dev</link><br/>Karachi, Pakistan','QuoteX'),P('<b>LinkedIn profile updates</b>','H2X'),P('Use the headline above, replace the About section, add the portfolio as a contact-info website, and check that the displayed location and current role dates are accurate before saving.','BodyX'),PageBreak()]
story += [P('Publishing and URL Change','TitleX'),P('The profile text is prepared locally. It has not been added to the GitHub profile repository or pushed to GitHub yet. Social profile wording in this guide is also copy-ready; it has not been applied to Instagram or LinkedIn.','SubX')]
story += [P('Put the profile README on GitHub','H1X'),P('1. Open the GitHub account <b>Abdul-Rafay-21</b> and create or open the special profile repository whose name exactly matches the username: <b>Abdul-Rafay-21</b>.<br/>2. Copy the updated profile text into that repository as <b>README.md</b> in its root folder.<br/>3. Preview the Markdown and confirm the links and badges look right.<br/>4. Commit the README and push the repository. The profile appears on GitHub after the repository is public and the README is in the username-matching repository.','BodyX')]
story += [P('Change the portfolio URL in the site','H1X'),P('The current canonical portfolio URL is <b>https://abdulrafay.runs-on.dev</b>. The app reads this from the environment variable <b>NEXT_PUBLIC_SITE_URL</b>; the fallback is in <b>src/lib/content-utils.ts</b>.','BodyX'),P('For local development','H2X'),P('In the root <b>.env.local</b>, set the value to the complete origin, with no trailing slash:','BodyX'),P('NEXT_PUBLIC_SITE_URL=https://your-new-domain.com','CodeX'),P('Restart the development server after changing the environment file.','SmallX'),P('For the live deployment','H2X'),P('In the hosting dashboard, open the project settings and update <b>NEXT_PUBLIC_SITE_URL</b> for the Production environment to the new complete URL. If moving to a custom domain, connect and verify that domain with the hosting provider first. Trigger a fresh production deployment so metadata, canonical links, sitemap, robots, and social preview URLs use the new address.','BodyX'),P('Update public profile links too','H2X'),P('Search the profile README and Instagram/LinkedIn website fields for the old address and replace each one. The profile README copy is the pasted text file from this task; it must be copied into the GitHub profile repository separately.','BodyX')]
story += [P('Before calling it done','H1X')]
rows=[[P('<b>Check</b>','SmallX'),P('<b>Done when</b>','SmallX')],[P('Website','BodyX'),P('The new domain opens the live site over HTTPS.','BodyX')],[P('SEO','BodyX'),P('Canonical URLs and sitemap use the new origin.','BodyX')],[P('Social profiles','BodyX'),P('Instagram and LinkedIn website links point to the new origin.','BodyX')],[P('GitHub','BodyX'),P('The public profile repository contains the README and shows the right links.','BodyX')]]
t=Table(rows,colWidths=[34*mm,133*mm],repeatRows=1)
t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),pale),('GRID',(0,0),(-1,-1),.4,line),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),2)]))
story.append(t)
doc.build(story,onFirstPage=footer,onLaterPages=footer)

