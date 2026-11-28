import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizedShapeUVs } from '../src/phone-screen-uv.mjs'

test('maps rounded screen shape vertices into the full 0..1 texture range', () => {
  const positions = new Float32Array([
    -1.17, -2.52, 0,
     1.17, -2.52, 0,
     1.17,  2.52, 0,
    -1.17,  2.52, 0,
  ])
  const uvs = normalizedShapeUVs(positions)
  assert.deepEqual(Array.from(uvs), [0, 0, 1, 0, 1, 1, 0, 1])
})

test('keeps texture coordinates inside the texture for intermediate vertices', () => {
  const positions = new Float32Array([
    -1.17, -2.52, 0,
     0, 0, 0,
     1.17, 2.52, 0,
  ])
  const uvs = normalizedShapeUVs(positions)
  for (const uv of uvs) assert.ok(uv >= 0 && uv <= 1, 'UV coordinate outside the 0..1 range: ' + uv)
  assert.deepEqual(Array.from(uvs), [0, 0, .5, .5, 1, 1])
})
