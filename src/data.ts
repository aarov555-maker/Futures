import { Candle } from './types'

export function timeframeSeconds(tf:string) {
  return tf==='5m'?300:tf==='15m'?900:tf==='1H'?3600:tf==='4H'?14400:86400
}

export async function fetchBinance(symbol:string, tf:string, limit=500):Promise<Candle[]|null> {
  const interval=tf==='1D'?'1d':tf==='1H'?'1h':tf==='4H'?'4h':tf==='5m'?'5m':'15m'
  try {
    const r=await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`)
    if(!r.ok) throw new Error('Binance unavailable')
    const data=await r.json()
    return data.map((x:any[])=>({time:Math.floor(x[0]/1000),open:+x[1],high:+x[2],low:+x[3],close:+x[4]}))
  } catch { return null }
}

export async function fetchYahoo(symbol:string, tf:string):Promise<Candle[]|null> {
  const seconds=timeframeSeconds(tf)
  const range=seconds*500
  const url=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?period1=${Math.floor(Date.now()/1000-range)}&period2=${Math.floor(Date.now()/1000)}&interval=${tf==='1D'?'1d':seconds===3600?'1h':seconds===900?'15m':'5m'}`
  try {
    const r=await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`)
    if(!r.ok) throw new Error('Yahoo unavailable')
    const j=await r.json(), rs=j.chart?.result?.[0]
    if(!rs) return null
    const q=rs.indicators.quote[0]
    return rs.timestamp.map((time:number,i:number)=>({time,open:q.open[i]??q.close[i],high:q.high[i]??q.close[i],low:q.low[i]??q.close[i],close:q.close[i]})).filter((c:Candle)=>c.close!=null)
  } catch { return null }
}

export function generateFallback(base:number, tf:string, count=500):Candle[] {
  const step=timeframeSeconds(tf), now=Math.floor(Date.now()/1000), volatility=Math.max(base*.00045,.0001)
  let price=base
  const out:Candle[]=[]
  for(let i=count;i>=0;i--){
    const open=price
    const drift=(Math.random()-48/100)*volatility
    const close=open*(1+drift)
    const high=Math.max(open,close)*(1+Math.random()*volatility*.7)
    const low=Math.min(open,close)*(1-Math.random()*volatility*.7)
    out.push({time:now-i*step,open,high,low,close}); price=close
  }
  return out
}
