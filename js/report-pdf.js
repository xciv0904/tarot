// Render CJK with the device's fonts. JPEG pages avoid fetching or embedding third-party fonts.
var ReportPDF = (function(){
  function pack(pages) {
    var parts=[], size=0, offsets=[0];
    function write(s) {
      var b=typeof s==='string'?new TextEncoder().encode(s):s;
      size+=b.length;parts.push(b);
    }
    function object(data,bytes) {
      offsets.push(size);
      write((offsets.length-1)+' 0 obj\n<< '+data);
      if(bytes) {write(' /Length '+bytes.length+' >>\nstream\n');write(bytes);write('\nendstream');}
      else write(' >>');
      write('\nendobj\n');
    }
    write('%PDF-1.4\n');
    object('/Type /Catalog /Pages 2 0 R');
    object('/Type /Pages /Count '+pages.length+' /Kids ['+pages.map(function(_,i){return (3+i*3)+' 0 R';}).join(' ')+']');
    pages.forEach(function(page,i){
      var id=3+i*3;
      object('/Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R');
      object('/Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',page);
      object('',new TextEncoder().encode('q 595 0 0 842 0 0 cm /P Do Q'));
    });
    var start=size;
    write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    offsets.slice(1).forEach(function(off){write(String(off).padStart(10,'0')+' 00000 n \n');});
    write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');
    return new Blob(parts,{type:'application/pdf'});
  }
  async function create(result) {
    var c=document.createElement('canvas');c.width=1190;c.height=1684;
    var x=c.getContext('2d'),pages=[],y=0;
    var images=await Promise.all(result.draw.map(function(d){
      var im=new Image();im.src=d.card.img;return im.decode().then(function(){return im;}).catch(function(){return null;});
    }));
    function txt(t,left,top,px,color,serif) {
      x.fillStyle=color;x.font=(serif?'bold ':'')+px+'px '+(serif?'serif':'sans-serif');x.fillText(t,left,top);
    }
    const ctx=result.context || Insight.context(result.stage,result.input);
    const question=ctx.question.replace(/\s+/g,' ').trim();
    const font=question.length>45?34:45;
    const type=result.full?'雙人合盤':'塔羅深讀';
    const accent='#87522e', ink='#302635', plum='#432c47';
    function rect(left,top,width,height,color) {
      x.fillStyle=color;
      x.fillRect(left,top,width,height);
    }
    function wrap(text,px,width,bold=false) {
      x.font=(bold?'bold ':'')+px+'px '+(bold?'serif':'sans-serif');
      const out=[];
      let line='';
      for(const ch of text) {
        if(ch==='\n') {if(line) out.push(line);line='';continue;}
        if(x.measureText(line+ch).width>width) {
          const move=/[，。、？！）」』：；]/.test(ch)||/[「『（]$/.test(line);
          const last=move?Array.from(line).pop():'';
          out.push(line.slice(0,line.length-last.length));
          line=last;
        }
        line+=ch;
      }
      if(line)out.push(line);
      return out;
    }
    const title=wrap(question,font,1000,true);
    const subtitle=wrap(ctx.label,24,1000);
    const heroHeight=184+subtitle.length*34+title.length*(font+13);
    function intro() {
      const shade=x.createLinearGradient(0,0,c.width,heroHeight);
      shade.addColorStop(0,'#251c34');shade.addColorStop(1,'#53344a');
      rect(0,0,c.width,heroHeight,shade);
      rect(0,heroHeight,c.width,5,'#cca16b');
      x.save();
      x.beginPath();x.rect(0,0,c.width,heroHeight);x.clip();
      x.strokeStyle='#e5bf842c';x.lineWidth=2;
      for(const radius of [126,160,229]){
        x.beginPath();x.arc(1112,76,radius,0,Math.PI*2);x.stroke();
      }
      x.restore();
      txt('M Y S T I C   D E C K     /     '+(result.demo?'示範報告 · ':'')+type,80,74,25,'#ebc991');
      txt(result.rows.length+' 章',1010,74,25,'#ebc991');
      let top=141;
      subtitle.forEach(line=>{txt(line,80,top,24,'#edcf9d');top+=34;});
      title.forEach(line=>{txt(line,80,top+font-20,font,'#fff8ea',true);top+=font+13;});
      top=heroHeight+38;
      result.draw.forEach((d,i)=>{
        const center=183+i*206;
        x.save();
        x.translate(center,top+104);
        if(d.reversed)x.rotate(Math.PI);
        rect(-65,-108,130,216,'#dfc9a8');
        if(images[i]) x.drawImage(images[i],-62,-105,124,210);
        else {x.textAlign='center';txt('✦',0,16,48,plum);}
        x.restore();
        x.save();x.textAlign='center';
        txt(d.pos.zh,center,top+249,23,accent);
        txt(Insight.read(d).label,center,top+286,24,ink,true);
        x.restore();
      });
    }

    // Measure once so page breaks, page numbers and on-page headings agree.
    // Break only between chapters. The last action and its source stay together.
    const firstTop=heroHeight+369, otherTop=138, bottom=1534;
    const blocks=result.rows.map((r,i)=>{
      const emphasis=i===0||i===result.rows.length-1;
      const head=wrap(r.title,35,890,true);
      const lines=wrap(r.body,31,emphasis?967:1020);
      const refs=wrap(r.basis,23,emphasis?945:990);
      return {i,head,lines,refs,emphasis,
        height:(emphasis?106:81)+head.length*46+lines.length*47+refs.length*33};
    });
    const sheets=[{end:firstTop,items:[]}];
    for(const block of blocks) {
      let sheet=sheets.at(-1);
      if(sheet.end+block.height>bottom) {
        sheet={end:otherTop,items:[]};sheets.push(sheet);
      }
      sheet.items.push(block);
      sheet.end+=block.height;
    }
    // Avoid a nearly empty final page when the preceding page can spare a chapter.
    let page=sheets.length-1;
    while(page>0) {
      const prev=sheets[page-1],last=sheets[page];
      if(prev.items.length>1 && last.end+prev.items.at(-1).height<prev.end) {
        const block=prev.items.pop();
        prev.end-=block.height;last.end+=block.height;
        last.items.unshift(block);
        // The receiving page can now have a chapter to spare as well.
        page=Math.min(page+1,sheets.length-1);
      } else page--;
    }
    function chapter(block) {
      const {i,head,lines,refs,emphasis,height}=block;
      const left=emphasis?111:82, top=y;
      if(emphasis){
        rect(79,y,1032,height-20,'#f1e6da');
        rect(79,y,6,height-20,'#ac7644');
      } else rect(80,y,1030,1,'#d6bfa5');
      y+=emphasis?57:47;
      txt(String(i+1).padStart(2,'0'),left,y,29,accent,true);
      head.forEach(t=>{txt(t,left+63,y,35,plum,true);y+=46;});
      y+=6;
      lines.forEach(t=>{txt(t,left,y,31,ink);y+=47;});
      rect(left,y-24,3,refs.length*33,'#bb8b56');
      refs.forEach(t=>{txt(t,left+17,y-1,23,accent);y+=33;});
      y=top+height;
    }
    sheets.forEach((sheet,i)=>{
      rect(0,0,c.width,c.height,'#fcf8f1');
      if(i===0) intro();
      else {
        txt('M Y S T I C   D E C K     /     '+(result.demo?'示範報告 · ':'')+type,80,82,25,accent);
        const first=sheet.items[0].i+1,through=sheet.items.at(-1).i+1;
        txt('第 '+(first===through?first:first+' – '+through)+' 章',924,82,24,plum);
      }
      y=i===0?firstTop:otherTop;
      sheet.items.forEach(chapter);
      rect(80,1563,1030,2,'#ccb698');
      txt('僅供自我探索，請以雙方實際意願為準。',80,1618,23,'#735c57');
      txt(String(i+1).padStart(2,'0')+'   /   '+String(sheets.length).padStart(2,'0'),974,1618,25,accent);
      const raw=atob(c.toDataURL('image/jpeg',.93).split(',')[1]);
      pages.push(Uint8Array.from(raw,ch=>ch.charCodeAt(0)));
    });
    var a=document.createElement('a');a.href=URL.createObjectURL(pack(pages));
    a.download='Mystic-Deck-'+(result.demo?'範例-':'')+type+'-'+result.rows.length+'章.pdf';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},60000);
  }
  return {create:create};
})();
