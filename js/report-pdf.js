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
    function page() {
      x.fillStyle='#faf6ee';x.fillRect(0,0,c.width,c.height);
      txt('M Y S T I C   D E C K     /     '+(result.demo?'示範報告':result.full?'雙人關係報告':'關係牌陣'),84,88,24,'#855934');
      txt(String(pages.length+1).padStart(2,'0'),1052,88,26,'#855934');
      x.fillStyle='#ba9b70';x.fillRect(84,118,1022,2);x.fillRect(84,1560,1022,2);
      txt('僅供自我探索，請以雙方實際意願為準。',84,1610,22,'#715f66');
      y=195;
    }
    function flush() {
      var raw=atob(c.toDataURL('image/jpeg',.93).split(',')[1]);
      pages.push(Uint8Array.from(raw,function(ch){return ch.charCodeAt(0);}));
    }
    function wrap(s,px,bold=false) {
      x.font=(bold?'bold ':'')+px+'px '+(bold?'serif':'sans-serif');
      var out=[],line='';
      Array.from(s).forEach(function(ch){
        if(ch==='\n'||x.measureText(line+ch).width>1000) {
          const keep=/[，。、？！）」』]/.test(ch)||/[「『（]$/.test(line);
          const last=keep&&ch!=='\n'?Array.from(line).pop()||'':'';
          out.push(line.slice(0,line.length-last.length));
          line=last;
        }
        if(ch!=='\n')line+=ch;
      });
      if(line)out.push(line);
      return out;
    }
    page();
    const ctx=result.context || Insight.context(result.stage,result.input);
    const question=ctx.question.replace(/\s+/g,' ').trim();
    const font=question.length>45?33:42;
    txt(ctx.label,84,167,24,'#855934');
    y=226;
    wrap(question,font,true).forEach(line=>{
      txt(line,84,y,font,'#352338',true);
      y+=font+10;
    });
    const top=y;
    result.draw.forEach(function(d,i){
      var left=92+i*206;
      x.save();x.translate(left+80,top+122);if(d.reversed)x.rotate(Math.PI);
      if(images[i])x.drawImage(images[i],-72,-120,144,240);
      x.restore();txt(d.pos.zh,left,top+278,23,'#755235');txt(Insight.read(d).label,left,top+315,23,'#382536');
    });
    y=top+394;
    result.rows.forEach(function(r,i){
      var lines=wrap(r.body,30), refs=wrap(r.basis,23);
      if(y+52+lines.length*46+(refs.length-1)*34>1520){flush();page();}
      txt(String(i+1).padStart(2,'0')+'   '+r.title,84,y,35,'#532e4b',true);y+=52;
      lines.forEach(function(t){txt(t,84,y,30,'#312835');y+=46;});
      refs.forEach(function(t){txt(t,84,y,23,'#825935');y+=34;});
      y+=45;
    });
    flush();
    var a=document.createElement('a');a.href=URL.createObjectURL(pack(pages));
    a.download='Mystic-Deck-'+(result.demo?'雙人關係範例':'我的關係解讀')+'.pdf';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},60000);
  }
  return {create:create};
})();
