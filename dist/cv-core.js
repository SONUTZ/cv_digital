(function(root){
'use strict';
const SECTIONS={summary:'Resumen profesional y laboral',experience:'Experiencia laboral',education:'Formación académica',training:'Capacitación',software:'Ofimática',projects:'Portafolio de proyectos'};
const ARRAY_KEYS=['experience','education','training','software','projects'];
const clone=x=>JSON.parse(JSON.stringify(x));
const uid=()=>globalThis.crypto?.randomUUID?.()||'id-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const clean=s=>String(s??'').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\u00a0/g,' ');
function empty(){return {schemaVersion:1,profile:{nombre:'',titular:'',telefono:'',email:'',ubicacion:'',portfolio:'',linkedin:'',otrosEnlaces:'',photo:''},summary:'',experience:[],education:[],training:[],software:[],projects:[],customSections:[],settings:{accent:'#245b79',fontSize:9.2,showPhoto:false,sectionVisibility:{},sectionOrder:Object.keys(SECTIONS)}};}
function normalize(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||input.schemaVersion!==1||!input.profile||typeof input.profile!=='object')throw Error('El archivo no es un respaldo de CV Estudio compatible.');
 const d=empty(),str=(x,n=12000)=>typeof x==='string'?x.slice(0,n):'';
 for(const key of Object.keys(d.profile))d.profile[key]=str(input.profile[key],key==='photo'?2000000:1500);
 if(d.profile.photo&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d.profile.photo))throw Error('La fotografía del respaldo no es válida.');
 d.summary=str(input.summary);
 const fields=['empresa','cargo','rubro','ubicacion','inicio','fin','logros','titulo','institucion','nivel','descripcion','horas','certificadoUrl','tecnologias','url','subtitulo'];
 function entries(items){if(!Array.isArray(items)||items.length>100)throw Error('Cada sección admite hasta 100 registros.');return items.map(x=>{if(!x||typeof x!=='object')throw Error('Hay un registro inválido.');const out={id:uid(),included:x.included!==false,actual:!!x.actual};for(const k of fields)out[k]=str(x[k]);return out;});}
 for(const key of ARRAY_KEYS)d[key]=entries(input[key]||[]);
 if(!Array.isArray(input.customSections||[])||(input.customSections||[]).length>20)throw Error('Se admiten hasta 20 secciones adicionales.');
 d.customSections=(input.customSections||[]).map(s=>({id:uid(),title:str(s.title,120)||'Sección adicional',items:entries(s.items||[]),included:s.included!==false}));
 const conf=input.settings||{};
 if(/^#[0-9a-f]{6}$/i.test(conf.accent||''))d.settings.accent=conf.accent;
 d.settings.fontSize=Math.min(11,Math.max(8.5,Number(conf.fontSize)||9.2));
 d.settings.showPhoto=!!conf.showPhoto;
 for(const key of Object.keys(SECTIONS))d.settings.sectionVisibility[key]=conf.sectionVisibility?.[key]!==false;
 const order=Array.isArray(conf.sectionOrder)?conf.sectionOrder.filter(k=>Object.hasOwn(SECTIONS,k)):[];
 d.settings.sectionOrder=[...new Set([...order,...Object.keys(SECTIONS)])];
 return d;
}
function validate(d){const errors=[];if(!d.profile.nombre.trim())errors.push('Completa tu nombre para generar el PDF.');
 for(const key of ARRAY_KEYS)for(const r of d[key])if(r.included!==false&&r.inicio&&r.fin&&!r.actual&&r.fin<r.inicio)errors.push(`La fecha de fin es anterior al inicio en ${r.empresa||r.titulo||SECTIONS[key]}.`);
 for(const section of d.customSections)for(const r of section.items)if(r.included!==false&&r.inicio&&r.fin&&!r.actual&&r.fin<r.inicio)errors.push(`Revisa las fechas de ${r.titulo||section.title}.`);
 return errors;
}
function fmtDate(s){if(!s)return '';const parts=s.split('-');return parts.length===3?`${parts[2]}/${parts[1]}/${parts[0]}`:s;}
function dates(r){return [fmtDate(r.inicio),r.actual?'Actualidad':fmtDate(r.fin)].filter(Boolean).join(' - ');}
function safeURL(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function blocks(d){const result=[];function section(key,title,items){if(d.settings.sectionVisibility[key]===false||!items.length)return;result.push({type:'section',text:title});result.push(...items);}
 const makers={
 summary:()=>d.summary.trim()?[{type:'text',text:d.summary}]:[],
 experience:()=>d.experience.filter(r=>r.included!==false&&(r.empresa||r.cargo||r.logros)).flatMap(r=>[{type:'entry',text:[r.cargo,r.empresa].filter(Boolean).join(' - ')},{type:'meta',text:[dates(r),r.rubro,r.ubicacion].filter(Boolean).join(' / ')},...r.logros.split('\n').filter(x=>x.trim()).map(text=>({type:'bullet',text})),{type:'gap'}]),
 education:()=>d.education.filter(r=>r.included!==false&&(r.titulo||r.institucion)).flatMap(r=>[{type:'entry',text:r.titulo},{type:'meta',text:[r.institucion,r.nivel,dates(r)].filter(Boolean).join(' / ')},...(r.descripcion?[{type:'text',text:r.descripcion}]:[]),{type:'gap'}]),
 training:()=>courseBlocks(d.training),software:()=>courseBlocks(d.software),
 projects:()=>d.projects.filter(r=>r.included!==false&&(r.titulo||r.descripcion)).flatMap(r=>[{type:'entry',text:r.titulo},...(r.tecnologias?[{type:'meta',text:r.tecnologias}]:[]),...(r.descripcion?[{type:'text',text:r.descripcion}]:[]),...(r.url?[{type:'link',text:r.url,url:safeURL(r.url)}]:[]),{type:'gap'}])
 };
 for(const key of d.settings.sectionOrder)section(key,SECTIONS[key],makers[key]());
 for(const extra of d.customSections){if(extra.included===false)continue;const items=extra.items.filter(r=>r.included!==false&&(r.titulo||r.descripcion));if(!items.length)continue;result.push({type:'section',text:extra.title});for(const r of items)result.push({type:'entry',text:r.titulo},{type:'meta',text:[r.subtitulo,dates(r)].filter(Boolean).join(' / ')},...(r.descripcion?[{type:'text',text:r.descripcion}]:[]),{type:'gap'});}
 return result;
}
function courseBlocks(rows){return rows.filter(r=>r.included!==false&&(r.titulo||r.institucion)).flatMap(r=>[{type:'entry',text:r.titulo},{type:'meta',text:[r.institucion,r.horas?`${r.horas} horas`:null,dates(r)].filter(Boolean).join(' / ')},...(r.descripcion?[{type:'text',text:r.descripcion}]:[]),...(r.certificadoUrl?[{type:'link',text:r.certificadoUrl,url:safeURL(r.certificadoUrl)}]:[]),{type:'gap'}]);}
function makePdf(d,JsPDF,fonts){
 const pdf=new JsPDF({unit:'mm',format:'a4',compress:true});
 pdf.addFileToVFS('Vera.ttf',fonts.regular);pdf.addFileToVFS('VeraBd.ttf',fonts.bold);
 pdf.addFont('Vera.ttf','CVVera','normal');pdf.addFont('VeraBd.ttf','CVVera','bold');
 pdf.setFont('CVVera','normal');
 const pages=[[]],margin=18,width=174,bottom=277,point=.3527778,accent=d.settings.accent,base=d.settings.fontSize;
 let page=0,y=18,textWidth=width;
 const node=n=>pages[page].push(n);
 function next(){pdf.addPage();page++;pages.push([]);y=18;}
 function reserve(h){if(y+h>bottom)next();}
 function text(text,size=base,bold=false,color='#273342',indent=0,link='',keep=0){
  if(!text?.trim())return;
  pdf.setFont('CVVera',bold?'bold':'normal');pdf.setFontSize(size);
  const lines=pdf.splitTextToSize(clean(text),textWidth-indent);
  const leading=size*point*1.43;
  reserve(keep?Math.max(keep,leading):leading);
  for(const line of lines){reserve(leading);node({type:'text',text:line,x:margin+indent,y,size,bold,color,link});y+=leading;}
 }
 const photo=d.settings.showPhoto&&d.profile.photo;
 const headerWidth=photo?143:174;
 textWidth=headerWidth;
 pdf.setFont('CVVera','bold');pdf.setFontSize(21);
 const nameLines=pdf.splitTextToSize(clean(d.profile.nombre||'Tu nombre'),headerWidth);
 for(const line of nameLines){node({type:'text',text:line,x:margin,y,size:21,bold:true,color:'#172d43'});y+=9;}
 if(d.profile.titular)text(d.profile.titular,10.5,false,accent);
 y+=2;
 const contacts=[d.profile.telefono,d.profile.email,d.profile.ubicacion].filter(Boolean).join(' / ');
 text(contacts,8.2,false,'#526476');
 for(const link of [d.profile.portfolio,d.profile.linkedin])if(link)text(link,8.2,false,accent,0,safeURL(link));
 if(d.profile.otrosEnlaces)for(const s of d.profile.otrosEnlaces.split('\n'))text(s,8.2,false,accent,0,safeURL(s));
 if(photo){node({type:'image',data:d.profile.photo,x:166,y:18,w:26,h:34.6});y=Math.max(y,54.6);}
 textWidth=width;
 y+=5;node({type:'line',x:margin,y,w:width,color:accent});y+=5;
 for(const b of blocks(d)){
  if(b.type==='gap'){y+=2;continue;}
  if(b.type==='section'){reserve(17);y+=2;text(b.text.toUpperCase(),9.3,true,accent,0,'',14);y+=1.7;}
  else if(b.type==='entry')text(b.text,base+.25,true,'#172d43',0,'',13);
  else if(b.type==='meta'){text(b.text,8,false,'#637181');y+=.6;}
  else if(b.type==='bullet'){text('• '+b.text,base,false,'#273342',2);y+=1;}
  else if(b.type==='link'){text(b.text,8,false,accent,0,b.url);y+=.8;}
  else {text(b.text);y+=1.4;}
 }
 for(let i=0;i<pages.length;i++){
  pdf.setPage(i+1);
  for(const n of pages[i]){
   if(n.type==='text'){pdf.setFont('CVVera',n.bold?'bold':'normal');pdf.setFontSize(n.size);pdf.setTextColor(n.color);pdf.text(n.text,n.x,n.y+n.size*point);if(n.link)pdf.link(n.x,n.y,width,n.size*point*1.43,{url:n.link});}
   if(n.type==='line'){pdf.setDrawColor(n.color);pdf.setLineWidth(.45);pdf.line(n.x,n.y,n.x+n.w,n.y);}
   if(n.type==='image')pdf.addImage(n.data,n.x,n.y,n.w,n.h,undefined,'FAST');
  }
  pdf.setFont('CVVera','normal');pdf.setFontSize(7);pdf.setTextColor('#89939e');pdf.text(`${i+1} / ${pages.length}`,192,287,{align:'right'});
 }
 pdf.setProperties({title:'CV - '+(d.profile.nombre||'Currículum'),author:d.profile.nombre||'',subject:'Currículum vitae',creator:'CV Estudio'});
 return {pdf,pages};
}
root.CVCore={SECTIONS,ARRAY_KEYS,clone,uid,empty,normalize,validate,fmtDate,dates,safeURL,blocks,makePdf};
if(typeof module!=='undefined')module.exports=root.CVCore;
})(globalThis);
