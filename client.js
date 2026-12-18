(()=>{
const canvas=document.getElementById("world"),ctx=canvas.getContext("2d");let W,H,dpr=1;
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener("resize",resize);resize();
const wsProto=location.protocol==="https:"?"wss":"ws";const ws=new WebSocket(`${wsProto}://${location.host}`);
let myId=null,players=[],enemies=[],me={x:850,y:700,hp:100,energy:100,coins:0},keys={},joy={x:0,y:0},cam={x:0,y:0},lastMove=0;
const $=id=>document.getElementById(id);
function status(t){$("status").textContent=t}
function send(o){if(ws.readyState===1)ws.send(JSON.stringify(o))}
ws.onopen=()=>status("Conectado al servidor");ws.onclose=()=>status("Desconectado — revisa el servidor");ws.onerror=()=>status("Error de conexión");
ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.type==="welcome"){myId=m.id;send({type:"join",name:$("name").value})}
 if(m.type==="state"){players=m.players;enemies=m.enemies;const p=players.find(p=>p.id===myId);if(p){me=p;$("hp").textContent=p.hp;$("energy").textContent=p.energy;$("coins").textContent=p.coins}$("playerCount").textContent="Jugadores: "+players.length}
 if(m.type==="chat")addMessage(`<b>${escapeHtml(m.name)}:</b> ${escapeHtml(m.text)}`);
 if(m.type==="notice")addMessage(`<i>${escapeHtml(m.text)}</i>`);
};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function addMessage(s){const d=document.createElement("div");d.innerHTML=s;$("messages").append(d);$("messages").scrollTop=$("messages").scrollHeight}
$("join").onclick=()=>send({type:"join",name:$("name").value});
$("chatForm").onsubmit=e=>{e.preventDefault();let t=$("chatInput").value.trim();if(t){send({type:"chat",text:t});$("chatInput").value=""}};
$("attack").onpointerdown=e=>{e.preventDefault();send({type:"attack"})};$("skill").onpointerdown=e=>{e.preventDefault();send({type:"skill"})};
$("phoneBtn").onclick=()=>{$("phone").classList.toggle("hidden");send({type:"phone"})};$("closePhone").onclick=()=>$("phone").classList.add("hidden");
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key===" ")send({type:"attack"});if(e.key.toLowerCase()==="e")send({type:"skill"});if(e.key==="Enter")$("chatInput").focus()});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
const stick=$("stick"),knob=$("knob");let pointer=null;
function joyMove(e){let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.hypot(x,y),max=37;if(l>max){x=x/l*max;y=y/l*max}joy.x=x/max;joy.y=y/max;knob.style.transform=`translate(${x}px,${y}px)`}
stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);joyMove(e)};stick.onpointermove=e=>{if(pointer===e.pointerId)joyMove(e)};
function release(e){if(pointer===e.pointerId){pointer=null;joy.x=joy.y=0;knob.style.transform="translate(0,0)"}}stick.onpointerup=release;stick.onpointercancel=release;
function drawPerson(p,isMe){let x=p.x-cam.x,y=p.y-cam.y;ctx.fillStyle="#172c2a";ctx.fillRect(x-9,y+9,18,5);ctx.fillStyle=isMe?"#f0c69d":"#e7b98f";ctx.fillRect(x-7,y-23,14,11);ctx.fillStyle=isMe?"#30283d":"#9b4967";ctx.fillRect(x-9,y-27,18,8);ctx.fillStyle=p.color|| (isMe?"#315c91":"#81518c");ctx.fillRect(x-10,y-13,20,22);ctx.fillStyle="#283957";ctx.fillRect(x-9,y+9,7,10);ctx.fillRect(x+2,y+9,7,10);ctx.fillStyle="white";ctx.font="11px monospace";ctx.textAlign="center";ctx.fillText(p.name||"Alumno",x,y-33)}
function draw(){ctx.fillStyle="#294a43";ctx.fillRect(0,0,W,H);let t=48,ox=-(cam.x%t),oy=-(cam.y%t);for(let y=oy;y<H;y+=t)for(let x=ox;x<W;x+=t){ctx.fillStyle=(Math.floor((x+cam.x)/t+ (y+cam.y)/t)%2)?"#31564a":"#2d5147";ctx.fillRect(x,y,47,47)}
// campus paths
ctx.fillStyle="#a69f83";ctx.fillRect(-cam.x,610-cam.y,2000,72);ctx.fillRect(970-cam.x,-cam.y,82,1500);
const b=[{x:850,y:390,w:420,h:190,c:"#b66c58",n:"ACADEMIA CENTRAL"},{x:300,y:650,w:250,h:150,c:"#6689a8",n:"BIBLIOTECA"},{x:1500,y:450,w:280,h:170,c:"#9877a9",n:"CAFETERÍA"},{x:1450,y:1220,w:360,h:160,c:"#658f80",n:"GIMNASIO"},{x:420,y:1250,w:270,h:150,c:"#b58c55",n:"DORMITORIOS"}];
for(const a of b){let x=a.x-cam.x,y=a.y-cam.y;ctx.fillStyle="#172b2a";ctx.fillRect(x+8,y+10,a.w,a.h);ctx.fillStyle=a.c;ctx.fillRect(x,y,a.w,a.h);ctx.fillStyle="#ddc5a4";ctx.fillRect(x+10,y+10,a.w-20,a.h-20);ctx.fillStyle="#405d70";ctx.fillRect(x+a.w*.35,y+20,a.w*.3,34);ctx.fillStyle="#60483b";ctx.fillRect(x+a.w*.43,y+a.h-45,a.w*.14,45);ctx.fillStyle="white";ctx.font="bold 12px monospace";ctx.textAlign="center";ctx.fillText(a.n,x+a.w/2,y-8)}
for(const e of enemies){let x=e.x-cam.x,y=e.y-cam.y;ctx.fillStyle="#b84b5c";ctx.fillRect(x-10,y-13,20,22);ctx.fillStyle="#f0c69d";ctx.fillRect(x-7,y-24,14,11);ctx.fillStyle="#44283d";ctx.fillRect(x-9,y-28,18,7);ctx.fillStyle="#40202a";ctx.fillRect(x-21,y-38,42,5);ctx.fillStyle="#ed6678";ctx.fillRect(x-21,y-38,42*e.hp/e.maxHp,5);ctx.fillStyle="white";ctx.font="10px monospace";ctx.fillText(e.name,x,y-44)}
for(const p of players)drawPerson(p,p.id===myId);
const mx=W-112,my=H-112;ctx.fillStyle="#101827dd";ctx.fillRect(mx,my,100,90);ctx.fillStyle="#fff";ctx.font="10px monospace";ctx.fillText("CAMPUS",mx+50,my-4);ctx.fillStyle="#8beaff";for(const p of players)ctx.fillRect(mx+p.x/2000*96-2,my+p.y/1500*86-2,4,4);
}
function loop(){let x=joy.x,y=joy.y;if(keys.a||keys.arrowleft)x--;if(keys.d||keys.arrowright)x++;if(keys.w||keys.arrowup)y--;if(keys.s||keys.arrowdown)y++;let n=Math.hypot(x,y);if(n>1){x/=n;y/=n}
if(ws.readyState===1&&Date.now()-lastMove>45&&(Math.abs(x)+Math.abs(y)>.01)){send({type:"move",x,y});lastMove=Date.now()}
const p=players.find(p=>p.id===myId);if(p){cam.x=Math.max(0,Math.min(2000-W,p.x-W/2));cam.y=Math.max(0,Math.min(1500-H,p.y-H/2))}
draw();requestAnimationFrame(loop)}loop();
})();