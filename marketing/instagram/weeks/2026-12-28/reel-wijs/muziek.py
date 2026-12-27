# "Wijs op drie" — surfrock, 132 BPM, mi klein -> mi groot, 40 tellen. Eigen compositie (synth.py uit nomadix-socials/shared/animatie)
import sys,os; sys.path.insert(0,os.environ.get("ANIM","/home/claude/nomadix-socials/shared/animatie"))
from synth import *
s=Song(132,40)
def surf(m,d=.5,g=1.):   # heldere snaar met veergalm-tremolo
    t=T(d); x=add(f(m),t,[(n,(1 if n%2 else .8)/n**.8,3.2+1.3*n) for n in range(1,15)])*env(t,.001,0)*np.minimum(1,(d-t)/.02)
    return np.tanh(x*1.3)*(1-.28*(.5+.5*np.sin(2*np.pi*7.5*t)))*.5*g
def strum(b,ms,d=.9,g=.5,pan=-.3): [s(b+j*.03,surf(n,d),g,pan,.45) for j,n in enumerate(ms)]
def tom(m,p=1.): t=T(.32); return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f(m)*(1+.6*np.exp(-t*30)))/SR)*np.exp(-t*10))*p
def beat(b,n,g=1):
    for i in range(n):
        if i%2==0: s(b+i,kick(1.1),.9*g,0,.03)
        else: s(b+i,snare(1),.8*g,0,.18)
        if i%4==1: s(b+i+.5,snare(.8),.7*g,0,.18)
        [s(b+i+q,hat(.9 if q==0 else .55),g,.3,.05) for q in(0,.5)]
def bas(b,ns,g=1): [s(b+i*.5,bass(n,.42*s.b,5,1.3),.72*g,0,.03) for i,n in enumerate(ns)]
def riff(b,ns,g=.8): [s(b+i*.5,surf(n,.42),g,.22,.4) for i,n in enumerate(ns) if n]
Em=[52,55,59,64];G=[55,59,62,67];Am=[57,60,64,69];B7=[59,63,66,69];E=[52,56,59,64]
# haak
strum(0,Em); beat(0,4); bas(0,[40,40,40,43,40,40,47,43]); riff(0,[64,64,67,64,69,67,64,62])
for k,(q,h,lick) in enumerate([(Em,Em,[76,74,71,69,67,64,67,64]),(Em,B7,[78,75,71,69,66,63,66,71]),(B7,E,[76,80,83,80,83,88,83,80])]):
    b=4+10*k; r=q[0]-12
    # vraag: twee tellen groove
    strum(b,q,.8); beat(b,3); bas(b,[r]*6); riff(b,[q[3],q[3],q[2]+12,q[3],q[2]+12,q[3]],.75)
    # 3 · 2 · 1: alles stopt, tom en snaar klimmen
    for i in range(3):
        m=[0,2,4][i] if k<2 else [0,3,6][i]
        s(b+3+i,tom(45+m*2,1.1),1,0,.3); s(b+3+i,kick(.7),.7); strum(b+3+i,[q[0]+i,q[2]+i],.22,.5,0); s(b+3+i,box(83+i*2,.5),.5,.3,.3)
        [s(b+3+i+j*.25,surf(q[0]+12+i,.1),.22+.05*i,-.4,.3) for j in range(4)]
    s(b+5.45,riser(.5*s.b),1.3)
    # WIJS
    s(b+6,crash(1.6),1.2,0,.35); s(b+6,kick(1.5),1.1,0,.1); s(b+6,snare(1.1),.9,0,.25); strum(b+6,h+[h[3]+12-(0)],1.4,.62,-.2)
    s(b+6,bass(h[0]-12,1.2*s.b,6,1.5),.9); beat(b+7,3); bas(b+7,[h[0]-12]*6); riff(b+6,lick,.85)
    if k==2: [s(b+6+j*.5,box(n,1.6),.55,.4-.15*j,.5) for j,n in enumerate((88,92,95,100,95,100))]
# einde: groot, en op het laatste haakje terug naar de haak
strum(34,E,1.2); beat(34,4); bas(34,[40,40,44,44,47,47,44,47]); riff(34,[76,76,80,76,83,80,76,71]); s(34,crash(1.2),.9,0,.3)
[s(38+i*.5,tom(52-i*2,.9),.9,0,.25) for i in range(2)]; strum(39,E+[76],.44,.7,0); s(39,kick(1.3),1,0,.2); s(39,snare(1),.8,0,.2)
s.save(sys.argv[1],1.,1.5)
