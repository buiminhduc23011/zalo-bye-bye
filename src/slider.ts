
export class UnstableSlider extends Error {}
// Sample the two possible thumb positions and the track around them.
function locate(data:number[],w:number,h:number){
  function pixel(x:number,y:number){
    const i=4*(Math.round(y)*w+Math.round(x))
    const r=data[i],g=data[i+1],b=data[i+2]
    if(Math.min(r,g,b)>246) return "white"
    if(b>180 && b-r>75 && b-g>45) return "blue"
    if(r>=110 && r<=215 && Math.max(r,g,b)-Math.min(r,g,b)<20) return "grey"
    return ""
  }
  const hits:{x:number,y:number,checked:boolean}[]=[]
  for(let y=11;y<h-11;y++) for(let x=18;x<w-18;x++){
    const track=pixel(x,y)
    if(track!=="grey" && track!=="blue") continue
    const checked=track==="blue", side=checked?1:-1
    if(![-10,0,10].every(dx=>[-6,6].every(dy=>pixel(x+dx,y+dy)===track))) continue
    if(![-3,0,3].every(dx=>[-2,0,2].every(dy=>
      pixel(x+side*7+dx,y+dy)==="white" && pixel(x-side*7+dx,y+dy)===track))) continue
    if(![-15,15].every(dx=>pixel(x+dx,y)===track)) continue
    if([-11,11].some(dy=>pixel(x,y+dy)===track)) continue
    hits.push({x,y,checked})
  }
  const first=hits[0]
  if(!first || hits.some(p=>p.checked!==first.checked || Math.abs(p.x-first.x)>4 || Math.abs(p.y-first.y)>4))
    throw new UnstableSlider("Không thấy rõ công tắc. Đặt thu phóng Zalo về 100% và kiểm tra lại.")
  return hits[Math.floor(hits.length/2)]
}

let lastCapture=-Infinity
export async function readSlider(dialog:HTMLElement,caption:HTMLElement){
  await new Promise(resolve=>setTimeout(resolve,Math.max(0,620-(performance.now()-lastCapture))))
  if(document.hidden || !dialog.isConnected) throw Error("Hộp thoại đã đổi.")
  const moving=()=>new UnstableSlider("Hộp thoại chưa ổn định. Đã dừng trước khi xác nhận.")
  if(!dialog.contains(caption)) throw moving()
  const d=dialog.getBoundingClientRect(), c=caption.getBoundingClientRect()
  const stable=()=>{
    const now=dialog.getBoundingClientRect(), current=caption.getBoundingClientRect()
    return dialog.isConnected && dialog.contains(caption) && !document.hidden &&
      Math.abs(now.right-d.right)<=1 && Math.abs(now.top-d.top)<=1 &&
      Math.abs(current.top-c.top)<=1 && Math.abs(current.left-c.left)<=1
  }
  await new Promise(resolve=>setTimeout(resolve,150))
  if(!stable()) throw moving()
  const area={x:Math.round(d.right)-112,y:Math.round(c.top+c.height/2)-20,
    w:112,h:60,vw:innerWidth,vh:innerHeight}
  if(area.x<c.left || area.y<d.top || area.y+area.h>d.bottom) throw Error("Vị trí công tắc không rõ.")
  lastCapture=performance.now()
  const data=await chrome.runtime.sendMessage({type:"switch",area}).catch(()=>null)
  if(!data || data.length!==area.w*area.h*4) throw Error("Không đọc được hình công tắc. Bấm lại biểu tượng tiện ích trên tab Zalo.")
  if(!stable() || innerWidth!==area.vw || innerHeight!==area.vh) throw moving()
  const hit=locate(data,area.w,area.h)
  const x=area.x+hit.x,y=area.y+hit.y

  // The painted slider may be an SVG, a pseudo-element or pointer-events:none.
  // Only accept a hit inside the dedicated silent-leave option, never its footer.
  const box=document.elementFromPoint(x,y)
  if(!box || !dialog.contains(box)) throw Error("Có lớp khác che công tắc. Kiểm tra lại hộp thoại.")
  const description="Chỉ trưởng/phó nhóm biết bạn rời nhóm"
  const compact=(s:string)=>s.normalize("NFC").replace(/\s+/g,"").replace(/\.$/,"")
  const expected=compact(caption.innerText+description)
  let row:HTMLElement|null=caption
  while(row && row!==dialog){
    const r=row.getBoundingClientRect()
    if(row.contains(box) && compact(row.innerText)===expected &&
       r.height<=120 && x>=r.left && x<=r.right && y>=r.top && y<=r.bottom) break
    row=row.parentElement
  }
  const rect=box.getBoundingClientRect()
  if(!row || row===dialog || box.closest('a,button[type="submit"],[disabled],[aria-disabled="true"]') ||
     box.closest("button,[role=button]")?.contains(dialog))
    throw Error("Không xác minh được vùng bấm im lặng ("+box.localName+" "+Math.round(rect.width)+"×"+Math.round(rect.height)+").")
  const activate=()=>{
    if(!stable() || document.elementFromPoint(x,y)!==box || !row.contains(box) || compact(row.innerText)!==expected)
      throw Error("Vùng bấm đã đổi trước khi bật im lặng.")
    box.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,composed:true,
      view:window,clientX:x,clientY:y,detail:1}))
  }
  return {box,checked:hit.checked,activate}
}
