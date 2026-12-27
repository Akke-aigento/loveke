# Carrousel "Nieuwjaarsbrief": schrijft post-do-1..7.html
import os
D=os.path.dirname(os.path.abspath(__file__))
INK="#24408E"; GOLD="#C9962B"
# schulprand (plakplaatje)
def scallop(w,h,n,m,r=22):
    p=[];
    def e(x0,y0,x1,y1,k):
        return "".join(f"A{r} {r} 0 0 1 {x0+(x1-x0)*i/k:.1f} {y0+(y1-y0)*i/k:.1f}" for i in range(1,k+1))
    return f"M0 0{e(0,0,w,0,n)}{e(w,0,w,h,m)}{e(w,h,0,h,n)}{e(0,h,0,0,m)}Z"
def plaat(img,x,y,w,h,rot,pos="50% 50%",heart=False):
    n,m=round(w/34),round(h/34)
    return f'''<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({rot}deg)"><svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="position:absolute;left:0;top:0;overflow:visible"><path d="{scallop(w,h,n,m,w/n*.62)}" fill="rgba(60,40,10,.28)" transform="translate(9 12)"/><path d="{scallop(w,h,n,m,w/n*.62)}" fill="#fff" stroke="{GOLD}" stroke-width="3"/></svg><img src="img/{img}.jpg" alt="Stripvakje" style="position:absolute;left:10px;top:10px;width:{w-20}px;height:{h-20}px;object-fit:cover;object-position:{pos};border-radius:10px"></div>'''
ster=lambda x,y,s,r=0,c="#F2B632":f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M0-50L14-17 50-14 23 10 31 46 0 27-31 46-23 10-50-14-14-17Z" fill="{c}" stroke="{GOLD}" stroke-width="4" stroke-linejoin="round"/>'
hart=lambda x,y,s,r=0:f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M0 56C-90-6-62-70-28-70c18 0 28 16 28 22 0-6 10-22 28-22 34 0 62 64-28 126z" fill="#E3404B"/>'
def page(body,bg):
    return f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="loveke-size" content="1080x1350"><title>Nieuwjaarsbrief</title><link rel="stylesheet" href="../../brand.css"></head>
