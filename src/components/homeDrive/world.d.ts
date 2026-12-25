export type Drive = {
  /** x = place of the car on the road (metres), view = camera between two stops, time in seconds */
  draw: (x: number, view: number, time: number) => void
  size: (width: number, height: number) => void
  destroy: () => void
}
export const buildDrive: (canvas: HTMLCanvasElement, small: boolean, heart: string, yours: string) => Drive
export const STOPS: number[]
