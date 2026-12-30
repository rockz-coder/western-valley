export type StoneApi = {
  size: () => void
  pick: (kind: number) => void
  pointer: (x: number, y: number, on: boolean) => void
  turn: (degrees: number) => void
  home: () => void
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
  o: { small: boolean; calm: boolean; town: unknown; map: unknown; heart: string },
): StoneApi
