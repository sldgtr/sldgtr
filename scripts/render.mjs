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
 if(body.includes("<style>") && !name.endsWith("still")) emit(name+"-still",w,h,body.replace(/<style>[\s\S]*?<\/style>/,""))
 writeFileSync('assets/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial,Noto Sans SC,Microsoft YaHei,PingFang SC,Noto Sans CJK SC,sans-serif">${body}</svg>\n`)
}

import {art} from './art.mjs'
const scene=art()
function hero(m){
 const W=m?650:1200,H=m?655:492
 const city=m?`<g transform="translate(-550 175)">${scene}</g><linearGradient id="fogTop" x2="0" y2="1"><stop offset=".76" stop-color="#e7ebeb"/><stop offset="1" stop-color="#e7ebeb" stop-opacity="0"/></linearGradient>${r(0,0,W,236,'url(#fogTop)')}`:scene
 return emit(m?'hero-mobile':'hero',W,H,city+
 t(m?325:44,m?145:236,m?126:159,'kobold',ink,900,'font-family="Arial,Helvetica,sans-serif" stroke="#101418" stroke-width="1" letter-spacing="-3"'+(m?' text-anchor="middle"':''))+
 t(m?82:50,m?211:309,m?19:18,'LOCAL-FIRST AGENT INFRA &amp; SYSTEMS TOOLS',ink,700))
}

