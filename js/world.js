/* העולם התלת־ממדי. נטען רק כשיש WebGL; בלעדיו index.html נשאר דף טקסט והדשבורדים נפתחים בעמוד רגיל. */
/* ---------- העולם ---------- */
const LITE=matchMedia('(max-width:800px), (pointer:coarse)').matches;
const R=new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio,LITE?1.5:1.75);R.setPixelRatio(ratio);
const scene=new THREE.Scene(),N=SEC.length,GAP=26;
const A=new THREE.Color('#05081a'),B=new THREE.Color('#0a0a26'),Cc=new THREE.Color('#1c0c2a');
const SKIES=SEC.map((_,i)=>{const k=i/(N-1);return k<.55?A.clone().lerp(B,k/.55):B.clone().lerp(Cc,(k-.55)/.45)});
scene.background=SKIES[0].clone();scene.fog=new THREE.Fog(SKIES[0].clone(),24,58);
const cam=new THREE.PerspectiveCamera(46,1,.1,200);
scene.add(new THREE.HemisphereLight(0xffffff,0x6b76b8,.55));
const sun=new THREE.DirectionalLight(0xfff1dc,.55);sun.position.set(8,16,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;
Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});sun.shadow.radius=5;scene.add(sun,sun.target);
/* מרקם החלל-זמן: רשת מקומטת וחלולה, עם שקע כבידה מתחת לכל תחנה והדפנות מתעקלות למעלה */
function warp(x,z){
  const far=Math.max(0,Math.abs(x)-9),near=Math.max(-(N-1),Math.min(0,Math.round(z/GAP)))*GAP,r2=x*x+(z-near)*(z-near);
  return -.9+Math.sin(x*.21+z*.13)*.7+Math.sin(z*.19-x*.09)*.6+Math.min(15,far*far*.012*(1.2+Math.sin(z*.09+x*.16)))-13/(1+r2/12)*(near>-(N-1)*GAP?1:.35);
}
(()=>{const pos=[],col=[],c0=new THREE.Color(0x5c86ff),c1=new THREE.Color(0xdfe8ff),t=new THREE.Color(),
  X=56,Z0=34,Z1=-GAP*(N-1)-60,step=LITE?2.6:2,seg=LITE?1.3:.8;
  const put=(x,z)=>{const y=warp(x,z);pos.push(x,y,z);t.copy(c0).lerp(c1,Math.max(0,Math.min(1,(-y-1.4)/6)));col.push(t.r,t.g,t.b)};
  for(let x=-X;x<=X;x+=step)for(let z=Z0;z>Z1;z-=seg){put(x,z);put(x,z-seg)}
  for(let z=Z0;z>Z1;z-=step)for(let x=-X;x<X;x+=seg){put(x,z);put(x+seg,z)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.7})));
})();

const cube=new THREE.BoxGeometry(1,1,1),EDGE=new THREE.EdgesGeometry(cube),LINE=0x8fa6ee;
const flat=(color,o={})=>new THREE.MeshBasicMaterial({color,...o});
function fade(top,bottom){const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),r=g.createLinearGradient(0,0,0,128);
  r.addColorStop(0,top);r.addColorStop(1,bottom);g.fillStyle=r;g.fillRect(0,0,4,128);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),toneMapped:false})}
/* סדר הפאות בקופסה: ימין, שמאל, למעלה, למטה, קדימה, אחורה */
const box=(right,left,top,bottom,front)=>[flat(right),flat(left),flat(top),flat(bottom),front,flat(bottom)];
const PANEL=box(0x2b3c85,0x1a2659,0x5569bd,0x10183a,fade('#26346f','#101940'));
const WARM=box(0xa8481f,0x7a3216,0xf08a50,0x4a1e0e,fade('#c85a26','#6e2c12'));
const WHITE=new THREE.MeshStandardMaterial({color:0xdfe6ff,roughness:.35,metalness:.15,emissive:0x1c2660}),ACCENT=new THREE.MeshStandardMaterial({color:0xff7a3c,roughness:.35,emissive:0x7a2a08});
const stroke=(color=LINE,opacity=.75)=>new THREE.LineBasicMaterial({color,transparent:true,opacity});
function edged(geo,fill,p,parent){if(Array.isArray(fill)&&geo!==cube)fill=flat(0x24336f);const o=mesh(geo,fill,p,parent),e=new THREE.LineSegments(geo===cube?EDGE:new THREE.EdgesGeometry(geo),stroke());
  e.raycast=()=>{};o.add(e);o.userData.edge=e.material;return o}
