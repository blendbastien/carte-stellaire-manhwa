/* Paysages · Un seul panorama décodé à la fois, sans créer un autre contexte WebGL.
 * La caméra suit le repère du SVG. Les phénomènes atmosphériques sont dessinés
 * indépendamment, dans le repère du tableau, à une résolution plafonnée. */
window.CSM_PAYSAGES=(()=>{
  'use strict';
  const styles={
    // Effet, couleur des particules, foyer de lumière en coordonnées du paysage.
    eos:        ['rain','#ffd488',.79,.67],
    andromeda:  ['squall','#bfeaff',.47,.26],
    clockwork:  ['steam','#ffce86',.73,.27],
    cordelia:   ['firefly','#fcff87',.47,.26],
    eryndor:    ['petal','#ff5069',.55,.18],
    hyperion:   ['wind','#fff6c4',.69,.36],
    inertia:    ['transit','#c2abff',.63,.32],
    nova:       ['rain','#a0dfff',.74,.34],
    triangulum: ['petal','#ff8186',.59,.66],
    astropolis: ['transit','#ffdfa0',.18,.49],
    vulcanis:   ['forge','#ffac54',.65,.71],
    lava:       ['ember','#ff7948',.63,.28],
    ice:        ['snow','#d8fcff',.32,.19],
    ocean:      ['spray','#ffedd3',.48,.41],
    jungle:     ['firefly','#dcff94',.43,.17],
    crystal:    ['glint','#e6ceff',.66,.47],
    desert:     ['dust','#ffd28b',.47,.38],
    moon:       ['void','#cae2ff',.67,.31],
    rock:       ['mist','#ffd5af',.51,.19],
    storm:      ['squall','#bfc4ff',.54,.34],
    toxic:      ['fume','#eaff74',.43,.59],
    dark:       ['void','#ba92ff',.51,.19],
    earth:      ['wind','#ffe6a3',.21,.19],
    mars:       ['dust','#ffbc8f',.75,.30],
    saturne:    ['cloud','#ffdaa3',.60,.38],
    shatter:    ['glint','#ff9ed6',.52,.46],
    sim:        ['pixels','#6effff',.55,.45],
    ship:       ['transit','#ffd8ad',.61,.39],
    mercure:    ['void','#ffe1b5',.59,.41],
    venus:      ['fume','#ffbd5b',.45,.42],
    lune:       ['void','#d4e5ff',.53,.21],
    jupiter:    ['cloud','#ffd3ab',.44,.52],
    uranus:     ['cloud','#a1fff4',.15,.16],
    neptune:    ['tempest','#85beff',.68,.37]
  };
  const solar=['mercure','venus','earth','mars','jupiter','saturne','uranus','neptune'];
  const unique={eos:'eos',vulcanis:'vulcanis','inertia-astropolis':'astropolis','novasphere-halo-station':'inertia',
    'automne-automne':'nova','colisee-l-arene':'astropolis','ascension-la-tour':'triangulum',
    'ascension-seuil':'nova','kryel-kryel':'crystal'};
  function select(b){
    const maj=b.ref?.maj;
    if(maj&&styles[maj])return maj;
    if(unique[b.id])return unique[b.id];
    if(/^sol-[0-7]$/.test(b.id))return solar[Number(b.id.slice(4))];
    if(b.k==='moon'&&b.n==='La Lune')return 'lune';
    if(b.k==='gas'){
      if(b.ring)return 'saturne';
      const n=parseInt(String(b.c).slice(1),16);
      return (n>>16)>(n&255)?'jupiter':(n>>8&255)>165?'uranus':'neptune';
    }
    if(b.k==='machine')return b.n==='Balancier'?'clockwork':'vulcanis';
    if(b.k==='station')return 'inertia';
    if(b.k==='sky')return 'hyperion';
    if(b.k==='dome')return 'nova';
    return styles[b.k]?b.k:'rock';
  }
  function label(b){
    return b.k==='gas'?'Atmosphère':b.k==='ship'?'À bord':b.k==='station'?'Baie orbitale':
      b.k==='sim'?'Immersion':b.zone||b.k==='shatter'?'Fragments':'Vue terrestre';
  }
  let pending=null,active=null,images={},warn;
  function prepare(b,key){
    const name=select(b),url=images[key]||'';
    if(pending?.name===name&&pending.url===url)return pending;
    const img=new Image();
    img.decoding='async';img.draggable=false;img.alt='';
    img.src=url||'../assets/paysages/'+name+'.webp';
    pending={img,name,url};
    return pending;
  }
  // On ne charge que l'astre affiché. Une modification en cours de visite
  // conserve la caméra, le canevas des effets et l'image jusqu'au chargement.
  function setImages(urls,warning){
    images=urls||{};
    if(warning)warn=warning;
    const a=active;
    if(a&&a.url!==(images[a.key]||''))install(a,prepare(a.body,a.key));
  }
  function install(a,{img,url,name}){
    pending=null;
    if(a.loading)a.loading.onload=a.loading.onerror=null;
    a.loading=img;a.url=url;
    let custom=!!url;
    function show(){
      if(active!==a||a.loading!==img)return;
      img.onload=img.onerror=null;a.loading=null;
      if(a.img!==img)a.img.replaceWith(img);
      a.img=img;a.custom=custom;
      a.stage.classList.toggle('indisponible',img.hidden);
      a.size();
    }
    img.onload=show;
    img.onerror=()=>{
      if(custom){
        custom=false;
        img.src='../assets/paysages/'+name+'.webp';
        warn?.(a.body.n);
      }else{img.hidden=true;show();}
    };
    if(img.complete){if(img.naturalWidth)show();else img.onerror();}
  }
  const tau=Math.PI*2;
  const frac=a=>a-Math.floor(a);
  function paint(scene){
    const {ctx:x,canvas:c,mode,light,verts,sprite,veil,time:t,sx,sy}=scene;
    if(!x)return;
    const w=c.width,h=c.height,u=w/1024;
    x.clearRect(0,0,w,h);
    x.globalCompositeOperation='lighter';
    function glow(px,py,rx,ry,alpha,src=veil){
      x.globalAlpha=Math.max(0,Math.min(1,alpha));
      x.drawImage(src,(px-rx)*w,(py-ry)*h,2*rx*w,2*ry*h);
    }
    const fire=mode==='forge'||mode==='ember';
    const lightning=mode==='squall'||mode==='tempest';
    const shower=mode==='rain'||mode==='squall';
    const mist=mode==='mist'||mode==='cloud'||mode==='steam'||mode==='dust'||mode==='fume'||fire||mode==='snow';
    const pulse=.5+.3*Math.sin(t*1.72)+.2*Math.sin(t*3.86);
    glow(sx,sy,.27,.39,(fire ? .13:.038)+(fire ? .19:.075)*pulse);
    if(fire){
      glow(.31,.60,.21,.27,.15+.04*Math.cos(2.4*t));
      glow(.76,.71,.24,.14,.12+.065*Math.sin(t*3));
    }
    if(lightning){
      const k=t%10.8,flash=Math.exp(-((k-2.7)**2)*13)+.6*Math.exp(-((k-3.23)**2)*42);
      if(flash>.005)glow(sx,.22,.46,.61,.41*flash);
    }
    if(mist){
      for(let j=0;j<6;j++){
        const f=frac(.42*j+t*(.016+.002*j)),s=j%2;
        const height=mode==='cloud' ? .37:mode==='steam'||fire ? .46:.68;
        glow(f*1.55-.28,height+.08*s+.09*Math.sin(j*3.72+t*.16),.37,.11+.09*s,
          (.053+.021*s)*Math.sin(f*Math.PI));
      }
    }
    x.strokeStyle=light;x.fillStyle=light;
    let i=0;
    for(const a of verts){
      const depth=a[2],speed=.38+depth*.92,phase=a[3];
      const life=frac(a[1]+t*(.09+.13*depth));
      const size=(.32+depth*depth*1.32)*u;
      const glimmer=.5+.5*Math.sin(phase+t*(.83+1.67*depth));
      let px=a[0],py=a[1],alpha=.3;
      i++;
      if(shower){
        py=frac(py+t*speed*1.15);px=frac(px-t*speed*.14);
        x.globalAlpha=.17*depth+.065;
        x.lineWidth=size*.7;x.beginPath();x.moveTo(px*w,py*h);x.lineTo(px*w-4*size,py*h+14*size);x.stroke();
        continue;
      }
      if(mode==='cloud'||mode==='dust'||mode==='wind'||mode==='snow'||mode==='mist'){
        const ice=mode==='snow',dust=mode==='dust';
        px=frac(px+t*speed*(dust ? .18:.041)+.014*Math.sin(t+phase));
        py=ice?frac(py+t*speed*.12):(dust ? .62+.38*py:py)+.025*Math.cos(phase+t*.72);
        alpha=(ice ? .84:dust ? .58:.45)*(.23+.77*glimmer);
      }else if(mode==='void'||mode==='glint'){
        py*=mode==='void' ? .39:.89;
        alpha=glimmer**7*.89;
        if(mode==='glint'&&i%4===0){
          x.globalAlpha=alpha*.59;
          x.fillRect(px*w-5*size,py*h-.34,10*size,.68);
          x.fillRect(px*w-.36,py*h-7*size,.72,14*size);
        }
      }else if(mode==='transit'){
        if(i<=5){
          px=frac(px+t*(i%2 ? .052:-.037));py=.18+a[1]*.35;
          const sign=i%2?1:-1;
          x.globalAlpha=.41;x.fillRect(px*w,py*h,-sign*15*size,.8*size);
          glow(px,py,.012,.014,.77,sprite);
          continue;
        }
        alpha=.65*glimmer**6;
      }else if(mode==='spray'){
        py=.58+py*.25;
        px+=.008*Math.sin(phase+t);
        x.globalAlpha=.63*glimmer**4;
        x.fillRect(px*w,py*h,size*4,size*.74);
        continue;
      }else if(mode==='pixels'){
        py=frac(py-speed*t*.06);alpha=glimmer**3*.83;
        x.globalAlpha=alpha;x.fillRect(px*w,py*h,size*2,size*2);
        continue;
      }else if(mode==='petal'){
        py=frac(py+t*.083*speed);px=frac(px+t*.052+.036*Math.cos(t*1.1+phase));
        x.globalAlpha=.85;x.lineWidth=size*1.35;
        x.beginPath();x.moveTo(px*w,py*h);x.lineTo(px*w+3.1*size*Math.cos(phase+t*2),py*h+2*size*Math.sin(phase+t));x.stroke();
        continue;
      }else if(mode==='firefly'){
        px+=.023*Math.cos(t*.83+phase);py+=.049*Math.sin(t*.51+phase);
        alpha=.82*glimmer**2;
      }else{
        py=(fire ? .82:.98)-life*(fire ? .54:.64);
        px+=.068*life+.012*Math.sin(phase+life*7);
        alpha=Math.sin(life*Math.PI)*(.38+.55*glimmer);
      }
      if(alpha<.025)continue;
      if(fire||mode==='firefly'||mode==='fume'||mode==='glint'||depth>.88){
        let s=size*(mode==='firefly'?7:4);
        x.globalAlpha=alpha;x.drawImage(sprite,px*w-s,py*h-s,2*s,2*s);
      }
      x.globalAlpha=alpha;
      if(fire)x.fillRect(px*w,py*h,size*.86,size*2.35);
      else{x.beginPath();x.arc(px*w,py*h,size*.82,0,tau);x.fill();}
    }
    x.globalAlpha=1;
  }
  function radial(color,point){
    const c=document.createElement('canvas'),s=point?32:128;
    c.width=c.height=s;
    const x=c.getContext('2d'),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
    g.addColorStop(0,point?'#ffffff':color);g.addColorStop(point ? .16:.41,color+(point?'9e':'59'));g.addColorStop(1,color+'00');
    x.fillStyle=g;x.fillRect(0,0,s,s);return c;
  }
  function animate(now){
    const a=active;
    if(!a)return;
    a.raf=0;
    if(!a.live)return;
    if(now-a.last>=32){
      if(a.last)a.time+=Math.min(.08,(now-a.last)*.001);
      a.last=now;paint(a);
    }
    a.raf=requestAnimationFrame(animate);
  }
  function motion(live){
    const a=active;
    if(!a||a.live===live)return;
    a.live=live;a.last=0;
    if(live)a.raf=requestAnimationFrame(animate);
    else {cancelAnimationFrame(a.raf);a.raf=0;}
  }
  function frame(view){
    const a=active;
    if(!a)return;
    a.view=view;
    const z=4000/view.w,k=Math.min(a.w/view.w,a.h/view.h);
    const dx=(2000-view.x-view.w*.5)*k,dy=(1250-view.y-view.h*.5)*k;
    a.scene.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+z+')';
  }
  function close(){
    if(!active)return;
    motion(false);active.observer.disconnect();active.stage.remove();
    if(active.loading)active.loading.onload=active.loading.onerror=null;
    active=null;
  }
  function open(wrap,svg,body,loc,live,key){
    close();
    const art=prepare(body,key),{name,img}=art;
    const [mode,light,sx,sy]=styles[name];
    const stage=document.createElement('section'),scene=document.createElement('div'),c=document.createElement('canvas');
    const card=document.createElement('div'),eyebrow=document.createElement('span'),title=document.createElement('strong');
    stage.id='paysage';stage.setAttribute('aria-label',label(body));
    scene.className='paysage-art';
    c.width=1024;c.height=512;c.setAttribute('aria-hidden','true');
    scene.append(img,c);
    card.className='paysage-nom';eyebrow.textContent=label(body);
    title.textContent=body.n;
    card.append(eyebrow,title);stage.append(scene,card);
    stage.style.setProperty('--soleil',light);
    wrap.insertBefore(stage,svg);
    let seed=5;
    for(const ch of [loc.gal,loc.sys,body.id,body.n].join('|'))seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const n=mode==='rain'||mode==='squall'?240:mode==='snow'||mode==='forge'?132:mode==='void'?48:81;
    const verts=Array.from({length:n},()=>[rand(),rand(),rand(),rand()*tau]);
    const a=active={stage,scene,img,body,key,size,canvas:c,ctx:c.getContext('2d'),verts,mode,light,sx,sy,
      sprite:radial(light,true),veil:radial(light,false),time:rand()*8,last:0,raf:0,live:false};
    function size(){
      if(active!==a)return;
      a.w=wrap.clientWidth;a.h=wrap.clientHeight;
      if(!a.w||!a.h)return;
      // Le cadrage centré (object-fit:cover) évite un canevas géant sur les
      // formats verticaux. Le décor local conserve ses points de lumière.
      const ratio=a.custom?a.w/a.h:a.img.naturalWidth/(a.img.naturalHeight||1)||2;
      const w=Math.ceil(Math.max(a.w,a.h*ratio));
      scene.style.width=w+'px';scene.style.height=Math.ceil(w/ratio)+'px';
      if(a.view)frame(a.view);
    }
    install(a,art);
    a.observer=new ResizeObserver(size);a.observer.observe(wrap);
    size();paint(a);motion(live);
  }
  return {open,close,prepare,label,frame,motion,select,setImages};
})();
