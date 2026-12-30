/*
 * The parts of the home page talk to the 3D town with these messages.
 * kind = size of the plots (see plan.ts), plot = one plot, x and z in world.js.
 */
export type Choice = { kind: number; plot?: [number, number] | null }
export type Tool = 'in' | 'out' | 'whole' | 'day' | 'evening'

const send = (name: string, detail: unknown) =>
  window.dispatchEvent(new CustomEvent(name, { detail }))

/** All plots of this size turn to gold and the camera flies to them (0 = none). */
export const choose = (c: Choice) => send('st-pick', c)
export const runTool = (t: Tool) => send('st-tool', t)

/** Listen; gives back the function that stops listening. */
export const onChoice = (f: (c: Choice) => void) => {
  const on = (e: Event) => f((e as CustomEvent<Choice>).detail)
  window.addEventListener('st-pick', on)
  return () => window.removeEventListener('st-pick', on)
}
export const onTool = (f: (t: Tool) => void) => {
  const on = (e: Event) => f((e as CustomEvent<Tool>).detail)
  window.addEventListener('st-tool', on)
  return () => window.removeEventListener('st-tool', on)
}
