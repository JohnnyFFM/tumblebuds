// dev tool: node lv.js <level> [story 0|1|2]  prints a level of index.html as text (one character = 16 x 16 units)
const fs=require('fs');const src=fs.readFileSync(__dirname+'/index.html','utf8');
const sim=src.slice(src.indexOf('//#SIM-START'),src.indexOf('//#SIM-END'));
const f=new Function('li','st',sim+`
setStory(st);buildLevel(li);const L=LEVELS[li],o=[];
o.push('L'+(li+1)+' w'+L.w+' n'+L.n+' need'+L.need+' t'+L.t+' cards '+JSON.stringify(L.c)+' hatch '+HATCH.x+','+HATCH.y+' exit '+EXIT.x+','+EXIT.y+(PIECES.length?' stars '+JSON.stringify(PIECES.map(p=>[p.x,p.y])):'')+(DOORS.length?' doors '+JSON.stringify(DOORS.map(d=>[d.bx,d.by])):''));
let hdr='     ';for(let x=0;x<W;x+=160)hdr+=String(x).padEnd(10);o.push(hdr);
for(let y=0;y<H;y+=16){let r=String(y).padStart(4)+' ';for(let x=0;x<W;x+=16){let n=0;for(let a=0;a<16;a++)for(let b=0;b<16;b++)n+=solid[(y+b)*W+x+a]?1:0;
 let n3=0;for(let a=0;a<16;a++)for(let b=0;b<16;b++)n3+=solid[(y+b)*W+x+a]===3?1:0;
 let ch=n3>=64?'X':n>=192?'#':n>=64?'+':n>0?'.':(y>=456?'~':' ');
 for(const p of PIECES)if(Math.abs(x+8-p.x)<=8&&Math.abs(y+8-p.y)<=8)ch='*';for(const d of DOORS){if(n3&&x+8>=d.x0&&x+8<d.x1&&y+8>=d.y0&&y+8<d.y1)ch='D';if(Math.abs(x+8-d.bx)<=8&&y<d.by&&y+16>=d.by)ch='b';}for(const p of PADS)if(Math.abs(x+8-p.x)<=8&&y<p.y&&y+16>=p.y)ch='^';
 if(Math.abs(x+8-HATCH.x)<=8&&Math.abs(y+8-HATCH.y)<=8)ch='H';if(Math.abs(x+8-EXIT.x)<=8&&y+16>=EXIT.y-8&&y<EXIT.y)ch='E';r+=ch;}if(r.trim().length>4)o.push(r.replace(/ +$/,''));}
return o.join('\\n');`);
console.log(f(+process.argv[2]-1,process.argv[3]==null?1:+process.argv[3]));
