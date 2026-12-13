import * as T from 'three'
import { vec } from './mesh.js'

// These two lead the visitor under the lintel, then climb clear of the high bridge.
export function arrivalRoute(lane) {
  const path = [
    [5.6, 4.2, 176],
    [5.3, 5.1, 154],
    [4.3, 6.6, 134],
    [-0.31, 7.2, 113],
    [-4.5, 7.47, 93],
    [-1.6, 10.29, 76],
    [2.22, 14.56, 63],
    [3.47, 23.4, 48],
    [2.25, 33.7, 34],
    [-1.87, 46.83, 17],
    [-5, 57, -1],
    [-9, 62.23, -22],
    [-7, 66, -52],
    [16, 71, -89],
    [56, 78, -127],
    [105, 98, -165],
  ]
  return new T.CatmullRomCurve3(path.map(([x, y, z]) => vec(x - 2.37 * lane, y + 0.834 * lane, z)))
}

// Closed, arc-length parameterised route for the reception barge. t=0 when
// it first sails into view at the mouth of the inner valley.
const itinerary = [
  [-24, 14.6, -55],
  [6, 14.1, -51],
  [66, 21, -53],
  [122, 36, -56],
  [162, 45, -86],
  [174, 61, -154],
  [144, 76, -216],
  [84, 68, -230],
  [22, 63, -229],
  [-60, 59, -187],
  [-112, 49, -132],
  [-124, 36, -88],
  [-94, 24, -59],
  [-58, 17.8, -56],
]
const course = new T.CatmullRomCurve3(
  itinerary.map((p) => vec(...p)),
  true,
)
course.arcLengthDivisions = 1536
export const ferrySpeed = 9.34
export const ferryDuration = course.getLength() / ferrySpeed
const tangent = vec(),
  next = vec()
export function ferryFrame(t, out = vec()) {
  const u = (((t / ferryDuration) % 1) + 1) % 1
  course.getPointAt(u, out)
  course.getTangentAt(u, tangent)
  course.getTangentAt((u + 0.024) % 1, next)
  const turn = tangent.x * next.z - tangent.z * next.x
  const yaw = Math.atan2(-tangent.x, -tangent.z)
  const bank = turn * 0.178 + 0.017 * Math.sin(t * 0.85)
  const pitch = Math.asin(tangent.y) * 0.42 + 0.012 * Math.sin(t * 1.17)
  out.y += 0.183 * Math.cos(t * 0.92)
  return { origin: out, yaw, pitch, bank }
}
export const meeting = 15.6
