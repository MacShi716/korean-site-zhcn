# Builds og-cover.png (1200x630) for social share cards. Needs Pillow and Noto Sans CJK.
# Run from the repo root: python3 scripts/build-og-cover.py
from PIL import Image, ImageDraw, ImageFont
import glob
def face(path, want):
    for i in range(10):
        try:
            f=ImageFont.truetype(path, 40, index=i)
        except Exception:
            break
        if want in ' '.join(f.getname()):
            return i
    return 0
bold=[p for p in glob.glob('/usr/share/fonts/**/NotoSansCJK-Bold.ttc',recursive=True)]
reg=[p for p in glob.glob('/usr/share/fonts/**/NotoSansCJK-Regular.ttc',recursive=True)]
B=bold[0] if bold else reg[0]; Rg=reg[0]
bi=face(B,'CJK SC'); ri=face(Rg,'CJK SC')
print(B,bi,Rg,ri)
W,H=1200,630
im=Image.new('RGB',(W,H),(17,24,39))
d=ImageDraw.Draw(im)
# soft accent band
for y in range(H):
    t=y/H
    d.line([(0,y),(W,y)],fill=(int(17+10*t),int(24+20*t),int(39+40*t)))
d.rounded_rectangle([64,64,W-64,H-64],radius=36,outline=(56,189,248),width=4)
F=lambda p,i,s: ImageFont.truetype(p,s,index=i)
d.text((112,104),'동행 · Together',font=F(B,bi,40),fill=(56,189,248))
d.text((112,170),'中文韩语学习站',font=F(B,bi,96),fill=(255,255,255))
d.text((112,300),'한국어, 함께 배워요',font=F(B,bi,60),fill=(253,224,71))
d.text((112,392),'中文讲解 · TOPIK 模考 · 语法练习 · 翻译',font=F(Rg,ri,38),fill=(226,232,240))
d.text((112,450),'免登录可用，学习记录只存本机',font=F(Rg,ri,32),fill=(148,163,184))
d.text((112,505),'korean-site-zhcn.vercel.app',font=F(Rg,ri,26),fill=(125,211,252))
# hangul badge
d.ellipse([890,150,1090,350],fill=(56,189,248))
hf=F(B,bi,120)
bb=d.textbbox((0,0),'한',font=hf)
d.text((990-(bb[2]-bb[0])/2-bb[0],250-(bb[3]-bb[1])/2-bb[1]),'한',font=hf,fill=(17,24,39))
im.save('og-cover.png',optimize=True)
print(Image.open('og-cover.png').size)
