// Statistiky zapojení: jen počet a průměr, bez jmen a bez poznámek.
// Vyžaduje Vercel KV / Upstash Redis (KV_REST_API_URL, KV_REST_API_TOKEN).
export default async function handler(req,res){
 const url=process.env.KV_REST_API_URL, token=process.env.KV_REST_API_TOKEN;
 if(!url||!token) return res.status(200).json({ok:false,reason:'kv-not-configured'});
 const call=async(cmd)=>{const r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(cmd)});return r.json()};
 const week=(()=>{const d=new Date();const onejan=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-W'+Math.ceil((((d-onejan)/86400000)+onejan.getDay()+1)/7)})();
 if(req.method==='POST'){
   const score=Number(req.body?.score);
   if(!(score>=1&&score<=10)) return res.status(400).json({ok:false});
   await call(['INCR',`count:${week}`]); await call(['INCRBY',`sum:${week}`,score]);
   return res.status(200).json({ok:true});
 }
 const c=await call(['GET',`count:${week}`]), s=await call(['GET',`sum:${week}`]);
 const count=Number(c.result||0), sum=Number(s.result||0);
 return res.status(200).json({week,count,average:count?+(sum/count).toFixed(2):null});
}
