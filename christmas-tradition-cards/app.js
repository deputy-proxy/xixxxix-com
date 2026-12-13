(() => {
  const $ = id => document.getElementById(id);
  const data = window.CHRISTMAS_PROMPTS;
  const config = {
    writing:{title:"Gânduri de păstrat",subtitle:"Întrebări pentru borcanul cu gânduri",count:data.writing.length,perPage:6,layout:"6 cartonașe pe o pagină A4 · portret",type:"WRITING PROMPT",footer:"Crăciunul trece. Noi rămânem.",items:data.writing.map((text,i)=>({number:i+1,title:"Un gând pentru familie",text}))},
    photo:{title:"Provocări foto",subtitle:"Adună oamenii, urmează scena și păstrează amintirea.",count:data.photos.length,perPage:4,layout:"4 cartonașe pe o pagină A4 · portret",type:"PROVOCARE FOTO",footer:"Din generație în generație, împreună.",items:data.photos.map(x=>({number:x.number,title:x.title,text:x.description}))},
    interview:{title:"Povești între noi",subtitle:"Interviuri în perechi · patru întrebări pentru fiecare conversație.",count:data.interviews.length,perPage:4,layout:"4 cartonașe pe o pagină A4 · portret",type:"INTERVIU DE FAMILIE",footer:"Crăciunul trece. Noi rămânem.",items:data.interviews.map((x,i)=>({number:i+1,title:x.pair,questions:x.questions}))}
  };
  let active = "writing";
  let toastTimer;
  const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function treeMark(){return '<svg class="tree-mark" viewBox="0 0 100 48" aria-hidden="true"><g fill="none" stroke="#bd914e" stroke-width="1.5"><path d="M50 2l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1zM23 15l1 3 3 1-3 2 1 3-2-2-3 2 1-3-3-2 3-1zM77 15l1 3 3 1-3 2 1 3-2-2-3 2 1-3-3-2 3-1z"/></g><g fill="#31523d"><path d="M50 12L40 25h6L34 38h32L54 25h6zM23 24l-8 10h5l-8 9h22l-8-9h5zM77 24l-8 10h5l-8 9h22l-8-9h5z"/></g><path d="M50 38v7M23 42v3M77 42v3" stroke="#a83c2e" stroke-width="2"/></svg>';}
  function cardMarkup(item,kind){
    const number=String(item.number).padStart(2,"0");
    let copy="";
    if(kind==="interview"){
      copy='<div class="card-copy">'+item.questions.map((q,i)=>'<p><b>'+escapeHtml(q.speaker.replace(" asks "," → "))+'</b><br>'+escapeHtml(q.text)+'</p>').join("")+'</div>';
    }else copy='<p class="card-copy">'+escapeHtml(item.text)+'</p>';
    return '<article class="prompt-card '+kind+'"><span class="card-number">'+number+'</span><div class="card-top">'+config[kind].type+'</div>'+treeMark()+'<h3 class="card-title">'+escapeHtml(item.title)+'</h3>'+copy+'<div class="card-footer">'+config[kind].footer+'</div></article>';
  }
  function render(){
    const c=config[active];
    $("deckCount").textContent=c.count+" cartonașe";
    $("deckInfo").innerHTML='<strong>'+c.count+' cartonașe</strong><p>'+escapeHtml(c.subtitle)+'</p>';
    $("layoutInfo").textContent=c.layout;
    $("previewTitle").textContent=c.title;
    $("previewSubtitle").textContent=c.subtitle;
    $("previewNote").textContent="PDF-ul va include toate cele "+c.count+" cartonașe, grupate câte "+c.perPage+" pe pagină.";
    $("cardsGrid").innerHTML=c.items.slice(0,6).map(item=>cardMarkup(item,active)).join("");
  }
  function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();}
  function wrap(ctx,text,maxWidth){
    const words=String(text).split(/\s+/);const lines=[];let line="";
    for(const word of words){const test=line?line+" "+word:word;if(line&&ctx.measureText(test).width>maxWidth){lines.push(line);line=word;}else line=test;}
    if(line)lines.push(line);return lines;
  }
  function drawWrapped(ctx,text,x,y,maxWidth,lineHeight,align="center"){
    ctx.textAlign=align;const lines=wrap(ctx,text,maxWidth);lines.forEach((line,i)=>ctx.fillText(line,x,y+i*lineHeight));return y+lines.length*lineHeight;
  }
  function drawTrees(ctx,cx,top,scale,kind){
    const green=kind==="photo"?"#31523d":"#35523d";ctx.save();ctx.translate(cx,top);ctx.scale(scale,scale);
    ctx.fillStyle="#bd914e";[[0,0],[ -66,17],[66,17]].forEach(([x,y],i)=>{ctx.beginPath();ctx.moveTo(x,y-8);ctx.lineTo(x+5,y+2);ctx.lineTo(x+16,y+3);ctx.lineTo(x+8,y+10);ctx.lineTo(x+10,y+20);ctx.lineTo(x,y+14);ctx.lineTo(x-10,y+20);ctx.lineTo(x-8,y+10);ctx.lineTo(x-16,y+3);ctx.lineTo(x-5,y+2);ctx.closePath();ctx.fill();});
    ctx.fillStyle=green;
    [[0,54,30,52],[-66,65,21,38],[66,65,21,38]].forEach(([x,y,w,h])=>{ctx.beginPath();ctx.moveTo(x,y-h/2);ctx.lineTo(x-w/2,y+h/5);ctx.lineTo(x-w/4,y+h/5);ctx.lineTo(x-w/2,y+h/2);ctx.lineTo(x+w/2,y+h/2);ctx.lineTo(x+w/4,y+h/5);ctx.lineTo(x+w/2,y+h/5);ctx.closePath();ctx.fill();});
    ctx.restore();
  }
  function drawCard(ctx,item,kind,x,y,w,h){
    const palette=kind==="writing"?{bg:"#fff9ed",line:"#a64d35",inner:"#d5ad70",ink:"#463b32",accent:"#31523d"}:kind==="photo"?{bg:"#f4f6ed",line:"#31523d",inner:"#b5c3a9",ink:"#3d4639",accent:"#a43f32"}:{bg:"#fbf0e8",line:"#9c3c2f",inner:"#d7a58f",ink:"#493a33",accent:"#31523d"};
    ctx.save();ctx.fillStyle=palette.bg;ctx.strokeStyle=palette.line;ctx.lineWidth=5;roundedRect(ctx,x,y,w,h,22);
    ctx.strokeStyle=palette.inner;ctx.lineWidth=2;ctx.strokeRect(x+17,y+17,w-34,h-34);
    ctx.strokeStyle=palette.line;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+36,y+55);ctx.lineTo(x+95,y+55);ctx.moveTo(x+w-95,y+55);ctx.lineTo(x+w-36,y+55);ctx.stroke();
    ctx.fillStyle=palette.line;ctx.font="bold 25px Arial";ctx.textAlign="center";ctx.fillText(kind==="writing"?"GÂNDURI DE PĂSTRAT":kind==="photo"?"PROVOCARE FOTO":"POVEȘTI ÎNTRE NOI",x+w/2,y+65);
    drawTrees(ctx,x+w/2,y+108,1.05,kind);
    ctx.fillStyle=palette.accent;ctx.font="bold "+(kind==="interview"?42:47)+"px Georgia";ctx.textAlign="center";
    let cursor=drawWrapped(ctx,item.title,x+w/2,y+210,w-100,kind==="interview"?48:55);
    ctx.strokeStyle=palette.inner;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+100,cursor+18);ctx.lineTo(x+w-100,cursor+18);ctx.stroke();
    ctx.fillStyle=palette.ink;
    if(kind==="interview"){
      let qy=cursor+68;ctx.textAlign="left";
      item.questions.forEach((q,i)=>{
        ctx.fillStyle=palette.line;ctx.font="bold 23px Arial";ctx.fillText(q.speaker.replace(" asks "," → "),x+58,qy);qy+=30;
        ctx.fillStyle=palette.ink;ctx.font="29px Georgia";qy=drawWrapped(ctx,q.text,x+58,qy,w-116,36,"left")+20;
      });
    }else{
      const text=kind==="writing"?item.text:item.text;
      const fontSize=kind==="writing"?47:39;ctx.font=fontSize+"px Georgia";ctx.textAlign="center";
      const lines=wrap(ctx,text,w-120);const lineHeight=kind==="writing"?61:50;
      let start=cursor+70;const available=h-330;const needed=lines.length*lineHeight;
      if(needed>available){ctx.font=(fontSize*(available/needed))+"px Georgia";}
      drawWrapped(ctx,text,x+w/2,start,w-120,lineHeight);
    }
    ctx.fillStyle=palette.line;ctx.font="bold 20px Arial";ctx.textAlign="center";ctx.fillText("CRĂCIUNUL TRECE. NOI RĂMÂNEM.",x+w/2,y+h-65);
    ctx.fillStyle=palette.accent;ctx.font="18px Georgia";ctx.fillText(String(item.number).padStart(2,"0"),x+w/2,y+h-35);
    ctx.restore();
  }
  function makePage(items,kind,startIndex){
    const canvas=document.createElement("canvas");canvas.width=2480;canvas.height=3508;const ctx=canvas.getContext("2d");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
    const cols=2,rows=kind==="writing"?3:2,marginX=110,marginY=105,gapX=55,gapY=kind==="writing"?48:65;
    const cardW=(canvas.width-2*marginX-gapX)/2,cardH=(canvas.height-2*marginY-gapY*(rows-1))/rows;
    items.forEach((item,i)=>{const col=i%cols,row=Math.floor(i/cols);drawCard(ctx,item,kind,marginX+col*(cardW+gapX),marginY+row*(cardH+gapY),cardW,cardH);});
    return canvas;
  }
  async function download(){
    const button=$("downloadPdf");const original=button.innerHTML;button.disabled=true;button.textContent="Se pregătește PDF-ul…";
    try{
      if(document.fonts?.ready)await document.fonts.ready;
      if(!window.jspdf?.jsPDF)throw new Error("Biblioteca PDF nu s-a încărcat. Verifică conexiunea la internet.");
      const c=config[active],pdf=new window.jspdf.jsPDF({orientation:"portrait",unit:"mm",format:"a4",compress:true});
      for(let i=0;i<c.items.length;i+=c.perPage){
        const page=makePage(c.items.slice(i,i+c.perPage),active,i);
        if(i>0)pdf.addPage("a4","portrait");
        pdf.addImage(page.toDataURL("image/jpeg",.96),"JPEG",0,0,210,297,undefined,"FAST");
      }
      const filename={writing:"cartonase-ganduri-de-pastrat.pdf",photo:"provocari-foto-craciun.pdf",interview:"interviuri-povesti-intre-noi.pdf"}[active];
      pdf.save(filename);showToast("PDF-ul cu "+c.count+" cartonașe a fost generat."); 
    }catch(error){console.error(error);showToast(error.message||"PDF-ul nu a putut fi generat.");}
    finally{button.disabled=false;button.innerHTML=original;}
  }
  function showToast(message){const toast=$("toast");toast.textContent=message;toast.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("visible"),3500);}
  $("category").addEventListener("change",e=>{active=e.target.value;render();});
  $("downloadPdf").addEventListener("click",download);
  render();
})();