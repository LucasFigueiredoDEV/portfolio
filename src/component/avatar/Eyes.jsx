import { useMemo } from 'react'
import { centerX, expressionGeometry, surface } from './geometry.js'
import { faceDepth } from './sculpt.js'

// Centro e raios em unidades do retrato. A borda extra acomoda a sombra da pálpebra.
const relaxed = { rx: 36, ry: 31.5 }
const serious = { rx: 37.5, ry: 37.5 }

function eyeCap(side, smiling) {
  const { rx, ry } = smiling ? relaxed : serious
  const x = centerX + 1 + side * 56.5
  const y = 235
  return surface(40, 36, (u, v) => {
    const dx = (2 * u - 1) * (rx + 7)
    const dy = (2 * v - 1) * (ry + 7)
    const r2 = (dx / rx) ** 2 + (dy / ry) ** 2
    const depth = faceDepth(x + dx, y + dy, smiling)
    const dome = 36 * (Math.sqrt(Math.max(.25, 1 - .75 * r2)) - .5)
    return [x + dx, y + dy, depth + dome + 1.5, 2 * u - 1, 2 * v - 1]
  })
}

const vertexShader = `
  attribute vec3 smilePosition;
  uniform vec4 expression;
  varying vec2 point;
  varying vec2 radii;
  void main() {
    radii = mix(vec2(${serious.rx}, ${serious.ry}), vec2(${relaxed.rx}, ${relaxed.ry}), expression.x);
    point = uv * (radii + 7.);
    vec3 posed = mix(position, smilePosition, expression.x);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(posed, 1.);
  }
`

const fragmentShader = `
  uniform vec2 gaze;
  uniform vec2 reaction;
  uniform vec4 expression;
  uniform float side;
  varying vec2 radii;
  varying vec2 point;

  // Une a curva do olho à pálpebra baixa da expressão séria sem cantos retos.
  float lidDistance(vec2 p) {
    float t = -side * p.x;
    // A bochecha eleva um pouco a pálpebra inferior no sorriso.
    p.y += (expression.x * .07 + expression.z * .18) * smoothstep(.2, 1., p.y) * (1. - p.x * p.x);
    // A curva inferior da referência se estende até o canto junto ao nariz.
    p.x += (1. - expression.x) * side * .115 * smoothstep(.05, .8, p.y) * smoothstep(-.1, .65, t);
    // A pálpebra inferior sobe em arco sem achatar a base do olho.
    p.y *= 1. + (.08 * reaction.x + .10 * reaction.y) * smoothstep(0., .85, p.y);
    float rim = (length(p) - 1.) * radii.y;
    float upper = -15.5 + 2.6 * t + 4.5 * t * t - point.y;
    upper += reaction.x * (2. + 3.5 * t) + reaction.y * 2.;
    float join = max(0., 1. - abs(rim - upper) / 11.);
    float opening = mix(max(rim, upper) + 2.75 * join * join, rim, expression.x);

    // As pálpebras se encontram em um arco abaixo do centro da íris.
    float crease = mix(15., 8., expression.x) - 9. * t * t;
    // Interpolar a distância até a dobra mantém as duas bordas curvas durante a piscada.
    float closed = abs(point.y - crease) + 7. * smoothstep(.87, 1.12, abs(t));
    return mix(opening, closed, expression.y);
  }

  vec3 irisColor(vec2 iris, float r) {
    float angle = atan(iris.y, iris.x);
    float fibers = .94 + .04 * sin(angle * 47.) + .025 * sin(angle * 79.);
    float glow = smoothstep(-5., 22., iris.y) * fibers;
    float warmth = max(expression.x, reaction.x);
    vec3 brown = mix(vec3(.155,.125,.12), vec3(.32,.215,.14), warmth);
    vec3 ring = vec3(.032,.019,.026) + glow * brown;
    ring *= 1. - .88 * smoothstep(21.3, 24.8, r);
    vec3 color = mix(vec3(.008,.006,.017), ring, smoothstep(17.4, 19.5, r));
    float specular = length(iris - vec2(12., -10. + 3. * reaction.x));
    float strength = mix(.51 + .43 * side, .83 + .12 * side, warmth);
    color += vec3(1., .985, .93) * strength * (
      .86 * (1. - smoothstep(2.8, 5.1, specular)) + .18 * exp(-.018 * specular * specular)
    );
    return color;
  }

  void main() {
    vec2 p = point / radii;
    float d = lidDistance(p);
    // A luz incide sobre a superfície curva. Só a íris se desloca com o mouse.
    vec3 normal = vec3(.866 * p.x, -.866 * p.y, sqrt(max(.0, 1. - .75 * dot(p, p))));
    float light = max(0., dot(normal, normalize(vec3(.43, .16, 1.))));
    vec3 white = mix(vec3(.49,.36,.27), vec3(1.,.98,.89), light);
    float upper = 1. - smoothstep(-.8, .6, p.y);
    float shadow = (.22 + .49 * upper) * exp(min(0., d) / 6.);
    white *= (1. - shadow) * (.95 + side * .055);

    vec2 neutral = mix(vec2(-side * 10.1, -3.6), vec2(-side * 4.5, -2.), expression.x);
    // Mantenha a pupila e o reflexo visíveis mesmo ao puxar a cabeça para o lado.
    neutral += vec2(side * 4., 9.) * reaction.x + vec2(0., 3.) * reaction.y;
    vec2 iris = point - neutral - gaze * vec2(10., -6.) * (1. - .35 * reaction.x);
    iris *= 1. + .10 * reaction.x;
    float r = length(iris);
    float aa = max(.7, fwidth(r) * .7);
    float radius = mix(24.5, 23.6, expression.x);
    vec3 color = mix(irisColor(iris, r), white, smoothstep(radius - aa, radius + aa, r));

    // A pálpebra superior projeta uma sombra mais densa que a inferior.
    vec3 rim = mix(vec3(.245,.085,.047), vec3(.045,.012,.018), max(upper, expression.y));
    float width = .42 + 1.08 * upper;
    float soft = max(.9, .75 * fwidth(d));
    color = mix(color, rim, smoothstep(-width - soft, -width + soft, d));
    float outer = (1. - expression.x) * (1. - expression.y) * smoothstep(.55, .94, side * p.x) * upper;
    float fade = max(d - 4. * outer, 0.);
    float alpha = exp(-.35 * fade * fade);
    color += vec3(.18, .049, .024) * outer * smoothstep(.5, 4., d);
    gl_FragColor = sRGBTransferEOTF(vec4(color, alpha));
    #include <colorspace_fragment>
  }
`

function Eye({ side, gaze, expression, reaction }) {
  const geometry = useMemo(() => expressionGeometry(smiling => eyeCap(side, smiling)), [side])
  const uniforms = useMemo(() => ({
    expression: { value: expression },
    reaction: { value: reaction },
    side: { value: side },
    gaze: { value: gaze },
  }), [side, gaze, expression, reaction])

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

export default function Eyes(props) {
  return (
    <>
      <Eye side={-1} {...props} />
      <Eye side={1} {...props} />
    </>
  )
}
