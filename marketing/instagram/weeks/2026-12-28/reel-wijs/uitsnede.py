# productfoto (Classic Hoodie) -> sticker met witte en zwarte rand
from PIL import Image,ImageFilter
import os
D=os.path.dirname(os.path.abspath(__file__));P=D+"/../../../../product-photos/"
for src,o in(("hoodie-3","zij"),("hoodie-4","hij")):
    i=Image.open(P+src+".png").convert("RGBA");a=i.split()[3].point(lambda v:0 if v<40 else v);i.putalpha(a);i=i.crop(a.getbbox())
    i=i.resize((round(i.width*1010/i.height),1010),Image.LANCZOS);c=Image.new("RGBA",(i.width+60,1040));c.paste(i,(30,30))
    a=c.split()[3];g=lambda r:a.filter(ImageFilter.MaxFilter(2*r+1)).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,(v-100)*5)))
    r=Image.new("RGBA",c.size)
    for rad,k in((20,(26,26,26)),(12,(255,255,255))): r.paste(Image.new("RGBA",c.size,k+(255,)),(0,0),g(rad))
    r.alpha_composite(c);r.save(f"{D}/{o}.png");print(o,r.size)
