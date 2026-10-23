from PIL import Image, ImageDraw, ImageFont
import math, os

W, H = 1200, 300
OUT = 'output/profile-brand-kit/Animated-Portfolio-Banner.gif'
PREVIEW = 'tmp/profile-brand/banner-preview.png'
os.makedirs(os.path.dirname(OUT), exist_ok=True)

def font(paths, size):
    for path in paths:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            pass
    return ImageFont.load_default()

bold = font([r'C:\Windows\Fonts\seguisb.ttf', r'C:\Windows\Fonts\arialbd.ttf'], 48)
regular = font([r'C:\Windows\Fonts\segoeui.ttf', r'C:\Windows\Fonts\arial.ttf'], 24)
small = font([r'C:\Windows\Fonts\segoeui.ttf', r'C:\Windows\Fonts\arial.ttf'], 13)

def make_frame(i, total):
    im = Image.new('RGB', (W, H))
    px = im.load()
    left=(17,17,19); right=(52,52,58)
    for y in range(H):
        for x in range(W):
            t=min(1,max(0,0.18+0.62*x/W+0.12*y/H))
            # Soft, restrained diagonal graphite gradient.
            px[x,y]=tuple(int(left[k]*(1-t)+right[k]*t) for k in range(3))
    d=ImageDraw.Draw(im)
    # Low-contrast architectural panels add depth without fighting the text.
    d.polygon([(0,0),(460,0),(290,H),(0,H)], fill=(25,25,28))
    d.polygon([(W,0),(W,150),(970,H),(W,H)], fill=(44,44,49))
    # Looping silver wave band at the base.
    pts=[]
    phase=i*0.16
    for x in range(-16,W+24,8):
        y=226+15*math.sin(x/145+phase)+6*math.sin(x/65-phase*0.7)
        pts.append((x,int(y)))
    d.polygon(pts+[(W,H), (0,H)], fill=(39,39,44))
    pts2=[]
    for x in range(-16,W+24,8):
        y=242+10*math.sin(x/165+phase+1.0)+4*math.sin(x/78-phase)
        pts2.append((x,int(y)))
    d.polygon(pts2+[(W,H), (0,H)], fill=(31,31,35))
    d.line(pts, fill=(105,105,113), width=2)
    # A subtle moving highlight travels along a short accent rule.
    d.rounded_rectangle((145,207, W-145,210), radius=2, fill=(66,66,73))
    glow_x=145+int((W-290)*((i%total)/max(total-1,1)))
    d.ellipse((glow_x-5,203,glow_x+5,214), fill=(183,183,192))
    # Portfolio wordmark and a looping type-on subtitle with blinking cursor.
    title='ABDUL RAFAY'
    box=d.textbbox((0,0),title,font=bold)
    d.text(((W-(box[2]-box[0]))/2,66), title, font=bold, fill=(246,246,248))
    subtitle='FULL-STACK WEB DEVELOPER'
    visible=min(len(subtitle), i)
    text=subtitle[:visible]
    cursor='|' if visible < len(subtitle) or (i//4)%2==0 else ''
    shown=text+cursor
    box=d.textbbox((0,0),shown,font=regular)
    d.text(((W-(box[2]-box[0]))/2,139), shown, font=regular, fill=(202,202,209))
    loc='KARACHI, PAKISTAN'
    box=d.textbbox((0,0),loc,font=small)
    d.text(((W-(box[2]-box[0]))/2,180),loc,font=small,fill=(151,151,160))
    return im

subtitle_len=len('FULL-STACK WEB DEVELOPER')
total=subtitle_len+12
frames=[make_frame(i,total).quantize(colors=128,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE) for i in range(total)]
frames[10].convert('RGB').save(PREVIEW)
frames[0].save(OUT,save_all=True,append_images=frames[1:],duration=90,loop=0,optimize=True,disposal=2)
print('gif',OUT,'frames',len(frames),'bytes',os.path.getsize(OUT),'preview',PREVIEW)
