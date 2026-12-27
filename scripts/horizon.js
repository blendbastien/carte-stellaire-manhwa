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
  function svg(){
    return '<g class="amber-wall"><g class="amber-flat" pointer-events="none">'+
      '<path d="M-25000 -25000h54000v54000h-54000Z '+path+'" fill="#060515" fill-opacity=".72" fill-rule="evenodd"/>'+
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
    // Corps fuselés, nageoires, fanons et écailles se déforment le long de la
    // même colonne vertébrale. Le déphasage augmente de la mâchoire à la queue.
    const xyz=[],attrs=[],ids=[];
    function whale(side,origin,scale,phase){
      const sin=Math.sin,cos=Math.cos,pi=Math.PI;
      function at(t,v,z,shade){
        const index=xyz.length/3, a=sin(9*t+phase)*135+sin(5*t-.2)*63;
        const r=A+379+scale*(a*.72+v);
        xyz.push(X+side*r,-(origin-side*scale*t*2590),z*.1);
        attrs.push(t,shade);
        return index;
      }
      function sheet(n,m,fn){
        const origin=xyz.length/3;
        for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
          fn(i/n,j/m);
          if(!i||!j)continue;
          const k=origin+i*(m+1)+j;
          ids.push(k-m-2,k-m-1,k,k-m-2,k,k-1);
        }
      }
      function radius(t){
        return (168*Math.sqrt(1-Math.exp(-45*Math.max(0,t)))*(1-t)**1.39+
          31*Math.exp(-((t-.155)**2)*96)+14*sin(t*pi));
      }
      // Le ventre est éclairé par le sceau, le dos disparaît dans le vide.
      sheet(110,22,(t,u)=>{
        const theta=(u-.5)*pi,v=sin(theta),light=Math.max(0.,-v*.74+cos(theta)*.33);
        const scalePattern=.68+.32*cos(137*t+v*3.1);
        const rim=Math.abs(v)**16;
        at(t,radius(t)*v,radius(t)*cos(theta),.075+.27*light*scalePattern+.38*rim);
      });
      // Crêtes de la carapace, plus longues sur l’échine.
      for(let j=0;j<30;j++){
        const a=.1+j*.024, w=radius(a);
        for(const s of [-1,1]){
          sheet(6,3,(u,k)=>{
            const q=k*2-1;
            const t=a+(.029+w*.00021)*u+q*.014*(1-u);
            const y=s*w*(.56+.41*u+sin(u*pi*.7)*(s===1?.66:.29)+q*(1-u)*.4);
            at(t,y,w*(.94-u*.1)+2,.13+(1-k)*.31+.095*sin(u*pi)+.23*(1-u)**7);
          });
        }
      }
      // Pectorales et lobes de la nageoire caudale.
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          sheet(22,5,(u,k)=>{
            const t=.165+j*.045+.28*u+.073*(1-u)*k;
            const v=s*(110+(s>0?392-95*j:138-39*j)*Math.sin(u*1.65)+(k-.5)*(1-u)*158);
            at(t,v,155*(1-u),.09+.18*k+.19*(1-u)*Math.abs(2*k-1)**5+.18*sin(u*3+j));
          });
        }
        sheet(14,5,(u,k)=>{
          at(.802+.22*u+.033*(1-u)*k,s*(238*u+(1-u)*(k-.3)*90+42*sin(4*u)),28,.12+.17*k+.31*u**8);
        });
      }
      // Visière, mandibules recourbées, éventails de filaments et yeux.
      for(const s of [-1,1]){
        sheet(26,7,(u,k)=>{
          const a=sin(pi*u)**.7;
          at(.26*u-.028+.032*k,s*(a*(66+131*k)+(1-u)*14),
            181+22*a*(1-k),.08+.22*k+.36*k**10+.23*(1-u)**3);
        });
        for(let j=0;j<4;j++){
          sheet(38,1,(u,k)=>{
            const t=.09+.008*j-.2*u+.057*u*u;
            const y=s*(118+154*u+26*j*u+27*sin(6*u+j*.8)+(k-.5)*(1-u)*(j?4:14));
            at(t,y,175,.4+.29*(1-u));
          });
        }
        for(let j=0;j<7;j++){
          sheet(6,2,(u,k)=>{
            at(.143+j*.016+u*.026,s*(28+u*95+k*6),212,.31+.57*(1-j/9)*(1-u)*k);
          });
        }
        for(let j=0;j<3;j++){
          sheet(12,2,(u,k)=>{
            at(.04+.014*j+.02*u,s*(44+19*j+25*u+(k-.5)*sin(pi*u)*(21-j*4)),215,1.08+(.62-.14*j)*sin(pi*u));
          });
        }
      }
    }
    whale(1,2060,1.,1.4);
    whale(-1,310,.91,2.38);
    mesh(xyz,attrs,ids,`
      uniform float uTime;
      varying vec2 vArc;varying float vEdge;varying vec3 vPoint;
      void main(){
        float t=uv.x, side=sign(position.x-2000.);
        float phase=uTime*.39+side*2.;
        vec3 p=position;
        p.x+=side*((28.+115.*max(0.,t))*sin(t*10.-phase)+35.*cos(.6*phase));
        p.y+=side*(76.*cos(.57*phase)+27.*sin(phase-t*7.));
        float r=abs(p.x-2000.)-2820.;
        p.x=2000.+side*(2820.+123.+max(0.,r-123.)*.82);
        vArc=uv; vEdge=r; vPoint=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,`
      varying vec2 vArc;varying float vEdge;varying vec3 vPoint;
      uniform float uTime,uOp;
      void main(){
        float h=vArc.y;
        vec3 n=normalize(cross(dFdx(vPoint*vec3(1.,1.,8.)),dFdy(vPoint*vec3(1.,1.,8.))));
        float side=sign(vPoint.x-2000.);
        float rim=max(0.,dot(n,normalize(vec3(-side,.35,.1))));
        float shimmer=.6+.4*sin(241.*vArc.x+3.*sin(vEdge*.02));
        vec3 skin=mix(vec3(.006,.009,.031),vec3(.32,.33,.62),pow(max(h,0.),1.55));
        skin+=vec3(.47,.21,.085)*rim*.54*exp(-abs(vEdge-130.)*.003);
        skin+=vec3(.039,.071,.18)*shimmer*(1.-n.z);
        skin+=vec3(.11,.095,.15)*pow(max(0.,cos(vArc.x*39.-.6*uTime)),15.)*h;
        if(h>1.)skin=mix(vec3(.6,.21,.23),vec3(1.,.79,.48),smoothstep(1.05,1.65,h));
        gl_FragColor=vec4(skin,uOp*smoothstep(82.,180.,vEdge)*(1.-.75*smoothstep(.72,1.05,vArc.x)));
      }`,47);
  }

  return {inside,project,position,leg,svg,create,path};
})();
