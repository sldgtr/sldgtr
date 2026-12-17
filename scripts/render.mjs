import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
mkdirSync('assets',{recursive:true})

const ink='#101418', hot='#ff5028', paper='#eef1ef'
const t=(x,y,size,str,fill=ink,w=500,props='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${w}" ${props}>${str}</text>`
const r=(x,y,width,height,fill,attrs='')=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" ${attrs}/>`
const p=(d,fill='none',stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grid=(n,color)=>`<pattern id="mesh" patternUnits="userSpaceOnUse" width="${n}" height="${n}">${p('M0 '+n+'V0H'+n,'none',color,2)}</pattern>`
const arrow=(x,y,c)=>`<g transform="translate(${x} ${y})">${p('M0 26L26 0M2 0H26V24','none',c,5)}</g>`
function emit(name,w,h,body){
 if(name.startsWith("gui") && !name.endsWith("still")) emit(name+"-still",w,h,body.replace(/<style>[\s\S]*?<\/style>/,""))
 writeFileSync('assets/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial,Noto Sans SC,Microsoft YaHei,PingFang SC,Noto Sans CJK SC,sans-serif">${body}</svg>\n`)
}

import {art} from './art.mjs'
const scene=art()
function hero(m){
 const W=m?650:1200,H=m?655:492
 const city=m?`<g transform="translate(-550 175)">${scene}</g><linearGradient id="fogTop" x2="0" y2="1"><stop offset=".76" stop-color="#e7ebeb"/><stop offset="1" stop-color="#e7ebeb" stop-opacity="0"/></linearGradient>${r(0,0,W,236,'url(#fogTop)')}`:scene
 return emit(m?'hero-mobile':'hero',W,H,city+
 t(m?325:44,m?145:236,m?146:159,'kobold',ink,900,'font-family="Arial,Helvetica,sans-serif" stroke="#101418" stroke-width="1" letter-spacing="-3"'+(m?' text-anchor="middle"':'')))
}

function dialog(){
 const field=(y,label,value)=>t(21,y+27,21,label)+r(137,y,359,39,'white','stroke="#a6a8ac" rx="4"')+
 t(150,y+27,20,value)+p('M466 '+(y+17)+'l7 7 7-7','none',ink,2)
 const badge=(x,y,num,color)=>r(x,y,48,32,color,'rx="5" stroke="white" stroke-width="2"')+t(x+24,y+24,23,'e'+num,'white',800,'text-anchor="middle"')
 return `<style>
 @media (prefers-reduced-motion:no-preference){
 .pointer{animation:seek 5s ease-in-out infinite}
 .focus{animation:press 5s infinite}
 @keyframes seek{0%,14%,42%,100%{transform:translate(0,0)}24%,27%{transform:translate(-68px,-68px)}}
 @keyframes press{0%,46%,57%,100%{fill:#e5f3fc}49%,54%{fill:#9ed7ff}}
 }
 </style>
 ${r(4,11,520,265,'#0004','rx="12"')}
 ${r(0,0,520,265,'#f6f6f6','rx="11" stroke="#bfc4c9"')}
 ${r(1,1,518,49,'#e9edf2','rx="10"')}
 ${p('M22 12H38L46 20V38H22Z','white','#758397')}${r(27,26,14,3,'#2981bd')}
 ${t(61,33,22,'另存为')}${p('M477 16l17 17m0-17l-17 17','none',ink,2)}
 ${field(66,'文件名(N)','map.png')}${field(116,'保存类型','PNG 图片 (*.png)')}
 ${p('M0 173H520','none','#ddd')}
 ${r(202,194,134,49,'#e5f3fc','class="focus" stroke="#0078d4" stroke-width="3" rx="6"')}
 ${r(360,194,134,49,'white','stroke="#babdc1" rx="6"')}
 ${t(232,227,22,'保存(S)')}${t(404,227,22,'取消')}
 ${badge(391,53,5,ink)}${badge(391,103,6,ink)}${badge(175,178,7,'#e83b0c')}${badge(336,178,8,ink)}
 <g transform="translate(295 224)"><g class="pointer">${p('M0 0L1 43L12 32L21 51L30 47L21 29H37Z',ink,'white',3)}</g></g>`
}
function gui(m){
 const W=m?650:1200,H=m?572:392
 const bg=`<linearGradient id="steel" x2="1" y2=".3"><stop stop-color="#14191c"/><stop offset="1" stop-color="#30383d"/></linearGradient>
 ${grid(52,'#ffffff0b')}${r(0,0,W,H,'url(#steel)')}${r(0,0,W,H,'url(#mesh)')}
 ${p(m?'M568 260H700V700H283Z':'M945 0H1230V392H661Z',hot)}
 ${p(m?'M548 260L263 700':'M923 0L639 392','none',hot,5)}`
 const x=m?38:54
 return emit(m?'gui-mobile':'gui',W,H,bg+
 arrow(W-68,36,m?'white':ink)+
 t(x,m?115:198,m?110:119,'gui-pilot','white',900,'letter-spacing="-5" stroke="white" stroke-width="2"')+
 `<g transform="translate(${m?39:633} ${m?200:62}) scale(${m?1.1:.94})">${dialog()}</g>`+
 t(m?39:54,m?174:273,m?28:26,'WINDOWS / MCP','#c9d3d8',700,'letter-spacing="2"')+t(m?492:1032,m?545:356,m?24:21,'操作示意',ink,600))
}

function network(){
 const terminal=(x,y)=>`<g transform="translate(${x} ${y})">
 ${p('M0 0L122 28V117L0 89Z','#35454e',ink,4)}
 ${p('M9 9L113 33V105L9 82Z','#e3ebee')}
 ${p('M54 103V119L22 126L85 141L111 134L69 124V107Z',ink)}
 ${p('M20 27L101 45M20 38L73 50M20 49L51 56','none','#80939c',4)}
 ${p('M21 61L43 66V75L21 70Z',hot)}</g>`
 return `<g transform="translate(0 3)">
 ${p('M-45 194L530 50M31 250L631 103M-30 102L549 234M80 49L634 175','none','#b3c2c8',2)}
 ${times(5,i=>p('M145 '+(89+i*17)+'l288 66','none','#728590',1))}
 ${terminal(58,57)}${terminal(401,45)}
 ${p('M161 130L350 85H397M185 166H248L429 121','none',ink,5)}
 ${p('M395 72L416 85L395 98ZM190 152L169 166L190 180Z',ink)}
 ${p('M262 95L295 87L312 101L279 109ZM293 147L326 139L343 153L310 161Z',hot)}
 </g>`
}
function plan(){
 return `${grid(36,'#ffffff17')}${r(0,0,600,266,'url(#mesh)')}
 <linearGradient id="sight"><stop stop-color="#ff5028"/><stop offset="1" stop-color="#ff8c41" stop-opacity=".16"/></linearGradient>
 ${p('M179 145L288 95L424 34H504V224H451L288 181Z','url(#sight)')}
 ${p('M-5 72H108V36H288V95M288 181V260M108 36V216H288M288 36H504V108H610M504 108V260M396 216H504M0 180H108','none','#dae0dc',9)}
 ${p('M288 181H376M288 95A86 86 0 0 1 374 181','none',hot,4)}
 ${times(4,i=>r(311+i*18,38,3,34,'#9ea8a9'))}
 <circle cx="179" cy="145" r="21" fill="#22282a" stroke="white" stroke-width="4"/>
 ${p('M172 135L192 145L172 155Z',hot)}
 ${r(280,88,16,16,hot)}${r(280,173,16,16,hot)}`
}
function card(m,map){
 const bg=map?'#242c30':'#d6e1e4',fg=map?paper:ink
 const H=m?530:410
 const name=map?'FVTT Map Forge':'NexDesk'
 const title=m&&map?t(32,344,65,'FVTT',fg,900)+t(32,413,65,'Map Forge',fg,900):t(32,m?378:314,m?79:map?52:56,name,fg,900,'letter-spacing="-2"')
 emit((map?'forge':'nex')+(m?'-mobile':''),600,H,`
 <svg x="${map?10:0}" width="590" height="${H}">
 ${r(0,0,590,H,bg)}
 <svg width="590" height="235">${map?plan():network()}</svg>
 ${title}${t(34,m?489:374,m?47:30,map?'地图编辑':'远程联机',fg,600)}
 ${arrow(514,m?300:276, map?hot:ink)}
 </svg>`)
}
for(const m of [false,true]){
 hero(m)
 gui(m)
 card(m,false)
 card(m,true)
}

const repo=id=>'https://github.com/sldgtr/'+id
const link=(id,label=id)=>`<a href="${repo(id)}">${label}</a>`
function picture(name,alt,id){
 const still=name==="gui"?'<source media="(max-width: 760px) and (prefers-reduced-motion: reduce)" srcset="./assets/gui-mobile-still.svg"><source media="(prefers-reduced-motion: reduce)" srcset="./assets/gui-still.svg">':""
 const img=`<picture>${still}<source media="(max-width: 760px)" srcset="./assets/${name}-mobile.svg"><img width="${id&&name!=='gui'?50:100}%" src="./assets/${name}.svg" alt="${alt}"></picture>`
 return id?link(id,img):img
}
const rows=[
 ['任务管理','goal-tools','dsh-goal-tools'],
 ['通话翻译','voice-bridge'],
 ['桌面操作','dsh-gui-pilot'],
 ['微信记录','wechat-chat-mcp'],
 ['QQ 群文件','qq-group-files-mcp','dsh-qq-group-files'],
 ['云端生图','colab-comfyui-mcp']
]
writeFileSync('README.md',`<!-- Generated by scripts/render.mjs -->

<p>${picture('hero','kobold')}</p>

<p>${picture('gui','gui-pilot · Windows MCP · 保存对话框为操作示意。','gui-pilot')}</p>

<p>${picture('nex','NexDesk · 远程联机','nexdesk')}${picture('forge','FVTT Map Forge · 地图编辑','fvtt-map-forge')}</p>

<details>
<summary><strong>另外 8 个工具和插件</strong></summary>
<ul>
${rows.map(([use,...ids])=>'<li>'+use+'　'+ids.map(id=>link(id)).join(' · ')+'</li>').join('\n')}
</ul>
</details>

<p><a href="https://x.com/bbdgtr">X @bbdgtr</a></p>
`)
