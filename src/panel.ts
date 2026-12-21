import css from "./style.css"
import {scan,leave,lower,inspectSwitch,SkipItem,type Groups} from "./zalo"

const host=document.createElement("div")
host.id="zbb-panel"
const shadow=host.attachShadow({mode:"closed"})
shadow.innerHTML='<style>'+css+'</style>'+`
<main lang="vi">
<header>Zalo Bye Bye · 0.1.7 <button id="close" aria-label="Đóng">✕</button></header>
<section>
<p>Mở Danh bạ → Danh sách nhóm và cộng đồng. Giữ nguyên tab khi chạy.</p>
<button id="scan">Quét danh sách nhóm</button>
<b>Từ khóa trong tên nhóm</b>
<textarea id="query" rows="2" placeholder="STI, Dự án A"></textarea>
<p>Nhập mỗi cụm trên một dòng hoặc ngăn bằng dấu phẩy. Chỉ cần khớp một cụm.</p>
<div class="row"><label><input id="all" type="checkbox">Chọn tất cả kết quả</label><b id="count"></b></div>
<div id="list"></div>
</section>
<footer>
<button id="inspect">Đọc công tắc đang mở (không rời)</button>
<p id="status" role="status">Chỉ xác nhận khi kiểm tra được tên nhóm và ô im lặng. Quản trị viên vẫn có thể biết bạn đã rời.</p>
<button id="go" disabled>Rời trong im lặng</button>
<button id="stop" hidden>Dừng</button>
</footer>
</main>`
const get=(id:string)=>shadow.getElementById(id) as HTMLInputElement
const query=get("query"), all=get("all"), list=get("list"), status=get("status"), go=get("go")
let groups:Groups|undefined, busy=false, stopped=false, reviewing=false
const selected=new Set<string>()
function matches(){
  const terms=query.value.split(/[,\n;]+/).map(lower).filter(Boolean)
  return [...groups?.positions.keys()??[]].filter(name=>!terms.length || terms.some(t=>lower(name).includes(t)))
}
function update(){
  const available=matches().filter(name=>Number.isFinite(groups?.positions.get(name)))
  all.disabled=busy||reviewing||!available.length
  all.checked=!!available.length && available.length===selected.size
  all.indeterminate=!!selected.size && !all.checked
  go.disabled=busy||!selected.size
  go.classList.toggle("warn",reviewing)
  go.textContent=(reviewing?"Xác nhận rời ":"Rời trong im lặng · ")+selected.size+" nhóm"
}
function render(){
  list.replaceChildren()
  const filtered=matches()
  get("count").textContent=filtered.length+" / "+(groups?.positions.size??0)
  for(const name of filtered){
    if(reviewing && !selected.has(name)) continue
    const label=document.createElement("label"), box=document.createElement("input")
    const duplicate=!Number.isFinite(groups?.positions.get(name))
    box.type="checkbox"
    box.checked=selected.has(name)
    box.disabled=duplicate||busy||reviewing
    box.onchange=()=>{box.checked?selected.add(name):selected.delete(name);update()}
    label.append(box,name+(duplicate?" (trùng tên)":""))
    list.append(label)
  }
  get("stop").hidden=!busy&&!reviewing
  get("stop").textContent=busy?"Dừng":"Quay lại"
  get("inspect").hidden=busy||reviewing
  query.disabled=get("scan").disabled=get("close").disabled=busy||reviewing
  update()
}
function check(){
  if(stopped||document.hidden||!host.isConnected) throw Error("Đã dừng.")
}
async function run(job:()=>Promise<void>){
  busy=true
  reviewing=stopped=false
  render()
  try{await job()}catch(error){
    const message=error instanceof Error ? error.message : String(error)
    status.textContent=(status.textContent?.startsWith("Đang quét")?"":status.textContent+"\n")+message
  }finally{busy=false;render()}
}
get("close").onclick=()=>host.remove()
get("inspect").onclick=()=>void run(async()=>{
  status.textContent="Đang đọc công tắc…"
  status.textContent=await inspectSwitch()
})
get("stop").onclick=()=>{
  if(busy){stopped=true;return}
  reviewing=false
  status.textContent="Kiểm tra danh sách đã chọn."
  render()
}
get("scan").onclick=()=>{
  groups=undefined
  selected.clear()
  status.textContent="Đang quét…"
  void run(async()=>{
    groups=await scan(check,size=>{status.textContent="Đang quét… "+size+" tên nhóm"})
    status.textContent="Đã đọc "+groups.positions.size+" tên nhóm. Nhóm trùng tên sẽ bị bỏ qua."
  })
}
query.oninput=()=>{selected.clear();render()}
all.onchange=()=>{
  selected.clear()
  if(all.checked) for(const name of matches()) if(Number.isFinite(groups?.positions.get(name))) selected.add(name)
  render()
}
go.onclick=()=>{
  if(!reviewing){
    reviewing=true
    status.textContent="Xác nhận một lần cho cả lượt. Cộng đồng mặc định rời im lặng. Zalo sẽ xóa trò chuyện, bạn không thể xem lại tin nhắn. Trưởng và phó nhóm vẫn biết bạn rời. Giữ nguyên tab khi chạy."
    render()
    list.scrollTop=0
    return
  }
  const snapshot=groups!
  const queue=[...selected].sort((a,b)=>snapshot.positions.get(b)!-snapshot.positions.get(a)!)
  void run(async()=>{
    host.style.left="16px"
    const skipped:string[]=[]
    let sent=0
    try{
      for(const name of queue){
        check()
        const report=(message:string)=>{status.textContent="Đã xử lý "+sent+"/"+queue.length+" · Bỏ qua "+skipped.length+". "+message}
        report("Đang kiểm tra "+name)
        try{
          await leave(snapshot,name,check,report)
        }catch(error){
          if(!(error instanceof SkipItem)) throw error
          skipped.push(name+" — "+error.message)
          continue
        }
        sent++
        selected.delete(name)
        snapshot.positions.delete(name)
      }
      if(!skipped.length) groups=undefined
      status.textContent="Hoàn tất. Đã gửi yêu cầu rời "+sent+"/"+queue.length+". "+
        (skipped.length?"Bỏ qua "+skipped.length+" mục.\n"+skipped.join("\n"):"Quét lại để kiểm tra.")
    }finally{
      host.style.left=""
    }
  })
}
if(!document.getElementById(host.id)){
  document.documentElement.append(host)
  render()
}
