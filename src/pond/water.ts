export const rippleCount = 7

const vertexSource = `
  attribute vec2 a_position;

  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

const fragmentSource = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_meadow;
  uniform float u_night;
  uniform vec3 u_ripples[${rippleCount}];

  vec2 hash(vec2 cell) {
    return fract(sin(vec2(dot(cell, vec2(127.1, 311.7)),
                          dot(cell, vec2(269.5, 183.3)))) * 43758.5453);
  }

  // The gap between the two closest cells draws the bright seams of the caustics.
  float caustic(vec2 position) {
    vec2 cell = floor(position);
    vec2 local = fract(position);
    vec2 closest = vec2(4.0);
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 offset = vec2(float(x), float(y));
        vec2 seed = hash(cell + offset);
        vec2 drift = 0.5 + 0.37 * sin(seed * 6.283 + u_time * vec2(0.31, 0.28));
        vec2 delta = offset + drift - local;
        float distanceSquared = dot(delta, delta);
        if (distanceSquared < closest.x) {
          closest = vec2(distanceSquared, closest.x);
        } else {
          closest.y = min(closest.y, distanceSquared);
        }
      }
    }
    return closest.y - closest.x;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    vec2 aspect = u_resolution / min(u_resolution.x, u_resolution.y);
    vec2 position = uv * aspect;
    vec2 refraction = vec2(0.0);
    float waveLight = 0.0;

    for (int i = 0; i < ${rippleCount}; i++) {
      vec3 ripple = u_ripples[i];
      vec2 offset = (uv - ripple.xy) * aspect;
      float radius = length(offset);
      float phase = radius - ripple.z * 0.42;
      float envelope = exp(-abs(phase) * 23.0 - ripple.z * 1.8)
                     * smoothstep(0.0, 0.025, radius);
      float wave = sin(phase * 103.0) * envelope;
      refraction += offset / max(radius, 0.001) * wave * 0.028;
      waveLight += wave * 0.073;
    }

    vec2 water = position + refraction;
    vec2 current = vec2(sin(water.y * 16.0 + u_time * 0.39),
                        cos(water.x * 14.0 - u_time * 0.31));
    float seam = caustic(water * 9.5 + current * 0.35);
    float light = (1.0 - smoothstep(0.005, 0.17, seam)) * 0.19
                + (1.0 - smoothstep(0.0, 0.042, seam)) * 0.17;
    float sunlight = sin(water.x * 6.0 - water.y * 5.0)
                   * cos(water.y * 8.0 + u_time * 0.18);
    float center = exp(-dot((uv - vec2(0.50, 0.52)) * vec2(1.5, 2.05),
                           (uv - vec2(0.50, 0.52)) * vec2(1.5, 2.05)) * 2.0);
    float edge = smoothstep(0.35, 0.73, length(uv - 0.5));
    vec3 honey = vec3(0.92, 0.85, 0.55);
    vec3 cream = vec3(0.995, 0.975, 0.85);
    vec3 color = mix(honey, cream, center);
    color -= edge * vec3(0.065, 0.071, 0.064);
    color += sunlight * vec3(0.018, 0.022, 0.027);
    color = mix(color, vec3(1.0, 0.997, 0.945), light * (1.0 - center * 0.65) * (1.0 - u_meadow));
    color += waveLight * vec3(0.6, 0.8, 1.0) * (1.0 - u_meadow);

    // Sunlit meadow ground illuminated from the top-left sun
    float sunGlow = exp(-length((uv - vec2(0.08, 0.92)) * aspect) * 1.15);
    float breeze = sin(position.x * 7.0 + position.y * 4.0 - u_time * 0.75) * 0.5 + 0.5;
    vec3 meadowShade = vec3(0.54, 0.67, 0.34);
    vec3 meadowSun = vec3(0.80, 0.87, 0.49);
    vec3 meadowSky = vec3(0.96, 0.94, 0.68);
    vec3 meadow = mix(meadowShade, meadowSun, clamp(breeze * 0.38 + sunGlow * 0.72, 0.0, 1.0));
    meadow = mix(meadow, meadowSky, sunGlow * 0.48);
    color = mix(color, meadow, u_meadow);

    // PvZ Dark Ages nightfall + solar explosion flash
    float mist = sin(position.x * 3.5 + u_time * 0.22) * cos(position.y * 4.5 - u_time * 0.16) * 0.5 + 0.5;
    vec3 nightSky = vec3(0.075, 0.065, 0.155);
    vec3 nightTurf = vec3(0.11, 0.155, 0.125);
    vec3 nightFog = vec3(0.20, 0.175, 0.31);
    vec3 darkAges = mix(nightTurf, nightSky, smoothstep(0.15, 0.92, uv.y));
    darkAges = mix(darkAges, nightFog, mist * 0.32 * (1.0 - uv.y * 0.55));
    color = mix(color, darkAges, smoothstep(0.15, 0.78, u_night));

    // Brief golden-white flash as the top-left sun explodes
    float blast = exp(-pow((u_night - 0.30) / 0.11, 2.0));
    float blastCore = exp(-length((uv - vec2(0.08, 0.92)) * aspect) * 1.4);
    color += vec3(1.0, 0.92, 0.68) * blast * (0.28 + 0.55 * blastCore);

    color += (hash(gl_FragCoord.xy).x - 0.5) * 0.012;
    gl_FragColor = vec4(color, 1.0);
  }
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader

  gl.deleteShader(shader)
  return null
}

export function createWater(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  if (!gl) return null

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
  }

  if (vertex) gl.deleteShader(vertex)
  if (fragment) gl.deleteShader(fragment)

  if (!program || !buffer || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    gl.deleteBuffer(buffer)
    return null
  }

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'a_position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const resolution = gl.getUniformLocation(program, 'u_resolution')
  const time = gl.getUniformLocation(program, 'u_time')
  const meadowLocation = gl.getUniformLocation(program, 'u_meadow')
  const nightLocation = gl.getUniformLocation(program, 'u_night')
  const ripples = gl.getUniformLocation(program, 'u_ripples[0]')

  return {
    resize(width: number, height: number) {
      const scale = Math.min(1, 960 / Math.max(width, height), 590 / Math.min(width, height))
      canvas.width = Math.max(1, Math.round(width * scale))
      canvas.height = Math.max(1, Math.round(height * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(resolution, canvas.width, canvas.height)
    },
    draw(seconds: number, waves: Float32Array, meadow: number, night: number) {
      gl.uniform1f(time, seconds)
      gl.uniform1f(meadowLocation, meadow)
      gl.uniform1f(nightLocation, night)
      gl.uniform3fv(ripples, waves)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