const ring=(r,parent,color=LINE,opacity=.8)=>{const o=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:96},(_,i)=>new THREE.Vector3(Math.cos(i/96*6.2832)*r,Math.sin(i/96*6.2832)*r,0))),stroke(color,opacity));o.raycast=()=>{};parent.add(o);return o};
function mesh(geo,m,p,parent){const o=new THREE.Mesh(geo,m);o.position.set(...p);parent.add(o);return o}
const stations=SEC.map((_,i)=>{const g=new THREE.Group();g.position.z=-i*GAP;scene.add(g);return g});
const S=k=>stations[at(k)];
const targets=SEC.map(()=>[]),hit=[];
function target(key,j,o,top){const s=at(key),t={s,j,o,top,base:o.scale.clone(),edges:[]};targets[s][j]=t;o.traverse(x=>{x.userData.t=t;if(x.userData.edge)t.edges.push(x.userData.edge)});hit.push(o)}

/* כל פריט הוא מסך דק שמראה את הדבר עצמו (js/cards.js).
   במחשב כולם יחד על קיר; בטלפון אחד גדול באמצע, השכנים מציצים ומדפדפים באצבע */
const cards=[];
function place(key,j,g,pos,w,h){cards.push({s:at(key),j,g,pos,w,h,ry:-pos[0]*.06});g.position.set(...pos)}
function card(key,j,item,pos,w=2.4,h=1.65){
  const g=new THREE.Group();S(key).add(g);
  const o=edged(cube,box(0xc9cfe2,0xaab2cc,0xf2f4fb,0x8a93b0,Cards.make(key,j,item,EN,LITE)),[0,0,0],g);o.scale.set(w,h,.12);
  target(key,j,g,h/2+.3);place(key,j,g,[pos[0],pos[1],pos[2]+pos[0]*pos[0]*.035],w,h);
}
/* רשת: ממלאת מימין לשמאל, מלמעלה למטה */
const grid=(i,n,cols,dx,dy,top)=>{const r=Math.floor(i/cols),inRow=Math.min(cols,n-r*cols),c=i%cols;return[((inRow-1)/2-c)*dx,top-r*dy,(r%2)*-.3]};

/* דשבורדים: חמישה מסכים קדמיים והשאר מאחור. בטלפון שורה אחת, ורואים מסך אחד בכל פעם */
const TL=new THREE.TextureLoader(),screens=[];
DATA.dash.forEach((d,i)=>{const front=i<5,k=front?i:i-5,a=front?(2-k)*.5:(.5-k)*.6,g=new THREE.Group(),
  y=front?[2.3,2.9,3.3,2.9,2.3][k]:6,rad=front?6.6:9.5;
  g.userData.wide={p:new THREE.Vector3(Math.sin(a)*rad,y,-Math.cos(a)*rad+4.5),ry:-a*.85};S('dash').add(g);
  const bezel=edged(cube,PANEL,[0,0,0],g);bezel.scale.set(3.08,1.94,.14);
  const tx=TL.load(`img/${d.id}.jpg?v=2`);tx.anisotropy=8;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(2.98,1.84),new THREE.MeshBasicMaterial({map:tx,toneMapped:false,fog:false}));p.position.z=.08;g.add(p);
  screens[i]=g;target('dash',i,g,1.4)});
