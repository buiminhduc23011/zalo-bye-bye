import {readSlider,UnstableSlider} from "./slider"
export const sleep = (ms:number) => new Promise(resolve => setTimeout(resolve,ms))
const clean = (s:string) => s.normalize("NFC").replace(/\s+/g," ").trim()
export const lower = (s:string) => clean(s).toLocaleLowerCase("vi")
const visible = (e:HTMLElement) => !!e.getClientRects().length && getComputedStyle(e).visibility==="visible"
const find = (root:ParentNode,selector:string) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(visible)
const label = (e:HTMLElement) => clean(e.innerText || e.getAttribute("aria-label") || e.title || "")
const menus = '[aria-haspopup="menu"],[aria-label*="Tùy chọn"],[title*="Tùy chọn"],[title="Thêm"],[class*="more" i],[class*="ellipsis" i],[data-id*="more" i],[class*="three-dot" i],[class*="icon-option" i],[data-id*="option" i]'
const cards = '[data-group-id],.group-item,.group-list-item,.group-card,.contact-group-item,[class*="group-item-container"]'
const names = '[data-group-name],.group-name,.group-item-name,.group-title,[class*="group-name"],[class*="groupName"]'
const dialogs = '[role="dialog"],[aria-modal="true"],.z-modal,.z-modal-dialog,.modal-dialog,.z-dialog'
function inner(list:HTMLElement[]){
  return list.filter(e=>!list.some(other=>other!==e && e.contains(other)))
}
function rows(root:ParentNode){
  const result = new Map<HTMLElement,string>()
  const excluded=dialogs+', [contenteditable="true"],.chat-message,[data-message-id],script,style'
  for(const row of find(root,cards)){
    if(row.offsetHeight>150 || row.closest(excluded)) continue
    const name = row.querySelector<HTMLElement>(names)
    if(name && label(name)) result.set(row,label(name))
  }
  // Zalo may mount the menu only on hover. Read the line above the member
  // count independently of menu classes, avatar initials and category tags.
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  const count=/\d[\d.,]*\s*thành viên/i
  for(let text=walker.nextNode();text;text=walker.nextNode()){
    if(!/thành|viên/i.test(text.nodeValue??"")) continue
    const anchor=text.parentElement
    if(!anchor || !visible(anchor) || anchor.closest(excluded)) continue
    let title="", row:HTMLElement|null=null
    for(let p:HTMLElement|null=anchor;p && p!==root;p=p.parentElement){
      if(p.offsetHeight>150) break
      const raw=p.innerText?.normalize("NFC")??""
      const index=raw.search(count)
      if(index<0) continue
      if((raw.match(/thành viên/gi)?.length??0)>1) break
      if(!title) title=clean(raw.slice(0,index).trim().split(/\r?\n/).at(-1)??"")
      if(!title) continue
      row=p
      if(p.matches(cards) || p.offsetHeight>=56) break
    }
    if(row && !result.has(row)) result.set(row,title)
  }
  const nested=new Set<HTMLElement>()
  for(const el of result.keys())
    for(let p=el.parentElement;p && p!==root;p=p.parentElement) nested.add(p)
  return [...result].filter(([el])=>!nested.has(el)).map(([el,name])=>({el,name}))
}
function scroller(first:HTMLElement,last:HTMLElement){
  for(let p=first.parentElement;p;p=p.parentElement)
    if(/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight>p.clientHeight) return p
  let parent=first.parentElement!
  while(!parent.contains(last) && parent.parentElement) parent=parent.parentElement
  return parent
}
export async function scan(check:()=>void,progress:(size:number)=>void){
  const initial=rows(document)
  const first=initial[0]
  if(!first) throw Error("Chưa nhận diện được nhóm. Mở Danh bạ → Danh sách nhóm và cộng đồng trên Zalo Web tiếng Việt rồi quét lại.")
  const root=scroller(first.el,initial.at(-1)!.el)
  const original=root.scrollTop
  const positions=new Map<string,number>()
  try{
    root.scrollTop=0
    for(let i=0;i<500;i++){
      await sleep(200)
      check()
      if(!root.isConnected || !root.clientHeight) throw Error("Danh sách đã thay đổi. Hãy quét lại.")
      for(const {el,name} of rows(root)){
        const pos=el.getBoundingClientRect().top-root.getBoundingClientRect().top+root.scrollTop
        const prev=positions.get(name)
        positions.set(name,prev!==undefined && Math.abs(pos-prev)>5 ? NaN : pos)
      }
      progress(positions.size)
      if(root.scrollTop+root.clientHeight>=root.scrollHeight-1) return {root,positions}
      root.scrollTop+=Math.max(1,Math.floor(root.clientHeight*.8))
    }
    throw Error("Danh sách quá dài, chưa quét xong.")
  } finally {root.scrollTop=original}
}
export type Groups=Awaited<ReturnType<typeof scan>>
function one<T>(items:T[],reason:string):T{
  if(items.length!==1) throw Error(reason)
  return items[0]
}
const leaveText = /^rời (?:khỏi )?(?:nhóm|cộng đồng)(?: và xóa trò chuyện)?$/i
export class SkipItem extends Error {}
function actions(root:ParentNode){
  const selector = root===document ?
    '[role="menuitem"],[role="menu"] *,[class*="popover" i] *,[class*="menu" i] *,[class*="menu-item"],[class*="dropdown" i] *' :
    'button,[role="button"],.z-btn,div,span'
  return inner(find(root,selector).filter(e=>leaveText.test(label(e)) &&
    (root===document || !/và xóa trò chuyện/i.test(label(e)))))
}
async function waitFor<T>(probe:()=>T|undefined,check:()=>void,message:string,attempts=30){
  for(let i=0;i<attempts;i++){
    await sleep(100)
    check()
    const value=probe()
    if(value) return value
  }
  throw Error(message)
}
// The text column can be a sibling of the menu. Stay within a single row.
function fullRow(column:HTMLElement,root:HTMLElement){
  let row=column
  while(row.parentElement && row.parentElement!==root && !row.matches(cards)){
    const parent=row.parentElement
    if(parent.offsetHeight>150 || (parent.innerText.match(/thành viên/gi)?.length??0)!==1) break
    row=parent
  }
  return row
}
function menuButton(row:HTMLElement){
  const dots=/^(?:\.{3}|…|⋯|•••)$/
  const candidates=find(row,menus+',button,[role="button"],i,span,div,svg')
  const buttons=new Set<HTMLElement>()
  for(const el of candidates){
    const text=clean(el.textContent??"")
    const hint=el.getAttribute("aria-label") || el.getAttribute("title") || ""
    // Ignore truncation styles on group names and unrelated controls.
    if(text && !dots.test(text) && !/^(tùy chọn|thêm tùy chọn)$/i.test(text)) continue
    const circles=el.matches("svg") && el.querySelectorAll("circle").length===3
    if(!el.matches(menus) && !dots.test(text) && !dots.test(hint) && !circles && !/^(more options|thêm tùy chọn)$/i.test(hint)) continue
    const button=el.closest<HTMLElement>('button,[role="button"],[aria-haspopup="menu"],.z-btn') ?? el
    if(button===row || !row.contains(button) || button.matches(':disabled,[aria-disabled="true"]') || typeof button.click!=="function") continue
    buttons.add(button)
  }
  const choices=inner([...buttons])
  return choices.length===1 ? choices[0] : undefined
}
const genericTitle="Rời nhóm và xóa trò chuyện"
const genericBody="Bạn sẽ không thể xem lại tin nhắn trong nhóm này sau khi rời nhóm."
const communityTitle=/^Rời (?:khỏi )?cộng đồng(?: và xóa trò chuyện)?$/i
const communityBody=/Bạn sẽ không thể xem lại tin nhắn trong cộng đồng này sau khi rời (?:cộng đồng|nhóm)\.?/i
function openDialogs(){
  const found=find(document,dialogs)
  // Some Zalo builds render plain divs instead of an accessible dialog.
  for(const heading of inner(find(document,"div,span,h2,h3,strong").filter(e=>
    e.childElementCount<3 && (clean(e.textContent??"")===genericTitle || communityTitle.test(clean(e.textContent??"")))))){
    for(let p=heading.parentElement;p && p!==document.body;p=p.parentElement){
      if(p.offsetWidth>800 || p.offsetHeight>650) break
      if((label(p).includes(genericBody) || communityBody.test(label(p))) && actions(p).length && label(p).includes("Hủy")){
        found.push(p)
        break
      }
    }
  }
  return inner([...new Set(found)])
}
function switchState(box:HTMLElement):boolean|undefined{
  if(box instanceof HTMLInputElement) return box.indeterminate?undefined:box.checked
  const state=box.getAttribute("aria-checked")??box.getAttribute("data-state")
  if(state==="true" || state==="checked" || state==="on") return true
  if(state==="false" || state==="unchecked" || state==="off") return false
  // For a custom slider require both the thumb position and track colour.
  const rect=box.getBoundingClientRect()
  const rgb=getComputedStyle(box).backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
  if(!rgb || rect.width<24 || rect.width>65 || rect.height>36 || rect.width<1.4*rect.height) return
  const [,r,g,b]=rgb.map(Number)
  const thumbs=find(box,"*").filter(e=>{
    const t=e.getBoundingClientRect()
    return t.width>=8 && t.width<=rect.height && Math.abs(t.height-t.width)<2
  })
  const centers=thumbs.map(e=>{
    const t=e.getBoundingClientRect()
    return (t.left+t.width/2-rect.left)/rect.width
  })
  for(const pseudo of ["::before","::after"]){
    const style=getComputedStyle(box,pseudo)
    const width=parseFloat(style.width)
    if(style.content==="none" || style.position!=="absolute" || !(width>=8 && width<=rect.height) ||
       Math.abs(parseFloat(style.height)-width)>2 || getComputedStyle(box).position==="static") continue
    const left=parseFloat(style.left)
    const shift=style.transform==="none"?0:new DOMMatrix(style.transform).m41
    centers.push((left+shift+width/2)/rect.width)
  }
  if(centers.length!==1) return
  const center=centers[0]
  if(center>.6 && center<1 && b>r+60 && b>g+35) return true
  if(center>0 && center<.4 && Math.max(r,g,b)-Math.min(r,g,b)<28) return false
}
async function verify(dialog:HTMLElement,name:string,tracked:boolean,community:boolean){
  const body=clean(dialog.innerText)
  const exact=find(dialog,"b,strong,span,div,h3").some(e=>label(e)===name)
  const communityDialog=community && tracked && /^Rời (?:khỏi )?cộng đồng/i.test(body) &&
    communityBody.test(body) && body.includes("Hủy") && actions(dialog).some(e=>communityTitle.test(label(e)))
  const generic=communityDialog || (tracked && body.startsWith(genericTitle) && body.includes(genericBody) &&
    body.includes("Chỉ trưởng/phó nhóm biết bạn rời nhóm") && body.includes("Hủy"))
  if(!generic && !exact && !['"'+name+'"','“'+name+'”'].some(n=>body.includes(n)))
    throw Error("Không xác minh được tên nhóm trong hộp thoại.")
  if(/trưởng nhóm|trưởng cộng đồng|chuyển quyền|giải tán/i.test(body)) throw Error("Cần kiểm tra quyền trưởng nhóm.")
  // Zalo Help specifies silent departure by default for communities only.
  // Require matching menu, title, warning and confirmation, never infer from size.
  if(communityDialog && !/im lặng/i.test(body) &&
     !dialog.querySelector('input,[role="switch"],[role="checkbox"],[class*="switch" i],[class*="toggle" i]'))
    return {box:dialog,checked:true}
  const caption=one(inner(find(dialog,"label,span,div,p").filter(e=>
    /^(rời (khỏi )?(nhóm|cộng đồng) )?(trong )?im lặng$/i.test(label(e)))),"Không xác minh được chế độ im lặng.")
  for(let p:HTMLElement|null=caption;p;p=p.parentElement){
    const boxes=Array.from(p.querySelectorAll<HTMLElement>('input[type="checkbox"],[role="checkbox"],[role="switch"]'))
    if(p instanceof HTMLLabelElement && p.control && !boxes.includes(p.control)) boxes.push(p.control)
    if(!boxes.length){
      boxes.push(...find(p,"div,span,button,i").filter(e=>!e.textContent?.trim() && switchState(e)!==undefined))
    }
    if(!boxes.length && p===dialog) break
    if(!boxes.length) continue
    const box=one(inner(boxes),"Có nhiều tùy chọn, không thể xác định ô im lặng.")
    const checked=switchState(box)
    if(checked===undefined) throw Error("Không xác định được trạng thái công tắc im lặng.")
    return {box,checked}
  }
  if(generic) return readSlider(dialog,caption)
  throw Error("Không đọc được trạng thái ô im lặng.")
}
// Retry only the observation. Never replay a toggle or a leave click.
async function readStable(dialog:HTMLElement,name:string,tracked:()=>boolean,check:()=>void,report:(msg:string)=>void,community=false){
  for(let attempt=1;;attempt++){
    check()
    if(one(openDialogs(),"Hộp thoại đã đổi.")!==dialog) throw Error("Hộp thoại đã đổi.")
    try{
      const state=await verify(dialog,name,tracked(),community)
      check()
      if(one(openDialogs(),"Hộp thoại đã đổi.")!==dialog || !dialog.contains(state.box))
        throw Error("Hộp thoại đã đổi.")
      return state
    }catch(error){
      if(!(error instanceof UnstableSlider) || attempt>=5) throw error
      check()
      report("Đang chờ công tắc ổn định để đọc lại ("+(attempt+1)+"/5).")
      await sleep(200)
    }
  }
}
export async function inspectSwitch(){
  const dialog=one(openDialogs(),"Hãy mở đúng một hộp thoại Rời nhóm trên Zalo.")
  const state=await readStable(dialog,"__inspect_only__",()=>true,()=>{},()=>{})
  return state.checked?"Công tắc im lặng đang BẬT. Chưa rời nhóm.":"Công tắc im lặng đang TẮT. Chưa rời nhóm."
}
export async function leave(groups:Groups,name:string,check:()=>void,report:(message:string)=>void){
  let interrupted=false
  const interrupt=(event:Event)=>{if(event.isTrusted) interrupted=true}
  const guard=()=>{
    check()
    if(interrupted) throw Error("Có thao tác khác trên Zalo. Đã dừng để tránh rời nhầm nhóm.")
  }
  const watch=()=>{
    document.addEventListener("pointerdown",interrupt,true)
    document.addEventListener("keydown",interrupt,true)
  }
  try{
    await leaveRow(groups,name,guard,report,watch)
  }finally{
    document.removeEventListener("pointerdown",interrupt,true)
    document.removeEventListener("keydown",interrupt,true)
  }
}
async function leaveRow(groups:Groups,name:string,check:()=>void,report:(message:string)=>void,watch:()=>void){
  const {root,positions}=groups
  const pos=positions.get(name)
  if(!root.isConnected || pos===undefined || !Number.isFinite(pos) || openDialogs().length || actions(document).length)
    throw Error("Hãy đóng menu hoặc hộp thoại đang mở rồi quét lại.")
  root.scrollTop=Math.max(0,pos-root.clientHeight/2)
  await sleep(350)
  check()
  const target=()=>fullRow(one(rows(root).filter(r=>r.name===name),"Không tìm thấy duy nhất một nhóm khớp.").el,root)
  const row=target()
  for(const type of ["mouseover","mouseenter","mousemove"])
    row.dispatchEvent(new MouseEvent(type,{bubbles:type!=="mouseenter"}))
  await sleep(120)
  check()
  if(target()!==row) throw Error("Danh sách đã đổi. Hãy quét lại.")
  const menu=menuButton(row)
  if(menu){
    watch()
    menu.click()
  }
  else report("Trong 30 giây, bấm dấu ⋯ bên phải nhóm “"+name+"” trên Zalo. Tiện ích sẽ tiếp tục tự động.")
  const action=await waitFor(()=>actions(document)[0],check,"MenuTimeout",menu?35:300).catch(async error=>{
    if(error.message!=="MenuTimeout") throw error
    check()
    if(openDialogs().length || target()!==row) throw Error("Giao diện đã đổi.")
    const popups=()=>find(document,'[role="menu"],[role="menuitem"],[class*="popover" i],[class*="context-menu" i]')
    if(popups().length || menu?.getAttribute("aria-expanded")==="true"){
      document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true}))
      await sleep(300)
      check()
      if(menu && row.contains(menu) && menu.getAttribute("aria-expanded")==="true" && !openDialogs().length)
        menu.click()
      await sleep(250)
    }
    check()
    if(popups().length || openDialogs().length || actions(document).length || menu?.getAttribute("aria-expanded")==="true")
      throw Error("Không đóng được menu. Đã dừng để tránh chọn nhầm.")
    throw new SkipItem("Không thấy mục rời nhóm hoặc cộng đồng")
  })
  if(one(actions(document),"Menu không rõ ràng.")!==action || target()!==row || openDialogs().length)
    throw Error("Giao diện đã đổi.")
  const community=communityTitle.test(label(action))
  action.click()
  report("Đang kiểm tra hộp thoại của “"+name+"”.")
  const dialog=await waitFor(()=>openDialogs()[0],check,"Không nhận diện được hộp thoại rời nhóm.")
  await sleep(250)
  check()
  const tracked=()=>!!menu && target()===row && row.contains(menu)
  if(one(openDialogs(),"Hộp thoại đã đổi.")!==dialog) throw Error("Hộp thoại đã đổi.")
  const state=await readStable(dialog,name,tracked,check,report,community)
  check()
  if(target()!==row || !dialog.contains(state.box)) throw Error("Giao diện đã đổi.")
  if(!state.checked){
    report("Đang bật im lặng cho “"+name+"”.")
    if("activate" in state) state.activate()
    else state.box.click()
  }
  await sleep(350)
  check()
  if(!(await readStable(dialog,name,tracked,check,report,community)).checked)
    throw Error("Chưa bật được chế độ im lặng.")
  check()
  if(target()!==row || one(openDialogs(),"Hộp thoại đã đổi.")!==dialog) throw Error("Giao diện đã đổi.")
  const text=one(actions(dialog),"Không xác định được nút xác nhận.")
  const confirm=text.closest<HTMLElement>('button,[role="button"],.z-btn') ?? text
  if(!confirm || confirm.matches(':disabled,[aria-disabled="true"]')) throw Error("Nút xác nhận không khả dụng.")
  confirm.click()
  await waitFor(()=>!visible(dialog) && !openDialogs().length && root.isConnected && !rows(root).some(r=>r.name===name),check,"Đã bấm xác nhận nhưng chưa rõ kết quả. Hãy quét lại.",60)
}
