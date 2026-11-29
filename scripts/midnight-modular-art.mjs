import {readFile,mkdir,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import sharp from "sharp";
export async function prepareMidnightModules(){
 const spec=JSON.parse(await readFile("docs/assets/midnight-syndicate/modular-layout.json","utf8"));
 const source=await readFile(spec.source);
 if(createHash("sha256").update(source).digest("hex")!==spec.sourceSha256)throw Error("Midnight original checksum mismatch");
 const meta=await sharp(source).metadata();
 const [rw,rh]=spec.referenceDimensions;
 if(meta.width!==spec.sourceDimensions[0]||meta.height!==spec.sourceDimensions[1])throw Error("Midnight original dimensions mismatch");
 const dir="public/art/boards/midnight-syndicate/modular";
 await mkdir(dir,{recursive:true});
 for(const [name,[x,y,w,h]] of Object.entries(spec.crops)){
  const left=Math.round(x*meta.width/rw),top=Math.round(y*meta.height/rh),width=Math.round((x+w)*meta.width/rw)-left,height=Math.round((y+h)*meta.height/rh)-top;
  const result=await sharp(source).extract({left,top,width,height}).webp({quality:85}).toBuffer();
  const path=dir+"/"+name+".webp";let prior;try{prior=await readFile(path);}catch(error){if(error.code!=="ENOENT")throw error;}
  if(!prior||!prior.equals(result))await writeFile(path,result);
 }
}
