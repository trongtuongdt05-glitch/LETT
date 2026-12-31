import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto'
const rand=()=>randomBytes(32).toString('hex')
const hash=x=>createHash('sha256').update(x).digest('hex')
const passwd=(p,s)=>scryptSync(p,s,64).toString('hex')
const eq=(a,b)=>timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash(b)))
const {SUPABASE_URL:url,SUPABASE_SERVICE_ROLE_KEY:key,ADMIN_PASSWORD:admin}=process.env
async function db(q='',method='GET',body){
 const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'}
 if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key
 const r=await fetch(url.replace(/\/$/,'')+'/rest/v1/nep?'+q,{method,headers,body:JSON.stringify(body),cache:'no-store'})
 if(!r.ok)throw 'Không kết nối được Supabase. Kiểm tra biến môi trường và setup.sql.'
 return r.json()
}
async function limit(ip){
 const id='rate'+hash(ip),minute=Math.floor(Date.now()/60000)
 for(let i=0;i<5;i++){
 const [r]=await db('id=eq.'+id)
 if(!r){await db('','POST',{id,data:{minute,n:1}});return}
 const n=r.data.minute===minute?r.data.n+1:1
 if(n>12)break
 if((await db('id=eq.'+id+'&v=eq.'+r.v,'PATCH',{v:r.v+1,data:{minute,n}})).length)return
 }
 throw 'Thử lại sau một phút'
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 try{
 if(req.method!=='POST'||req.headers['x-app']!=='nha')return res.status(403).json({})
 if(!url?.startsWith('https://')||!key||!admin||admin.length<12)throw 'Cấu hình SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY và ADMIN_PASSWORD từ 12 ký tự trên Vercel rồi deploy lại.'
 const {op,u,p,data,v,id:rawId}=typeof req.body==='string'?JSON.parse(req.body):req.body
 const id=Number(rawId)
 const sid=req.headers.cookie?.match(/(?:^|; )nep=([a-f0-9]{64})(?:;|$)/)?.[1]
 const cookie=(value,age)=>res.setHeader('Set-Cookie','nep='+value+'; Max-Age='+age+'; Path=/; Secure; HttpOnly; SameSite=Strict')
 if(op==='logout'){if(sid)await db('id=eq.s'+hash(sid),'DELETE');cookie('',0);return res.json({})}
 if(op==='login')await limit(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'local')
 let auth=sid?(await db('id=eq.s'+hash(sid)))[0]?.data:null
 if(op!=='login'&&!(auth?.end>Date.now()))return res.json({})
 const [row]=await db('id=eq.main')
 if(!row)throw 'Chạy setup.sql trong Supabase'
 const {users,houses}=row.data
 const root={u:'admin',h:0,s:hash(admin)}
 const who=name=>name==='admin'?root:users.find(a=>a.u===name)
 if(op==='login'){
 const a=who(u)
 if(!a||typeof p!=='string'||p.length>200||!(a.h===0?eq(p,admin):eq(passwd(p,a.s),a.p)))throw 'Sai tài khoản hoặc mật khẩu'
 const t=rand()
 auth={u,s:a.s,end:Date.now()+43200000}
 await db('id=like.s*&data->>end=lt.'+Date.now(),'DELETE')
 await db('','POST',{id:'s'+hash(t),data:auth})
 cookie(t,43200)
 }
 const a=who(auth.u)
 if(!a||auth.s!==a.s)return res.json({})
 const me={u:a.u,h:a.h}
 if(['save','add','user','delete'].includes(op)){
 if(me.h&&(op!=='save'||me.h!==id))throw 'Không có quyền'
 let h=houses.find(x=>x.id===id)
 if(op==='add'||op==='save'){
 if(typeof data?.name!=='string'||!data.name.trim()||!Array.isArray(data.rooms)||!Array.isArray(data.cash)||data.rooms.some(r=>!r.bills||typeof r.name!=='string'))throw 'Dữ liệu nhà không hợp lệ'
 if(op==='add'){
 if(houses.some(x=>x.data.name===data.name))throw 'Nhà đã tồn tại'
 h={id:houses.length+1,v:0,data};houses.push(h)
 }else{
 if(!h||h.v!==v)throw 'Dữ liệu đã thay đổi. Tải lại trang trước khi nhập tiếp.'
 h.data=data;h.v++
 }
 }
 if(op==='user'||(op==='add'&&(u||p))){
 if(!h||typeof u!=='string'||!/^[a-zA-Z0-9._-]{3,40}$/.test(u)||typeof p!=='string'||p.length<10||p.length>100)throw 'Chọn nhà, tên 3–40 ký tự không dấu và mật khẩu 10–100 ký tự'
 if(who(u))throw 'Tên đã tồn tại'
 let s=rand();users.push({u,h:h.id,s,p:passwd(p,s)})
 }
 if(op==='delete'){let i=users.findIndex(x=>x.u===u);if(i<0)throw 'Không thể xóa';users.splice(i,1)}
 if(!(await db('id=eq.main&v=eq.'+row.v,'PATCH',{v:row.v+1,data:row.data})).length)throw 'Có người vừa cập nhật. Vui lòng tải lại trang.'
 }
 return res.json({me,houses:houses.filter(h=>!me.h||h.id===me.h),users:me.h?[]:[root,...users].map(({u,h})=>({u,h}))})
 }catch(e){return res.json({error:typeof e==='string'?e:'Không thể xử lý. Kiểm tra kết nối và cấu hình Supabase.'})}
}
