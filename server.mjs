import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(process.env.DB||'nha.sqlite'),sql=q=>db.prepare(q),token=()=>randomBytes(24).toString('hex'),sessions=new Map(),attempt=new Map()
db.exec("CREATE TABLE IF NOT EXISTS users(u TEXT PRIMARY KEY,s TEXT,p TEXT,h INTEGER); CREATE TABLE IF NOT EXISTS houses(id INTEGER PRIMARY KEY,data TEXT,v INTEGER DEFAULT 0)")
function account(u,p,h){
 if(!/^[a-zA-Z0-9._-]{3,40}$/.test(u)||typeof p!='string'||p.length<10)throw 'Tên 3–40 ký tự không dấu, mật khẩu ít nhất 10 ký tự'
 let s=token()
 sql('insert into users values(?,?,?,?)').run(u,s,scryptSync(p,s,64).toString('hex'),h)
}
if(!sql("select u from users where u='admin'").get()){
 let p=process.env.ADMIN_PASSWORD||token().slice(0,16)
 account('admin',p,0)
 if(!process.env.ADMIN_PASSWORD)console.log('admin / '+p)
}
if(process.argv.includes('--import')&&!sql('select id from houses').get())sql('insert into houses(data) values(?)').run(readFileSync('trungson.json','utf8'))
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 try{
 if(req.url==='/')return res.end(readFileSync('index.html'))
 if(req.method!='POST'||req.headers['x-app']!='nha'||req.url!='/api')throw 'Sai yêu cầu'
 let raw=''
 req.setEncoding('utf8')
 for await(let chunk of req){raw+=chunk;if(raw.length>5000000)throw 'Dữ liệu quá lớn'}
 let {op,u,p,id,data,v}=JSON.parse(raw),key=req.headers.cookie?.match(/(?:^|; )sid=(\w+)/)?.[1],session=sessions.get(key)
 if(op==='login'){
 let n=Math.floor(Date.now()/60000)
 if((attempt.get(n)||0)>=20)throw 'Thử lại sau một phút'
 let a=sql('select * from users where u=?').get(u)
 if(!a||!timingSafeEqual(scryptSync(p,a.s,64),Buffer.from(a.p,'hex'))){attempt.set(n,(attempt.get(n)||0)+1);throw 'Sai tài khoản hoặc mật khẩu'}
 session={u,end:Date.now()+43200000}
 sessions.set(key=token(),session)
 res.setHeader('Set-Cookie','sid='+key+'; HttpOnly; SameSite=Strict; Path=/'+(process.env.SECURE?'; Secure':''))
 }
 if(op==='logout'){sessions.delete(key);session=null}
 let me=session&&session.end>Date.now()&&sql('select u,h from users where u=?').get(session.u)
 if(!me)return res.end('{}')
 let admin=me.h===0
 if(op==='save'){
 if(me.h&&me.h!==id)throw 'Không có quyền'
 if(!data?.name||!Array.isArray(data.rooms)||!Array.isArray(data.cash))throw 'Thiếu dữ liệu'
 if(!sql('update houses set data=?,v=v+1 where id=? and v=?').run(JSON.stringify(data),id,v).changes)throw 'Dữ liệu đã thay đổi. Tải lại trang trước khi nhập tiếp.'
 }
 if(['add','user','delete'].includes(op)){
 if(!admin)throw 'Không có quyền'
 db.exec('begin')
 try{
 if(op==='add'){
 if(!data.name)throw 'Thiếu tên nhà'
 id=sql('insert into houses(data) values(?)').run(JSON.stringify(data)).lastInsertRowid
 }
 if(op==='delete'){
 if(u==='admin')throw 'Không thể xóa admin'
 sql('delete from users where u=?').run(u)
 for(let [k,a] of sessions)if(a.u===u)sessions.delete(k)
 }else if(u||p||op==='user'){
 if(!sql('select id from houses where id=?').get(id))throw 'Chọn nhà'
 account(u,p,Number(id))
 }
 db.exec('commit')
 }catch(e){db.exec('rollback');throw e}
 }
 let houses=(admin?sql('select * from houses').all():sql('select * from houses where id=?').all(me.h)).map(r=>({...r,data:JSON.parse(r.data)}))
 res.end(JSON.stringify({me,houses,users:admin?sql('select u,h from users').all():[]}))
 }catch(e){res.end(JSON.stringify({error:typeof e==='string'?e:'Kiểm tra dữ liệu hoặc tên tài khoản đã tồn tại'}))}
}).listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1',()=>console.log('http://localhost:'+(process.env.PORT||3000)))
