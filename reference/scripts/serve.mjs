import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const dist=fileURLToPath(new URL('../dist/',import.meta.url))
export async function serve(root=dist,port=0){
  const server=createServer(async(req,res)=>{
    const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
    const extension=name.split('.').pop()
    const mime={css:'text/css',mjs:'text/javascript',html:'text/html',svg:'image/svg+xml',json:'application/json'}
    if(!/^[a-z]+\.(css|mjs|html|svg|json)$/.test(name))return res.writeHead(404).end()
    try{
      const data=await readFile(join(root,name))
      res.writeHead(200,{'Content-Type':mime[extension]+';charset=utf-8','Cache-Control':'no-store'}).end(data)
    }catch{res.writeHead(404).end()}
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
  return {server,url:'http://127.0.0.1:'+server.address().port+'/'}
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log((await serve(dist,Number(process.env.PORT??0))).url)
