export function ema(values: number[], length: number) {
  if (!values.length) return []
  const k = 2 / (length + 1)
  const out: number[] = [values[0]]
  for (let i=1;i<values.length;i++) out.push(values[i]*k + out[i-1]*(1-k))
  return out
}

export function rsi(values: number[], length=14) {
  const out = Array(values.length).fill(50)
  if (values.length < length+1) return out
  let gains=0, losses=0
  for(let i=1;i<=length;i++){ const d=values[i]-values[i-1]; gains += Math.max(d,0); losses += Math.max(-d,0) }
  let avgG=gains/length, avgL=losses/length
  out[length]=avgL===0?100:100-(100/(1+avgG/avgL))
  for(let i=length+1;i<values.length;i++){ const d=values[i]-values[i-1]; avgG=(avgG*(length-1)+Math.max(d,0))/length; avgL=(avgL*(length-1)+Math.max(-d,0))/length; out[i]=avgL===0?100:100-(100/(1+avgG/avgL)) }
  return out
}

export function averageBody(candles:any[], i:number, n=20) {
  if(i===0) return 0
  let sum=0
  const from=Math.max(0,i-n)
  for(let j=from;j<i;j++) sum += Math.abs(candles[j].close-candles[j].open)
  return sum/Math.max(1,i-from)
}

export interface SniperSignal { index:number; side:'long'|'short'; entry:number; stop:number; target:number }

export function findSniper(candles:any[], mult=1.4, bodyRatio=.5, rr=2.5) {
  if(candles.length<51) return []
  const closes=candles.map(c=>c.close)
  const ema50=ema(closes,50), rs=rsi(closes)
  const out:SniperSignal[]=[]
  let last=-99
  for(let i=20;i<candles.length;i++){
    const c=candles[i], body=Math.abs(c.close-c.open), range=c.high-c.low
    if(body <= averageBody(candles,i,20)*mult || range===0 || body/range<bodyRatio) continue
    if(i-last<5) continue
    const long=c.close>c.open
    if(long && rs[i]>75) continue
    if(!long && rs[i]<25) continue
    const last10=candles.slice(Math.max(0,i-10),i)
    const trend=long ? c.close>ema50[i] : c.close<ema50[i]
    const sweepLong=!long && last10.some(x=>x.high>c.high) && c.close<candles[i-1].close
    const sweepShort=long && last10.some(x=>x.low<c.low) && c.close>candles[i-1].close
    if(!trend&&!sweepLong&&!sweepShort) continue
    const stopBuffer=body*.1
    const stop=long?Math.min(c.low,c.open)-stopBuffer:Math.max(c.high,c.open)+stopBuffer
    const entry=(c.open+c.close)/2
    const target=long?entry+(entry-stop)*rr:entry-(stop-entry)*rr
    out.push({index:i,side:long?'long':'short',entry,stop,target}); last=i
  }
  return out
}
