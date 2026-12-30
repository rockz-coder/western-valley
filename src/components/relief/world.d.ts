export type TownApi = {
  size: () => void
  pick: (kind: number, plot?: [number, number] | null) => void
  whole: () => void
  plot: (x: number, y: number) => { at: [number, number]; kind: number } | null
  pointer: (x: number, y: number, on: boolean) => void
  hover: (at: [number, number] | null) => void
  turn: (dx: number, dy: number) => void
  zoom: (factor: number) => void
  home: () => void
  evening: (on: boolean) => void
  screen: (x: number, y: number, z: number) => [number, number] | null
  quality: (q: number) => void
  draw: (p: { time: number; dt: number; v: number }) => void
  count: number
  destroy: () => void
}
export const CIRCLE: [number, number]
export const BRIDGE: [number, number]
export function World(
  canvas: HTMLCanvasElement,
  o: {
    small: boolean
    calm: boolean
    clear?: boolean
    town: unknown
    ground: unknown
    far: unknown
  },
): TownApi
