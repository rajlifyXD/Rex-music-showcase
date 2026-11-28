export function normalizedShapeUVs(positions) {
  if (positions.length % 3 !== 0) {
    throw new RangeError('Shape position data must contain x, y, z triples')
  }

  const vertexCount = positions.length / 3
  const uvs = new Float32Array(vertexCount * 2)
  if (vertexCount === 0) return uvs

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (let index = 0; index < vertexCount; index += 1) {
    const x = positions[index * 3]
    const y = positions[index * 3 + 1]
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }

  const width = maxX - minX || 1
  const height = maxY - minY || 1

  for (let index = 0; index < vertexCount; index += 1) {
    const x = positions[index * 3]
    const y = positions[index * 3 + 1]
    uvs[index * 2] = (x - minX) / width
    uvs[index * 2 + 1] = (y - minY) / height
  }

  return uvs
}