/* סוכנים: ארבעה מסכים */
DATA.proj.forEach((it,j)=>card('proj',j,it,grid(j,4,2,3.15,2.25,4.3),2.95,2.03));
const orb=new THREE.SphereGeometry(.055,8,6);
/* המוח: מוח אמיתי מהצד, שתי אונות מקופלות, מוח קטן וגזע */
const brain=new THREE.Group();brain.position.set(0,3.1,0);S('brain').add(brain);
function lobe(n,cx,cy,cz,rx,ry,rz,fold,col,keep){
  n=Math.round(n);const P=[],C=[],c=new THREE.Color(),a=new THREE.Color(col[0]),b=new THREE.Color(col[1]);
  for(let i=0;i<n;i++){const u=1-(i+.5)/n*2,r=Math.sqrt(1-u*u),t=i*2.39996,x=r*Math.cos(t),y=u,z=r*Math.sin(t);
    /* הקפלים: מציירים רק את הנקודות שעל "רכס" של גל מעוות, וכך נוצרים פיתולים */
    const w=Math.sin(x*fold+Math.sin(y*fold*.9+z*2)*1.9)+Math.sin(y*fold*1.15+Math.sin(z*fold*.8+x*3)*1.7)+Math.sin(z*fold*.95+Math.sin(x*fold*1.1)*1.5);
    if(Math.abs(w)>keep)continue;
    const lift=1+(1-Math.abs(w)/keep)*.06,flatY=y<-.35?-.35+(y+.35)*.45:y;
    P.push(cx+x*rx*lift,cy+flatY*ry*lift,cz+z*rz*lift);c.copy(a).lerp(b,(x+1)/2);C.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  brain.add(new THREE.Points(g,new THREE.PointsMaterial({size:.095,map:beadTex,vertexColors:true,transparent:true,depthWrite:false,fog:false})));
}
const beadTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.55,'#fff');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
const Q=LITE?.4:.8;
lobe(26000*Q,0,.3,.55,3.1,2.15,.95,8.5,['#8f7dff','#ff8fc4'],.62);
lobe(14000*Q,0,.3,-.55,3.1,2.15,.95,8.5,['#5a62c8','#a866a8'],.5);
lobe(6000*Q,1.75,-1.3,0,1.15,.72,1.05,15,['#ff9a6a','#ffc08a'],.55);
{const stem=new THREE.CatmullRomCurve3([[.55,-.9,0],[.9,-1.75,0],[.8,-2.55,0]].map(p=>new THREE.Vector3(...p)));
  brain.add(new THREE.Mesh(new THREE.TubeGeometry(stem,24,.16,12),new THREE.MeshBasicMaterial({color:0x6c62c4,transparent:true,opacity:.5})))}
/* שמונה הנושאים יושבים על פני המוח */
[[-2.5,.5],[-1.5,1.75],[0,2.15],[1.6,1.8],[2.7,.6],[-1.9,-.55],[-.45,.45],[1.15,.35]].forEach(([x,y],i)=>{
  const o=mesh(new THREE.SphereGeometry(.15,16,12),i<6?WHITE:ACCENT,[x,y,1.55],brain);ring(.3,o);target('brain',i,o,.6)});
