export function art(){
  let seed=128
  const r=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const use=(id,x,y,s=1)=>`<use href="#art${id}" transform="translate(${x} ${y}) scale(${s})"/>`
  const grad=(id,a,b,x=0)=>`<linearGradient id="art${id}" x2="${x}" y2="1"><stop stop-color="#${a}"/><stop offset="1" stop-color="#${b}"/></linearGradient>`
  function blocks(base,h,c){
    let x=-10,d='',l='',w
    while(x<1200){
      w=8+r(33)
      const y=base-r(h)-((x>615&&x<730||x>1030)?r(h*1.4):0)
      d+=`M${x} 450V${y}h${w}V450M${x+3} ${y}v-${2+r(9)}h${r(w-4)}V${y}`
      l+=`M${x+1} ${y+2}h${w>>2}v88h-${w>>2}z`
      x+=w-1
    }
    return `<path fill="#${c}" d="${d}"/><path fill="url(#artWindows)" d="${l}"/>`
  }
  const pts=[[1,-174],[153,-87],[146,88],[-2,169],[-149,86],[-151,-86],[-7,-116],[104,62],[-104,56]]
  // Each face is specified by the tip, lower right and lower left on the unfolded die.
  const faces=['650','601','617','271','723','387','834','458','685','678']
  const values=[18,4,14,6,16,8,10,12,2,20]
  function numeral([a,b,c],i){
    if(values[i]===20)return '' // The front face is engraved with paths below.
    const axis=k=>[(b[k]-c[k])/200,((b[k]+c[k])/2-a[k])/173.205,(a[k]+b[k]+c[k])/3]
    const [ax,bx,cx]=axis(0),[ay,by,cy]=axis(1)
    const matrix=[ax,ay,bx,by,cx,cy].map(n=>n.toFixed(4)).join(' ')
    return `<g transform="matrix(${matrix})" fill="#f3f5f3" opacity="${[.89,.69,.9,.75,.72,.88,.76,.7,.94][i]}"><text font-family="Bahnschrift,Arial,sans-serif" font-weight="700" font-size="${values[i]>9?70:79}" text-anchor="middle" y="25">${values[i]}</text>${values[i]===6?'<path d="M-19 34h38v4h-38z"/>':''}</g>`
  }
  const facets=faces.map((f,i)=>{
    const p=[...f].map(j=>pts[j])
    const inset=t=>p.map(v=>v.map((a,k)=>+(a*(1-t)+p.reduce((s,b)=>s+b[k],0)*t/3).toFixed(1))).join(' ')
    const color=['#56616a','#252d33','url(#artR)','#141a22','#21272d','#070d14','#1c2731','#29343e','url(#artL)','url(#artF)'][i]
    return `<path d="M${inset(0)}Z" fill="${color}" stroke="#090d12" stroke-width="2"/><path d="M${inset(.043)}Z" fill="none" stroke="#dbe5e7" stroke-opacity=".52" stroke-width=".8"/><path d="M${inset(.1)}Z" fill="url(#artEtch)" opacity="${i===9?.23:.62}" stroke="#f2f6f6" stroke-width=".45" stroke-opacity=".55"/>${numeral(p,i)}`
  }).join('')
  return `<defs>
  ${grad('Sky','dce2e4','fcfcf7')+grad('L','8c999e','0e141d',.72)+grad('R','42444a','06090e',-.1)+grad('F','202933','05090e',.33)+grad('Ink','14202b','090f17')}
  <radialGradient id="artFog"><stop stop-color="#fff"/><stop offset="1" stop-color="#fdfcf7" stop-opacity="0"/></radialGradient>
  <pattern id="artEtch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path stroke="#ebfbff" stroke-opacity=".42" stroke-width=".65" d="M1 0v3"/></pattern>
  <pattern id="artWindows" width="6" height="5" patternUnits="userSpaceOnUse"><path stroke="#fff" stroke-opacity=".43" d="M0 1h5"/></pattern>
  <filter id="artGrain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  <g id="artCrane" stroke="currentColor" fill="none">
    <path stroke-width="2" d="M-4 163V0L0-28 5 0V163M-106 0H46v-5H-98Z"/>
    <path d="M-101-3L0-27 44-4M-58-4L0-27 27-5M-85 0v51l2 5 2-5V0M-4 0${rep(10,()=> 'l9 8-9 8')}M-95 0${rep(14,()=> 'l5-5 5 5')}"/>
    <path fill="currentColor" d="M-10 1H9v7H-10ZM31-6h16V6H31ZM-85 49h4v5h-4Z"/>
    <circle class="artLight" cy="-28" r="1.8" stroke="none" fill="#ff5028"/>
  </g>
  <g id="artSpire" fill="currentColor">
    <path d="M-19 230V72h6V16h5V0h10v5h9v18h4v47h8v160Z"/>
    <path fill="#fff" opacity=".37" d="M-13 16h6v152h-6ZM-5 2h2v117h-2Z"/>
    <path stroke="currentColor" fill="none" d="M-6 3v-42M1 6v-24M8 13v-37M-18 28H18v4H-18ZM-21 64h43v5h-43ZM-25 91h54v6h-54Z"/>
    <path fill="url(#artWindows)" d="M4 14h5v100H4Z"/>
    <circle class="artLight" cx="-6" cy="-39" r="1.7" fill="#ff5028"/>
  </g>
  <path id="artBird" d="M-12-5Q-5-5 0 0Q5-6 13-4Q6-4 1 3L-2 2Q-5-3-12-5"/>
  </defs>
  <style>@media(prefers-reduced-motion:no-preference){.artDie{animation:artFloat 8s ease-in-out infinite}.artLight{animation:artBlink 3.7s infinite}.artBirds{animation:artFly 14s ease-in-out infinite alternate}}@keyframes artFloat{50%{transform:translateY(-7px)}}@keyframes artBlink{40%,85%{opacity:.23}}@keyframes artFly{to{transform:translate(26px,-10px)}}</style>
  <g fill="#101923">
  <path fill="url(#artSky)" d="M0 0H1200V520H0Z"/>
  <ellipse fill="url(#artFog)" cx="271" cy="207" rx="730" ry="385"/>
  <circle cx="977" cy="158" r="138" fill="#ff5028"/>
  <g opacity=".62" color="#a6b3ba">
    ${use('Spire',676,209,.89)+use('Spire',716,160,1.1)+use('Spire',1131,144,1.35)+use('Spire',1083,240,.92)}
    <path fill="currentColor" d="M606 293h20v-41h18v17h21v128h-59ZM1138 228h41v-36h21v160h-62Z"/>
    ${blocks(374,45,'bac5cb')}
  </g>
  <ellipse fill="url(#artFog)" cx="791" cy="321" rx="698" ry="128"/>
  <g color="#788894">${use('Crane',645,264,.82)+use('Crane',1110,248,1.12)+use('Spire',1177,207,1.3)+use('Spire',80,342,.64)+use('Crane',403,326,.57)}</g>
  ${blocks(389,46,'99a6ad')}
  <path fill="#f3f5f4" opacity=".5" d="M0 344L794 383 1200 309V425H0Z"/>
  ${blocks(411,38,'63727d')}
  <g color="#394955">${use('Spire',589,347,.73)+use('Spire',1141,287,1.1)+use('Crane',221,353,.84)}</g>
  <path fill="none" stroke="#465660" d="M0 317Q158 431 347 355Q465 394 589 325Q913 487 1200 211M0 325Q162 432 347 358Q465 403 589 331Q913 500 1200 213M0 320Q167 450 347 355M1141 259Q1160 263 1200 248"/>
  <path fill="#34434e" d="M345 400v-52h4v52ZM337 354h20v2h-20ZM337 357h20v2h-20ZM0 398L735 406H970L1200 361V460H0Z"/>
  <g fill="#253541">
  <path d="M0 352L194 386 0 365ZM0 359v-47h4v47ZM468 410v-15h32v-7h6v7h9v15ZM669 407v-23h17v-7h2v7h10v23ZM1144 340v-36h8v-8h29v44Z"/>
  <path stroke="#253541" fill="none" d="M0 345L192 382M0 348L192 384M0 346${rep(14,()=> 'v9m13-6.5')}M426 403H722M426 398H722M426 398${rep(24,()=> 'v9m12-9')}"/>
  </g>
  <g class="artBirds">${[[619,152,.68],[657,130,.4],[640,163,.26],[693,92,.5],[1094,117,.84],[1131,83,.42],[1068,108,.33]].map(p=>use('Bird',...p)).join('')}</g>
  <ellipse cx="883" cy="381" rx="177" ry="49" fill="url(#artFog)" opacity=".8"/>
  <g class="artDie">
  <path d="M704 230l-13 14 11-3ZM741 105l-8-23 16 13ZM754 362l-20-11 11 18ZM1043 268l17-17-9 23ZM1053 327l-4-10 11 4ZM791 84l1-8 5 4ZM719 321l-4 7-2-9Z"/>
  <g transform="translate(876 246) rotate(-9) scale(.955)">
  ${facets}
  <path fill="#f6fbfc" opacity=".85" d="M-150-86L0-173-110-111ZM-148-85L-7-116-86-96ZM-104 56L-9-110-65-9ZM-104 56L103 62-34 60Z"/>
  <path fill="#ff6136" d="M2-173L152-87 104 62 149-86ZM105 63L146 88 118 72Z"/>
  <path stroke="#fafbf6" fill="none" stroke-width="11" d="M-45-7v-5q0-11 15-11t15 12v4c0 11-30 18-30 32v4h36M2-9q0-14 15-14T32-9v24q0 14-15 14T2 15Z"/>
  <path stroke="#fff" stroke-width="1.3" d="M-51 40H38M-14-54H2M-10-59h8"/>
  </g></g>
  <path fill="url(#artInk)" d="M0 375L457 416H976L1200 353V520H0Z"/>
  <path stroke="#131f29" stroke-width="2" fill="none" d="M0 363L461 411M0 368L461 413M960 409L1200 335M975 409L1200 341M0 363${rep(29,()=> 'v14m15-12.5')}M974 405${rep(17,()=> 'v15m14-19.3')}"/>
  <path fill="#0e1720" d="M0 379h24v-32h7v-14h8v14h3v43h103v-6h42v19h160v-14h33v9h14v27H0ZM1080 400v-41h23v-15h12v-33h6v33h7v15h22v-39h39v-42h11v129Z"/>
  <path fill="#ff5028" d="M63 392h12v3H63Zm16 0h5v3h-5ZM1102 373h17v3h-17ZM346 398h7v2h-7Z"/>
  <path fill="#808080" filter="url(#artGrain)" opacity=".16" d="M0 0H1200V520H0Z"/>
  </g>`.replace(/\n\s*/g,'')
}
