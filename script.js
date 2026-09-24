const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const msg = document.getElementById("message");
const count = document.getElementById("count");

const tile = 32;
const size = 8;

const player = {x:0,y:0};

const quotes = [
 "Kamu adalah level favoritku ❤️",
 "Setiap langkah selalu menuju kamu 🌷",
 "Terima kasih sudah hadir di hidupku ✨",
 "Dunia terasa lebih indah saat ada kamu ☁️",
 "I love you, forever and always 💖"
];

let collected = 0;

let hearts = [];

function createHearts(){
  hearts=[];
  while(hearts.length<5){
    const x=Math.floor(Math.random()*8);
    const y=Math.floor(Math.random()*8);

    if((x!==0||y!==0) &&
       !hearts.find(h=>h.x===x&&h.y===y)){
      hearts.push({x,y});
    }
  }
}

createHearts();

function draw(){

  ctx.fillStyle="#8bac0f";
  ctx.fillRect(0,0,256,256);

  ctx.strokeStyle="rgba(0,0,0,.15)";
  for(let i=0;i<=8;i++){
    ctx.beginPath();
    ctx.moveTo(i*tile,0);
    ctx.lineTo(i*tile,256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0,i*tile);
    ctx.lineTo(256,i*tile);
    ctx.stroke();
  }

  ctx.font="22px serif";
  hearts.forEach(h=>{
    ctx.fillStyle="#c62828";
    ctx.fillText("♥",h.x*tile+6,h.y*tile+24);
  });

  ctx.fillStyle="#1b3d0f";
  ctx.fillRect(player.x*tile+8,player.y*tile+8,16,16);

  ctx.fillStyle="#dff7aa";
  ctx.fillRect(player.x*tile+12,player.y*tile+10,4,4);
  ctx.fillRect(player.x*tile+18,player.y*tile+10,4,4);

}

function check(){

 const i = hearts.findIndex(h=>h.x===player.x&&h.y===player.y);

 if(i!==-1){

   hearts.splice(i,1);

   msg.innerText = quotes[collected];

   collected++;

   count.innerText = `${collected}/5 ❤️`;

   if(collected===5){

      msg.innerHTML =
      "💌 Kamu bukan sekadar tujuan, tapi rumah tempat hatiku ingin pulang. Terima kasih sudah menjadi alasan senyumku setiap hari. ❤️";

      ctx.fillStyle="rgba(0,0,0,.55)";
      ctx.fillRect(0,0,256,256);

      ctx.fillStyle="#fff";
      ctx.font="24px monospace";
      ctx.textAlign="center";
      ctx.fillText("THE END",128,110);

      ctx.font="14px monospace";
      ctx.fillText("I LOVE YOU",128,140);

   }

 }

}

function move(dir){

 if(collected===5) return;

 if(dir==="up"&&player.y>0) player.y--;
 if(dir==="down"&&player.y<7) player.y++;
 if(dir==="left"&&player.x>0) player.x--;
 if(dir==="right"&&player.x<7) player.x++;

 check();
 draw();

}

document.querySelectorAll("[data-dir]").forEach(btn=>{
 btn.onclick=()=>move(btn.dataset.dir);
});

window.addEventListener("keydown",e=>{

 const map={
  ArrowUp:"up",
  ArrowDown:"down",
  ArrowLeft:"left",
  ArrowRight:"right"
 };

 if(map[e.key]){
  e.preventDefault();
  move(map[e.key]);
 }

});

draw();