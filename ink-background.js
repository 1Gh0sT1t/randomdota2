/*
 * Ink fluid renderer from Kokonut UI by Dorian Baffier.
 * https://kokonutui.com/docs/backgrounds/ink-background
 * Copyright (c) 2025 kokonutUI. MIT License.
 * The WebGL renderer is adapted for a decorative backdrop on a static page.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

const SIM = 72;
const DYE = 320;
const PRESSURE_ITERATIONS = 8;
const ACTIVE_FRAME_MS = 1000 / 60;
const ECONOMY_FRAME_MS = 1000 / 30;
const MAX_CANVAS_PIXELS = 480_000;
const DYE_FADE = 0.35;
const VELOCITY_FADE = 1.2;
const CURL = 22;
const GATHER = 0.06;
const GATHER_AFTER = 1200;
const SLEEP_AFTER = 5000;
const STIR_FORCE = 5200;
const STIR_RADIUS = 0.0018;
const DROP_RADIUS = 0.0035;
const VERTEX = `#version 300 es
in vec2 aPos;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 texel;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texel.x, 0.0);
  vR = vUv + vec2(texel.x, 0.0);
  vT = vUv + vec2(0.0, texel.y);
  vB = vUv - vec2(0.0, texel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;
const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 o;
`;
const SHADERS = {
    splat: `${HEAD}
uniform sampler2D uTarget;
uniform float aspect;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main() {
  vec2 p = vUv - point;
  p.x *= aspect;
  vec3 s = exp(-dot(p, p) / radius) * color;
  o = vec4(texture(uTarget, vUv).xyz + s, 1.0);
}`,
    advect: `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 simTexel;
uniform float dt;
uniform float fade;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * simTexel;
  o = texture(uSource, coord) / (1.0 + fade * dt);
}`,
    divergence: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float l = texture(uVelocity, vL).x;
  float r = texture(uVelocity, vR).x;
  float t = texture(uVelocity, vT).y;
  float b = texture(uVelocity, vB).y;
  vec2 c = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { l = -c.x; }
  if (vR.x > 1.0) { r = -c.x; }
  if (vT.y > 1.0) { t = -c.y; }
  if (vB.y < 0.0) { b = -c.y; }
  o = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`,
    curl: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float l = texture(uVelocity, vL).y;
  float r = texture(uVelocity, vR).y;
  float t = texture(uVelocity, vT).x;
  float b = texture(uVelocity, vB).x;
  o = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`,
    vorticity: `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main() {
  float l = texture(uCurl, vL).x;
  float r = texture(uCurl, vR).x;
  float t = texture(uCurl, vT).x;
  float b = texture(uCurl, vB).x;
  float c = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
  force /= length(force) + 0.0001;
  force *= curl * c;
  force.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + force * dt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,
    pressure: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float l = texture(uPressure, vL).x;
  float r = texture(uPressure, vR).x;
  float t = texture(uPressure, vT).x;
  float b = texture(uPressure, vB).x;
  float d = texture(uDivergence, vUv).x;
  o = vec4((l + r + b + t - d) * 0.25, 0.0, 0.0, 1.0);
}`,
    gradient: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float l = texture(uPressure, vL).x;
  float r = texture(uPressure, vR).x;
  float t = texture(uPressure, vT).x;
  float b = texture(uPressure, vB).x;
  vec2 v = texture(uVelocity, vUv).xy - vec2(r - l, t - b);
  o = vec4(v, 0.0, 1.0);
}`,
    scale: `${HEAD}
uniform sampler2D uTarget;
uniform float value;
void main() {
  o = value * texture(uTarget, vUv);
}`,
    gather: `${HEAD}
uniform sampler2D uDye;
uniform sampler2D uMask;
uniform float rate;
void main() {
  vec4 d = texture(uDye, vUv);
  float m = texture(uMask, vUv).r;
  o = vec4(mix(d.r, m, rate), d.g, 0.0, 1.0);
}`,
    display: `${HEAD}
uniform sampler2D uDye;
uniform vec3 ink;
uniform vec3 accent;
void main() {
  vec4 d = texture(uDye, vUv);
  // A soft knee, so thin washes stay pale and dense ink goes solid.
  float a = smoothstep(0.02, 0.85, d.r);
  float b = smoothstep(0.02, 0.85, d.g) * 0.92;
  o = vec4(ink * a * (1.0 - b) + accent * b, a * (1.0 - b) + b);
}`
};
function compile(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) {
        return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}
function link(gl, vertex, source) {
    const fragment = compile(gl, gl.FRAGMENT_SHADER, source);
    const program = gl.createProgram();
    if (!(fragment && program)) {
        return null;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        return null;
    }
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for(let i = 0; i < count; i++){
        const info = gl.getActiveUniform(program, i);
        if (info) {
            uniforms[info.name] = gl.getUniformLocation(program, info.name);
        }
    }
    return {
        program,
        uniforms
    };
}
function toRgb(color, probe) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    return [
        r / 255,
        g / 255,
        b / 255
    ];
}
function textureSize(shortSide, aspect) {
    const ratio = Math.max(aspect, 1 / aspect);
    const size = shortSide * Math.min(1, Math.sqrt(2 / ratio));
    return [
        Math.max(1, Math.floor(size * Math.max(1, aspect))),
        Math.max(1, Math.floor(size * Math.max(1, 1 / aspect)))
    ];
}

function createFluid(gl) {
    if (!gl.getExtension("EXT_color_buffer_float")) {
        return null;
    }
    gl.getExtension("OES_texture_float_linear");
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    if (!vertex) {
        return null;
    }
    const programs = {};
    for (const name of Object.keys(SHADERS)){
        const made = link(gl, vertex, SHADERS[name]);
        if (!made) {
            return null;
        }
        programs[name] = made;
    }
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1,
        -1,
        1,
        -1,
        -1,
        1,
        1,
        1
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const textures = [];
    const framebuffers = [];
    const target = (w, h, internal, format)=>{
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        textures.push(tex);
        framebuffers.push(fbo);
        return {
            tex,
            fbo,
            w,
            h
        };
    };
    const double = (w, h, internal, format)=>{
        const pair = {
            read: target(w, h, internal, format),
            write: target(w, h, internal, format),
            swap: ()=>{
                const t = pair.read;
                pair.read = pair.write;
                pair.write = t;
            }
        };
        return pair;
    };
    let velocity;
    let dye;
    let pressure;
    let divergence;
    let curl;
    let aspect = 1;
    const mask = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, mask);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([
        0
    ]));
    const free = ()=>{
        for (const t of textures){
            gl.deleteTexture(t);
        }
        for (const f of framebuffers){
            gl.deleteFramebuffer(f);
        }
        textures.length = 0;
        framebuffers.length = 0;
    };
    let unit = 0;
    const run = (name, texel)=>{
        const p = programs[name];
        gl.useProgram(p.program);
        gl.uniform2f(p.uniforms.texel, texel[0], texel[1]);
        unit = 0;
        return p;
    };
    const bind = (p, uniform, tex)=>{
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(p.uniforms[uniform], unit);
        unit++;
    };
    const blit = (out, w, h)=>{
        gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null);
        gl.viewport(0, 0, out ? out.w : w ?? 1, out ? out.h : h ?? 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    let inkColor = [
        0,
        0,
        0
    ];
    let accentColor = [
        0,
        0,
        0
    ];
    let canvasW = 1;
    let canvasH = 1;
    return {
        resize (w, h) {
            canvasW = w;
            canvasH = h;
            aspect = w / h;
            free();
            const [sw, sh] = textureSize(SIM, aspect);
            const [dw, dh] = textureSize(DYE, aspect);
            velocity = double(sw, sh, gl.RG16F, gl.RG);
            pressure = double(sw, sh, gl.R16F, gl.RED);
            divergence = target(sw, sh, gl.R16F, gl.RED);
            curl = target(sw, sh, gl.R16F, gl.RED);
            dye = double(dw, dh, gl.RGBA16F, gl.RGBA);
        },
        setMask (source) {
            gl.bindTexture(gl.TEXTURE_2D, mask);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, source);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        },
        setColors (i, a) {
            inkColor = i;
            accentColor = a;
        },
        splat (x, y, vx, vy, ink, radius) {
            const r = radius * (aspect > 1 ? aspect : 1);
            let p = run("splat", [
                1 / velocity.read.w,
                1 / velocity.read.h
            ]);
            bind(p, "uTarget", velocity.read.tex);
            gl.uniform1f(p.uniforms.aspect, aspect);
            gl.uniform2f(p.uniforms.point, x, y);
            gl.uniform3f(p.uniforms.color, vx, vy, 0);
            gl.uniform1f(p.uniforms.radius, r);
            blit(velocity.write);
            velocity.swap();
            if (ink[0] || ink[1]) {
                p = run("splat", [
                    1 / dye.read.w,
                    1 / dye.read.h
                ]);
                bind(p, "uTarget", dye.read.tex);
                gl.uniform1f(p.uniforms.aspect, aspect);
                gl.uniform2f(p.uniforms.point, x, y);
                gl.uniform3f(p.uniforms.color, ink[0], ink[1], 0);
                gl.uniform1f(p.uniforms.radius, r);
                blit(dye.write);
                dye.swap();
            }
        },
        step (dt, gather) {
            const sim = [
                1 / velocity.read.w,
                1 / velocity.read.h
            ];
            let p = run("curl", sim);
            bind(p, "uVelocity", velocity.read.tex);
            blit(curl);
            p = run("vorticity", sim);
            bind(p, "uVelocity", velocity.read.tex);
            bind(p, "uCurl", curl.tex);
            gl.uniform1f(p.uniforms.curl, CURL);
            gl.uniform1f(p.uniforms.dt, dt);
            blit(velocity.write);
            velocity.swap();
            p = run("divergence", sim);
            bind(p, "uVelocity", velocity.read.tex);
            blit(divergence);
            p = run("scale", sim);
            bind(p, "uTarget", pressure.read.tex);
            gl.uniform1f(p.uniforms.value, 0.8);
            blit(pressure.write);
            pressure.swap();
            for(let i = 0; i < PRESSURE_ITERATIONS; i++){
                p = run("pressure", sim);
                bind(p, "uPressure", pressure.read.tex);
                bind(p, "uDivergence", divergence.tex);
                blit(pressure.write);
                pressure.swap();
            }
            p = run("gradient", sim);
            bind(p, "uPressure", pressure.read.tex);
            bind(p, "uVelocity", velocity.read.tex);
            blit(velocity.write);
            velocity.swap();
            p = run("advect", sim);
            bind(p, "uVelocity", velocity.read.tex);
            bind(p, "uSource", velocity.read.tex);
            gl.uniform2f(p.uniforms.simTexel, sim[0], sim[1]);
            gl.uniform1f(p.uniforms.dt, dt);
            gl.uniform1f(p.uniforms.fade, VELOCITY_FADE);
            blit(velocity.write);
            velocity.swap();
            p = run("advect", [
                1 / dye.read.w,
                1 / dye.read.h
            ]);
            bind(p, "uVelocity", velocity.read.tex);
            bind(p, "uSource", dye.read.tex);
            gl.uniform2f(p.uniforms.simTexel, sim[0], sim[1]);
            gl.uniform1f(p.uniforms.dt, dt);
            gl.uniform1f(p.uniforms.fade, DYE_FADE);
            blit(dye.write);
            dye.swap();
            if (gather > 0) {
                p = run("scale", sim);
                bind(p, "uTarget", velocity.read.tex);
                gl.uniform1f(p.uniforms.value, 1 - gather);
                blit(velocity.write);
                velocity.swap();
                p = run("gather", [
                    1 / dye.read.w,
                    1 / dye.read.h
                ]);
                bind(p, "uDye", dye.read.tex);
                bind(p, "uMask", mask);
                gl.uniform1f(p.uniforms.rate, gather);
                blit(dye.write);
                dye.swap();
            }
        },
        draw () {
            const p = run("display", [
                1 / dye.read.w,
                1 / dye.read.h
            ]);
            bind(p, "uDye", dye.read.tex);
            gl.uniform3fv(p.uniforms.ink, inkColor);
            gl.uniform3fv(p.uniforms.accent, accentColor);
            blit(null, canvasW, canvasH);
        },
        destroy () {
            free();
            gl.deleteTexture(mask);
            gl.deleteBuffer(quad);
            for (const p of Object.values(programs)){
                gl.deleteProgram(p.program);
            }
            gl.deleteShader(vertex);
        }
    };
}

function drawBackdropMask(canvas, width, height) {
  const [maskWidth, maskHeight] = textureSize(DYE, width / height);
  canvas.width = maskWidth;
  canvas.height = maskHeight;
  const context = canvas.getContext("2d");
  context.setTransform(maskWidth / width, 0, 0, maskHeight / height, 0, 0);
  context.fillStyle = "black";
  context.fillRect(0, 0, width, height);

  const washes = [
    { x: 0.23, y: 0.05, width: 0.36, height: 0.25, density: 0.40 },
    { x: 0.26, y: 0.34, width: 0.42, height: 0.40, density: 0.65 },
    { x: 0.72, y: 0.25, width: 0.32, height: 0.35, density: 0.53 },
    { x: 0.67, y: 0.63, width: 0.42, height: 0.32, density: 0.42 },
    { x: 0.31, y: 0.92, width: 0.46, height: 0.28, density: 0.55 },
  ];

  for (const wash of washes) {
    context.save();
    context.translate(wash.x * width, wash.y * height);
    context.scale(wash.width * width, wash.height * height);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, "rgb(255 255 255 / " + wash.density + ")");
    gradient.addColorStop(0.45, "rgb(255 255 255 / " + wash.density * 0.48 + ")");
    gradient.addColorStop(1, "transparent");
    context.fillStyle = gradient;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }
}

function mountInkBackground(canvas) {
  const scene = canvas.parentElement;
  const reelScene = scene.querySelector(".ink-scene");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || canvas.dataset.inkInteractive === "false") return;

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const fluid = gl && probe ? createFluid(gl) : null;
  if (!fluid) return;

  const mask = document.createElement("canvas");
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  fluid.setColors(
    toRgb(canvas.dataset.inkColor || "#51355c", probe),
    toRgb(canvas.dataset.inkAccent || "#cc625d", probe),
  );

  let frameId = 0;
  let lastFrame = 0;
  let nextFrame = 0;
  let touched = 0;
  let previous = null;
  let queuedPointer = null;
  let bounds;
  let visible = document.visibilityState === "visible";

  function canDraw() {
    return visible && !motion.matches;
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function frame(now) {
    frameId = 0;
    if (!canDraw()) {
      clearPointer();
      return;
    }
    const idle = now - touched;
    const interval = reelScene?.hasAttribute("data-rolling") || idle >= GATHER_AFTER
      ? ECONOMY_FRAME_MS : ACTIVE_FRAME_MS;
    if (now + .5 >= nextFrame) {
      const dt = Math.min((now - (lastFrame || now - interval)) / 1000, 1 / 24);
      nextFrame = Math.max(nextFrame + interval, now + interval * .75);
      lastFrame = now;
      if (queuedPointer && previous) {
        const { x, y } = queuedPointer;
        const dx = x - previous.x;
        const dy = y - previous.y;
        if (dx || dy) fluid.splat(x, y, dx * STIR_FORCE, dy * STIR_FORCE, [0, 0], STIR_RADIUS);
        previous = queuedPointer;
        queuedPointer = null;
      }
      const strength = GATHER * Math.min(1, Math.max(0, (idle - GATHER_AFTER) / 1500));
      fluid.step(dt, 1 - (1 - strength) ** (dt * 60));
      fluid.draw();
    }
    if (idle < SLEEP_AFTER) {
      frameId = requestAnimationFrame(frame);
    }
  }

  function wake() {
    touched = performance.now();
    if (!frameId && canDraw()) {
      lastFrame = 0;
      nextFrame = 0;
      frameId = requestAnimationFrame(frame);
    }
  }

  function resize() {
    bounds = canvas.getBoundingClientRect();
    const { width, height } = bounds;
    if (width < 2 || height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1, 1080 / width, Math.sqrt(MAX_CANVAS_PIXELS / (width * height)));
    const pixelWidth = Math.max(1, Math.floor(width * dpr));
    const pixelHeight = Math.max(1, Math.floor(height * dpr));
    if (canvas.dataset.ready && canvas.width === pixelWidth && canvas.height === pixelHeight) return;

    stop();
    clearPointer();
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    fluid.resize(canvas.width, canvas.height);
    drawBackdropMask(mask, width, height);
    fluid.setMask(mask);
    fluid.step(1 / 60, 1);
    fluid.draw();
    canvas.dataset.ready = "true";
  }

  function point(event) {
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = 1 - (event.clientY - bounds.top) / bounds.height;
    return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
  }

  scene.addEventListener("pointermove", (event) => {
    if (!canDraw() || !canvas.dataset.ready) return;
    const next = point(event);
    if (!next) {
      clearPointer();
      return;
    }
    if (!previous) previous = next;
    queuedPointer = next;
    wake();
  }, options);

  function clearPointer() {
    previous = null;
    queuedPointer = null;
  }
  scene.addEventListener("pointerleave", clearPointer, options);
  scene.addEventListener("pointercancel", clearPointer, options);
  scene.addEventListener("pointerdown", (event) => {
    if (!canDraw() || !canvas.dataset.ready ||
        event.target.closest("a, button, input, summary")) return;
    const drop = point(event);
    if (!drop) return;
    previous = drop;
    queuedPointer = null;
    fluid.splat(drop.x, drop.y, 0, 0, [0, 0.85], DROP_RADIUS);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      fluid.splat(drop.x + dx * 0.01, drop.y + dy * 0.015, dx * 380, dy * 380, [0, 0], STIR_RADIUS);
    }
    wake();
  }, options);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    visible = document.visibilityState === "visible";
    clearPointer();
    if (!visible) stop();
  }, options);
  motion.addEventListener("change", () => {
    clearPointer();
    if (motion.matches) stop();
  }, options);
  canvas.addEventListener("webglcontextlost", () => {
    stop();
    resizeObserver.disconnect();
    events.abort();
    delete canvas.dataset.ready;
  }, { once: true });

  resize();
}

document.querySelectorAll("canvas[data-ink-background]").forEach(mountInkBackground);
