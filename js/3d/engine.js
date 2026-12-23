  // =========================================================================
  // 4. HIGH-POLISH WEBGL 3D ENGINE (NOVA STYLE: NAVY TECH + CHIBI + GLASS)
  // =========================================================================
  const glCanvas = document.getElementById('gl-canvas');
  const hudCanvas = document.getElementById('hud-canvas');
  const hud = hudCanvas.getContext('2d');
  const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });

  const VS_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec4 aCol;
    uniform mat4 uMVP;
    varying vec3 vNorm;
    varying vec4 vCol;
    varying vec3 vWorldPos;
    void main() {
      vWorldPos = aPos;
      vNorm = aNorm;
      vCol = aCol;
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec3 vNorm;
    varying vec4 vCol;
    varying vec3 vWorldPos;
    uniform vec3 uCamPos;
    void main() {
      float nLen = length(vNorm);
      vec3 col = vCol.rgb;
      if (nLen > 0.2) {
        vec3 n = vNorm / nLen;
        float diff = max(dot(n, normalize(vec3(0.45, 0.85, 0.35))), 0.0);
        float fill = max(dot(n, normalize(vec3(-0.55, 0.45, -0.50))), 0.0);
        float hemi = 0.5 + 0.5 * n.y;
        float light = 0.54 + diff * 0.44 + fill * 0.14 + hemi * 0.10;
        float ao = mix(0.84 + 0.16 * smoothstep(0.0, 0.55, vWorldPos.y), 1.0, step(0.85, n.y));
        col *= light * ao;
      } else {
        col *= 1.12;
      }
      float dist = distance(vWorldPos, uCamPos);
      float fog = smoothstep(78.0, 168.0, dist);
      col = mix(col, vec3(0.68, 0.85, 0.97), fog);
      gl_FragColor = vec4(col, vCol.a);
    }
  `;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS_SRC));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS_SRC));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const LOC = {
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aNorm: gl.getAttribLocation(prog, 'aNorm'),
    aCol: gl.getAttribLocation(prog, 'aCol'),
    uMVP: gl.getUniformLocation(prog, 'uMVP'),
    uCamPos: gl.getUniformLocation(prog, 'uCamPos')
  };

  class MeshBuilder {
    constructor() { this.data = []; }
    hex(c) {
      let h = c.replace('#', '');
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      return [parseInt(h.slice(0,2),16)/255, parseInt(h.slice(2,4),16)/255, parseInt(h.slice(4,6),16)/255];
    }
    v(x, y, z, nx, ny, nz, r, g, b, a) {
      this.data.push(x, y, z, nx, ny, nz, r, g, b, a);
    }
    quad(p0, p1, p2, p3, nx, ny, nz, rgb, a = 1) {
      const [r, g, b] = rgb;
      this.v(p0[0],p0[1],p0[2], nx,ny,nz, r,g,b,a);
      this.v(p1[0],p1[1],p1[2], nx,ny,nz, r,g,b,a);
      this.v(p2[0],p2[1],p2[2], nx,ny,nz, r,g,b,a);
      this.v(p0[0],p0[1],p0[2], nx,ny,nz, r,g,b,a);
      this.v(p2[0],p2[1],p2[2], nx,ny,nz, r,g,b,a);
      this.v(p3[0],p3[1],p3[2], nx,ny,nz, r,g,b,a);
    }
    box(cx, cy, cz, w, h, d, colorHex, opts = {}) {
      const rgb = this.hex(colorHex);
      const topRgb = opts.top ? this.hex(opts.top) : rgb;
      const a = opts.alpha ?? 1;
      const em = opts.emissive ? 0 : 1;
      const rot = opts.rotY || 0;
      const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const pt = (lx, ly, lz) => [cx + lx*cr - lz*sr, cy + ly, cz + lx*sr + lz*cr];
      const nm = (lx, ly, lz) => [(lx*cr - lz*sr)*em, ly*em, (lx*sr + lz*cr)*em];
      const v0 = pt(-hw,-hh,-hd), v1 = pt( hw,-hh,-hd), v2 = pt( hw,-hh, hd), v3 = pt(-hw,-hh, hd);
      const v4 = pt(-hw, hh,-hd), v5 = pt( hw, hh,-hd), v6 = pt( hw, hh, hd), v7 = pt(-hw, hh, hd);
      this.quad(v4, v7, v6, v5, ...nm(0,1,0), topRgb, a);
      this.quad(v3, v2, v6, v7, ...nm(0,0,1), rgb, a);
      this.quad(v1, v0, v4, v5, ...nm(0,0,-1), rgb, a);
      this.quad(v2, v1, v5, v6, ...nm(1,0,0), rgb, a);
      this.quad(v0, v3, v7, v4, ...nm(-1,0,0), rgb, a);
      if (cy - hh > 0.04) this.quad(v0, v1, v2, v3, ...nm(0,-1,0), rgb, a);
    }
    cylinder(cx, cy, cz, r, h, segs, colorHex, opts = {}) {
      const rgb = this.hex(colorHex);
      const topRgb = opts.top ? this.hex(opts.top) : rgb;
      const a = opts.alpha ?? 1;
      const em = opts.emissive ? 0 : 1;
      const y0 = cy - h * 0.5, y1 = cy + h * 0.5;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const x0 = cx + Math.cos(a0)*r, z0 = cz + Math.sin(a0)*r;
        const x1 = cx + Math.cos(a1)*r, z1 = cz + Math.sin(a1)*r;
        const am = (a0 + a1) * 0.5;
        this.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0], Math.cos(am)*em, 0, Math.sin(am)*em, rgb, a);
        this.v(cx,y1,cz, 0,em,0, topRgb[0],topRgb[1],topRgb[2],a);
        this.v(x1,y1,z1, 0,em,0, topRgb[0],topRgb[1],topRgb[2],a);
        this.v(x0,y1,z0, 0,em,0, topRgb[0],topRgb[1],topRgb[2],a);
      }
    }
    ring(cx, y, cz, rIn, rOut, segs, colorHex, opts = {}) {
      const rgb = this.hex(colorHex);
      const a = opts.alpha ?? 1;
      const em = opts.emissive ? 0 : 1;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const p0 = [cx + Math.cos(a0)*rIn,  y, cz + Math.sin(a0)*rIn];
        const p1 = [cx + Math.cos(a0)*rOut, y, cz + Math.sin(a0)*rOut];
        const p2 = [cx + Math.cos(a1)*rOut, y, cz + Math.sin(a1)*rOut];
        const p3 = [cx + Math.cos(a1)*rIn,  y, cz + Math.sin(a1)*rIn];
        this.quad(p0, p1, p2, p3, 0, em, 0, rgb, a);
      }
    }
    sphere(cx, cy, cz, r, latSegs, lonSegs, colorHex, opts = {}) {
      const rgb = this.hex(colorHex);
      const a = opts.alpha ?? 1;
      const em = opts.emissive ? 0 : 1;
      for (let i = 0; i < latSegs; i++) {
        const t0 = (i / latSegs) * Math.PI;
        const t1 = ((i + 1) / latSegs) * Math.PI;
        for (let j = 0; j < lonSegs; j++) {
          const p0 = (j / lonSegs) * Math.PI * 2;
          const p1 = ((j + 1) / lonSegs) * Math.PI * 2;
          const pt = (th, ph) => [
            cx + r * Math.sin(th) * Math.cos(ph),
            cy + r * Math.cos(th),
            cz + r * Math.sin(th) * Math.sin(ph)
          ];
          const a0 = pt(t0, p0), a1 = pt(t1, p0), a2 = pt(t1, p1), a3 = pt(t0, p1);
          const tm = (t0 + t1) * 0.5, pm = (p0 + p1) * 0.5;
          const nx = Math.sin(tm) * Math.cos(pm) * em;
          const ny = Math.cos(tm) * em;
          const nz = Math.sin(tm) * Math.sin(pm) * em;
          this.quad(a0, a1, a2, a3, nx, ny, nz, rgb, a);
        }
      }
    }
    toFloat32() { return new Float32Array(this.data); }
  }
