/* ===== js/24-ch6-barney-chat.js ===== */
'use strict';
/* FILE: js/24-ch6-barney-chat.js  (Chapter6i)
   After The Something is renamed (G.camp=8) it opens a text chat about what happened to Barney. It reuses the chat box of the chapter 4 phone chat
   (cs4Bub/cs4Show/cs4Pick) with this tree (CS4.tree). When it ends: G.camp=9 and saved. */
const B6={t:0};
const BMC={
  start:{opts:[['Where is Barney?','where'],['Why did he pretend to die?','fake'],['What does he really want?','want']]},
  where:{r:'Close. Closer than you think. I cannot say more. I promised.',opts:[['Promised who?','promised'],['Why did he pretend to die?','fake']]},
  promised:{r:'Him. I keep my promises. It is most of what I am.',opts:[['What does he really want?','want'],['Why did he pretend to die?','fake']]},
  fake:{r:'You would never have left him while he was alive and asking you to stay. And they were coming for you. So he made sure there was nothing left to stay for.',opts:[['He did that to me?','hurt'],['What does he really want?','want']]},
  hurt:{r:'He did it for you. He hated every minute of it. I watched.',opts:[['What does he really want?','want']]},
  want:{r:'For you to be safe. That is all. It is all he has wanted since you were five years old.',opts:[['Safe from what?','safe'],['And you? What do you want?','me']]},
  safe:{r:'From the people who put you in that place. And from what they believe about you. He says not from me. I am less sure.',opts:[['Then why did you hunt me at the fire?','hunt']]},
  hunt:{r:'A test. Barney wanted to know how you would do alone. So did I. You kept the fire alive. He will be glad.',end:1},
  me:{r:'I want you to stop running. I want you where I can see you. From where I stand, that is the same as wanting you safe.',end:1}
};
function bmOpen(){
  if(CS4.chat) return; B6.t=0;
  CS4.tree=BMC; CS4.endFn=bmEnd; CS4.chat=true; UI.open=true; try{ document.exitPointerLock(); }catch(e){} sfxClick();
  const bx=document.createElement('div'); bx.style.cssText='position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(430px,92vw);max-height:82vh;overflow:auto;box-sizing:border-box;background:#0a0c0e;border:2px solid #555;padding:12px;z-index:13;font:22px/1.2 var(--f-ui),monospace;color:#d9d4c3';
  const top=document.createElement('div'); top.textContent='THE SOMETHING'; top.style.cssText='letter-spacing:.24em;color:#8a8576;font-size:18px;margin-bottom:8px'; bx.appendChild(top);
  CS4.body=document.createElement('div'); CS4.opts=document.createElement('div'); bx.appendChild(CS4.body); bx.appendChild(CS4.opts);
  document.body.appendChild(bx); CS4.box=bx; sfxBeat(0.5);
  cs4Bub('You have questions. Ask them. I am tired of lying to you.',false);
  cs4Show('start');
}
function bmEnd(){
  if(CS4.box){ CS4.box.remove(); CS4.box=null; }
  CS4.chat=false; CS4.tree=null; CS4.endFn=null; UI.open=false; lockMouse();
  G.camp=9; saveNow(false);
  after(1.5,()=>sayN('Alive. Somewhere out there, deciding what is best for me. Again.','inner',5200));
  after(7.5,()=>sayN('I should be angry. I think I am mostly tired.','inner',4600));
  after(14,()=>{ G.e6=true; saveNow(false); toast('End of Chapter 6',true,5200); });
}
function bmUpdate(dt){
  if(F.cut||F.locked||UI.open||MG.on||PH.on||(typeof N6!=='undefined'&&N6.on)) return;
  B6.t+=dt; if(B6.t>6) bmOpen();
}

