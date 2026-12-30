/** three.js, fixed version with a checksum, so a changed file would not run. */
const THREE_JS = {
  src: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  integrity:
    'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==',
}
let three: Promise<void> | null = null
export const loadThree = () =>
  (three ??= new Promise<void>((ok, no) => {
    if ('THREE' in window) return ok()
    const s = document.createElement('script')
    Object.assign(s, { ...THREE_JS, crossOrigin: 'anonymous', async: true })
    s.onload = () => ok()
    s.onerror = () => {
      three = null
      no(new Error('three.js could not be loaded'))
    }
    document.head.append(s)
  }))
