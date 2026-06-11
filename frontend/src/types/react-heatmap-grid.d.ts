declare module 'react-heatmap-grid' {
  import { ComponentType } from 'react'

  interface HeatMapProps {
    xLabels: string[]
    yLabels: string[]
    data: number[][]
    squares?: boolean
    cellStyle?: (
      background: string,
      value: number,
      min: number,
      max: number,
      data: number[][],
      x: number,
      y: number
    ) => React.CSSProperties
    cellRender?: (value: number) => string | number
    xLabelsStyle?: (index: number) => React.CSSProperties
    yLabelsStyle?: (index: number) => React.CSSProperties
    onClick?: (x: number, y: number) => void
  }

  const HeatMap: ComponentType<HeatMapProps>
  export default HeatMap
}