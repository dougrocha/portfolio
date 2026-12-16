import{ze,le,et,xa}from"/reflow/viewer/main-zzqfzt3n.js";async function g(e,o,t,n){let r=[];for(let i of e.chunks)for(let[c,a]of await t(i.href)){let m=ze(c,e.pages[c-1]?.label);r.push(`<div class="pg" id="p${c}" data-page="${c}"><p class="pg-label"><span>Page ${et(m)}</span></p>${n?xa(a,n):a}</div>`)}let d=await fetch(le(o,"assets/viewer.css",e.version)).then((i)=>i.ok?i.text():"").catch(()=>""),s=et(e.title),p=r.join(`
`).replace(/(src|href)="\/(?!\/)/g,`$1="${location.origin}/`);return`<!doctype html>
<html lang="${et(e.lang)}" dir="${et(e.dir)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${s}</title>
<style>${d}</style>
</head>
<body>
<main id="content" class="reflow-transcript">
<h1>${s}</h1>
${p}
</main>
</body>
</html>
`}function y(e,o){l(new Blob([e],{type:"text/html"}),o)}function l(e,o){let t=URL.createObjectURL(e),n=document.createElement("a");n.href=t,n.download=o,document.body.append(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(t),1e4)}function L(e){let o=URL.createObjectURL(new Blob([e],{type:"text/html"})),t=document.createElement("iframe"),n=()=>{t.remove(),URL.revokeObjectURL(o)};t.setAttribute("aria-hidden","true"),t.tabIndex=-1,t.style.cssText="position:fixed;width:0;height:0;border:0;visibility:hidden",t.onload=()=>{try{let r=t.contentWindow;if(!r)throw Error("no frame window");r.addEventListener("afterprint",n,{once:!0}),r.focus(),r.print()}catch{n(),b(e)}},window.setTimeout(n,600000),t.src=o,document.body.append(t)}function b(e){let o=new Blob([e],{type:"text/html"}),t=URL.createObjectURL(o);if(!window.open(t,"_blank")){URL.revokeObjectURL(t),l(o,"transcript.html");return}window.setTimeout(()=>URL.revokeObjectURL(t),600000)}export{g as buildTranscriptFile,l as downloadBlob,y as downloadFile,L as printFile};
