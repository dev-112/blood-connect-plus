import { ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, Legend, BarChart, Bar, AreaChart, Area, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { ChartChoices } from '../ui'
const tooltip={background:'var(--surface-elevated)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)'}
const axis={stroke:'var(--text-muted)',tickLine:false,axisLine:false,fontSize:11}
function Card({title,description,children,tall=false,choices}) {
  return <section className="card chart-card"><h2>{title}</h2><p className="text-muted chart-description">{description}</p><div className={'chart-container '+(tall?'chart-tall':'')}>{children}</div>{choices}</section>
}
export function Trend({data,onSelect}) {
  return <Card title="Monthly blood demand" description="Requests received over the last 12 calendar months" choices={<ChartChoices label="View requests by month" items={data.map(v=>({key:v.month,label:v.month}))} onSelect={onSelect}/>}>
    <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} onClick={onSelect ? state=>{if(state?.activeLabel)onSelect(state.activeLabel)}:undefined} style={onSelect?{cursor:'pointer'}:undefined} margin={{top:12,right:8,left:-15,bottom:4}}>
      <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="4 4"/>
      <XAxis {...axis} dataKey="month" tickFormatter={v=>v.split(' ')[0]}/><YAxis {...axis} allowDecimals={false}/>
      <Tooltip contentStyle={tooltip} itemStyle={{color:'var(--text)'}}/>
      <Area dataKey="requests" name="Requests" stroke="var(--danger)" fill="var(--primary)" fillOpacity={0.16} strokeWidth={2.5} isAnimationActive={false}/>
    </AreaChart></ResponsiveContainer>
  </Card>
}
export function Bars({title,description,data,nameKey='group',dataKey='requests',horizontal=false,onSelect}) {
  return <Card title={title} description={description} tall={horizontal} choices={<ChartChoices label={'View records: '+title} items={data.map(v=>({key:v[nameKey],label:v[nameKey]}))} onSelect={onSelect}/>}>
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout={horizontal?'vertical':'horizontal'} margin={{top:12,right:8,left:horizontal?0:-15,bottom:8}}>
      <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={horizontal} horizontal={!horizontal}/>
      {horizontal?<><XAxis type="number" {...axis} allowDecimals={false}/><YAxis type="category" dataKey={nameKey} {...axis} width={130} tickFormatter={x=>x.length>22?x.slice(0,20)+'…':x}/></>:<><XAxis {...axis} dataKey={nameKey}/><YAxis {...axis} allowDecimals={false}/></>}
      <Tooltip contentStyle={tooltip} itemStyle={{color:'var(--text)'}} cursor={{fill:'var(--surface-elevated)'}}/>
      <Bar onClick={onSelect?(_,index)=>onSelect(data[index][nameKey]):undefined} cursor={onSelect?'pointer':undefined} dataKey={dataKey} name={dataKey==='units'?'Units':'Requests'} fill="var(--chart-primary)" radius={horizontal?[0,5,5,0]:[5,5,0,0]} maxBarSize={42} isAnimationActive={false}/>
    </BarChart></ResponsiveContainer>
  </Card>
}
const colors={Critical:'#fb7185',Urgent:'#eab308',Normal:'#14b8a6',Unknown:'#64748b'}
export function UrgencyChart({data,onSelect}) {
  return <Card title="Requests by urgency" description="Distribution of submitted request categories" choices={<ChartChoices label="View requests by urgency" items={data.map(v=>({key:v.urgency,label:v.urgency}))} onSelect={onSelect}/>}>
    <ResponsiveContainer width="100%" height="100%"><PieChart>
      <Pie onClick={onSelect?(_,index)=>onSelect(data[index].urgency):undefined} cursor={onSelect?'pointer':undefined} data={data} dataKey="requests" nameKey="urgency" innerRadius="55%" outerRadius="77%" paddingAngle={2} stroke="none" isAnimationActive={false}>{data.map(v=><Cell key={v.urgency} fill={colors[v.urgency]||'#64748b'}/>)}</Pie>
      <Tooltip contentStyle={tooltip}/><Legend wrapperStyle={{fontSize:12}}/>
    </PieChart></ResponsiveContainer>
  </Card>
}
export const monthLabel = value => {
  const [y,m]=value.split('-')
  return new Date(Number(y),Number(m)-1,1).toLocaleDateString('en-IN',{month:'short',year:'2-digit'})
}
export function ForecastChart({forecast}) {
  const history=forecast.history.map(v=>({month:monthLabel(v.month),actual:v.units}))
  const last=history[history.length-1]
  const data=[...history.slice(0,-1),{...last,forecast:last.actual},...forecast.predictions.map(v=>({month:monthLabel(v.month),forecast:v.units}))]
  return <Card title="Actual vs forecast demand" description="Requested units per completed month; dashed line is the model estimate">
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{top:10,right:12,left:-10,bottom:8}}>
      <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="4 4"/><XAxis {...axis} dataKey="month"/><YAxis {...axis}/><Tooltip contentStyle={tooltip}/><Legend/>
      <Line name="Historical units" dataKey="actual" stroke="var(--secondary)" strokeWidth={2.5} dot={false} isAnimationActive={false}/>
      <Line name="Forecast units" dataKey="forecast" stroke="var(--danger)" strokeDasharray="6 5" strokeWidth={2.5} isAnimationActive={false}/>
    </LineChart></ResponsiveContainer>
  </Card>
}
