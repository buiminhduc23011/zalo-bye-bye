import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try {
  const page=await browser.newPage({deviceScaleFactor:1.5})
  page.setDefaultTimeout(12000)
  await page.evaluate(()=>{
    const attach=Element.prototype.attachShadow
    Element.prototype.attachShadow=function(){return attach.call(this,{mode:"open"})}
    window.sent=[]
    window.fixture=()=>{
      document.body.replaceChildren()
      const root=document.createElement("section")
      document.body.append(root)
      for(const name of ["STI 01","sti 02","Khác","STI A","STI A","Dự án A"]){
        const row=document.createElement("div")
        row.className="group-item"
        row.innerHTML='<span class="group-name"></span><button class="more">...</button>'
        row.firstChild.textContent=name
        root.append(row)
        row.lastChild.onclick=()=>{
          const menu=document.createElement("button")
          menu.role="menuitem"
          menu.textContent="Rời nhóm"
          document.body.append(menu)
          menu.onclick=()=>{
            menu.remove()
            const dialog=document.createElement("div")
            dialog.role="dialog"
            dialog.innerHTML='<strong></strong><label><input type="checkbox">Rời nhóm trong im lặng</label><button>Rời nhóm</button>'
            dialog.firstChild.textContent=window.wrong?"Khác":name
            if(window.missing) dialog.querySelector("label").remove()
            document.body.append(dialog)
            dialog.lastChild.onclick=()=>{
              window.sent.push([name,dialog.querySelector("input")?.checked])
              dialog.remove()
              row.remove()
            }
          }
        }
      }
    }
    window.fixture()
  })
  await page.addScriptTag({path:"extension/panel.js"})
  await page.exposeFunction("captureTestTab",async()=> "data:image/png;base64,"+(await page.screenshot()).toString("base64"))
  await page.evaluate(()=>{
    const tab={url:"https://chat.zalo.me/",id:1,windowId:2}
    window.chrome.action={onClicked:{addListener(){}}}
    window.chrome.tabs={query:async()=>[tab],captureVisibleTab:async()=>{
      const image=await window.captureTestTab()
      const dialog=document.querySelector("[data-shift]")
      if(dialog){
        window.shifts++
        dialog.style.transform="translateY("+(window.shifts%2?8:0)+"px)"
        if(dialog.dataset.shift==="once") dialog.removeAttribute("data-shift")
      }
      return image
    }}
    window.chrome.runtime={onMessage:{addListener(fn){
      window.chrome.runtime.sendMessage=msg=>new Promise(resolve=>fn(msg,{frameId:0,tab},resolve))
    }}}
  })
  await page.addScriptTag({path:"extension/worker.js"})
  const click=id=>page.locator('#'+id).click()
  const wait=text=>page.locator('#status').filter({hasText:text}).waitFor().catch(async error=>{
    console.error(await page.textContent("#status"))
    throw error
  })
  await click("scan")
  await wait("Đã đọc")
  await page.fill("#query","STI, dự án A")
  assert.equal(await page.locator("#list label").count(),4)
  assert.equal(await page.locator("#list input:disabled").count(),1)
  await click("all")
  await page.fill("#query","sti")
  assert.equal(await page.locator("#list input:checked").count(),0)
  await click("all")
  await click("go")
  assert.deepEqual(await page.evaluate(()=>window.sent),[])
  await click("go")
  await wait("Đã gửi")
  assert.deepEqual(await page.evaluate(()=>window.sent),[["sti 02",true],["STI 01",true]])
  for(const skip of [false,true]){
    await page.evaluate(skip=>{
      window.fixture()
      window.sent=[]
      const row=document.querySelectorAll(".group-item")[skip?1:0]
      row.lastChild.onclick=()=>{
        const menu=document.createElement("button")
        menu.role="menuitem"
        menu.textContent=skip?"Tùy chọn khác":"Rời cộng đồng"
        document.body.append(menu)
        if(skip){
          document.addEventListener("keydown",event=>{if(event.key==="Escape") menu.remove()},{once:true})
          return
        }
        menu.onclick=()=>{
          menu.remove()
          const dialog=document.createElement("div")
          dialog.style.width="420px"
          dialog.innerHTML='<div>Rời cộng đồng và xóa trò chuyện</div><div>Bạn sẽ không thể xem lại tin nhắn trong cộng đồng này sau khi rời cộng đồng.</div><button>Hủy</button><button>Rời cộng đồng</button>'
          dialog.lastChild.onclick=()=>{
            window.sent.push(["community",true])
            dialog.remove()
            row.remove()
          }
          document.body.append(dialog)
        }
      }
    },skip)
    await click("scan")
    await wait("Đã đọc")
    await page.fill("#query",skip?"STI, Khác":"STI")
    await click("all")
    await click("go")
    await click("go")
    await wait(skip?"Bỏ qua 1 mục":"Đã gửi yêu cầu rời 2/2")
    assert.deepEqual(await page.evaluate(()=>window.sent),skip?[["Khác",true],["STI 01",true]]:[["sti 02",true],["community",true]])
    assert.equal(await page.locator("#list input:checked").count(),skip?1:0)
    console.log(skip?"Skipped missing menu, continued":"Group then community passed")
  }
  await page.fill("#query","STI")
  for(const mode of ["wrong","missing"]){
    await page.evaluate(m=>{window.fixture(); window.wrong=m==="wrong";window.missing=m==="missing"},mode)
    await click("scan")
    await wait("Đã đọc")
    await click("all")
    await click("go")
    await click("go")
    await wait(mode==="wrong"?"tên nhóm trong hộp thoại":"Không xác minh được chế độ")
    assert.equal(await page.evaluate(()=>window.sent.length),2)
  }
  for(const manual of [false,true]){
    await page.evaluate(manual=>{
      window.fixture()
      window.missing=window.wrong=false
      const row=document.querySelector(".group-item")
      row.removeAttribute("class")
      row.style.cssText="display:flex;justify-content:space-between;align-items:center"
      const menu=row.lastChild
      menu.removeAttribute("class")
      menu.textContent=manual?"Mở":"⋯"
      const column=document.createElement("div")
      column.style.height="60px"
      column.innerHTML='<div class="text-ellipsis">AV 3</div><div>23 thành viên</div>'
      row.firstChild.replaceWith(column)
      const open=menu.onclick
      menu.onclick=()=>{
        open()
        const action=document.querySelector('[role="menuitem"]')
        const leave=action.onclick
        action.onclick=()=>{leave();document.querySelector('[role="dialog"] strong').textContent="AV 3"}
      }
    },manual)
    await click("scan")
    await wait("Đã đọc")
    await page.fill("#query","AV 3")
    await click("all")
    await click("go")
    await click("go")
    if(manual){
      await wait("30 giây")
      await page.getByText("Mở",{exact:true}).click()
    }
    await wait("Đã gửi")
    assert.equal(await page.evaluate(()=>window.sent.length),manual?4:3)
  }
  for(const mode of ["moving","continuous","row","svg","covered","two","pseudo","pixels","stuck","unknown","changed"]){
    await page.evaluate(mode=>{
      window.fixture()
      window.sent=[]
      window.shifts=window.toggles=0
      for(const row of document.querySelectorAll(".group-item")){
        const name=row.firstChild.textContent
        row.lastChild.onclick=()=>{
          const menu=document.createElement("button")
          menu.role="menuitem"
          menu.textContent="Rời nhóm"
          document.body.append(menu)
          menu.onclick=()=>{
            menu.remove()
            const dialog=document.createElement("div")
            dialog.innerHTML='<div>Rời nhóm và xóa trò chuyện</div><div>Bạn sẽ không thể xem lại tin nhắn trong nhóm này sau khi rời nhóm.</div><div><div>Rời nhóm trong im lặng</div><div>Chỉ trưởng/phó nhóm biết bạn rời nhóm.</div><button role="switch" aria-checked="false"></button></div><button>Hủy</button><div class="z-btn"><span>Rời nhóm</span></div>'
            dialog.style.width="420px"
            dialog.style.margin="auto"
            const toggle=dialog.querySelector('[role=switch]')
            if(mode==="unknown") toggle.removeAttribute("aria-checked")
            if(mode==="moving" || mode==="continuous") dialog.dataset.shift=mode==="moving"?"once":"always"
            const visual=["moving","continuous","row","svg","covered","pixels"].includes(mode)
            const custom=name==="STI 01" || visual
            if(custom){
              toggle.removeAttribute("role")
              toggle.removeAttribute("aria-checked")
              toggle.style.cssText="width:36px;height:20px;padding:2px;border:none;background:#ccc"
              toggle.innerHTML='<div style="width:16px;height:16px;background:white"></div>'
              if(visual){
                toggle.parentElement.style.cssText="position:relative;background:#eaecef;padding:12px"
                toggle.style.cssText="position:absolute;top:18px;right:18px;width:34px;height:20px;border-radius:10px;border:none;background:rgba(0,0,0,0.23);padding:4px"
                toggle.firstChild.style.cssText="width:12px;height:12px;border-radius:50%;background:white"
                if(mode==="row") toggle.style.pointerEvents="none"
                if(mode==="svg") toggle.insertAdjacentHTML("beforeend",'<svg style="position:absolute;inset:0;width:34px;height:20px"><rect width="34" height="20" fill="transparent"/></svg>')
                if(mode==="covered"){
                  dialog.style.position="relative"
                  dialog.insertAdjacentHTML("beforeend",'<aside style="position:absolute;inset:0"></aside>')
                }
              }
              if(mode==="pseudo"){
                toggle.style.position="relative"
                toggle.className="slider"
                toggle.replaceChildren()
                const style=document.createElement("style")
                style.textContent='.slider::before{content:"";position:absolute;left:2px;width:16px;height:16px}.slider.on::before{transform:translateX(16px)}'
                document.head.append(style)
              }
            }
            let active=false
            const target=mode==="row"?toggle.parentElement:toggle
            target.onclick=(event)=>{
              window.toggles++
              if(mode==="moving") dialog.dataset.shift="once"
              if(mode==="row" && event.clientX===0) return
              if(mode==="stuck") return
              if(mode==="changed") row.firstChild.textContent="Khác"
              active=!active
              if(custom){
                toggle.style.background=visual?"linear-gradient(#0066ff,#0066ff)":"#0066ff"
                if(mode==="pseudo") toggle.classList.add("on")
                else toggle.firstChild.style.transform=visual?"translateX(14px)":"translateX(16px)"
              }else toggle.setAttribute("aria-checked",String(active))
            }
            dialog.querySelector(".z-btn").onclick=()=>{
              window.sent.push([name,active])
              dialog.remove()
              row.remove()
            }
            document.body.append(dialog)
          }
        }
      }
    },mode)
    await click("scan")
    await wait("Đã đọc")
    await page.fill("#query","STI")
    await click("all")
    await click("go")
    await click("go")
    await wait({moving:"Đã gửi",continuous:"chưa ổn định",row:"Đã gửi",svg:"Đã gửi",covered:"Không xác minh được vùng bấm",two:"Đã gửi",pseudo:"Đã gửi",pixels:"Đã gửi",stuck:"Chưa bật",unknown:"trạng thái công tắc",changed:"Không tìm thấy duy nhất"}[mode])
    if(mode==="moving" || mode==="continuous"){
      const counts=await page.evaluate(()=>[window.shifts,window.toggles])
      assert.deepEqual(counts,mode==="moving"?[4,2]:[5,0])
      console.log(mode,counts)
    }
    if(mode==="stuck"){
      await click("inspect")
      await wait("đang TẮT")
      await page.locator('[role="switch"]').evaluate(e=>e.setAttribute("aria-checked","true"))
      await click("inspect")
      await wait("đang BẬT")
    }
    assert.deepEqual(await page.evaluate(()=>window.sent),["moving","two","pseudo","pixels","row","svg"].includes(mode)?[["sti 02",true],["STI 01",true]]:[])
  }
  await page.evaluate(()=>{
    const root=document.createElement("section")
    root.style.cssText="height:720px;overflow:auto"
    document.body.replaceChildren(root)
    const spacer=document.createElement("div")
    spacer.style.height=406*72+"px"
    root.append(spacer)
    function draw(){
      const start=Math.floor(root.scrollTop/72)
      spacer.replaceChildren()
      for(let i=start;i<Math.min(start+11,406);i++){
        const row=document.createElement("div")
        row.style.cssText="height:72px;display:flex;transform:translateY("+start*72+"px)"
        row.innerHTML='<div>DB<br>46</div><div><div>'+(i%2?"STI ":"AV 3 - ")+i+'</div><div><span>46</span> thành viên <span>Công việc</span></div></div><i>•••</i>'
        spacer.append(row)
      }
    }
    root.onscroll=draw
    draw()
  })
  await click("scan")
  await page.locator("#status").filter({hasText:"Đã đọc 406"}).waitFor({timeout:20000})
  assert.equal(await page.textContent("#count"),"203 / 406")
  await page.fill("#query","AV 3")
  assert.equal(await page.textContent("#count"),"203 / 406")
  assert.equal(await page.locator("#list label").last().textContent(),"AV 3 - 404")
  console.log("Chrome fixture passed")
} finally {await browser.close()}
