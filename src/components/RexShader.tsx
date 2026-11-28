import { useEffect, useRef } from 'react'

type Props = { className?: string }

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uScroll;
in vec2 vUv;
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 turn = mat2(1.6, -1.2, 1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2(p);
    p = turn * p;
    amplitude *= 0.5;
  }
  return value;
}
void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);
  float time = uTime * 0.105 + uScroll * 1.25;
  float n1 = fbm(p * 2.15 + vec2(time, -time * 0.63));
  float n2 = fbm(p * 3.7 - vec2(time * 0.42, n1 * 1.5));
  vec2 warped = p + (vec2(n1, n2) - 0.5) * 0.31;
  float pointerFalloff = exp(-length(p - pointer) * 2.7);
  warped += (pointer - p) * pointerFalloff * 0.055;

  float radius = length(warped - vec2(0.14, -0.02));
  float orbit = sin(radius * 18.0 - time * 1.45 + n1 * 3.1 + uScroll * 2.6);
  float orbitLine = exp(-abs(orbit) * 12.0);
  float secondary = sin(
    warped.y * 13.0 +
    sin(warped.x * 3.8 + time * 0.8) * 1.4 +
    n2 * 3.0 -
    uScroll * 2.2
  );
  float secondaryLine = exp(-abs(secondary) * 13.0);

  float veil = fbm(warped * 2.5 + vec2(-time * 0.35, time * 0.2));
  float redPocket = smoothstep(0.34, 0.82, veil) *
    exp(-length(warped - vec2(0.34, 0.03)) * 1.15);
  float silverPocket = exp(-abs(secondary) * 23.0) *
    smoothstep(0.18, 0.8, n2) * 0.38;

  vec3 ink = vec3(0.012, 0.011, 0.015);
  vec3 wine = vec3(0.105, 0.012, 0.032);
  vec3 rexRed = vec3(0.894, 0.278, 0.396);
  vec3 pearl = vec3(0.76, 0.69, 0.70);
  vec3 color = mix(ink, wine, redPocket * 0.76);
  color += rexRed * (orbitLine * 0.075 + secondaryLine * 0.045);
  color += rexRed * redPocket * (0.09 + 0.06 * sin(time * 0.7 + n1 * 4.0));
  color += pearl * silverPocket * 0.13;
  float fineRidge = pow(max(0.0, 1.0 - abs(orbit)), 10.0);
  color += vec3(0.34, 0.28, 0.29) * fineRidge * 0.11;
  float vignette = 1.0 - smoothstep(0.12, 1.05, length(p * vec2(0.78, 1.0)));
  color *= 0.62 + vignette * 0.38;
  float grain = (hash21(gl_FragCoord.xy + uTime) - 0.5) * 0.018;
  color += grain;
  fragColor = vec4(color, 0.94);
}
`

function makeShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('REX shader compile error:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}
function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

/**
 * Original REX WebGL2 sound-field shader.
 * It follows the self-pausing, reduced-motion-aware delivery principles described by
 * Scroll Shaders, but contains no paid Scroll Shaders source code.
 */
export default function RexShader({ className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    })
    if (!gl) {
      canvas.dataset.shaderFallback = 'true'
      return
    }

    const vertex = makeShader(gl, gl.VERTEX_SHADER, VERTEX)
    const fragment = makeShader(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex)
      if (fragment) gl.deleteShader(fragment)
      canvas.dataset.shaderFallback = 'true'
      return
    }

    const program = gl.createProgram()
    if (!program) {
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      canvas.dataset.shaderFallback = 'true'
      return
    }
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('REX shader link error:', gl.getProgramInfoLog(program))
      gl.deleteProgram(program)
      canvas.dataset.shaderFallback = 'true'
      return
    }

    const buffer = gl.createBuffer()
    if (!buffer) {
      gl.deleteProgram(program)
      canvas.dataset.shaderFallback = 'true'
      return
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.useProgram(program)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const resolution = gl.getUniformLocation(program, 'uResolution')
    const pointer = gl.getUniformLocation(program, 'uPointer')
    const time = gl.getUniformLocation(program, 'uTime')
    const scroll = gl.getUniformLocation(program, 'uScroll')

    let visible = false
    let pageVisible = !document.hidden
    let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let startTime = 0
    let elapsed = 0
    let scrollProgress = 0
    let pointerX = 0.72
    let pointerY = 0.48

    const draw = (now: number) => {
      if (!visible || !pageVisible) return
      if (!startTime) startTime = now || 1
      if (!reducedMotion && now) elapsed = (now - startTime) * 0.001
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(resolution, canvas.width, canvas.height)
      gl.uniform2f(pointer, pointerX, pointerY)
      gl.uniform1f(time, reducedMotion ? 0.7 : elapsed)
      gl.uniform1f(scroll, scrollProgress)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const stop = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    }
    const tick = (now: number) => {
      frame = 0
      if (!visible || !pageVisible) return
      draw(now)
      if (!reducedMotion) frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (!visible || !pageVisible || frame) return
      if (reducedMotion) draw(0)
      else frame = requestAnimationFrame(tick)
    }
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      if (reducedMotion && visible && pageVisible) draw(0)
    }
    const hero = canvas.closest('.hero')
    const updateScroll = () => {
      if (!hero) return
      const rect = hero.getBoundingClientRect()
      scrollProgress = clamp01(-rect.top / Math.max(rect.height, window.innerHeight))
    }
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointerX = clamp01((event.clientX - rect.left) / Math.max(rect.width, 1))
      pointerY = 1 - clamp01((event.clientY - rect.top) / Math.max(rect.height, 1))
    }
    const onVisibility = () => {
      pageVisible = !document.hidden
      if (pageVisible) start()
      else stop()
    }
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches
      stop()
      start()
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        updateScroll()
        start()
      } else stop()
    }, { threshold: 0.01 })
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    observer.observe(canvas)
    canvas.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('scroll', updateScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    motionQuery.addEventListener('change', onMotionChange)
    resize()
    updateScroll()

    return () => {
      stop()
      observer.disconnect()
      resizeObserver.disconnect()
      canvas.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', updateScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotionChange)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
