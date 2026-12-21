chrome.action.onClicked.addListener(async tab => {
  if (!tab.url?.startsWith("https://chat.zalo.me/")) {
    await chrome.tabs.create({url:"https://chat.zalo.me/"})
    return
  }
  await chrome.scripting.executeScript({target:{tabId:tab.id}, files:["panel.js"]})
})

// activeTab is granted by the toolbar click. Never return the tab image.
async function sampleSwitch(tab, area) {
  const {x,y,w,h,vw,vh}=area
  if(![x,y,w,h,vw,vh].every(Number.isFinite) || w<26 || h<12 || w>220 || h>90 ||
     x<0 || y<0 || x+w>vw || y+h>vh) return null
  const active=async()=> (await chrome.tabs.query({active:true,windowId:tab.windowId}))[0]?.id===tab.id
  if(!await active()) return null
  const data=await chrome.tabs.captureVisibleTab(tab.windowId,{format:"png"})
  if(!await active()) return null
  const bitmap=await createImageBitmap(await (await fetch(data)).blob())
  try {
    const sx=bitmap.width/vw, sy=bitmap.height/vh
    if(Math.abs(sx/sy-1)>.03) return null
    const ctx=new OffscreenCanvas(w,h).getContext("2d")
    ctx.drawImage(bitmap,x*sx,y*sy,w*sx,h*sy,0,0,w,h)
    return Array.from(ctx.getImageData(0,0,w,h).data)
  } finally {bitmap.close()}
}
chrome.runtime.onMessage.addListener((message,sender,respond)=>{
  if(message.type!=="switch" || sender.frameId!==0 || !sender.tab?.url?.startsWith("https://chat.zalo.me/")) return
  sampleSwitch(sender.tab,message.area).then(respond,()=>respond(null))
  return true
})
