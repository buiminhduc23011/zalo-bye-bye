import {chromium} from "playwright-core"
import {readFileSync} from "node:fs"
const icon=readFileSync("extension/icons/dbi-128.png").toString("base64")
const browser=await chromium.launch({channel:"chrome"})
try{
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  const style=`<style>
  body{margin:0;background:linear-gradient(120deg,#e1edff,#f6faff);color:#102d50;font:20px system-ui}
  article{padding:46px 70px;width:640px}
  b{display:flex;align-items:center;gap:16px}
  h1{font-size:46px;letter-spacing:-1px;line-height:1.17}
  .group-item{background:#fff;border-radius:12px;margin:8px 0;padding:18px 22px}
  small{color:#49627f;font-size:16px}
  </style>`
  await p.setContent(style+`<article><b><img width="50" src="data:image/png;base64,${icon}">Zalo Bye Bye</b>
  <h1>Chọn nhóm theo từ khóa.<br>Xem lại trước khi rời.</h1>
  <p>Danh sách nhóm minh họa</p>
  ${["Dự án mùa hè","Câu lạc bộ sách","Khóa học tháng 5","Dự án cuối kỳ","Nhóm chạy bộ"].map(n=>'<div class="group-item"><span class="group-name">'+n+'</span></div>').join("")}
  <small>Dữ liệu mẫu · Tiện ích độc lập dành cho Zalo Web</small></article>`)
  await p.evaluate(()=>{
    const attach=Element.prototype.attachShadow
    Element.prototype.attachShadow=function(){return attach.call(this,{mode:"open"})}
  })
  await p.addScriptTag({path:"extension/panel.js"})
  await p.click("#scan")
  await p.locator("#status").filter({hasText:"Đã đọc"}).waitFor()
  await p.fill("#query","Dự án, Khóa học")
  await p.click("#all")
  await p.locator("#all").blur()
  await p.mouse.move(0,0)
  await p.screenshot({path:"store/screenshot.png"})
  await p.setViewportSize({width:440,height:280})
  await p.goto("about:blank")
  await p.setContent(style+`<div style="padding:32px"><b><img width="54" src="data:image/png;base64,${icon}">Zalo Bye Bye</b><h1 style="font-size:32px;margin:22px 0 14px">Lọc theo tên nhóm.<br>Rời trong im lặng.</h1><small>Tiện ích dành cho Zalo Web</small></div>`)
  await p.screenshot({path:"store/small-promo.png"})
}finally{await browser.close()}