<body><div style="width:1080px;height:1350px;position:relative;overflow:hidden;{bg};font-family:'Caveat',cursive;font-weight:700;color:{INK}">{body}</div></body></html>'''
LINE=108
def brief(n,rijm,extra,noot="",top=700):
    # gelijnd papier: rode kantlijn, blauwe lijnen, vouw in het midden, licht verkleurde rand
    bg="background:#FFFBF0"
    lijnen="".join(f'<div style="position:absolute;left:0;right:0;top:{y}px;height:3px;background:#A9C6EA"></div>' for y in range(top+LINE-14-LINE*6,1350,LINE) if y>40)
    b=lijnen+'<div style="position:absolute;left:112px;top:0;bottom:0;width:4px;background:#F0A0A6"></div>'
    b+='<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(120,90,30,.16),transparent 5%,transparent 95%,rgba(120,90,30,.14)),linear-gradient(180deg,transparent 49.6%,rgba(120,90,30,.13) 50%,rgba(255,255,255,.55) 50.3%,transparent 51.5%)"></div>'
    b+=extra
    for i,r in enumerate(rijm):
        b+=f'<div style="position:absolute;left:142px;right:30px;top:{top+i*LINE}px;height:{LINE}px;line-height:{LINE}px;font-size:88px;white-space:nowrap" data-slot="regel{i+1}" data-label="Regel {i+1}" data-max="30">{r}</div>'
    if noot: b+=f'<div style="position:absolute;left:142px;right:60px;top:{top+len(rijm)*LINE+22}px;font-size:62px;line-height:1.05;color:#D3323E;transform:rotate(-1.5deg)" data-slot="noot" data-label="Rode noot" data-max="42">{noot}</div>'
    b+=f'<div style="position:absolute;right:44px;bottom:26px;font-family:DM Sans;font-weight:700;font-size:34px;color:#7A6A45">{n}/7</div>'
    return page(b,bg)
# krul-ornament
krul=lambda t:f'<g transform="{t}" fill="none" stroke="url(#g)" stroke-width="9" stroke-linecap="round"><path d="M10 0c90-6 150 10 190 60 16 28-6 54-30 46-22-8-18-40 6-38"/><path d="M0 10c-6 90 10 150 60 190 28 16 54-6 46-30-8-22-40-18-38 6"/><path d="M40 40c46-6 80 20 84 60M40 40c-6 46 20 80 60 84"/><circle cx="26" cy="26" r="9" fill="#C9962B" stroke="none"/></g>'
import random; random.seed(4)
glit="".join(f'<circle cx="{random.randint(60,1020)}" cy="{random.randint(60,1290)}" r="{random.choice([2,3,3,4,6])}" fill="{random.choice(["#FFE08A","#FFF3C9","#F2B632"])}" opacity="{random.uniform(.5,1):.2f}"/>' for _ in range(240))
W,H=640,470
cover=f'''<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,#D8323F,#9E1626 85%)"></div>
<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".45" stop-color="#E3AE3A"/><stop offset=".6" stop-color="#FFE79A"/><stop offset="1" stop-color="#B57F1C"/></linearGradient></defs>{glit}
<rect x="42" y="42" width="996" height="1266" rx="26" fill="none" stroke="url(#g)" stroke-width="10"/><rect x="62" y="62" width="956" height="1226" rx="16" fill="none" stroke="url(#g)" stroke-width="3"/>
{krul("translate(92 92) scale(.5)")}{krul("translate(988 92) scale(-.5 .5)")}{krul("translate(92 1258) scale(.5 -.5)")}{krul("translate(988 1258) scale(-.5 -.5)")}
<path transform="translate(180 520)" d="{scallop(720,520,20,14,23)}" fill="rgba(60,0,8,.45)" /><path transform="translate(180 508)" d="{scallop(720,520,20,14,23)}" fill="#FFFBF0" stroke="url(#g)" stroke-width="7"/></svg>
<img src="img/bank.jpg" alt="Akke en Nastya, stripbeeld" style="position:absolute;left:204px;top:532px;width:672px;height:472px;object-fit:cover;object-position:50% 50%;border-radius:12px">
<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0">{ster(176,520,1.15,-14)}{ster(905,1020,1.3,12)}{ster(900,508,.7,20)}{hart(190,1010,.8,-12)}</svg>
<div style="position:absolute;left:90px;right:90px;top:190px;text-align:center;font-size:142px;line-height:1;color:#FFE9A8;text-shadow:0 5px 0 #7A0F1C" data-slot="titel1" data-label="Titel 1" data-max="20">Nieuwjaarsbrief</div>
<div style="position:absolute;left:90px;right:90px;top:334px;text-align:center;font-size:142px;line-height:1;color:#FFE9A8;text-shadow:0 5px 0 #7A0F1C" data-slot="titel2" data-label="Titel 2" data-max="20">voor je lief</div>
<div style="position:absolute;left:120px;right:120px;top:1086px;text-align:center;font-size:62px;line-height:1.05;color:#fff" data-slot="sub" data-label="Ondertitel" data-max="60" data-multiline="true">Op 1 januari luidop voorlezen.<br>Op een stoel, zoals het hoort.</div>'''
# kindertekening: twee mannetjes, stoel, brief
wa='stroke-linecap="round" stroke-linejoin="round" fill="none"'
tek=f'''<svg width="1080" height="640" viewBox="0 0 1080 640" style="position:absolute;left:0;top:0"><defs><filter id="k" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter><filter id="kk"><feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="2" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7"/></filter></defs><g filter="url(#kk)">
<g {wa} stroke="#F2B632" stroke-width="15"><circle cx="905" cy="130" r="56" fill="#FFD43D"/><path d="M905 40V12M905 220v30M815 130h-30M995 130h30M842 67l-22-22M968 67l22-22M842 193l-22 22M968 193l22 22"/></g>
<path d="M150 604q390-26 780 4" {wa} stroke="#5FA84A" stroke-width="18"/>
<g {wa} stroke="#A8622C" stroke-width="20"><path d="M300 600V420h170v180M300 420V250M300 330h0"/><path d="M300 262h-4M314 420h144" stroke-width="28"/></g>
<g {wa} stroke="#1A1A1A" stroke-width="13"><path d="M362 416l22-86 24 86" stroke="#2B5FC0" stroke-width="22"/><path d="M384 336V218" stroke="#1A1A1A" stroke-width="58"/><circle cx="384" cy="136" r="52" fill="#FFD9BD"/><path d="M334 128q-10-70 52-70t54 74" stroke="#7A4A20" stroke-width="20"/><path d="M362 152q22 26 44 0"/><path d="M366 130v2M402 130v2" stroke-width="15"/><path d="M410 236l92 6M410 262l92 2"/></g>
<path d="M496 176l104 14-12 118-104-14z" fill="#fff" stroke="#E3404B" stroke-width="10" stroke-linejoin="round"/><path d="M516 208l62 8M513 234l62 8M510 260l40 5" {wa} stroke="#24408E" stroke-width="7"/>
<g {wa} stroke="#1A1A1A" stroke-width="13"><path d="M748 596l20-92 26 92" stroke="#1A1A1A" stroke-width="20"/><path d="M770 392l-58 128h118z" fill="#FF85A1" stroke="#E3404B"/><circle cx="770" cy="330" r="52" fill="#FFD9BD"/><path d="M716 392q-14-124 54-120t56 120" stroke="#F2C23A" stroke-width="22"/><path d="M746 344q24 30 48 0"/><path d="M752 322v2M788 322v2" stroke-width="15"/><path d="M738 430l-56-52M802 430l56-52"/></g>
{hart(650,130,.62,-10)}{hart(700,220,.4,14)}{hart(632,232,.3,6)}</g></svg>'''
P={1:page(cover,"background:#9E1626"),
2:brief(2,["Liefste lief,","ik sta hier op een stoel","om te zeggen","wat ik voor je voel."],tek),
3:brief(3,["Ik beloof: mijn koude voeten","zullen jouw kuiten","nooit meer begroeten.*"],plaat("voeten",300,70,480,560,-3,"50% 60%"),"* geldt vanaf juni"),
4:brief(4,["Mijn gsm gaat 's avonds","aan de kant.","Dan is er weer plaats","voor jouw hand.*"],plaat("hand",240,70,600,560,2.5),"* na nog één filmpje"),
5:brief(5,["Ik kijk nooit meer","een aflevering vooruit.","Val jij in slaap?","Dan gaat de tv uit.*"],plaat("slaap",130,110,860,470,-2,"40% 50%"),"* behalve als het spannend is"),
6:brief(6,["Ik zeg voortaan zelf","waar ik wil eten.","Nooit meer: \"Kies jij maar,","ik zou het niet weten.\"*"],plaat("eten",170,80,770,540,2),"* hoewel... zeg jij eens iets?"),
7:brief(7,["Al de rest mag blijven","zoals het is.","Want jij bent wie ik","anders mis."],plaat("knuffel",96,130,900,440,-2,"50% 50%")+f'<div style="position:absolute;left:142px;top:1158px;font-size:80px;line-height:1">Je kapoen,</div><svg width="560" height="20" style="position:absolute;left:452px;top:1222px"><path d="M4 10h540" stroke="{INK}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/></svg><div style="position:absolute;left:142px;right:150px;top:1266px;font-size:58px;line-height:1;color:#D3323E" data-slot="cta" data-label="Oproep" data-max="50">Zet je naam erbij en stuur hem door.</div>')}
for n,h in P.items(): open(f"{D}/post-do-{n}.html","w").write(h)
