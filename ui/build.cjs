const fs=require('node:fs'),path=require('node:path')
const esbuild=require('esbuild'), tw=require('tailwindcss')
const root=__dirname,out=path.dirname(root)
async function build(){
 const compiler=await tw.compile('@import "tailwindcss";\n@custom-variant dark (&:where(.dark, .dark *));',{
  base:root,
  loadStylesheet:async id=>{
   const file=path.resolve(path.dirname(require.resolve('tailwindcss/package.json')),id==='tailwindcss'?'index.css':id.replace(/^\.\//,''))
   return {path:file,base:path.dirname(file),content:fs.readFileSync(file,'utf8')}
  }
 })
 const tokens=new Set()
 for(const file of ['button','layer','surface']){
  const code=fs.readFileSync(path.join(root,'components/liquid-glass/glass-'+file+'.tsx'),'utf8')
  for(const t of code.split(/[\s"'\x60<>]+/))if(t.length<140)tokens.add(t)
 }
 const css=compiler.build([...tokens])
 fs.writeFileSync(path.join(out,'learn.css'),css)
 await esbuild.build({entryPoints:[path.join(root,'academy.jsx')],alias:{'@':root},nodePaths:process.env.NODE_PATH?.split(path.delimiter)||[],bundle:true,format:'iife',minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},outfile:path.join(out,'app.js')})
 console.log('Built',css.length)
}
build().catch(e=>{console.error(e.message);process.exitCode=1})
