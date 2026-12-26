export type TownPlot = {
  /** place in the list of phases, block (tab), row and column of the plot grid */
  project: number
  tab: number
  row: number
  col: number
  cols: number
  label: string
  /** square feet */
  size: number | null
  kind: string
  status: 'available' | 'reserved' | 'sold'
}
export type TownApi = {
  size: () => void
  point: (x: number, y: number) => void
  hit: (x: number, y: number) => number
  hover: (id: number) => void
  filter: (f: { project: number | null; size: string | null }) => void
  choose: (id: number | null) => void
  plan: (kind: string) => void
  screen: (x: number, y: number, z: number) => [number, number] | null
  plotAt: (id: number) => [number, number, number] | null
  stageSize: () => [number, number]
  draw: (o: { time: number; dt: number; v: number }) => void
  destroy: () => void
}
export const World: (
  canvas: HTMLCanvasElement,
  o: { small?: boolean; calm?: boolean; bn?: boolean; plots: TownPlot[] },
) => TownApi
