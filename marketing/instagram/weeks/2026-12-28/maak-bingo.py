# Post "Koppelbingo januari" -> post-za-bingo.html
import os
D=os.path.dirname(os.path.abspath(__file__))
K='stroke="#1A1A1A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"'
I={
"boom":f'<path d="M100 14l44 52h-20l38 46h-26l38 44H26l38-44H38l38-46H56z" fill="#3FA35B" {K}/><path d="M86 156h28v24H86z" fill="#A8622C" {K}/><g {K} stroke-width="5"><circle cx="84" cy="94" r="9" fill="#E3404B"/><circle cx="122" cy="106" r="9" fill="#FFD43D"/><circle cx="74" cy="136" r="9" fill="#FFD43D"/><circle cx="112" cy="140" r="9" fill="#FF85A1"/><circle cx="106" cy="62" r="8" fill="#FF7033"/></g><path d="M100 2l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#FFD43D" stroke="#1A1A1A" stroke-width="4"/>',
"sport":f'<path d="M60 98h80" {K} stroke-width="16"/><rect x="38" y="52" width="26" height="92" rx="9" fill="#FF7033" {K}/><rect x="136" y="52" width="26" height="92" rx="9" fill="#FF7033" {K}/><rect x="16" y="70" width="22" height="56" rx="8" fill="#FFD43D" {K}/><rect x="162" y="70" width="22" height="56" rx="8" fill="#FFD43D" {K}/><path d="M100 88C84 60 60 40 40 20M100 88c20-30 40-46 62-66M100 88c-2-30 0-50 2-76" fill="none" stroke="#1A1A1A" stroke-width="3" opacity=".55"/><path d="M56 36q44 22 90-2M76 58q26 10 48-2" fill="none" stroke="#1A1A1A" stroke-width="3" opacity=".55"/>',
"ziek":f'<path d="M28 92h144v78q0 10-10 10H38q-10 0-10-10z" fill="#8ED1FF" {K}/><ellipse cx="100" cy="92" rx="72" ry="20" fill="#5FB4EC" {K}/><path d="M66 90c4-34-14-46 10-66 14 16 30-8 44 6 18 18-2 32 12 60-20 10-46 10-66 0z" fill="#fff" {K}/><path d="M100 160c-32-20-22-40-10-40 6 0 10 5 10 8 0-3 4-8 10-8 12 0 22 20-10 40z" fill="#fff" {K} stroke-width="5"/>',
"bed":f'<path d="M132 20a34 34 0 1 0 38 48 28 28 0 0 1-38-48z" fill="#FFD43D" {K}/><path d="M20 78v94M20 150h160v22" fill="none" {K} stroke-width="11"/><path d="M20 118h160v32H20z" fill="#FF85A1" {K}/><rect x="30" y="92" width="58" height="30" rx="12" fill="#fff" {K}/><path d="M60 34h26L60 62h26M34 58h16L34 76h16" fill="none" {K}/>',
"friet":f'<g fill="#FFD43D" {K} stroke-width="6"><path d="M50 90L34 24l16-4 18 70zM72 90L66 10h17l6 80zM96 90l2-72h17l-1 72zM118 90l14-78 16 3-12 75zM138 92l24-62 15 6-24 60z"/></g><path d="M36 78q64 34 128 0l-20 98q-2 8-10 8H66q-8 0-10-8z" fill="#E3404B" {K}/><path d="M100 160c-32-20-22-40-10-40 6 0 10 5 10 8 0-3 4-8 10-8 12 0 22 20-10 40z" fill="#fff"/>',
"thermo":f'<rect x="22" y="18" width="156" height="156" rx="34" fill="#fff" {K}/><circle cx="100" cy="96" r="58" fill="#1A1A1A"/><path d="M59 137a58 58 0 1 1 82 0" fill="none" stroke="#FF7033" stroke-width="13" stroke-linecap="round"/><text x="100" y="113" text-anchor="middle" font-family="Lilita One" font-size="48" fill="#fff">17°</text>',
"koffer":f'<path d="M72 54V26h56v28" fill="none" {K} stroke-width="10"/><rect x="20" y="54" width="160" height="112" rx="16" fill="#FF7033" {K}/><path d="M54 54v112M146 54v112" {K}/><circle cx="100" cy="106" r="28" fill="#FFD43D" {K} stroke-width="5"/><path d="M56 176v8M144 176v8" {K} stroke-width="12"/>',
}
def cel(i,ic,txt,img=None,bg="#fff",fs=36):
    x,y=(i%3)*312,(i//3)*312
    art=f'<svg viewBox="-6 -8 212 204" width="194" height="186" style="position:absolute;left:50px;top:8px;overflow:visible">{I[ic]}</svg>' if ic else img
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:306px;height:306px;box-sizing:border-box;background:{bg};border:6px solid #1A1A1A;border-radius:14px;overflow:hidden">{art}<div style="position:absolute;left:4px;right:4px;bottom:0;height:104px;display:flex;align-items:center;justify-content:center;text-align:center;font-family:DM Sans;font-weight:700;font-size:{fs}px;line-height:1.02"><span data-slot="vak{i+1}" data-label="Vakje {i+1}" data-max="34">{txt}</span></div></div>'
hood='<img src="../../../product-photos/hoodie-1.png" style="position:absolute;left:14px;top:10px;width:184px;transform:rotate(-6deg)"><img src="../../../product-photos/hoodie-1.png" style="position:absolute;left:104px;top:14px;width:184px;transform:rotate(7deg);filter:drop-shadow(-3px 0 0 #fff)">'
mok='<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,#FFF3C4,#FFD43D 62%)"></div><img src="../../../product-photos/sweet-cup-1.png" style="position:absolute;left:20px;top:-36px;width:254px">'
C=[cel(0,"boom","31 januari: boom staat er nog"),cel(1,"sport","Eén keer samen gaan sporten"),cel(2,"ziek","Samen ziek in de zetel"),
cel(3,None,"Zelfde trui aan. Per ongeluk.",hood),cel(4,None,"Koffie op bed (gratis vakje)",mok,"#FFD43D"),cel(5,"bed","Al in bed<br>om 21u30"),
cel(6,"friet","Gezond eten. Toch frietjes."),cel(7,"thermo","Ruzie over de thermostaat"),cel(8,"koffer","Reis gekozen, niks geboekt")]
# rode stempels: middelste vakje en de kerstboom
st=lambda x,y,r:f'<g transform="translate({x} {y}) rotate({r})" opacity=".84"><circle r="104" fill="none" stroke="#E3404B" stroke-width="15"/><circle r="86" fill="none" stroke="#E3404B" stroke-width="5"/></g>'
h=f'''<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="loveke-size" content="1080x1350"><title>Koppelbingo januari</title><link rel="stylesheet" href="../../brand.css"></head>
<body><div style="width:1080px;height:1350px;position:relative;overflow:hidden;background:#FF85A1;color:#1A1A1A;font-family:'DM Sans'">
<div style="position:absolute;inset:0;background-image:radial-gradient(circle,rgba(227,64,75,.34) 6px,transparent 6.5px);background-size:40px 40px"></div>
<div style="position:absolute;left:34px;top:30px;width:1000px;height:1272px;background:#FFF8F0;border:7px solid #1A1A1A;border-radius:30px;box-shadow:14px 14px 0 #1A1A1A"></div>
<div style="position:absolute;left:70px;right:70px;top:48px;text-align:center;font-family:'Lilita One';font-size:136px;line-height:1.05;color:#E3404B;-webkit-text-stroke:14px #1A1A1A;paint-order:stroke fill;letter-spacing:2px;white-space:nowrap" data-slot="titel" data-label="Titel" data-max="14">Koppelbingo</div>
<div style="position:absolute;left:350px;width:380px;top:180px;text-align:center"><span style="display:inline-block;background:#FFD43D;border:6px solid #1A1A1A;border-radius:16px;padding:2px 34px 6px;font-family:'Lilita One';font-size:52px;transform:rotate(-2deg)" data-slot="maand" data-label="Maand" data-max="12">januari</span></div>
<div style="position:absolute;left:75px;top:276px;width:930px;height:930px">{"".join(C)}<svg width="930" height="930" style="position:absolute;inset:0;overflow:visible"></svg></div>
<div style="position:absolute;left:70px;right:70px;top:1216px;text-align:center;font-family:'Caveat';font-weight:700;font-size:66px;line-height:1.1;white-space:nowrap" data-slot="onder" data-label="Onderregel" data-max="44">Kies elk een rij. De verliezer trakteert.</div>
</div></body></html>'''
open(f"{D}/post-za-bingo.html","w").write(h)
