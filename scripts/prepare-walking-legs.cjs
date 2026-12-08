// Reconstruct a print screen from the user's supplied noir image's compressed luminance map.
// The original composition is unchanged. If the full original is later added, use it instead.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
(async()=>{
  const root=path.resolve(__dirname,'..');
  const source=path.join(root,'assets/hero/crayfish-noir-tone-map.webp');
  const target=path.join(root,'public/images/crayfish-noir-ai.webp');
  if(fs.existsSync(target)) return;
  const bytes=fs.readFileSync(source);
  if(createHash('sha256').update(bytes).digest('hex')!=='61e4acdd81cc8215a7ce77d011f07b75c4918a977c0f49a0db8dc2e7ca2d437d') throw Error('Walking Legs image data mismatch');
  const w=1536,h=1024,pitch=7;
  const {data,info}=await sharp(bytes).resize(w,h,{fit:'fill',kernel:'cubic'}).greyscale().raw().toBuffer({resolveWithObject:true});
  const histogram=new Uint32Array(4096);
  for(let i=0;i<256;i++)for(let k=0;k<256;k++){
    const v=Math.cos(2*Math.PI*i/256)+Math.cos(2*Math.PI*k/256);
    histogram[Math.max(0,Math.min(4095,Math.floor((v+2)*1024)))]++;
  }
  const cdf=new Float64Array(4096);let sum=0;
  for(let i=0;i<4096;i++){sum+=histogram[i];cdf[i]=sum/65536;}
  const freq=2*Math.PI/(Math.SQRT2*pitch);
  const cx=Array.from({length:w},(_,x)=>Math.cos(freq*x));
  const cy=Array.from({length:h},(_,y)=>Math.cos(freq*y));
  const out=Buffer.alloc(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,v=2*cx[x]*cy[y],b=Math.max(0,Math.min(4095,Math.floor((v+2)*1024)));
    const mask=Math.max(0,Math.min(1,(data[i*info.channels]/255-cdf[b])*14+.5));
    out[i]=Math.round(28+207*mask);
  }
  await sharp(out,{raw:{width:w,height:h,channels:1}}).webp({quality:96,effort:5}).toFile(target);
  console.log('Prepared Walking Legs: 1536 x 1024 grayscale halftone from verified source');
})().catch(error=>{console.error(error);process.exit(1)});
