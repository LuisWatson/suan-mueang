"""A copy of the page with its drawing functions within reach, for looking at every sprite at once."""
import sys
s = open(sys.argv[1], encoding='utf-8').read()
mark = 'window.town={'
assert s.count(mark) == 1
s = s.replace(mark, "window.peek={get S(){return S},get D(){return D},get cam(){return cam},get buyers(){return buyers},get crew(){return crew},draw,hallIcon,icon,draft,island,shape,plan,landmark,thing,SP,styled,bridgeArt,pave,TYPE,CROPS,GOODS,DECOR,BUILD,ALL,noon,hush,hallH,hallLook,setG(q,x,y){g=q;OX=x||0;OY=y||0},back(){g=main;OX=OY=0},setHall(n){HALL=n},setForm(f){FORM=f},setWares(w){WARES=w},setLit(v,l){lit=v;L=l||L},sq,ground,brings,rank,TIERS,haloOf,bake,villager,worker:typeof worker=='function'?worker:null,pierArt,boatArt,TOWNS,show,render,toPort,at,sim,shopper,stepBuyers,stepCrew,stepFolk,FORMS,EVO,setStars(n){STARS=n},bigThing,BLOCK,highOf,highOf2,blockOf,evolve,evolveAll,turnInto,nightMarket,derive,gain,aim,toScreen,act,setTool,get P(){return P},get carry(){return carry},get EV(){return EV}};\n" + mark)
open(sys.argv[2], 'w', encoding='utf-8', newline='\n').write(s)
print('look ready')
