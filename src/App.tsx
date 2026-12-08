import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createTerminalChart } from './chart'
import { INSTRUMENTS, Instrument, Timeframe, Candle } from './types'
import { fetchBinance, fetchYahoo, generateFallback } from './data'
import { findSniper } from './indicators'
import { Sun, Moon, Settings, MousePointer2, Ruler, Trash2, Bell, TrendingUp, Square, Minus, Magnet } from 'lucide-react'

const TF:Timeframe[]=['5m','15m','1H','4H','1D']

export default function App(){
 const [theme,setTheme]=useState<'dark'|'light'>('dark')
 const [tf,setTf]=useState<Timeframe>('15m')
 const [instrument,setInstrument]=useState<Instrument>(INSTRUMENTS[16])
 const [candles,setCandles]=useState<Candle[]>([])
 const [settingsOpen,setSettingsOpen]=useState(false)
 const [tool,setTool]=useState('cursor')
 const [countdown,setCountdown]=useState(0)
 const chartRef=useRef<HTMLDivElement>(null)
 const chartApi=useRef<any>(null)

 useEffect(()=>{let alive=true
   async function load(){let data:Candle[]|null=null
     if(instrument.category==='Крипто') data=await fetchBinance(instrument.symbol,tf)
     else data=await fetchYahoo(instrument.symbol,tf)
     if(!alive)return
     const base=instrument.category==='Крипто'?(instrument.code==='BTCUSDT'?67000:instrument.code==='ETHUSDT'?3500:150):instrument.code.includes('XAU')?2350:100
     setCandles(data?.length?data:generateFallback(base,tf))
   }
   load();const id=setInterval(load,12000);return()=>{alive=false;clearInterval(id)}
 },[instrument,tf])

 useEffect(()=>{if(!chartRef.current||!candles.length)return
   chartApi.current?.chart?.remove()
   const handle=createTerminalChart(chartRef.current,candles,theme)
   chartApi.current=handle
   const resize=()=>handle.chart.applyOptions({width:chartRef.current?.clientWidth,height:chartRef.current?.clientHeight})
   window.addEventListener('resize',resize)
   const signals=findSniper(candles,1.4,.5,2.5)
   signals.forEach(s=>{const c=candles[s.index]
     const marker=handle.candle.createPriceLine ? null:null
     handle.candle.setData(candles.map((x,i)=>i===s.index?{...x,color:'#0066FF',borderColor:'#0066FF',wickColor:'#0066FF'}:x))
     handle.chart.addLineSeries?.()
   })
   if(signals[0]){const s=signals.at(-1)!;const c=candles[s.index]
     handle.chart.timeScale().setVisibleRange({from:c.time-25 as any,to:c.time+25 as any})
   }
   return()=>{window.removeEventListener('resize',resize);handle.chart.remove()}
 },[candles,theme])

 useEffect(()=>{const tick=()=>{const sec=tf==='5m'?300:tf==='15m'?900:tf==='1H'?3600:tf==='4H'?14400:86400
   const now=Math.floor(Date.now()/1000);setCountdown(sec-(now%sec))};tick();const id=setInterval(tick,1000);return()=>clearInterval(id)},[tf])

 const latest=candles.at(-1)?.close??0
 const previous=candles.at(-2)?.close??latest
 const change=previous?((latest-previous)/previous)*100:0
 const count=`${Math.floor(countdown/60).toString().padStart(2,'0')}:${(countdown%60).toString().padStart(2,'0')}`

 return <main className={theme==='dark'?'h-full bg-[#090b10] text-[#e8edf3]':'h-full bg-[#f7f8fa] text-[#111827]'}>
  <header className="h-[96px] border-b border-[#252932]">
   <div className="h-[46px] flex items-center px-2 gap-2">
    <strong className="text-[14px]">{instrument.code}</strong>
    <span className="text-[11px] opacity-60">{instrument.name}</span>
    <span className="ml-auto font-semibold tabular-nums">{latest.toLocaleString(undefined,{maximumFractionDigits:4})}</span>
    <span className={`text-[12px] ${change>=0?'text-[#26a69a]':'text-[#ef5350]'}`}>{change>=0?'▲':'▼'} {Math.abs(change).toFixed(2)}%</span>
    <span className="rounded bg-[#0066FF] px-2 py-1 text-[11px] text-white tabular-nums">{count}</span>
    <button aria-label="Theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')} className="p-1">{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
    <button aria-label="Settings" onClick={()=>setSettingsOpen(true)} className="p-1"><Settings size={17}/></button>
   </div>
   <div className="h-[50px] flex items-end px-2 gap-1 overflow-hidden">
    <div className="flex gap-1 pb-2">{TF.map(x=><button key={x} onClick={()=>setTf(x)} className={`h-7 px-2 text-[11px] rounded ${tf===x?'bg-[#0066FF] text-white':'bg-transparent opacity-70'}`}>{x}</button>)}</div>
    <div className="ml-auto flex gap-2 pb-2 text-[11px] overflow-x-auto max-w-[48%]">
     {INSTRUMENTS.map(x=><button key={x.code} onClick={()=>setInstrument(x)} className={`whitespace-nowrap px-2 py-1 rounded ${instrument.code===x.code?'bg-white/10 text-[#0066FF]':'opacity-65'}`}>{x.code}</button>)}
    </div>
   </div>
  </header>
  <section className="relative h-[calc(100%-142px)]">
   <div ref={chartRef} className="absolute inset-0"/>
  </section>
  <nav className="absolute bottom-0 left-0 right-0 h-[46px] border-t border-[#252932] bg-[#090b10]/95 flex items-center justify-around px-1">
   {[['cursor',<MousePointer2 size={18}/>],['hline',<Minus size={18}/>],['trend',<TrendingUp size={18}/>],['rect',<Square size={18}/>],['ruler',<Ruler size={18}/>],['magnet',<Magnet size={18}/>],['alert',<Bell size={18}/>],['trash',<Trash2 size={18}/>]]].map(([id,icon])=><button key={id as string} onClick={()=>setTool(id as string)} className={`p-2 rounded ${tool===id?'text-[#0066FF] bg-[#0066FF]/10':''}`}>{icon}</button>)}
  </nav>
  {settingsOpen&&<div className="absolute inset-0 z-50 bg-black/50 flex items-end" onClick={()=>setSettingsOpen(false)}><div onClick={e=>e.stopPropagation()} className="w-full rounded-t-2xl bg-[#151922] p-4 text-white"><h3 className="font-semibold">Настройки Exact Sniper PRO</h3><label className="mt-4 block text-xs">Сила импульса <input className="ml-2 w-16 rounded bg-[#242936] px-2 py-1" defaultValue="1.4"/></label><label className="mt-3 block text-xs">Чистота свечи <input className="ml-2 w-16 rounded bg-[#242936] px-2 py-1" defaultValue="0.50"/></label><button onClick={()=>setSettingsOpen(false)} className="mt-5 w-full rounded bg-[#0066FF] py-2 text-sm">Сохранить</button></div></div>}
 </main>
}
