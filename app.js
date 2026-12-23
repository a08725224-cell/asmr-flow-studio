const $ = id => document.getElementById(id);
let generatedText = "";
let toastTimer;
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function splitScenes(text){
  const matches=[...text.matchAll(/(?:^|\n)\s*(Scene\s+\d+)\s*/gi)];
  if(!matches.length)return [{title:"Generated Prompt",body:text}];
  return matches.map((m,i)=>({title:m[1],body:text.slice(m.index+m[0].length, matches[i+1]?.index ?? text.length).trim()}));
}
function render(text){
  generatedText=text;
  const target=$("results");target.innerHTML="";
  splitScenes(text).forEach(scene=>{
    const card=document.createElement("article");card.className="scene";
    const head=document.createElement("div");head.className="scene-head";
    const title=document.createElement("strong");title.textContent=scene.title;
    const copy=document.createElement("button");copy.className="scene-copy";copy.textContent="Copy Scene";
    copy.addEventListener("click",()=>copyText(`${scene.title}\n${scene.body}`));
    head.append(title,copy);
    const body=document.createElement("div");body.className="scene-body";body.textContent=scene.body;
    card.append(head,body);target.append(card);
  });
  $("copyAll").disabled=false;$("download").disabled=false;
  $("status").textContent=`${splitScenes(text).length} scenes generated successfully.`;
}
async function generate(overrideMode){
  const title=$("storyTitle").value.trim();
  if(!title){toast("ခေါင်းစဉ်ကို အရင်ရေးပေးပါ။");$("storyTitle").focus();return}
  const btn=$("generateBtn");btn.disabled=true;btn.textContent="Generating… ခဏစောင့်ပါ";
  $("status").textContent="AI က Scene များ ဖန်တီးနေပါတယ်…";
  try{
    const r=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      title,style:$("style").value,mode:overrideMode||$("mode").value,ratio:$("ratio").value,
      sceneCount:Number($("sceneCount").value),seconds:Number($("seconds").value),extra:$("extra").value
    })});
    const data=await r.json();if(!r.ok)throw new Error(data.error||"Generation failed");
    render(data.output);$("results").scrollIntoView({behavior:"smooth",block:"start"});
  }catch(e){$("status").textContent="Prompt မထုတ်နိုင်ပါ။";toast(e.message)}
  finally{btn.disabled=false;btn.innerHTML="<span>✦</span> Generate Scene Prompts"}
}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast("Copied to clipboard!")}catch{toast("Copy မရပါ။ Browser permission စစ်ပါ။")}}
$("generateBtn").addEventListener("click",()=>generate());
$("copyAll").addEventListener("click",()=>copyText(generatedText));
$("download").addEventListener("click",()=>{const blob=new Blob([generatedText],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ai-animation-scenes.txt";a.click();URL.revokeObjectURL(a.href)});
$("settingsOpen").addEventListener("click",()=>$("settingsModal").hidden=false);
$("settingsClose").addEventListener("click",()=>$("settingsModal").hidden=true);
$("settingsModal").addEventListener("click",e=>{if(e.target===$("settingsModal"))$("settingsModal").hidden=true});
$("defaultStyle").addEventListener("change",e=>$("style").value=e.target.value);
$("defaultScenes").addEventListener("change",e=>$("sceneCount").value=e.target.value);
$("defaultRatio").addEventListener("change",e=>$("ratio").value=e.target.value);
$("imagePromptBtn").addEventListener("click",()=>{if(!$("storyTitle").value.trim())return toast("Title အရင်ရေးပါ။");$("mode").value="animation";$("extra").value=($("extra").value+" Create a detailed still-image generation prompt for the main scene, composition, lighting and character design.").trim();toast("Image အတွက် prompt အဖြစ်ပြောင်းထားပါတယ်။ Generate ကိုနှိပ်ပါ။");$("generateBtn").scrollIntoView({behavior:"smooth"})});
$("animationBtn").addEventListener("click",()=>{$("mode").value="animation";toast("Animation Story mode ရွေးပြီးပါပြီ။");$("mode").scrollIntoView({behavior:"smooth",block:"center"})});
$("asmrBtn").addEventListener("click",()=>{$("mode").value="asmr";toast("ASMR mode ရွေးပြီးပါပြီ။");$("mode").scrollIntoView({behavior:"smooth",block:"center"})});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));