/* כלים, בקרות ואישי */
['tools','ctrl','apps'].forEach(k=>DATA[k].forEach((it,j)=>card(k,j,it,grid(j,DATA[k].length,DATA[k].length>9?4:3,2.55,1.85,5.1))));
/* תעודה: נייר בהיר, מסגרת כפולה, שם הקורס, הגוף והתאריך וחותם קטן */
function certFace(c){
  const k=LITE?.7:1,cv=document.createElement('canvas');cv.width=880*k;cv.height=640*k;const g=cv.getContext('2d'),t=new THREE.CanvasTexture(cv);t.anisotropy=8;g.scale(k,k);
  const wrap=(text,max)=>text.split(' ').reduce((a,w)=>{const l=a.at(-1),n=l?l+' '+w:w;if(g.measureText(n).width>max&&l)a.push(w);else a[a.length-1]=n;return a},['']);
  const draw=()=>{g.fillStyle='#f7f5ee';g.fillRect(0,0,880,640);
    g.strokeStyle='#1d2a5c';g.lineWidth=10;g.strokeRect(26,26,828,588);g.lineWidth=2;g.strokeRect(46,46,788,548);
    g.textAlign='center';g.direction='ltr';g.fillStyle='#c2410c';g.font='500 34px Rubik,sans-serif';g.fillText('CERTIFICATE',440,128);
    g.fillStyle='#111723';g.font='700 62px Rubik,sans-serif';const lines=wrap(c.t,720);lines.forEach((l,k)=>g.fillText(l,440,262-(lines.length-1)*36+k*74));
    g.direction=EN?'ltr':'rtl';g.fillStyle='#4b5468';g.font='400 38px Rubik,sans-serif';g.fillText(c.d||'',440,426);
    g.strokeStyle='#9aa3bd';g.lineWidth=2;g.beginPath();g.moveTo(250,478);g.lineTo(630,478);g.stroke();
    g.fillStyle='#ff6a2b';g.beginPath();g.arc(440,540,34,0,6.29);g.fill();g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(424,541);g.lineTo(436,553);g.lineTo(458,528);g.stroke();
    t.needsUpdate=true};
  draw();document.fonts&&document.fonts.ready.then(draw);
  return new THREE.MeshBasicMaterial({map:t,color:0xf0f2fa,toneMapped:false,fog:false});
}
DATA.cert.forEach((c,i)=>{const g=new THREE.Group();S('cert').add(g);
  const o=edged(cube,box(0xc9cfe2,0xaab2cc,0xf2f4fb,0x8a93b0,certFace(c)),[0,0,0],g);o.scale.set(2.85,2.07,.14);
  target('cert',i,g,1.6);place('cert',i,g,[i%2?-1.55:1.55,4.2-(i>>1)*2.35,0],2.85,2.07)});
/* טכנולוגיות: טבעת לווינים */
SEC[at('skills')].items.forEach((it,j,all)=>card('skills',j,it,grid(j,all.length,3,2.55,1.85,5.1)));
/* הדמות המצוירת (js/me.js) הולכת איתך מתחנה לתחנה */
Me.init();
/* שביל, שלג וסמן */
/* השביל נגמר בתחנת הסיום, אצל השולחן, ולא ממשיך הלאה */
const END=-(N-1)*GAP+8;
const flatWay=new THREE.CatmullRomCurve3([...Array.from({length:N*2},(_,i)=>new THREE.Vector3(Math.sin(i*1.4)*2.6,0,6-i*GAP/2)).filter(p=>p.z>END+6),new THREE.Vector3(0,0,END)]);
const way=new THREE.CatmullRomCurve3(flatWay.getSpacedPoints(N*14).map(p=>new THREE.Vector3(p.x,Math.max(-1.6,warp(p.x,p.z))+.15,p.z)));
scene.add(new THREE.Mesh(new THREE.TubeGeometry(way,500,.055,6),new THREE.MeshBasicMaterial({color:0xff9a5c,fog:false})));
const runners=Array.from({length:46},(_,i)=>{const o=new THREE.Mesh(orb,new THREE.MeshBasicMaterial({color:0xff6a2b}));scene.add(o);return{o,s:i/46}});
Sky.init(scene,ratio,LITE);
/* ---------- כניסה לדשבורד: החלון גדל מתוך המסך שנבחר ---------- */
function zoom(j){
  const d=DATA.dash[j];if(!d.id||dlg.open)return;chime(330,.6);
  const p=screens[j].getWorldPosition(new THREE.Vector3()).project(cam),x=(p.x+1)/2*innerWidth,y=(1-p.y)/2*innerHeight;
  dlgt.textContent=d.t;dlg.querySelector('iframe').src=`dash/dash.html${EN?'?lang=en&v=8':'?v=8'}#/${d.id}`;dlg.showModal();
  const w=dlg.offsetWidth,h=dlg.offsetHeight;
  dlg.style.transformOrigin=`${x-(innerWidth-w)/2}px ${y-(innerHeight-h)/2}px`;
}
/* לחיצה מחוץ לחלון סוגרת אותו */
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.querySelector('button').onclick=()=>dlg.close();
addEventListener('message',e=>{if(e.data==='dash-close'&&e.source===dlg.querySelector('iframe').contentWindow)dlg.close()});

