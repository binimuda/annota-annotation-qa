import {Bar,BarChart,CartesianGrid,Legend,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts'
const COLORS=['#4c7ee8','#c65a4b','#b8860b','#2f9e77']

export default function Chart({title,data,keys=['count'],time}:{title:string;data:Record<string,string|number>[];keys?:string[];time?:boolean}){
 return <section className="min-w-0"><h4 className="font-semibold">{title}</h4>
  {!data.length?<p className="text-sm text-(--mute)">No records match.</p>:<>
   <ResponsiveContainer width="100%" height={time?220:Math.max(140,data.length*34+40)}>
    <BarChart data={data} layout={time?'horizontal':'vertical'}><CartesianGrid stroke="var(--line)"/>
     {time?<><XAxis dataKey="name" fontSize={11}/><YAxis allowDecimals={false} width={28} fontSize={11}/></>:<><XAxis type="number" allowDecimals={false} fontSize={11}/><YAxis type="category" dataKey="name" width={115} fontSize={11}/></>}
     <Tooltip contentStyle={{background:'var(--panel)',borderColor:'var(--line)'}}/>{keys.length>1&&<Legend/>}
     {keys.map((k,i)=><Bar key={k} dataKey={k} fill={COLORS[i]} isAnimationActive={false}/>)}
    </BarChart></ResponsiveContainer>
   <details className="text-sm"><summary className="cursor-pointer">View as table</summary><table className="w-full text-left"><thead><tr><th>{time?'Period':'Name'}</th>{keys.map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{data.map(r=><tr key={r.name}><td>{r.name}</td>{keys.map(k=><td key={k}>{r[k]??0}</td>)}</tr>)}</tbody></table></details></>}
 </section>
}

