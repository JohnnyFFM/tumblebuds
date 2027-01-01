// node test-levels.js index.html [story] [level] [offset]      story: 1 The Journey Home, 2 The Dino Egg, 3 The Moon Lamp, 0 or none: all
// Plays every level with a scripted solution (must win) and once with no orders at all (must lose).
// offset shifts every order by that many pixels along the walking direction, to check that the timing is not too tight.
const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const sim=src.slice(src.indexOf('//#SIM-START'),src.indexOf('//#SIM-END'));
// s: orders for the first bud, in sequence: [skill, x, {d:dir, y0, y1, st}]   (st: the state the bud must be in, default walk; 'any' for any)
// w: the same for other buds: {id: [orders]}
// h: buds 2,3.. halt at [x, dir]   ([x, dir, 1, y0]: the first bud without orders of its own that comes by, below y0)
// h (cont.): and are released when every listed order has been given and the first bud walks again
// more order options: after:[id,k] (only once bud id has been given k of its orders), got:k (k star pieces collected), open:i (door i is open), t0 (not before this tick), i0/i1 (only buds with an id in this range)
// f: a sequence of orders, each given to the first bud (whichever) that fits, strictly one after the other; several sequences: f:[[...],[...]]
// extra options for any order: t: not before this tick; id: only this bud; xr:[x0,x1]: only while the bud is between these (not shifted by the offset); ['release',x,{st:'stop'}] releases a stopper instead of handing out a card
// all: every bud gets, once it walks past x, the first of these it can take: [[skill, x, {y0, y1, d}], ...]   (each bud takes each entry at most once; {n:1} lets it take only one of them)
const SOL1=[
{s:[['bash',330]]},
{s:[['dig',400]]},
{s:[['build',400],['build',835]]},
{all:[['climb',300]],n:1},
{s:[['tramp',440]]},
{all:[['float',300]],n:1},
{h:[[280,1]],s:[['build',578]]},
{all:[['bub',420]],n:1},
{s:[['bash',330],['dig',640]]},
{s:[['build',440],['bash',900]]},
{s:[['bash',330]],all:[['bub',545]],n:1},
{h:[[200,1]],s:[['build',300],['build',540],['build',838]]},
{h:[[180,1]],s:[['bash',560],['build',798]]},
{all:[['run',300]],n:1},
{s:[['dig',430],['dig',470,{y0:200}],['dig',505,{y0:270}],['bash',760,{y0:330}]]},
{h:[[300,1]],s:[['dig',620],['bash',770,{y0:335}],['build',925,{y0:335}]]},
{s:[['bomb',400]]},
{h:[[250,1]],s:[['float',300],['build',620,{d:-1}],['bash',730]]},
{h:[[240,1]],s:[['bash',300],['build',515],['dig',700,{y1:215}],['bash',900,{y0:370}],['build',1290]]},
{h:[[790,-1]],s:[['bash',760,{d:-1}],['build',515,{d:-1}]]},
{all:[['jet',510]],n:1},
{h:[[300,1]],s:[['dig',800],['build',1172,{y0:390}]]},
{h:[[200,1]],s:[['tramp',430],['bomb',600,{y1:285}],['build',872,{y0:330}]]},
{h:[[250,1]],s:[['dig',400],['bash',0,{st:'dig',y0:240}],['build',797,{y0:330}]]},
{h:[[180,1]],s:[['bash',440],['build',600],['build',800],['build',1058]]},
{s:[['tramp',430]],all:[['jet',738]],n:1},
{h:[[200,1]],s:[['build',335],['build',620],['bash',790,{y0:290}],['build',955,{y0:290}]]},
{all:[['climb',380],['bub',380]],n:1},
{h:[[200,1]],s:[['dig',330],['bash',0,{st:'dig',y0:235}],['bash',580,{y0:330}],['build',815],['build',1000],['build',1190]]},
{h:[[200,1]],s:[['float',250],['build',470,{d:-1}],['bash',560],['dig',810,{y0:330}],['build',1205,{y0:400}]]}
];
const SOL2=[
{s:[['bash',330],['build',515]]},
{s:[['dig',380],['bash',690,{y0:300}]]},
{s:[['tramp',445],['bash',680]]},
{h:[[600,1]],s:[['bomb',380],['build',665,{y0:300}]]},
{h:[[200,1]],s:[['bash',250],['dig',440],['bash',0,{st:'dig',y0:300}],['build',1000,{y0:330}]]},
{s:[['mine',330]]},
{all:[['swim',300]]},
{all:[['swim',300]],s:[['bash',1150]]},
{all:[['swim',200]],s:[['mine',300],['build',1140]]},
{h:[[600,1]],s:[['dig',300],['bash',610,{y0:350}],['build',870,{y0:350}],['build',1048,{y0:350}]]},
{all:[['swim',200]],s:[['tramp',1105]]},
{all:[['swim',100]],s:[['bash',200],['mine',380],['tramp',1225]]},
{all:[['glide',300]]},
{all:[['glide',200]],s:[['tramp',435]]},
{h:[[380,1]],all:[['glide',100]],s:[['build',470]]},
{h:[[540,1,1,300]],s:[['bash',200],['build',612,{y0:300}],['build',795,{y0:320}]]},
{all:[['climb',300],['glide',330]]},
{all:[['glide',600,{y0:300}]],s:[['mine',340],['bash',640,{y0:300}],['tramp',895]]},
{all:[['bub',420]],s:[['bash',730,{y1:260}]]},
{all:[['glide',200],['swim',250]]},
{h:[[940,1,1,380]],s:[['dig',350],['dig',500,{y0:250}],['bash',960,{y0:380}],['build',1120,{y0:380}]]},
{all:[['glide',200]],s:[['mine',330]]},
{h:[[600,1,1,340]],s:[['mine',300],['bash',620,{y0:340}],['build',855,{y0:340}],['build',1048,{y0:340}]]},
{all:[['swim',60],['glide',940,{y1:300}]],s:[['bash',150],['mine',330],['tramp',895,{y0:340}]]},
//#SOL2
];
const SOL3=[
{s:[['beam',485],['build',772]]},
{s:[['tramp',660],['tramp',865],['beam',1080]]},
{s:[['turn',760],['tramp',340,{d:-1}]],w:{1:[['beam',1120]]}},
{s:[['climb',400],['beam',640],['build',1134]],w:{1:[['beam',200,{d:-1}]],3:[['bash',440,{t:2600}]]}},
{h:[[300,1]],s:[['build',584],['build',718,{d:-1}],['build',598,{y1:310}],['turn',770],['build',745,{d:-1}]]},
{h:[[200,1]],s:[['dig',300],['turn',340,{y0:280}],['beam',580,{y0:380}],['bash',780],['build',1068],['build',1266]]},
{s:[['tramp',372],['build',630]],w:{1:[['tramp',715,{y1:225}],['beam',920],['tramp',1305]],2:[['bub',330]]}},
{s:[['beam',560],['build',770]],w:{5:[['turn',300],['climb',250,{d:-1}]]},all:[['bub',340,{y0:370}],['bub',862,{y1:350}]]},
{h:[[150,-1,1]],s:[['bash',195],['float',500],['tramp',912,{y0:420}],['tramp',1215,{y0:420}]],w:{3:[['dig',640,{y1:180}],['dig',705,{y0:260,y1:280}]]}},
{h:[[250,1]],s:[['build',406],['build',552,{y1:290}],['bub',725,{y1:240}],['dig',940,{y1:250}],['bash',945,{y0:330}]],all:[['tramp',752,{y1:236}]]},
{s:[['build',608],['stop',0,{st:'wait'}]],f:[[['beam',250,{d:-1,y0:390}]],[['bub',775,{y0:245,y1:255}]],[['build',725,{d:-1,y1:362}],['stop',0,{st:'wait'}],['build',600,{y1:320}],['build',0,{st:'wait'}],['beam',960,{y1:255}]]]},
{all:[['jet',379]],s:[['beam',580],['jet',595],['tramp',750],['tramp',1195]]},
{s:[['stop',800]],w:{2:[['stop',690,{d:-1}]]},f:[['dig',595,{y1:145,id:1,t:1200}],['beam',435,{d:-1,y0:250,y1:262}],['dig',475,{y0:250,y1:262}],['turn',560,{y0:400}],['build',550,{d:-1,y0:400}],['release',0,{st:'stop',id:2,t:3900}],['bash',900,{y0:400}],['release',0,{st:'stop',t:5400}],['turn',860,{id:0}]]},
{h:[[250,1]],s:[['bash',300],['build',560],['build',0,{st:'wait'}],['build',0,{st:'wait'}],['dig',1015,{d:-1,y1:295}],['beam',1135,{y0:400}],['bash',1260,{y0:400}],['tramp',1399,{y0:400}]]},
{all:[['float',200,{y1:125}],['swim',300,{y1:125}]],f:[[['turn',560,{y0:395}]],[['turn',300,{y1:125,id:15}]],[['build',1049,{y0:430,y1:445}]]]},
{s:[['build',855],['build',0,{st:'wait'}],['build',0,{st:'wait'}],['tramp',1308],['bash',1360,{y1:330}]],w:{1:[['stop',800]],2:[['beam',630,{d:-1}],['bash',450,{d:-1}],['beam',280,{d:-1}]],3:[['stop',650,{d:-1}]]},f:[['release',0,{st:'stop',id:1,t:2600}],['release',0,{st:'stop',id:3,t:3000}]]},
{w:{1:[['stop',480]]},f:[[['build',635,{id:0}],['stop',0,{st:'wait'}],['release',0,{st:'stop',id:1}],['build',740,{d:-1,y1:388}],['stop',0,{st:'wait'}],['build',632,{y1:350}],['build',0,{st:'wait'}],['beam',960,{y1:285}],['tramp',1209,{y1:285}]],[['bash',300,{d:-1,y0:415}]]]},
{w:{1:[['stop',600]]},f:[[['float',520,{id:0}],['beam',1040,{id:0,y0:400}],['beam',1130,{id:0}],['beam',1222,{id:0}],['beam',975,{d:-1,id:0}],['bash',800,{d:-1,id:0}],['build',540,{d:-1,id:0}],['dig',265,{d:-1,y1:135,t:4600,xr:[238,292]}],['build',1338,{y0:400}],['release',0,{st:'stop',id:1,t:6000}],['float',700,{id:1}]]]},
{w:{1:[['stop',215]]},s:[['tramp',432],['climb',600],['turn',800,{y1:275}],['beam',790,{d:-1,y1:275}],['turn',700,{d:-1,y0:395}],['build',888,{y0:395}],['tramp',1130,{y1:275}],['beam',1222,{y1:275}],['beam',1375,{y0:395}]],f:[['release',0,{st:'stop',t:5400}]]},
{w:{1:[['stop',230]]},s:[['float',150],['build',203,{y0:375,t:800}],['build',534,{y0:375}],['stop',0,{st:'wait'}]],f:[['release',0,{st:'stop',id:1,t:4200}],['build',635,{d:-1,y1:345,y0:300}],['stop',0,{st:'wait'}],['build',535,{y1:315}],['release',0,{st:'stop',id:0,t:6500}],['release',0,{st:'stop',y1:310}],['tramp',855,{y0:375}],['tramp',1071,{y0:375}],['beam',1205,{y0:375}]]},
{s:[['dig',280],['bub',303,{y0:300}],['build',600,{y0:300}],['climb',820],['turn',905,{y1:220}],['turn',800,{d:-1,y0:300}],['build',1005,{y0:300}],['build',0,{st:'wait'}],['build',0,{st:'wait'}],['bub',1415,{y1:200}]],w:{1:[['stop',130],['release',0,{st:'stop',after:[0,9]}]]}},
{all:[['jet',365,{y1:310}]],s:[['turn',160],['bub',730,{y0:320}],['build',893,{y0:320}]]},
{s:[['bash',380],['build',686,{d:-1,y0:390}],['build',565,{y1:365}],['build',686,{d:-1,y1:325}],['build',565,{y1:285}],['build',686,{d:-1,y1:245}],['build',565,{y1:205}],['build',1135,{y1:165}]],w:{1:[['stop',350],['release',0,{st:'stop',after:[0,8]}]],2:[['stop',150,{d:-1}],['release',0,{st:'stop',t0:6700}],['bub',155,{y0:390}]]}},
{all:[['float',600]],s:[['bash',390,{d:-1}],['bub',250,{d:-1}],['build',490,{y0:300}],['build',0,{st:'wait'}]],w:{1:[['stop',800,{d:-1}],['release',0,{st:'stop',after:[0,4]}]],2:[['climb',990],['build',1115,{y0:200}],['build',0,{st:'wait'}]]}},
{s:[['float',0],['build',1090,{y0:400}],['build',0,{st:'wait'}],['build',0,{st:'wait'}]],w:{1:[['dig',720]],2:[['stop',520],['release',0,{st:'stop',after:[3,1]}]],3:[['dig',320,{t0:1360}],['dig',210,{d:-1,y0:190}],['bash',380,{y0:300}],['dig',720,{y0:300}],['turn',760,{y0:410}],['bash',730,{d:-1,y0:410}]]}},
{s:[['climb',300],['float',300],['bub',775,{y1:240}],['turn',910,{y0:370}],['beam',900,{d:-1}],['turn',850,{d:-1}]],w:{1:[['climb',150,{d:-1}],['float',150]]},all:[['climb',300,{after:[0,6],i0:2}],['float',300,{after:[0,6],i0:2}]]},
{s:[['build',285,{y0:400}],['build',0,{st:'wait'}],['build',746,{d:-1,y0:370}],['build',625,{y1:345}],['build',746,{d:-1,y1:305}],['build',625,{y1:265}],['build',746,{d:-1,y1:225}],['build',625,{y1:185}],['build',905,{y1:145}],['build',0,{st:'wait'}],['dig',1200,{y1:145}],['bash',0,{st:'dig',y0:258}],['bash',1275,{y0:235}]],w:{1:[['stop',220],['release',0,{st:'stop',after:[0,13]}]]}},
{s:[['beam',350],['stop',490,{y0:255}],['release',0,{st:'stop',after:[1,9]}],['float',0]],w:{1:[['build',700,{y0:320,y1:335}],['build',925,{y0:390}],['build',0,{st:'wait'}],['build',1396,{d:-1,y0:390}],['build',1275,{y1:365}],['build',1396,{d:-1,y1:325}],['build',1275,{y1:285}],['build',1396,{d:-1,y1:245}],['build',1275,{y1:205}]],2:[['stop',600,{y0:390}],['release',0,{st:'stop',after:[1,9]}]],3:[['turn',150,{y1:140}]]}},
{s:[['glide',150,{y0:130}],['bub',332,{y1:150}],['beam',1240,{d:-1,y0:310}],['turn',1225,{d:-1,y0:310}],['build',1250,{y0:310}],['build',0,{st:'wait'}]],w:{1:[['stop',240],['release',0,{st:'stop',after:[0,6]}]]},all:[['glide',150,{i0:1,y0:130}]]},
{all:[['float',0]],s:[['bub',343,{y0:390}],['build',625,{y0:390}],['beam',930,{y0:390}],['build',1105,{y0:390}],['build',0,{st:'wait'}],['build',1546,{d:-1,y0:390}],['build',1425,{y1:365}],['build',1546,{d:-1,y1:325}],['build',1425,{y1:285}],['build',1546,{d:-1,y1:245}],['turn',1440,{d:-1,y1:205}],['build',1425,{y1:205}],['build',1330,{d:-1,y1:205}],['build',0,{st:'wait'}],['bub',895,{d:-1,y1:205}]],w:{1:[['stop',200],['release',0,{st:'stop',after:[0,15]}]]}},
//#SOL3
];
const run=new Function('SOL','story','only','off',sim+`
const out=[];setStory(story);
if(SOL.length!==LEVELS.length)out.push('FAIL '+SOL.length+' solutions for '+LEVELS.length+' levels');
for(let li=0;li<Math.min(SOL.length,LEVELS.length);li++){
  if(only>=0&&li!==only)continue;
  buildLevel(li);
  const play=(sol)=>{
    resetSim();const log=[];let rel=false;const halted=[],got={},seq=Object.assign({},sol.w||{});if(sol.s)seq[0]=sol.s;const kk={};let todo=0;for(const id in seq){kk[id]=0;todo+=seq[id].length;}
    const fq=sol.f?(Array.isArray(sol.f[0][0])?sol.f:[sol.f]):[],fk=fq.map(q=>{todo+=q.length;return 0;});const give=(b,sk)=>sk==='release'?release(b):assign(b,sk);
    let lastT=0;FX.ev=(n,c)=>{if(n==='saved')lastT=G.tick;if(n==='splat'||n==='drown')log.push(n+' #'+c.id+' @'+c.x+','+c.y+' t'+G.tick);if(n==='piece'||n==='door'||n==='clank')log.push(n+' @'+(c.bx||c.x)+','+(c.by||c.y)+' t'+G.tick);};
    const fits=(b,sk,x0,q)=>{const d=q.d||1,x=x0+off*d,perm=sk==='float'||sk==='swim'||sk==='glide';
      if(!(q.st==='any'||perm||b.st===(q.st||'walk')))return false;
      if(!(q.st||perm||b.dir===d))return false;
      if(q.after&&!(kk[q.after[0]]>=q.after[1]))return false;if(q.got!=null&&G.got<q.got)return false;if(q.open!=null&&!G.doors[q.open].open)return false;if(q.t0!=null&&G.tick<q.t0)return false;if(q.i0!=null&&b.id<q.i0)return false;if(q.i1!=null&&b.id>q.i1)return false;
      if(q.t!=null&&G.tick<q.t)return false;if(q.id!=null&&b.id!==q.id)return false;if(q.xr&&(b.x<q.xr[0]||b.x>q.xr[1]))return false;
      return (d>0?b.x>=x:b.x<=x)&&(q.y0==null||b.y>=q.y0)&&(q.y1==null||b.y<=q.y1);};
    while(!G.ended){
      stepSim();
      for(const id in seq){const b=G.buds.find(b=>b.id===+id),k=kk[id];if(!b||k>=seq[id].length)continue;
        const [sk,x0,o]=seq[id][k];
        if(fits(b,sk,x0,o||{})&&give(b,sk)){log.push('#'+id+' '+sk+' @'+b.x+','+b.y+' t'+G.tick);kk[id]++;todo--;}}
      fq.forEach((q,qi)=>{if(fk[qi]>=q.length)return;const [sk,x0,o]=q[fk[qi]];for(const b of G.buds)if(fits(b,sk,x0,o||{})&&give(b,sk)){log.push('#'+b.id+' '+sk+' @'+b.x+','+b.y+' t'+G.tick+' (f)');fk[qi]++;todo--;break;}});
      (sol.h||[]).forEach((h,i)=>{if(halted[i])return;const b=h[2]?G.buds.find(b=>!seq[b.id]&&halted.indexOf(b)<0&&b.st==='walk'&&b.dir===h[1]&&(h[1]>0?b.x>=h[0]:b.x<=h[0])&&(h[3]==null||b.y>=h[3])):G.buds.find(b=>b.id===i+1);if(b&&b.st==='walk'&&b.dir===h[1]&&(h[1]>0?b.x>=h[0]:b.x<=h[0])){if(assign(b,'stop'))halted[i]=b;}});
      if(sol.all)for(const b of G.buds){const g=got[b.id]||(got[b.id]={});if(sol.n&&g.any)continue;
        for(let ai=0;ai<sol.all.length;ai++){const a=sol.all[ai];if(g[ai])continue;if(fits(b,a[0],a[1],a[2]||{})&&assign(b,a[0])){g[ai]=1;g.any=1;if(sol.n)break;}}}
      const sc=G.buds.find(b=>b.id===0);
      if(!rel&&todo<=0&&(!sc||sc.st==='walk'||sc.st==='exit'||sc.st==='swim')){rel=true;for(const b of halted)if(b)release(b);log.push('release t'+G.tick);}
    }
    log.push('END '+G.buds.map(b=>b.id+':'+b.st+'@'+b.x+','+b.y+(b.dir>0?'>':'<')).join(' '));
    return {saved:G.saved,lost:G.lost,got:G.got,won:won(),secs:Math.round(G.tick/60),last:Math.round(lastT/60),todo,log};
  };
  const a=play(SOL[li]);
  resetSim();FX.ev=()=>{};while(!G.ended)stepSim();
  const ncards=Object.keys(LEVELS[li].c).length,ok=a.won&&!won()&&ncards<=6,pcs=PIECES.length?' pieces '+a.got+'/'+PIECES.length:'';
  out.push((ok?'ok  ':'FAIL')+' L'+(li+1)+' saved '+a.saved+'/'+TOTAL+' need '+NEED+' lost '+a.lost+(hasRori()?' rori '+G.rori:'')+pcs+' '+a.secs+'s of '+TIME_LIMIT/60+' (last home '+a.last+'s) open orders '+a.todo+' cards '+ncards+' | idle saved '+G.saved+(ok&&only<0?'':'\\n   '+a.log.slice(-(+process.env.LOGN||14)).join('\\n   ')));
}
return out;`);
const st=+process.argv[3]||0,only=process.argv[4]?+process.argv[4]-1:-1,off=+process.argv[5]||0;
for(const s of st?[st]:[1,2,3]){const r=run([SOL1,SOL2,SOL3][s-1],s-1,only,off);console.log('Story '+s+'\n'+r.join('\n'));}
