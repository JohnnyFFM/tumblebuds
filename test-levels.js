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
{s:[['beam',485]]},
{s:[['tramp',850]]},
{s:[['turn',880]]},
{s:[['climb',600]],w:{1:[['bash',620]]}},
{h:[[300,1]],s:[['beam',365],['build',688]]},
{s:[['turn',520],['bash',340,{d:-1}]],w:{1:[['beam',765]]}},
{s:[['beam',460]],all:[['jet',860]]},
{all:[['bub',640]]},
{s:[['dig',270]]},
{s:[['tramp',640]]},
{s:[['turn',780],['beam',620,{d:-1}]],all:[['bub',940]]},
{s:[['bash',300],['jet',570]],w:{1:[['beam',560],['beam',680]]},all:[['bub',940]]},
{s:[['dig',445]]},
{h:[[200,1]],s:[['beam',260],['beam',660],['build',1060]]},
{s:[['mine',400]]},
{s:[['dig',585],['dig',335,{d:-1,y0:250}]]},
{s:[['tramp',655]]},
{s:[['bash',300],['beam',900]],all:[['bub',600]]},
{s:[['turn',420],['climb',300,{d:-1}]]},
{s:[['tramp',915],['climb',1100,{perm:1}]]},
{s:[['tramp',520]]},
{s:[['bash',700]]},
{s:[['climb',500]]},
{s:[['climb',250],['bub',790]],w:{1:[['bash',250],['tramp',470]]}},
{s:[['beam',380],['bub',560]]},
{s:[['climb',700,{perm:1}],['beam',960]],w:{1:[['tramp',800]]}},
{s:[['dig',285,{d:-1,y0:250}]]},
{s:[['mine',470,{d:-1}]]},
{s:[['mine',300],['beam',650,{y0:340}],['bub',810,{y0:340}]],w:{1:[['turn',470,{y0:330}]]}},
{s:[['turn',220]],w:{1:[['climb',250]],2:[['bash',260],['beam',520],['tramp',800],['bub',900,{y1:280}]]}},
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
    FX.ev=(n,c)=>{if(n==='splat'||n==='drown')log.push(n+' #'+c.id+' @'+c.x+','+c.y+' t'+G.tick);if(n==='piece'||n==='door'||n==='clank')log.push(n+' @'+(c.bx||c.x)+','+(c.by||c.y)+' t'+G.tick);};
    const fits=(b,sk,x0,q)=>{const d=q.d||1,x=x0+off*d,perm=sk==='float'||sk==='swim'||sk==='glide';
      if(!(q.st==='any'||perm||b.st===(q.st||'walk')))return false;
      if(!(q.st||perm||b.dir===d))return false;
      return (d>0?b.x>=x:b.x<=x)&&(q.y0==null||b.y>=q.y0)&&(q.y1==null||b.y<=q.y1);};
    while(!G.ended){
      stepSim();
      for(const id in seq){const b=G.buds.find(b=>b.id===+id),k=kk[id];if(!b||k>=seq[id].length)continue;
        const [sk,x0,o]=seq[id][k];
        if(fits(b,sk,x0,o||{})&&assign(b,sk)){log.push('#'+id+' '+sk+' @'+b.x+','+b.y+' t'+G.tick);kk[id]++;todo--;}}
      (sol.h||[]).forEach((h,i)=>{if(halted[i])return;const b=h[2]?G.buds.find(b=>!seq[b.id]&&halted.indexOf(b)<0&&b.st==='walk'&&b.dir===h[1]&&(h[1]>0?b.x>=h[0]:b.x<=h[0])&&(h[3]==null||b.y>=h[3])):G.buds.find(b=>b.id===i+1);if(b&&b.st==='walk'&&b.dir===h[1]&&(h[1]>0?b.x>=h[0]:b.x<=h[0])){if(assign(b,'stop'))halted[i]=b;}});
      if(sol.all)for(const b of G.buds){const g=got[b.id]||(got[b.id]={});if(sol.n&&g.any)continue;
        for(let ai=0;ai<sol.all.length;ai++){const a=sol.all[ai];if(g[ai])continue;if(fits(b,a[0],a[1],a[2]||{})&&assign(b,a[0])){g[ai]=1;g.any=1;if(sol.n)break;}}}
      const sc=G.buds.find(b=>b.id===0);
      if(!rel&&todo<=0&&(!sc||sc.st==='walk'||sc.st==='exit'||sc.st==='swim')){rel=true;for(const b of halted)if(b)release(b);log.push('release t'+G.tick);}
    }
    log.push('END '+G.buds.map(b=>b.id+':'+b.st+'@'+b.x+','+b.y+(b.dir>0?'>':'<')).join(' '));
    return {saved:G.saved,lost:G.lost,got:G.got,won:won(),secs:Math.round(G.tick/60),todo,log};
  };
  const a=play(SOL[li]);
  resetSim();FX.ev=()=>{};while(!G.ended)stepSim();
  const ncards=Object.keys(LEVELS[li].c).length,ok=a.won&&!won()&&ncards<=6,pcs=PIECES.length?' pieces '+a.got+'/'+PIECES.length:'';
  out.push((ok?'ok  ':'FAIL')+' L'+(li+1)+' saved '+a.saved+'/'+TOTAL+' need '+NEED+' lost '+a.lost+(hasRori()?' rori '+G.rori:'')+pcs+' '+a.secs+'s of '+TIME_LIMIT/60+' open orders '+a.todo+' cards '+ncards+' | idle saved '+G.saved+(ok&&only<0?'':'\\n   '+a.log.slice(-(+process.env.LOGN||14)).join('\\n   ')));
}
return out;`);
const st=+process.argv[3]||0,only=process.argv[4]?+process.argv[4]-1:-1,off=+process.argv[5]||0;
for(const s of st?[st]:[1,2,3]){const r=run([SOL1,SOL2,SOL3][s-1],s-1,only,off);console.log('Story '+s+'\n'+r.join('\n'));}
