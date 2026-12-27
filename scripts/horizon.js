/* Carte stellaire · Rempart d’ambre
 * Coordonnées du Réseau. Le dessin, les hitboxes et les itinéraires utilisent
 * la même superellipse convexe. Aucun identifiant de lieu n’est ajouté au monde.
 */
window.CSM_HORIZON = (() => {
  'use strict';
  const X=2000, Y=1250, A=2820, B=1720, P=3.55;
  const power=(x,y)=>Math.abs(x)**P+Math.abs(y)**P;
  function inside(x,y,inset=0){
    return power((x-X)/(A-inset),(y-Y)/(B-inset))<=1;
  }
  // Ramener dans le périmètre les anciennes balises lors de la lecture uniquement.
  function project(x,y,inset=35){
    if(!Number.isFinite(+x)||!Number.isFinite(+y))return [X,Y];
    const k=power((x-X)/(A-inset),(y-Y)/(B-inset))**(1/P);
    return k>1?[X+(x-X)/k,Y+(y-Y)/k]:[+x,+y];
  }
  function position(p){
    if(!p||p.k!=='network'||inside(p.x,p.y))return p;
    const [x,y]=project(p.x,p.y);
    return {...p,x,y};
  }
  function leg(l){
    if(l.lvl?.k!=='network'||!l.pts?.some(p=>!inside(...p)))return l;
    const copy={...l,pts:l.pts.map(p=>project(...p))};
    delete copy._dd; delete copy._len; delete copy.d;
    return copy;
  }
  const tau=Math.PI*2;
  const slices=512, edge=[];
  let length=0;
  for(let i=0;i<=slices;i++){
    const angle=i/slices*tau, u=Math.cos(angle),v=Math.sin(angle),k=power(u,v)**(-1/P);
    const x=X+A*u*k,y=Y+B*v*k;
    const a=Math.sign(u)*Math.abs(u)**(P-1)/A,b=Math.sign(v)*Math.abs(v)**(P-1)/B,r=Math.hypot(a,b);
    if(i)length+=Math.hypot(x-edge[i-1].x,y-edge[i-1].y);
    edge.push({x,y,nx:a/r,ny:b/r,s:length});
  }
  const line=(d,step=2)=>edge.filter((_,i)=>!(i%step)).map((p,i)=>
    (i?'L':'M')+(p.x+d*p.nx).toFixed(1)+' '+(p.y+d*p.ny).toFixed(1)).join('')+'Z';
  // Le tracé vectoriel constitue également la cible de la souris en 3D.
  const path=line(0), rim=line(34);
  // La silhouette de secours est instanciée deux fois. Les animations SVG
  // suivent la pause de la carte et aucune partie du corps ne capte la souris.
  function leviathanSvg(){
    let scales='',teeth='';
    for(let i=0;i<18;i++){
      const s=715+i*250,r=284+Math.round(109*Math.sin(1.35*i));
      scales+='<path d="M1184 '+(s-323)+'C545 '+(s-278)+' '+(r-165)+' '+s+' '+r+' '+(s+500)+'Q431 '+(s+161)+' 1184 '+(s-323)+'Z"/>';
    }
    for(let i=0;i<10;i++){
      const x=32+40*i,h=58+(i*29)%63;
      teeth+='M'+x+' '+(115+29*i)+'l21 -'+h+'l11 '+(h+13)+'ZM'+x+' '+(7+2*i*i)+'l-17 '+h+'l45 -'+(h-5)+'Z';
    }
    return `<defs>
      <linearGradient id="lv-scale" x2="24%" y2="100%"><stop stop-color="#335881"/><stop offset=".18" stop-color="#141d3a"/><stop offset=".81" stop-color="#08091d"/><stop offset="1" stop-color="#713e2e"/></linearGradient>
      <radialGradient id="lv-iris"><stop stop-color="#ff923e" stop-opacity=".85"/><stop offset="1" stop-color="#f93a15" stop-opacity="0"/></radialGradient>
      <g id="lv-profile">
        <path fill="#06091b" d="M234 550C960 330 1906 1231 1685 3140Q1411 4950 1184 6700H405Q114 3720 234 550"/>
        <g fill="url(#lv-scale)">${scales}
          <path d="M713 393Q1617 870 1094 2225Q1073 1245 425 943ZM393 860Q1036 1380 947 2437Q741 1475 393 860"/>
          <path fill="#060714" d="M-144 34Q462 600 884 465Q575 -120 -104 9"/>
          <path d="M-104 9Q587 -235 884 465Q581 99 -104 9"/>
        </g>
        <path d="${teeth}" fill="#9b7460"/>
        <path fill="url(#lv-scale)" d="M-154 42Q286 548 295 1141Q423 924 781 1507Q1415 405 541 251Q311 240 -154 42"/>
        <path fill="url(#lv-scale)" stroke="#464d75" stroke-width="2" d="M-138 78Q85 358 384 387Q176 332 -138 78M144 423Q386 841 376 1328Q274 704 144 423M414 314Q777 471 922 881Q831 521 414 314M556 316Q847 420 994 670Q926 430 556 316"/>
        <path fill="none" stroke="#505a8f" stroke-width="8" d="M264 263C135 -259 982 -496 232 -1696M385 321C311 -75 890 -359 1145 -1618M33 8Q646 -651 54 -1501">
          <animateTransform attributeName="transform" type="rotate" values="-3 264 263;4 264 263;-3 264 263" dur="18s" repeatCount="indefinite"/>
        </path>
        <path fill="url(#lv-scale)" stroke="#594963" stroke-width="3" d="M169 276Q99 119 35 33Q188 126 169 276M313 315Q191 135 201 37Q326 163 313 315M152 417Q487 350 814 895Q482 432 152 417"/>
        <g transform="translate(255 478) rotate(41)">
          <ellipse rx="330" ry="197" fill="url(#lv-iris)"><animate attributeName="opacity" values=".65;1;.65" dur="7s" repeatCount="indefinite"/></ellipse>
          <path fill="#ffefb8" stroke="#ff853e" stroke-width="5" d="M-110 0Q0 -61 110 0Q0 61 -110 0M125 0Q186 -37 247 0Q186 37 125 0M255 0Q290 -22 325 0Q290 22 255 0"/>
          <path fill="#481c14" d="M0 -33Q23 0 0 33Q-23 0 0 -33M186 -19Q198 0 186 19Q174 0 186 -19M290 -11Q296 0 290 11Q284 0 290 -11"/>
        </g>
      </g>
    </defs>`+[1,-1].map(side=>`<g transform="translate(${X+side*A} ${Y+side*1450-(side<0?168:0)}) scale(${side} ${-side})">
      <use href="#lv-profile"><animateTransform attributeName="transform" type="translate" values="65 61;29 10;20 -65;56 -10;65 61" begin="${side===1?0:-11}s" dur="32s" repeatCount="indefinite"/></use>
    </g>`).join('');
  }
  function svg(){
    return '<g class="amber-wall"><g class="amber-flat" pointer-events="none">'+
      '<path d="M-25000 -25000h54000v54000h-54000Z '+path+'" fill="#060515" fill-opacity=".72" fill-rule="evenodd"/>'+
      leviathanSvg()+
      '<g fill="none" stroke="#ff9034"><path d="'+rim+'" opacity=".08" stroke-width="238"/>'+
      '<path d="'+rim+'" opacity=".16" stroke-width="116"/>'+
      '<path d="'+rim+'" stroke="#8a4930" stroke-width="58"/><path d="'+rim+'" stroke="#ffbf68" stroke-width="56" opacity=".69" stroke-dasharray="4 19 3 35 14 78"/>'+
      '<path d="'+rim+'" stroke="#ffaf52" stroke-width="32" opacity=".38" stroke-dasharray="111 6 76 8"/>'+
      '<path d="'+path+'" stroke="#ffda88" stroke-width="7"/><path d="'+line(-32)+'" stroke="#ffe2a6" stroke-width="2.5" opacity=".55"/></g></g>'+
      '<path class="amber-hit" d="'+rim+'" stroke="transparent" stroke-width="86" pointer-events="stroke" fill="none" tabindex="0" role="button" aria-label="Rempart d’ambre, frontière infranchissable"/></g>';
  }
  const vertex=`
    varying vec2 vArc;
    void main(){
      vArc=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const fragment=`
    varying vec2 vArc;
    uniform float uTime,uOp,uHover;
    float hash(float x){return fract(sin(mod(x,942.)*13.187)*803.965);}
    float line(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
    void main(){
      float t=uTime;
      float s=vArc.x, d=vArc.y;
      float aa=max(.12,fwidth(d)*.62);
      float ledge=abs(d);
      float pulse=pow(.5+.5*cos(s*.0013971-t*.37),22.);
      float intensity=.58+.12*cos(s*.019+.5)+.1*sin(s*.037)+.4*pulse+.23*uHover;
      // Lumière indirecte sous les éclats de matière.
      float warmth=exp(-ledge*.012)*intensity;
      float veil=smoothstep(-5.,98.,d);
      vec3 bg=vec3(.014,.013,.047);
      vec3 light=vec3(.99,.44,.085);
      vec3 sheen=vec3(1.,.79,.44);
      vec3 col=light*(.34*warmth+.18*exp(-abs(d-34.)*.013));
      col+=vec3(.025,.034,.105)*smoothstep(68.,350.,d)*exp(-d*.0017);
      float alpha=.81*veil+.6*warmth*(1.-veil);
      if(d<155.){
        // Trois rangs de prismes décalés. La cassure des faces reste visible au zoom.
        float row=floor(d/23.);
        float h=s+row*27.+d*(.75-.55*mod(row,2.));
        float block=floor(h/94.);
        float rand=hash(block+141.*row);
        float u=fract(h/94.),v=fract(d/23.);
        float seam=min(min(u,1.-u)*94.,min(v,1.-v)*23.);
        float diagonal=abs(u-v);
        float facet=step(u,v)*.28+.17*step(1.-u,v)+.24*diagonal+.06*rand;
        float tile=1.-smoothstep(.72,1.04,d/(30.+rand*51.+pulse*15.));
        float mask=smoothstep(-2.,4.,d)*tile;
        float seamLight=line(seam,1.3,aa)+.5*line(diagonal*22.,.6,aa);
        vec3 amber=mix(vec3(.19,.071,.036),vec3(.99,.52,.163),facet*rand+.22*rand);
        col+=mask*(amber*intensity+sheen*seamLight*(.1+.35*rand));
        alpha=mix(alpha,.96,mask);
        // Une seule ligne continue du côté habité et des filaments en retrait.
        float energy=line(d,2.7,aa)+.4*line(d+5.,.66,aa);
        float wire=.38*line(d+25.,.86,aa)+.15*line(d+39.,.8,aa);
        float phase=fract(s*.0023-t*.021);
        float ray=pow(max(0.,1.-phase),19.)*line(d+25.,1.4,aa);
        float glint=exp(-abs(d+2.)*.13);
        col+=mix(sheen,vec3(1.,.96,.79),pulse)*intensity*(energy+wire+ray+.37*glint);
        alpha=min(1.,alpha+.56*(energy+wire+ray));
        float grit=hash(floor(s*.71)+floor(d*.38)*27.);
        col+=light*(grit-.5)*.11*warmth;
      }
      alpha*=smoothstep(-230.,-95.,d);
      gl_FragColor=vec4(bg+col/max(alpha,.001),alpha*uOp);
    }`;
  function create(T,root,addMat){
    const uniforms={uTime:{value:0},uOp:{value:1},uHover:{value:0}};
    function mesh(pos,coord,index,vs,fs,order){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(coord,2));
      geo.setIndex(index);
      const mat=addMat(new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms,
        transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}));
      mat.forceSinglePass=true;
      const obj=new T.Mesh(geo,mat);
      obj.renderOrder=order;root.add(obj);
    }
    const pos=[],coord=[],index=[],distances=[-235,0,180,750,25000],cols=distances.length;
    edge.forEach((p,i)=>{
      for(let j=0;j<cols;j++){
        const d=distances[j],k=i*cols+j;
        pos.push(p.x+p.nx*d,-p.y-p.ny*d,0);
        coord.push(p.s,d);
        if(i&&j)index.push(k-cols-1,k-cols,k,k-cols-1,k,k-1);
      }
    });
    mesh(pos,coord,index,vertex,fragment,45);
    flakes(mesh);
    leviathans(mesh);
    root.userData.horizon=uniforms;
  }
  function flakes(mesh){
    // Éclats brisés à l’extérieur du sceau et nervures des grandes clés d’ambre.
    let seed=910650;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const xyz=[],attrs=[],ids=[];
    function shard(p,u,d,w,h,bend,hot){
      const j=xyz.length/3, a=rand(),phase=p.s/length*2*Math.PI*5;
      for(const [x,y,br] of [[-w,0,.33],[0,-h,.5],[w,0,.26],[bend,h,.04],[.15*w,h*.5,1.]]){
        const l=u+x,r=d+y;
        xyz.push(p.x+p.nx*r-p.ny*l,-p.y-p.ny*r-p.nx*l,0);
        attrs.push(hot*(br+.1*a),phase);
      }
      for(let i=0;i<4;i++)ids.push(j+i,j+(i+1)%4,j+4);
    }
    for(let i=0;i<512;i++){
      const p=edge[i],h=rand()**3;
      shard(p,0,47+h*23,6+rand()*33,12+h*42,rand()*52-33,.21+rand()*.8);
      shard(p,rand()*25,98+rand()**2*136,1+rand()*8,1+rand()**5*21,rand()*12,.16+rand()*.54);
      if(i%32===0){
        shard(p,0,65,41,73,0,1.18);
        shard(p,0,57,20,70,0,1.62);
      }
    }
    mesh(xyz,attrs,ids,vertex,`
      varying vec2 vArc;uniform float uTime,uOp,uHover;
      void main(){
        float hot=vArc.x*(.81+.16*cos(vArc.y-uTime*.37)+.15*uHover);
        vec3 c=mix(vec3(.085,.044,.061),vec3(1.,.52,.13),hot);
        c+=vec3(.14,.41,.62)*smoothstep(.8,1.35,hot);
        gl_FragColor=vec4(c,.88*uOp);
      }`,46);
  }
  function leviathans(mesh){
    // Modèle en profil. Le museau, la crête et la colonne parcourent ensemble plus
    // de deux hauteurs du Réseau. Chaque paire de pièces partage la même déformation.
    const xyz=[],attrs=[],ids=[],pi=Math.PI, sin=Math.sin,cos=Math.cos;
    function build(side){
      function at(r,s,z,light,emission=0,part=0){
        xyz.push(X+side*(A+r),-Y+side*(s-1450),z*.055);
        attrs.push(light,emission+part*8);
      }
      function sheet(n,m,fn){
        const offset=xyz.length/3;
        for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
          fn(i/n,j/m);
          if(!i||!j)continue;
          const k=offset+i*(m+1)+j;
          ids.push(k-m-2,k-m-1,k,k-m-2,k,k-1);
        }
      }
      // Section elliptique d'une nageoire ou d'une plaque, portée par une
      // courbe de Bézier cubique. Les deux arêtes ont des reflets différents.
      function blade(points,light,edge,part=0,n=16,m=4){
        const [a,b,c,d]=points;
        let x,y,z,w,dx,dy;
        sheet(n,m,(t,v)=>{
          if(!v){
            const u=1-t,l=u*u*u,j=3*u*u*t,k=3*u*t*t,q=t*t*t;
            x=a[0]*l+b[0]*j+c[0]*k+d[0]*q; y=a[1]*l+b[1]*j+c[1]*k+d[1]*q;
            z=a[2]*l+b[2]*j+c[2]*k+d[2]*q; w=a[3]*l+b[3]*j+c[3]*k+d[3]*q;
            dx=(b[0]-a[0])*u*u+2*(c[0]-b[0])*u*t+(d[0]-c[0])*t*t;
            dy=(b[1]-a[1])*u*u+2*(c[1]-b[1])*u*t+(d[1]-c[1])*t*t;
            const inv=1/Math.max(.0001,Math.hypot(dx,dy));
            dx*=inv; dy*=inv;
          }
          const q=2*v-1, ridge=1-q*q;
          at(x-dy*w*q,y+dx*w*q,z+ridge*w*.62,
            light*(.33+.54*v+.42*ridge)*(.75+.25*sin(t*pi)),
            edge*(.85*v**10+.13*(1-v)**8+.025)*(.52+.48*sin(t*pi)),part);
        });
      }
      const back=s=>856+142*sin(s*.00169-1.6)+63*sin(s*.0038);
      const girth=s=>604+140*sin(s*.00102-.2)+63*sin(s*.0023);
      // Crêtes dorsales en profondeur, puis les deux grands voiles pectoraux.
      for(let j=0;j<14;j++){
        const s=730+j*303, r=back(s)+girth(s)*.7;
        blade([[r-260,s,4,125],[r+160,s+140,80,113],[r+230,s+460,50,45],[r+522,s+750,0,0]],.43,.47,1,10);
      }
      for(let j=0;j<5;j++){
        const r=900+j*93,h=1090+j*343;
        blade([[750,h-280,0,64],[r+160,h,230,487],[r+750,h+520,100,150],[r+810,h+1900,10,0]],.34,.4,1,19);
      }
      // La courbe de la colonne est commune à la carapace, aux écailles
      // réfléchissantes du ventre et à l'ondulation musculaire.
      sheet(78,20,(t,v)=>{
        const s=577+t*7040, a=(v-.5)*pi, r=girth(s), x=sin(a);
        const shoulder=Math.min(1,(s-577)/621);
        at(back(s)+r*x*(.53+.47*sin(shoulder*pi*.5)),s,r*cos(a)*.56,.14+.23*(1-v)+.1*cos(s*.026-2*x)+.33*Math.abs(x)**13);
      });
      // Branchies et plaques ventrales en éventail. Les pointes ondulent
      // plus lentement que les membranes en retrait.
      for(let j=17;j>=0;j--){
        const s=712+j*242+21*sin(j*1.72),r=back(s), w=girth(s), h=490+249*sin(.43*j+1);
        blade([[r-.67*w,s-50,281,55],[r-1.10*w,s+20,230,47],[r-1.23*w,s+295,66,21],[back(s+h)-girth(s+h)-128+75*sin(j*.93),s+h,86,0]],.54,-.74,1,12,3);
        blade([[r+.55*w,s-250,230,0],[r-.5*w,s-160,486,204],[r-.91*w,s+231,327,117],[back(s+h)-girth(s+h)-18,s+h,75,0]],.41,.91,0,16,5);
        blade([[r+.18*w,s+80,300,1],[r-.6*w,s+147,418,27],[r-.79*w,s+230,246,17],[back(s+460)-girth(s+460)*.89,s+460,110,0]],.13,1.26*(.67+.33*sin(j*.91)),0,13,2);
      }
      // Boucliers de la nuque et longues nageoires en forme de faucille.
      for(let j=9;j>=0;j--){
        const s=595+j*288, r=back(s);
        blade([[r-350,s,401,12],[r+220,s-100,572,343],[r+390,s+360,386,162],[r+420,s+875,130,0]],.34,.59,0,16,5);
      }
      for(let j=0;j<(side<0?5:4);j++){
        const s=480+j*121, r=948-j*126;
        blade([[r,s,460,0],[r-287,s+650,448,158],[r+521,s+873,482,80],[r-90,s+1980-j*295,235,0]],.34,.69,1,23,5);
      }
      // Ouverture buccale, mâchoire inférieure articulée et fanons.
      blade([[-125,33,331,0],[210,157,358,201],[335,200,382,253],[732,590,426,0]],.011,0,0,19);
      blade([[-106,8,425,0],[148,-85,399,148],[721,12,392,448],[931,702,424,0]],.29,-.48,2,22,6);
      for(let j=0;j<12;j++){
        const t=j/11, r=2+t*480+9*cos(j*2.7), s=15+t*t*t*213;
        const h=41+52*Math.sin(t*8.6+.22)**6;
        blade([[r,s-3,425,3],[r-16,s+5,408,22],[r-17,s+.63*h,417,7],[r-24+15*sin(j),s+h,428,0]],.54,-.71,2,6,3);
      }
      blade([[-106,8,425,0],[216,-5,434,38],[393,1,422,29],[607,288,432,0]],.35,-.73,2,17);
      for(let j=0;j<5;j++){
        const s=419+j*138, r=614+j*109;
        blade([[r,s,449,0],[r-126,s-346,387,145],[r+371,-110,104,75],[r+490,-876+j*251,82,0]],.3,.5,1,20);
      }
      // Plaques du crâne, arcade oculaire et défenses. La lumière chaude
      // provient de la face qui regarde les fortifications d'ambre.
      blade([[-182,34,518,0],[223,421,464,190],[513,702,540,537],[934,1419,452,0]],.26,-.46,0,32,12);
      for(let j=0;j<11;j++){
        const t=j/10, r=-8+t*410+5*cos(3*j),s=125+176*t+104*t*t;
        const h=68+84*Math.cos(10*t+side*.4)**8;
        blade([[r,s+24,432,22],[r+3,s-25,445,21],[r+15,s-h*.46,448,13],[r+36-14*cos(j),s-h,428,0]],.58,-.64,0,6,3);
      }
      blade([[-182,34,518,0],[-13,291,499,80],[484,252,486,94],[696,628,491,0]],.32,-.78,0,23,6);
      blade([[-166,52,482,0],[-59,307,512,47],[161,403,612,78],[354,550,553,0]],.44,-.64,0,19,6);
      blade([[-93,121,533,0],[19,313,598,26],[88,359,573,18],[142,374,569,0]],.16,-.87,0,14);
      // Chevrons osseux et écailles de la joue.
      for(let j=5;j>=0;j--){
        const x=313+90*j, s=357-26*j;
        blade([[x,s,528,5],[x+50,s+178,642,80],[x+312,s+219,619,93],[x+460,s+580,566,0]],.39,.64,0,14,6);
        blade([[x+19,s+7,527,0],[x+128,s+88,545,22],[x+340,s+97,541,40],[x+359,s+324,543,0]],.27,-.54,0,14);
      }
      // Aigrettes et antennes sensorielles. Leur longueur dépasse le cadre
      // même au recul maximal pour garder les corps sans extrémité visible.
      blade([[355,414,552,0],[152,243,599,33],[792,-363,193,10],[261,-1973,147,0]],.36,.96,1,35,3);
      blade([[414,385,549,0],[249,168,541,23],[1023,-92,273,6],[819,-1458,231,0]],.3,.83,1,29,3);
      blade([[16,-6,453,0],[260,-197,437,22],[463,-763,213,5],[-199,-1361,199,0]],.33,-.87,1,31,3);
      blade([[161,-20,468,0],[465,-215,424,17],[513,-758,225,6],[135,-1810,201,0]],.35,.76,1,31,3);
      blade([[581,322,554,0],[701,-128,446,42],[1257,-532,256,7],[1233,-2173,132,0]],.41,.7,1,29,3);
      // Grandes défenses qui s'enroulent en avant des mandibules.
      blade([[250,357,607,0],[234,207,578,53],[178,138,542,32],[side>0?86:39,side>0?27:-31,488,0]],.42,-.57,0,15);
      blade([[483,346,602,0],[340,212,532,58],[389,73,472,27],[292,-48,438,0]],.45,-.58,0,16);
      blade([[48,366,631,0],[252,726,658,167],[584,706,649,230],[887,1352,517,0]],.3,.66,0,24,8);
      blade([[337,681,632,0],[603,749,622,115],[795,1027,638,126],[827,1694,536,0]],.33,.75,0,20,6);
      blade([[429,753,638,0],[705,877,659,8],[793,1204,648,13],[792,1483,627,0]],.32,.68,0,22,3);
      blade([[38,362,611,0],[234,643,686,71],[295,978,556,81],[361,1583,352,0]],.4,-.79,0,22,6);
      blade([[91,383,620,0],[229,543,676,40],[473,469,643,70],[624,596,589,0]],.26,.62,0,20);
      // Yeux enchâssés. Iris, pupille étroite et éclat sont des surfaces
      // distinctes qui partagent la respiration de la tête.
      function eye(x,y,scale){
        function lens(w,h,z,light,emission,angle,part=0){
          sheet(15,5,(t,v)=>{
            const a=(2*t-1)*w*scale,b=sin(pi*t)**.86*(2*v-1)*h*scale;
            at(x+a*cos(angle)-b*sin(angle),y+a*sin(angle)+b*cos(angle),z+18*sin(pi*v),
              part===3?b:light,emission*(.32+.68*sin(t*pi)*sin(v*pi)),part);
          });
        }
        lens(132,57,690,.012,0,.73);
        lens(109,32,717,0,-2.66,.73,3);
        lens(12,30,733,0,0,.73,3);
      }
      eye(250,475,1);
      eye(387,577,.57);
      eye(474,651,.33);
    }
    build(1);build(-1);
    mesh(xyz,attrs,ids,`
      uniform float uTime;
      varying vec3 vPoint;
      varying vec2 vLocal,vDetail;
      void main(){
        float side=sign(position.x-2000.);
        float r=abs(position.x-2000.)-2820., s=1450.+side*(position.y+1250.);
        float a=uTime*.227+side*2., w=s*.00238-a;
        float swim=smoothstep(530.,2380.,s);
        float part=floor((uv.y+3.)/8.);
        float breath=sin(a*1.72+s*.00088);
        vec3 p=position;
        r+=16.+52.*cos(a*.67)+21.*sin(w)+swim*(99.*sin(w)+45.*cos(.68*w));
        // Le deuxième animal remonte vers l'arc polaire. Sa mâchoire
        // reste ainsi visible au-dessus de la barre latérale.
        float north=side<0.?1.-smoothstep(530.,1910.,s):0.;
        r-=139.*north;
        float surge=91.*sin(.59*a)+17.*cos(a*1.6)-223.*north;
        if(part==1.){
          r+=sin(1.7*w-a+r*.0015)*(.21+.79*(1.-smoothstep(-990.,380.,s)))*128.+32.*sin(1.1*w);
          surge+=21.*sin(w-.7*a);
        }
        if(part==2.)surge-=24.*(1.+breath)*clamp(1.-r*.0015,0.,1.);
        if(part==3.){
          float blink=pow(max(0.,cos(.9*a)),164.);
          surge-=.74*blink*uv.x; r+=.66*blink*uv.x;
        }
        p.y+=side*surge;
        // Réserver la lisière du rempart, y compris au sommet des vagues.
        float y=min(.86,abs(p.y+1250.)/1890.);
        float limit=2990.*pow(1.-pow(y,3.55),1./3.55)-2820.;
        r=limit+.5*((r-limit)+sqrt((r-limit)*(r-limit)+22600.));
        p.x=2000.+side*(2820.+r);
        vLocal=vec2(abs(position.x-2000.)-2820.,s);
        vPoint=vec3(p.xy,p.z*18.);
        vDetail=vec2(part==3.?0.:uv.x,uv.y-part*8.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,`
      varying vec3 vPoint;
      varying vec2 vLocal,vDetail;
      uniform float uTime,uOp,uHover;
      void main(){
        vec3 n=normalize(cross(dFdx(vPoint),dFdy(vPoint))+vec3(0.,0.,.000001));
        float side=sign(vPoint.x-2000.);
        n.xy*=side;
        float t=uTime*.227+side*2.;
        float s=vLocal.y,r=vLocal.x;
        float diffuse=max(0.,dot(n,vec3(-.84,.22,.46)));
        float ice=max(0.,dot(n,vec3(.69,.64,.34)));
        float edge=pow(1.-clamp(n.z,0.,1.),3.);
        float light=vDetail.x;
        float amber=exp(-max(0.,r-75.)*.0025)*(.64+.17*cos(s*.00113-1.63*t)+.21*uHover);
        float pulse=pow(.5+.5*cos(s*.0071+r*.0037-2.7*t),7.);
        // Fines écailles irisées suivant la courbure des plaques.
        vec2 q=vec2(.042*r+.023*s,.038*s-.021*r)+n.xy*.8;
        q.x+=.5*floor(q.y);
        vec2 cell=fract(q)-.5;
        float fleck=fract(sin(dot(mod(floor(q),173.),vec2(43.27,16.3)))*4153.);
        float scale=.83+.11*fleck+.05*cos((s-r)*.087+sin(r*.028)+sin(s*.041));
        vec3 skin=vec3(.004,.006,.023);
        vec3 sun=vec3(1.,.48,.174), moon=mix(vec3(.32,.33,.92),vec3(.12,.52,.9),side*.5+.5);
        skin+=light*(vec3(.073,.092,.19)+moon*(.39*ice+.36*edge))*scale;
        skin+=sun*amber*light*(.34*diffuse+.57*pow(diffuse,12.)+.29*edge);
        float blue=max(0.,vDetail.y), orange=max(0.,-vDetail.y);
        skin+=moon*blue*(.54+.52*pulse);
        float bead=smoothstep(.952,.989,fleck)*(1.-smoothstep(.025,.205,length(cell)));
        skin+=moon*bead*(.15+.86*pulse)*smoothstep(.06,.32,light);
        skin+=sun*orange*(.38+.77*amber+.08*pulse);
        // Une lueur se répand sur les plaques qui entourent les yeux.
        vec2 orbit=vec2(r-250.,s-475.);
        float halo=length(vec2(dot(orbit,vec2(.73,.68))*.48,dot(orbit,vec2(-.68,.73))));
        skin+=vec3(.94,.23,.041)*exp(-halo*.012)*(.61+.085*sin(t));
        skin+=vec3(.66,.65,.83)*smoothstep(1.26,2.4,orange);
        float fog=1.-.88*smoothstep(1050.,2590.,r);
        gl_FragColor=vec4(skin,uOp*fog*(1.-smoothstep(5980.,7580.,s)));
      }`,47);
  }
  return {inside,project,position,leg,svg,create,path};
})();
