// About scene: WebGL dark -> light transition.
// Reads window.__about = { reveal 0..1, zoom } (written by scroll.js each frame).
// Falls back to the CSS mask version if WebGL is unavailable.
(() => {
  // the framed photo: the canvas lives inside it and is sized to it
  const scene = document.querySelector(".about__frame");
  const sticky = scene;
  const photo = document.querySelector(".about__photo");
  if (!scene || !photo) return;
  const imgs = photo.querySelectorAll("img");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "about__gl";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, alpha: false });
  if (!gl) return;

  const VERT = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

  const FRAG = `
    precision highp float;
    uniform sampler2D uLit;
    uniform sampler2D uDark;
    uniform vec2 uRes;
    uniform vec2 uMouse;      // screen uv, y down
    uniform float uMouseOn;   // 0..1
    uniform float uProg;      // 0..1 scroll reveal
    uniform float uZoom;
    uniform float uTime;
    uniform float uImgAspect;
    uniform float uShift;     // moves the picture down so the header bar stays clear of the hair
    const vec2 FACE = vec2(0.498, 0.40);
    const vec3 ORANGE = vec3(0.914, 0.388, 0.102); // Orange/500

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
      return v;
    }
    // screen uv -> image uv (object-fit: cover, then zoom about the face)
    vec2 toImg(vec2 s) {
      float sa = uRes.x / uRes.y;
      vec2 uv = vec2(s.x, s.y - uShift);
      if (sa > uImgAspect) uv.y = (uv.y - 0.5) * (uImgAspect / sa) + 0.5;
      else uv.x = (uv.x - 0.5) * (sa / uImgAspect) + 0.5;
      uv = FACE + (uv - FACE) / (uZoom * 1.035);
      // depth: the wall and the back row barely move, the face more, the man in front the most
      float dep = 0.25 + 0.5 * exp(-pow((uv.x - 0.5) / 0.19, 2.0));
      dep = mix(dep, 1.25, smoothstep(0.66, 0.82, uv.x));
      return uv + uMouse * dep * 0.022;
    }

    // a soft key light coming up on the face: no hard front, no colour fringe.
    // Light pools on the face first and spreads out with a very wide feather,
    // the image racks from soft to sharp focus, and a faint warm bloom breathes
    // over the face while the light is still rising.
    vec3 litAt(vec2 uv, float blur) {
      vec2 px = vec2(blur) / uRes;
      vec3 c = texture2D(uLit, uv).rgb * 0.36;
      c += texture2D(uLit, uv + vec2(px.x, 0.0)).rgb * 0.16;
      c += texture2D(uLit, uv - vec2(px.x, 0.0)).rgb * 0.16;
      c += texture2D(uLit, uv + vec2(0.0, px.y)).rgb * 0.16;
      c += texture2D(uLit, uv - vec2(0.0, px.y)).rgb * 0.16;
      return c;
    }
    void main() {
      vec2 s = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
      vec2 uv = toImg(s);
      vec2 asp = vec2(uImgAspect, 1.0);
      float p = clamp(uProg, 0.0, 1.0);

      // distance from the face, a little taller than wide (head and shoulders)
      vec2 dv = (uv - FACE) * asp;
      float d = length(dv * vec2(1.0, 0.8));

      float L = p * 2.1 + sin(uTime * 0.55) * 0.09 * p; // the key light breathes
      float k = 1.0 - smoothstep(L - 0.95, L, d);
      k = k * k * (3.0 - 2.0 * k);

      float blur = (1.0 - p) * 7.0 * uRes.y / 900.0;
      vec3 lit = litAt(uv, blur);
      vec3 dark = texture2D(uDark, uv).rgb;
      // above the picture's own edge the studio wall simply carries on
      if (uv.y < 0.004) {
        lit = vec3(0.0); dark = vec3(0.0);
        for (int i = -4; i <= 4; i++) {
          vec2 e = vec2(uv.x + float(i) * 0.012, 0.004);
          lit += texture2D(uLit, e).rgb; dark += texture2D(uDark, e).rgb;
        }
        lit /= 9.0; dark /= 9.0;
      }
      vec3 col = mix(dark, lit, k);

      // warm bloom on the face while the light rises
      float breath = sin(3.14159 * p);
      col += vec3(1.0, 0.88, 0.74) * exp(-d * d * 14.0) * breath * 0.07;

      // a back light that never stops: it wanders behind the crowd and picks out their edges
      float sx = 0.5 + 0.46 * sin(uTime * 0.32) + uMouse.x * 0.5;
      float rim = smoothstep(0.10, 0.42, dot(dark, vec3(0.33)) * 1.6);
      float beam = exp(-pow((uv.x - sx) / 0.17, 2.0));
      col += vec3(0.62, 0.74, 0.95) * rim * beam * 0.34 * (1.0 - 0.75 * exp(-d * d * 9.0) * p);
      // thin haze drifting through the studio, pushed by the pointer
      vec2 hp = uv * asp * 2.1 + vec2(uTime * 0.045, -uTime * 0.03) - uMouse * 0.55;
      float hz = smoothstep(0.38, 0.86, fbm(hp + 0.6 * noise(hp * 1.3 - uTime * 0.05)));
      col += vec3(0.40, 0.48, 0.60) * hz * (0.10 + 0.16 * beam) * (1.0 - 0.8 * exp(-d * d * 7.0));

      // vignette that relaxes as the room lights up
      col *= mix(0.94, 1.0, clamp(smoothstep(0.9, 0.2, d) * (1.0 - p) + p, 0.0, 1.0));

      // whisper of grain
      col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.018;

      gl_FragColor = vec4(col, 1.0);
    }`;

  function shader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
    return sh;
  }
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  ["uLit", "uDark", "uRes", "uMouse", "uMouseOn", "uProg", "uZoom", "uTime", "uImgAspect", "uShift"]
    .forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));

  function texture(unit, img) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  }

  const ready = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((r, j) => { img.onload = r; img.onerror = j; }));

  Promise.all([ready(imgs[0]), ready(imgs[1])]).then(() => {
    try {
      texture(0, imgs[0]);
      texture(1, imgs[1]);
    } catch (e) { return; } // e.g. images not readable by WebGL: keep the CSS version
    gl.uniform1i(U.uLit, 0);
    gl.uniform1i(U.uDark, 1);
    gl.uniform1f(U.uImgAspect, imgs[0].naturalWidth / imgs[0].naturalHeight);
    scene.insertBefore(canvas, photo.nextSibling);
    photo.style.visibility = "hidden";
    start();
  }).catch(() => {});

  function start() {
    let mx = 0.5, my = 0.4, tmx = 0.5, tmy = 0.4, on = 0, tOn = 0;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (false) { // no cursor light: the face lights only on scroll
      sticky.addEventListener("pointermove", (e) => {
        const r = sticky.getBoundingClientRect();
        tmx = (e.clientX - r.left) / r.width;
        tmy = (e.clientY - r.top) / r.height;
        tOn = 1;
      });
      sticky.addEventListener("pointerleave", () => { tOn = 0; });
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.round(sticky.clientWidth * dpr), h = Math.round(sticky.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(U.uRes, w, h);
      // the hair starts 8% down the picture: keep it just under the fixed bar
      const H = sticky.clientHeight || 1, sa = sticky.clientWidth / H, ia = imgs[0].naturalWidth / imgs[0].naturalHeight;
      const hair = sa > ia ? (0.08 - 0.5) * (sa / ia) + 0.5 : 0.08, bar = document.querySelector(".hbar");
      const need = ((bar ? bar.offsetTop + bar.offsetHeight : 0) + 10) / H;
      gl.uniform1f(U.uShift, Math.min(0.2, Math.max(0, need - hair)));
    }
    addEventListener("resize", resize);
    resize();

    const t0 = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const r = sticky.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= innerHeight) return; // off screen: skip drawing
      const a = window.__about || { reveal: 0, zoom: 1.12 };
      on += (tOn - on) * 0.08;
      resize();
      // pointer plus a slow sway of its own, so the scene is alive on touch screens too
      const T = reduce ? 0 : (now - t0) / 1000;
      gl.uniform2f(U.uMouse, (a.mx || 0) + 0.3 * Math.sin(T * 0.42), (a.my || 0) * 0.7 + 0.16 * Math.sin(T * 0.31 + 1));
      gl.uniform1f(U.uMouseOn, on * (1 - a.reveal));
      gl.uniform1f(U.uProg, a.reveal);
      gl.uniform1f(U.uZoom, a.zoom);
      gl.uniform1f(U.uTime, reduce ? 0 : (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    requestAnimationFrame(frame);
  }
})();
