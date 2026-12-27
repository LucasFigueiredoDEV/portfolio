import { useMemo } from 'react'
import { centerY, imageSize } from './geometry.js'

const vertexShader = `
  attribute vec3 smilePosition;
  uniform vec4 expression;
  uniform vec2 reaction;
  varying vec2 photoUV;
  varying vec2 face;
  void main() {
    photoUV = uv;
    face = vec2(position.x, ${centerY}.0 - position.y);
    vec3 posed = mix(position, smilePosition, expression.x);
    if (reaction.y > 0.) {
      vec2 cheek = (vec2(abs(face.x), face.y) - vec2(74., 300.)) / vec2(52., 38.);
      float air = reaction.y * exp(-dot(cheek, cheek)) * smoothstep(-25., 30., position.z);
      posed.x += clamp(face.x / 64., -1., 1.) * air * 10.;
      air *= smoothstep(269., 290., face.y);
      posed.z += air * 16.;
    }
    gl_Position = projectionMatrix * modelViewMatrix * vec4(posed, 1.);
  }
`

// As cores e sombras da expressão original já fazem parte do JPG.
// Ao mover os traços, a pele ao redor fornece os tons das áreas descobertas.
const fragmentShader = `
  uniform sampler2D portrait;
  uniform vec4 expression;
  uniform vec2 reaction;
  varying vec2 photoUV;
  varying vec2 face;

  vec3 skinAt(float u, float y) {
    return sRGBTransferOETF(texture2D(portrait, vec2(u, 1. - y / ${imageSize}.0))).rgb;
  }

  vec3 skinAt(float y) {
    return skinAt(photoUV.x, y);
  }

  float falloff(float d) { return exp(-d * d); }
  float edge(float d) { return 1. - smoothstep(-.7, .7, d); }

  float browRaise() {
    return expression.w * 8. * smoothstep(0., 30., face.x);
  }

  // Quatro arcos formam a marca de irritação na superfície da testa.
  vec3 angerMark(vec3 skin) {
    float strength = smoothstep(.25, .78, reaction.x);
    vec2 offset = face - vec2(65., 166.);
    vec2 p = abs(mat2(.82, -.57, .57, .82) * offset) / mix(.65, 1., strength) - 16.;
    float end = max(p.x, p.y);
    float stroke = end < 0. ? abs(length(p) - 11.5)
                            : length(vec2(end, min(p.x, p.y) + 11.5));
    vec3 red = mix(vec3(1., .18, .13), vec3(.76, .015, .035), smoothstep(-10., 12., offset.y));
    vec3 mark = mix(skin, vec3(1., .83, .69), edge(stroke - 3.1));
    return mix(skin, mix(mark, red, edge(stroke - 2.2)), strength);
  }

  vec3 brows(vec3 skin, float x, float y, float lift) {
    vec2 orbit = vec2(x - 56.5, y - 235.) / mix(vec2(37.5), vec2(36., 31.5), expression.x);
    float socket = length(orbit);
    float browLine = 212. - 9. * smoothstep(15., 75., x);
    float forehead = length(vec2((x - 53.) / 64., (y - browLine) / 25.));
    float mask = max(1. - smoothstep(1.12, 1.48, forehead),
                     1. - smoothstep(1.25, 1.78, socket));
    mask *= 1. - smoothstep(103., 110., x);
    // Na altura da testa, a pele do retrato vai de 140 a 336 px. Fora
    // desse trecho, a amostra de cabelo criaria faixas nas têmporas.
    float foreheadU = clamp(photoUV.x, 140. / ${imageSize}.0, 336. / ${imageSize}.0);
    mask *= 1. - smoothstep(89., 103., x) * (1. - smoothstep(184., 196., y));
    float cheek = smoothstep(25., 41., x) * smoothstep(-.95, 1.5, orbit.y);
    vec3 bare = mix(skinAt(foreheadU, 184. + 2. * orbit.y), skinAt(282. + 3. * orbit.y), cheek);
    float shade = mix(.79, .24, expression.y);
    bare *= 1. - shade * falloff(socket / 1.22) * (1. - .52 * smoothstep(0., 1.4, orbit.y));
    float bridge = (1. - smoothstep(0., 18., x)) * smoothstep(190., 233., y);
    bare = mix(bare, skinAt(239.), bridge);
    skin = mix(skin, bare, mask);
    // A sombra acompanha a curvatura da pálpebra.
    skin *= 1. - .36 * (1. - expression.y) * falloff((socket - .99) / .15);
    skin += vec3(.074,.025,.012) * lift * falloff((x - 62.) / 29.) * falloff((y - 279.) / 14.);

    float span = mix(50., 43., lift);
    float t = (x - 55.) / span;
    float frown = 215. - 14. * smoothstep(20., 85., x) + 10. * smoothstep(89., 105., x);
    frown += reaction.x * (7.5 - 14. * smoothstep(12., 79., x));
    float arch = mix(frown, 182. + 11. * t * t + 4. * t, lift) - browRaise();
    float thick = (12. - 4. * smoothstep(34., 86., x)) * (1. - smoothstep(.72, 1., t));
    thick *= sqrt(max(0., 1. - pow(max(-t, 0.), 16.)));
    float width = mix(thick, 8. * sqrt(max(0., 1. - t * t)) * (1. - .55 * t), lift);
    float distance = max(abs(y - arch) - width, abs(x - 55.) - span);
    float shadow = falloff((y - arch - 6.) / 11.) * (1. - smoothstep(.75, 1.1, abs(t)));
    skin *= 1. - .33 * shadow;
    float strands = .5 + .5 * sin((y - arch) * 3.2 + .85 * sin(t * 9.));
    vec3 hair = vec3(.015, .01, .02) + (.064 + .04 * strands)
              * falloff((y - arch + 5.) / 5.) * smoothstep(-56., 63., face.x);
    return mix(skin, hair, edge(distance));
  }

  vec3 mouth(vec3 skin, float x, float y, float amount) {
    float mask = smoothstep(310., 317., y) * (1. - smoothstep(329., 336., y))
               * (1. - smoothstep(34., 42., x));
    vec3 bare = mix(skinAt(313.), skinAt(335.), smoothstep(313., 335., y));
    skin = mix(skin, bare, mask);

    // Os cantos da boca sobem antes da abertura do sorriso.
    float openMouth = smoothstep(.25, 1., amount);
    float puff = reaction.y;
    float span = mix(mix(33., 43., amount) + 6. * expression.z, 9.5, puff);
    float cornerY = mix(mix(328., 315., amount) - 4. * expression.z + 8. * reaction.x, 325., puff);
    float t = x / span;
    float upper = mix(318. + 5. * amount + 2. * reaction.x, cornerY, t * t);
    float lower = mix(326. + 17. * openMouth + 3. * expression.z, cornerY, t * t);
    // Interpole o contorno para que os cantos se juntem em um único O.
    float ring = (length(vec2(t, (y - 325.) / 11.)) - 1.) * 11.;
    float lip = mix(max(y - lower, upper - y), ring, puff);
    float corner = falloff((x - span) / 5.) * falloff((y - cornerY) / 4.);
    float shadow = .34 * falloff((y - upper) / 3.) * edge(x - span) + .29 * corner;
    skin *= 1. - mix(shadow, .48 * falloff((lip - 1.) / 4.), puff);
    float highlight = falloff((y - lower - 2.) / 2.) * falloff(t * 1.6);
    skin += vec3(.105,.065,.045) * mix(highlight, falloff((lip - 4.) / 2.) * smoothstep(324., 336., y), puff);

    vec3 inside = vec3(.13,.025,.023);
    float tongue = smoothstep(335., 340., y - .002 * x * x) * falloff(t * 1.5);
    inside += vec3(.42,.13,.115) * tongue;
    float teeth = edge(y - upper - openMouth * (9. - 8. * t * t)) * smoothstep(0., 3., y - upper);
    teeth *= 1. - smoothstep(.62, .92, t);
    vec3 ivory = vec3(1.,.956,.85) * (1. - .72 * t * t) * (.95 + .05 * face.x / 43.);
    inside = mix(inside, ivory, teeth);
    return mix(skin, inside, edge(lip));
  }

  void main() {
    float x = abs(face.x - 1.);
    float y = face.y;
    // A sobrancelha séria vem da foto e acompanha a sobrancelha desenhada.
    float shift = browRaise() * smoothstep(172., 191., y) * (1. - smoothstep(208., 222., y))
                  * (1. - smoothstep(93., 111., x));
    vec3 skin = sRGBTransferOETF(texture2D(portrait, photoUV - vec2(0., shift / ${imageSize}.0))).rgb;
    float lift = smoothstep(.0, .91, expression.x);
    float amount = smoothstep(.07, 1., expression.x);
    if (y > 160. && y < 310.) {
      // No tema escuro os olhos abertos estão gravados no retrato. Cubra
      // apenas a região das pálpebras, preservando as sobrancelhas originais.
      float browEdge = 226. - 11. * smoothstep(24., 75., x);
      float lid = smoothstep(browEdge - 4., browEdge, y)
                * (1. - smoothstep(38., 60., length(vec2(x - 56.5, y - 235.))));
      float cover = lid * smoothstep(0., .08, expression.y);
      skin = mix(skin, brows(skin, x, y, lift), max(cover, smoothstep(.0, .12, lift + reaction.x)));
    }
    if (y > 304. && y < 355.) {
      skin = mix(skin, mouth(skin, x, y, amount), smoothstep(.0, .15, amount + reaction.x));
    }
    if (reaction.x > 0.) {
      float flush = falloff((x - 65.) / 46.) * falloff((y - 285.) / 30.);
      skin += vec3(.24,-.046,-.02) * reaction.x * reaction.x * flush;
      if (reaction.x > .25 && y < 190. && face.x > 40.) skin = angerMark(skin);
    }
    gl_FragColor = sRGBTransferEOTF(vec4(skin, 1.));
    #include <colorspace_fragment>
  }
`

export default function FaceSkin({ texture, expression, reaction }) {
  const uniforms = useMemo(() => ({
    portrait: { value: texture },
    expression: { value: expression },
    reaction: { value: reaction },
  }), [texture, expression, reaction])
  return (
    <shaderMaterial
      uniforms={uniforms}
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
    />
  )
}