function dialog(){
 const field=(y,label,value)=>t(21,y+27,17,label)+r(137,y,359,39,'white','stroke="#a6a8ac" rx="4"')+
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
 ${t(61,33,22,'Save As')}${p('M477 16l17 17m0-17l-17 17','none',ink,2)}
 ${field(66,'File name:','map.png')}${field(116,'Save as type:','PNG (*.png)')}
 ${p('M0 173H520','none','#ddd')}
 ${r(202,194,134,49,'#e5f3fc','class="focus" stroke="#0078d4" stroke-width="3" rx="6"')}
 ${r(360,194,134,49,'white','stroke="#babdc1" rx="6"')}
 ${t(232,227,22,'Save')}${t(395,227,22,'Cancel')}
 ${badge(391,53,5,ink)}${badge(391,103,6,ink)}${badge(175,178,7,'#e83b0c')}${badge(336,178,8,ink)}
 <g transform="translate(295 224)"><g class="pointer">${p('M0 0L1 43L12 32L21 51L30 47L21 29H37Z',ink,'white',3)}</g></g>`
}
function panel(name,m,bg,body){
 const h=m?530:410
 emit(name+(m?'-mobile':''),600,h,
  `<svg x="${name==='goal'?10:0}" width="590" height="${h}">${r(0,0,590,h,bg)}${body}</svg>`)
}
function gui(m){
 panel('gui',m,'#222a30',
  grid(36,'#ffffff0b')+r(0,0,590,530,'url(#mesh)')+
  p('M482 0H590V263H292Z',hot)+p('M462 0L272 263','none',hot,4)+
  `<g transform="translate(${m?33:86} 18) scale(${m?1:.8})">${dialog()}</g>`+
  t(32,m?382:314,m?80:58,'gui-pilot',paper,900,'letter-spacing="-2"')+
  t(34,m?471:374,m?29:24,'BACKGROUND UIA · SET-OF-MARK',paper,700)+arrow(514,m?330:276,hot))
}
function goal(m){
 const loop='M246 58H422V110M422 160V214H246V58'
 panel('goal',m,'#d6e1e4',
  grid(36,'#1014180c')+r(0,0,590,252,'url(#mesh)')+
  ['Codex','Claude','Cursor','Gemini','OpenCode'].map((label,i)=>
   t(34,53+i*40,22,label,ink,700)+p('M161 '+(46+i*40)+'H205L246 136','none','#687d87',2)).join('')+
  p(loop,'none',ink,6)+p('M310 44L334 58L310 72ZM358 200L334 214L358 228Z',ink)+
  r(232,122,28,28,hot)+p('M422 160L475 107','none',hot,10)+
  [110,160].map(y=>`<circle cx="422" cy="${y}" r="10" fill="${ink}"/>`).join('')+
  t(287,143,22,'CHECK',ink,800)+t(484,146,23,'TRIP','#ab2e13',900)+
  t(32,m?375:314,m?78:58,'goal-tools',ink,900,'letter-spacing="-2"')+
  t(34,m?439:374,m?30:21,m?'MULTI-AGENT STOP HOOKS':'MULTI-AGENT STOP HOOKS &amp; CIRCUIT BREAKER',ink,700)+
  (m?t(34,482,30,'&amp; CIRCUIT BREAKER',ink,700):'')+arrow(514,m?324:276,ink))
}
function video(m){
 const W=m?650:1200,H=m?550:350
 const frames=times(3,i=>`<g transform="translate(${i*106} 44)">
  ${r(0,0,96,80,i===1?hot:'#43525c')}
  ${p('M0 72L28 38L49 54L73 '+(32-i*9)+'L96 50V80H0Z',ink)}
  <circle fill="${paper}" cx="${23+i*8}" cy="19" r="8"/>
  ${p('M48 80V119','none',paper,2)}${r(43,114,10,10,hot)}</g>`)
 const diagram=`<style>@media (prefers-reduced-motion:no-preference){
 .scan{animation:scrub 6s ease-in-out infinite}
 @keyframes scrub{0%,100%{transform:translateX(0)}40%,60%{transform:translateX(106px)}80%{transform:translateX(-106px)}}}</style>
 ${p('M0 163H308M0 178H308','none','#87979f',2)}
 ${times(23,i=>r(i*13.8,184,2,i%5?7:14,'#87979f'))}${frames}
 <g class="scan">${p('M154 133V207M145 133H163L154 145Z',hot,hot,4)}</g>
 ${p('M328 111H387M367 90L388 111L367 132','none',hot,6)}
 ${p('M410 16H520L560 56V222H410Z',paper)}${p('M520 16V56H560Z','#8ca0ab')}
 ${t(424,96,24,'SKILL.md',ink,900)}
 ${p('M426 121H543M426 138H508M426 155H485M426 172H473','none','#63717a',5)}
 ${p('M524 145L566 160Q566 213 524 232Q482 213 482 160Z',hot,ink,4)}
 ${p('M503 184L520 201L546 171','none',ink,7)}`
 emit(m?'v2s-mobile':'v2s',W,H,r(0,0,W,H,ink)+grid(40,'#ffffff0b')+r(0,0,W,H,'url(#mesh)')+
  r(0,0,10,H,hot)+arrow(W-61,30,hot)+
  t(42,m?117:179,m?92:87,'video2skill',paper,900,'letter-spacing="-3"')+
  t(46,m?180:245,28,'CLI · MCP · AGENT SKILLS',hot,700,'letter-spacing="2"')+
  `<g transform="translate(${m?42:582} ${m?238:62})">${diagram}</g>`)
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
 const title=m&&map?t(32,330,60,'FVTT',fg,900)+t(32,416,60,'Map Forge',fg,900):t(32,m?378:314,m?79:map?52:56,name,fg,900,'letter-spacing="-2"')
 emit((map?'forge':'nex')+(m?'-mobile':''),600,H,`
 <svg x="${map?10:0}" width="590" height="${H}">
 ${r(0,0,590,H,bg)}
 <svg width="590" height="235">${map?plan():network()}</svg>
 ${title}${t(34,m?489:374,m?29:25,map?'OFFLINE TTRPG MAP WORKBENCH':'144FPS REMOTE &amp; MESH · MCP',fg,600)}
 ${arrow(514,m?300:276, map?hot:ink)}
 </svg>`)
}
for(const m of [false,true]){
 hero(m)
 video(m)
 gui(m)
 goal(m)
 card(m,false)
 card(m,true)
}

const repo=id=>'https://github.com/sldgtr/'+id
const link=(id,label=id)=>`<a href="${repo(id)}">${label}</a>`
function picture(name,alt,id){
 const still=['hero','gui','v2s'].includes(name)?`<source media="(max-width: 760px) and (prefers-reduced-motion: reduce)" srcset="./assets/${name}-mobile-still.svg"><source media="(prefers-reduced-motion: reduce)" srcset="./assets/${name}-still.svg">`:''
 const img=`<picture>${still}<source media="(max-width: 760px)" srcset="./assets/${name}-mobile.svg"><img width="${id&&name!=='v2s'?50:100}%" src="./assets/${name}.svg" alt="${alt}"></picture>`
 return id?link(id,img):img
}
const rows=[
 ['Source-backed research notes','带出处的调研笔记','research-hub'],
 ['Extract intent from examples','从示例中提炼意图','de-anchor'],
 ['Live call translation','通话翻译','voice-bridge'],
 ['ComfyUI on Colab','云端生图','colab-comfyui-mcp'],
 ['Chat history and group files','聊天记录与群文件','wechat-chat-mcp','qq-group-files-mcp'],
 ['DSH plugins','DSH 插件','dsh-goal-tools','dsh-gui-pilot','dsh-qq-group-files']
]
for(const zh of [false,true]){
 const lang=(en,cn)=>zh?cn:en
 writeFileSync(lang('README.md','README.zh-CN.md'),`<!-- Generated by scripts/render.mjs -->

${lang('[简体中文](./README.zh-CN.md)','[English](./README.md)')}

<p>${picture('hero','kobold')}</p>

<p>${picture('v2s',lang('video2skill · Turn tutorial videos into SKILL.md files','video2skill · 将教程视频编译为 SKILL.md'),'video2skill')}</p>

<p>${picture('gui',lang('gui-pilot · Windows UI Automation','gui-pilot · Windows 控件操作'),'gui-pilot')}${picture('goal',lang('goal-tools · Stop hooks and circuit breaker','goal-tools · 停止钩子与熔断'),'goal-tools')}</p>

<p>${picture('nex',lang('NexDesk · Remote desktop and mesh','NexDesk · 远控与组网'),'nexdesk')}${picture('forge',lang('FVTT Map Forge · Offline map editor','FVTT Map Forge · 离线地图编辑'),'fvtt-map-forge')}</p>

[video2skill](https://github.com/sldgtr/video2skill#readme) · [goal-tools](https://github.com/sldgtr/goal-tools#readme) · [gui-pilot](https://github.com/sldgtr/gui-pilot#readme)

<details><summary><strong>${lang('More open-source tools &amp; plugins','更多开源工具与插件')}</strong></summary>
<ul>
${rows.map(([en,cn,...ids])=>'<li>'+lang(en,cn)+' — '+ids.map(id=>link(id)).join(' · ')+'</li>').join('\n')}
</ul>
</details>

[X @bbdgtr](https://x.com/bbdgtr)
`)
}
