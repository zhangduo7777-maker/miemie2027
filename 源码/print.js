// All scene-based prints use the room's saved transforms.
async function paintNest(c,img,x,y,w,h,emptyRoom=false,snap=S){
  c.save();c.beginPath();c.roundRect(x,y,w,h,32);c.clip();
  let sh=w*2/3,top=y+(h-sh)/2;
  await img(ART[backgrounds[snap.room]],x,top,w,sh);
  if(!emptyRoom){
    for(let [id,[a,b,ang,k]] of Object.entries(snap.place).sort((a,b)=>layer(a,b))){
      let size=widthOf(id)*w*k/100;
      c.save();c.translate(x+w*a/100,top+sh*b/100);c.rotate(ang*Math.PI/180);
      await img(atlas[replacement[id]||id],-size/2,-size/2,size,size);c.restore();
    }
    if(snap.lit){c.fillStyle='#ffba421a';c.fillRect(x,y,w,h)}
    await drawPortrait(img,x+w*.341,Math.min(y+h-w*.34,top+sh*.42),w*.318,snap.wear);
    let mark=snap===S?wallIcon():snap.mark;
    if(mark)await img(atlas[mark],x+.45*w,y+14,w*.1,w*.1);
  }else await img(atlas.neutral,x+w*.36,y+h-w*.30,w*.28,w*.28);
  c.restore();
}
async function milestonePrint(c,img,txt,kind,personal){
  if(kind==='before'){
    let first=S.rooms.first;
    txt('01    '+(first?'初次留影  /  '+first.d:'空房示意图'),295,34);
    await paintNest(c,img,70,325,940,385,!first,first||S);
    txt('02    现在  /  布置了 '+Object.keys(S.place).length+' 件家具',792,34);
    await paintNest(c,img,70,826,940,440);return;
  }
  let g=goal(kind.slice(4)),win=S.prizes[g.id],rs=counted(g).filter(r=>r.amount>=r.t.n);
  await paintNest(c,img,70,286,940,550);
  txt(personal?win.title:dims[g.dim]+'  ·  完成了一个年度目标',946,56);
  txt(win.d+'   /   '+(isJourney(g)?g.stages.length+' 个阶段':personal?progress(g)+' '+g.unit:'目标进度 100%'),1038,40,'#a26837');
  txt('行动 '+new Set(rs.map(r=>r.d)).size+' 天   ·   完成 '+rs.length+' 件事',1138,43);
  txt('✦   我把年初写下的愿望，过成了今天。',1236,35,'#728267');
}
