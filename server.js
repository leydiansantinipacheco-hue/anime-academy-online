const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");
const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "public");
const server = http.createServer((req,res)=>{
  let p = decodeURIComponent((req.url||"/").split("?")[0]);
  if(p === "/") p = "/index.html";
  const file = path.join(ROOT, p);
  if(!file.startsWith(ROOT)){res.writeHead(403);return res.end("Forbidden");}
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);return res.end("No encontrado");}
    const ext=path.extname(file);
    const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
    res.writeHead(200,{"Content-Type":types[ext]||"application/octet-stream"});res.end(data);
  });
});
const wss = new WebSocket.Server({server});
const players = new Map();
const enemies = [
  {id:"rival-1",x:620,y:440,hp:100,maxHp:100,name:"Rival de práctica"},
  {id:"rival-2",x:1080,y:720,hp:100,maxHp:100,name:"Rival de práctica"},
  {id:"rival-3",x:1450,y:480,hp:140,maxHp:140,name:"Guardia del gimnasio"}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function broadcast(obj){const s=JSON.stringify(obj);for(const c of wss.clients)if(c.readyState===WebSocket.OPEN)c.send(s);}
function snapshot(){return {type:"state",players:[...players.values()],enemies};}
wss.on("connection",ws=>{
  let id="p"+Math.random().toString(36).slice(2,9);
  let player={id,name:"Estudiante",x:850+Math.random()*120,y:650+Math.random()*120,hp:100,energy:100,coins:0,color:["#5ea5dc","#d77ca5","#8bc78a","#c09ae8"][Math.floor(Math.random()*4)],facingX:0,facingY:1};
  players.set(id,player);
  send(ws,{type:"welcome",id,playerId:id});
  broadcast({type:"notice",text:player.name+" se ha conectado."});
  ws.on("message",raw=>{
    let m;try{m=JSON.parse(raw.toString())}catch{return}
    const p=players.get(id);if(!p)return;
    if(m.type==="join"){
      p.name=String(m.name||"Estudiante").replace(/[<>]/g,"").slice(0,18)||"Estudiante";
      broadcast({type:"notice",text:p.name+" entró a la academia."});
    }
    if(m.type==="move"){
      const x=clamp(Number(m.x)||0,-1,1),y=clamp(Number(m.y)||0,-1,1),n=Math.hypot(x,y)||1;
      p.x=clamp(p.x+x/n*5,30,1970);p.y=clamp(p.y+y/n*5,30,1470);
      if(n>0){p.facingX=x/n;p.facingY=y/n}
    }
    if(m.type==="attack"||m.type==="skill"){
      const isSkill=m.type==="skill",range=isSkill?150:76,damage=isSkill?42:22,cost=isSkill?30:0;
      if(p.energy<cost){send(ws,{type:"notice",text:"No tienes energía suficiente."});return}
      p.energy-=cost;
      let hit=false;
      for(const e of enemies){
        if(e.hp>0 && Math.hypot(e.x-p.x,e.y-p.y)<range){
          e.hp=Math.max(0,e.hp-damage);hit=true;
          if(e.hp===0){p.coins+=15;send(ws,{type:"notice",text:"¡"+e.name+" derrotado! +15 monedas."})}
        }
      }
      send(ws,{type:"notice",text:hit?(isSkill?"¡Habilidad especial acertada!":"¡Golpe acertado!"):"No alcanzaste a ningún rival."});
    }
    if(m.type==="chat"){
      const msg=String(m.text||"").replace(/[<>]/g,"").trim().slice(0,140);
      if(msg)broadcast({type:"chat",name:p.name,text:msg});
    }
    if(m.type==="phone")send(ws,{type:"notice",text:"Teléfono: Instagram, Mensajes, Contactos y Fans Online (interfaz de demostración)."});
  });
  ws.on("close",()=>{const name=players.get(id)?.name;players.delete(id);broadcast({type:"notice",text:name+" salió de la academia."});});
});
setInterval(()=>{
  for(const p of players.values())p.energy=Math.min(100,p.energy+1);
  broadcast(snapshot());
},80);
server.listen(PORT,()=>console.log("Anime Academy Online activo en http://localhost:"+PORT));
