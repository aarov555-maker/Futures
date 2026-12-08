import { createChart, IChartApi, ISeriesApi, ColorType, CrosshairMode, UTCTimestamp } from 'lightweight-charts'
import { Candle, Timeframe } from './types'

export interface ChartHandle { chart:IChartApi; candle:ISeriesApi<'Candlestick'> }

export function createTerminalChart(element:HTMLElement, candles:Candle[], theme:'dark'|'light') {
  const dark=theme==='dark'
  const chart=createChart(element,{
    width:element.clientWidth,height:element.clientHeight,
    layout:{background:{type:ColorType.Solid,color:dark?'#090b10':'#f7f8fa'},textColor:dark?'#a7adb8':'#4b5563'},
    grid:{vertLines:{color:dark?'#171a21':'#e5e7eb'},horzLines:{color:dark?'#171a21':'#e5e7eb'}},
    crosshair:{mode:CrosshairMode.Normal},
    rightPriceScale:{borderColor:dark?'#252932':'#d1d5db'},
    timeScale:{borderColor:dark?'#252932':'#d1d5db',timeVisible:true,secondsVisible:false,rightOffset:8,barSpacing:9},
    handleScroll:{mouseWheel:true,pressedMouseMove:true,touchDrag:true},
    handleScale:{axisPressedMouseMove:true,mouseWheel:true,pinch:true}
  })
  const candle=chart.addCandlestickSeries({upColor:'#26a69a',downColor:'#ef5350',borderVisible:false,wickUpColor:'#26a69a',wickDownColor:'#ef5350',priceLineVisible:true})
  candle.setData(candles.map(c=>({...c,time:c.time as UTCTimestamp})))
  chart.timeScale().fitContent()
  return {chart,candle}
}