/* ---------- עכבר ולחיצה ---------- */
let mx=0,my=0,px=-1,py=-1,cur=0,here=0,fx=0,down=null;
const ray=new THREE.Raycaster(),v=new THREE.Vector3();
const under=(x,y)=>{ray.setFromCamera({x:x/c.clientWidth*2-1,y:-y/c.clientHeight*2+1},cam);
  const h=ray.intersectObjects(targets[here].map(t=>t.o),true)[0];return h&&h.object.userData.t};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;px=e.clientX;py=e.clientY});
c.onpointerdown=e=>down=[e.clientX,e.clientY];
c.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){pick(here,sel[here]+((dx>0)!==EN?1:-1));chime()}});
c.onclick=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;const t=under(e.clientX,e.clientY);if(!t)return;
  pick(t.s,t.j);if(t.s===at('dash'))zoom(t.j);else chime()};
addEventListener('keydown',e=>{if(dlg.open)return;if(e.key===_t('ArrowLeft','ArrowRight'))pick(here,sel[here]+1);if(e.key===_t('ArrowRight','ArrowLeft'))pick(here,sel[here]-1)});
function size(){R.setSize(c.clientWidth,c.clientHeight,false);cam.aspect=c.clientWidth/c.clientHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
let last=null,slow=16,count=0,prev=0;
/* המצלמה מתאימה כל תחנה לשטח הפנוי שליד הטקסט, כדי ששום דבר לא ייחתך או יוסתר.
   לכל תחנה: מרכז (x,y) וחצי רוחב וגובה של מה שצריך להיכנס. */
const BOX={intro:[0,2.4,4.4,2.5],exp:[0,3.25,4.3,2.4],dash:[0,3.6,7.2,3.5],proj:[0,3.2,3.3,2.4],brain:[0,2.9,3.7,2.85],
  tools:[0,3.25,5.3,2.9],ctrl:[0,3.25,4,2.9],apps:[0,3.25,4,2.9],cert:[0,3,3.1,2.4],skills:[0,3.25,4,2.9],contact:[0,2.9,2.4,2.9]};
const WALL=[0,3,2.05,1.55],NARROW={dash:[0,2.2,1.8,2.15],intro:[0,2.4,4.1,2.4],exp:WALL,proj:WALL,tools:WALL,ctrl:WALL,apps:WALL,cert:WALL,skills:WALL};
let view=null;
function fit(wide){
  const W=c.clientWidth,H=c.clientHeight,el=ins[here],r=el.getBoundingClientRect(),head=wide?70:66;
  const free=wide?(EN?[r.right+30,head,W-30,H-70]:[30,head,r.left-30,H-70]):[8,head,W-8,0];
  if(!wide){ /* התיבה דביקה לתחתית: הגובה הפנוי הוא מה שמעל הטקסט */
    free[3]=Math.max(head+150,H-(el.offsetHeight+80)-6)}
  /* רצועה בתחתית השטח הפנוי שמורה לדמות, כדי שלא תסתיר את התצוגה */
  const floor=wide?H-70:free[3]+4,man=wide?Math.min(H*.34,300):Math.min(165,(free[3]-head)*.36);
  if(SEC[here].key!=='contact')free[3]=Math.min(free[3],floor-man*(wide?.66:.8));
  const b=(!wide&&NARROW[SEC[here].key])||BOX[SEC[here].key],tan=Math.tan(cam.fov*Math.PI/360);
  /* desktop: the character has its own column, so the screens use the full height beside it */
  const room=wide&&!['intro','contact','dash'].includes(SEC[here].key)?[EN?free[0]:free[0]+W*.15,free[1],EN?free[2]-W*.15:free[2],H-84]:free;
  const fw=(room[2]-room[0])/W,fh=(room[3]-room[1])/H;
  const d=Math.max(b[2]/(tan*cam.aspect*fw),b[3]/(tan*fh))*1.06+1.5;
  return{x:b[0],y:b[1],d,ox:W/2-(room[0]+room[2])/2,oy:H/2-(room[1]+room[3])/2,free,floor,man};
}
const clamp=x=>Math.max(0,Math.min(1,x))||0; /* ||0: חלון בגובה אפס נותן 0/0 ותוקע את המצלמה */
function frame(t){
  /* מחשב שלא עומד בקצב מקבל תמונה מעט פחות חדה, ואז היא חלקה */
  if(prev&&t-prev<200)slow+=(t-prev-slow)*.05;prev=t;
  if(++count>90&&slow>22&&ratio>.7){ratio=Math.max(.7,ratio-.2);R.setPixelRatio(ratio);size();count=0;slow=16}
  if(dlg.open){requestAnimationFrame(frame);return} /* דשבורד פתוח: לא מציירים מאחוריו */
  t*=.001;
  const mt=REDUCED?0:t; // זמן התנועה: קפוא למי שביקש פחות תנועה
  let s=0;secs.forEach((el,i)=>{const r=el.getBoundingClientRect();if(r.top<=1)s=i+clamp(-r.top/r.height);
    /* הטקסט מתעמעם ביציאה ובכניסה כדי שלא יתנגשו */
    const top=el.firstChild.getBoundingClientRect().top,h=innerHeight,o=top<0?1-clamp(-top/(h*.16)):1-clamp((top-h*.04)/(h*.3));
    ins[i].style.opacity=o;ins[i].classList.toggle('gone',o<.3)});
  const i=Math.floor(s),f=clamp(s-i),goal=i+f*f*(3-2*f);
  const steps=Math.min(6,Math.max(0,t-(last===null?t:last))*60||1);last=t; /* כמה פריימים של 60 לשנייה עברו */
  const blend=k=>1-Math.pow(1-k,steps);
  cur+=(goal-cur)*(REDUCED?1:blend(.16));
  const now=Math.min(N-1,Math.round(cur));
  if(now!==here||!dots.querySelector('[aria-current=true]')){here=now;[...dots.children].forEach((b,k)=>b.setAttribute('aria-current',k===here));
    const d=dots.children[here];dots.scrollBy({left:d.getBoundingClientRect().left+d.offsetWidth/2-innerWidth/2,behavior:'smooth'})}
  brand.style.opacity=here===0?0:1;
  const wide=innerWidth>800,a=Math.floor(cur),b=Math.min(N-1,a+1),mixK=cur-a;
  scene.background.copy(SKIES[a]).lerp(SKIES[b],mixK);scene.fog.color.copy(scene.background);
  const z=-cur*GAP,arc=REDUCED?0:Math.sin(mixK*Math.PI);
  stations.forEach((g,k)=>{g.visible=Math.abs(k-cur)<.8});
  const tg=targets[here][sel[here]];
  /* מסכי הדשבורדים והמדליות מסתדרים לפי רוחב החלון */
  screens.forEach((g,k)=>{const w=g.userData.wide,n=k-sel[at('dash')];
    v.set(wide?w.p.x:n*(EN?3.7:-3.7),wide?w.p.y+Math.sin(mt+k*1.7)*.1:3,wide?w.p.z:(n?-1.2:0));
    g.position.lerp(v,REDUCED?1:blend(.14));g.rotation.y=wide?w.ry:0});
  cards.forEach(k=>{if(!stations[k.s].visible)return;const n=k.j-sel[k.s],g=k.g;
    if(wide){v.set(k.pos[0]*(EN&&k.s===at('cert')?-1:1),k.pos[1]+Math.sin(mt+k.j*1.3)*.05,k.pos[2]);g.visible=true}
    else{v.set(n*(EN?3.75:-3.75),3+Math.sin(mt+k.j)*.04,n?-1.4:.2);g.visible=Math.abs(n)<=1}
    g.position.lerp(v,REDUCED?1:blend(.16));g.rotation.y=wide?k.ry+Math.sin(mt*.7+k.j*1.3)*.05:-n*.12;
    k.scale=wide?1:3.5/k.w});
  const want=fit(wide);
  if(!view)view={...want};
  const ease=REDUCED?1:blend(.12);for(const k of ['x','y','d','ox','oy'])view[k]+=(want[k]-view[k])*ease;
  scene.fog.near=view.d+7;scene.fog.far=view.d+42;
  const W=c.clientWidth,H=c.clientHeight;
  {const lift=wide?.17:.24;
    cam.position.set(view.x+(REDUCED?0:mx*2)+arc*3,view.y+view.d*lift-(REDUCED?0:my*1.2)+arc*3,z+view.d);cam.lookAt(view.x,view.y,z);
    cam.setViewOffset(W,H,view.ox,view.oy,W,H)}
  /* הדמות: כל שתי תחנות היא עוברת לצד השני של השטח הפנוי (הליכה מהצד), ובשאר המעברים הולכת לעומק */
  {const f=want.free,key=SEC[here].key,fw=f[2]-f[0],big=key==='contact'||key==='intro';
   /* תמיד באותו צד, הרחוק מהטקסט: כך כל מעבר בין תחנות הוא הליכה קדימה ולא חצייה הצידה */
   const side=(at,off)=>EN?1-(big?off:at):(big?off:at);
   const to=wide?{x:f[0]+fw*side(.14,.28),y:H-(big?84:70),h:big?H*(key==='intro'?.72:.66):want.man}
                :{x:W*side(.17,.3),y:want.floor,h:big?(want.floor-70)*.8:want.man};
   to.mid=(f[0]+f[2])/2;
   Me.update(steps/60,t,to,{station:here,still:REDUCED,invite:key==='dash'&&!dlg.open?_t('לחצו ותנסו!','Click and try!'):'',open:()=>zoom(sel[here]),pose:{intro:'hello',dash:'point',ctrl:'mag',apps:'scope',cert:'medal',brain:'work',contact:'desk'}[key]});}
  sun.position.set(8,16,z+6);sun.target.position.set(0,0,z);
  runners.forEach(r=>{way.getPointAt((r.s+mt*.012)%1,r.o.position);r.o.position.y+=.08});
  brain.rotation.y=Math.sin(mt*.25)*.28;
  Sky.update(mt,z);
  const over=px>=0&&under(px,py);c.style.cursor=over?'pointer':'';
  targets.forEach(list=>list.forEach(o=>{const on=o===tg,c2=cards.find(q=>q.g===o.o),k=(on?1.07:(o===over?1.04:1))*(c2&&c2.scale||1);o.edges.forEach(m=>m.color.setHex(on?0xff8a50:LINE));o.o.scale.x+=(o.base.x*k-o.o.scale.x)*.15;o.o.scale.y+=(o.base.y*k-o.o.scale.y)*.15;o.o.scale.z+=(o.base.z*k-o.o.scale.z)*.15}));
  cam.updateMatrixWorld();scene.updateMatrixWorld();
  const settled=Math.abs(cur-here)<.12;
  const label=SEC[here].key==='brain'&&(over||(settled&&tg));
  if(label){label.o.getWorldPosition(v);v.y+=label.top;v.project(cam);tag.textContent=SEC[label.s].items[label.j].t;
    const tx=(v.x+1)/2*c.clientWidth,ty=(1-v.y)/2*c.clientHeight-8;tag.style.left=tx+'px';tag.style.top=ty+'px';tag.style.opacity=Math.abs(v.x)<.9&&ty>90?1:0}
  else tag.style.opacity=0;
  R.render(scene,cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

openHash();
