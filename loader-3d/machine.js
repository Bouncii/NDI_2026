// Scène 3D WebGL temps réel (Z-buffer matériel, zéro bug de tri/texture) — Litha Espresso.
// DA Chrono-Musée 2046 (maq4) + Vert Litha d'origine (#165C2E).
(function () {
  "use strict";

  window.LithaMachine3D =
    '<div class="litha-3d-wrap"><canvas class="litha-3d-canvas" aria-hidden="true"></canvas></div>';

  // --- Utilitaires couleur & matrices 4x4 (column-major) ---
  function hexToRgb01(hex, fallback) {
    const clean = (hex || "").trim().replace("#", "");
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16) / 255,
        parseInt(clean[1] + clean[1], 16) / 255,
        parseInt(clean[2] + clean[2], 16) / 255,
      ];
    }
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16) / 255,
        parseInt(clean.slice(2, 4), 16) / 255,
        parseInt(clean.slice(4, 6), 16) / 255,
      ];
    }
    return fallback || [0.086, 0.361, 0.18];
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function mat4Identity() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad * 0.5);
    const nf = 1 / (near - far);
    const m = new Float32Array(16);
    m[0] = f / aspect;
    m[5] = f;
    m[10] = (far + near) * nf;
    m[11] = -1;
    m[14] = 2 * far * near * nf;
    return m;
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4];
      const b1 = b[c * 4 + 1];
      const b2 = b[c * 4 + 2];
      const b3 = b[c * 4 + 3];
      out[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[9 + 1] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  // Vue caméra : translation recul (camDist), inclinaison X (pitch), rotation Y (yaw)
  function mat4OrbitView(yaw, pitch, panY, camDist) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    // Lignes de la matrice orthogonale R (déterminant = +1) :
    // Row 0 : [  cy,     0,   sy    ]
    // Row 1 : [  sp*sy,  cp, -sp*cy ]
    // Row 2 : [ -cp*sy,  sp,  cp*cy ]
    const m = new Float32Array(16);
    m[0] = cy;
    m[1] = sp * sy;
    m[2] = -cp * sy;
    m[3] = 0;

    m[4] = 0;
    m[5] = cp;
    m[6] = sp;
    m[7] = 0;

    m[8] = sy;
    m[9] = -sp * cy;
    m[10] = cp * cy;
    m[11] = 0;

    m[12] = 0;
    m[13] = panY;
    m[14] = -camDist;
    m[15] = 1;
    return m;
  }

  function mat4TransformTRS(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
    const cx = Math.cos(rx), srx = Math.sin(rx);
    const cy = Math.cos(ry), sry = Math.sin(ry);
    const cz = Math.cos(rz), srz = Math.sin(rz);

    const r00 = cy * cz;
    const r01 = cz * srx * sry - cx * srz;
    const r02 = cx * cz * sry + srx * srz;
    const r10 = cy * srz;
    const r11 = cx * cz + srx * sry * srz;
    const r12 = cx * sry * srz - cz * srx;
    const r20 = -sry;
    const r21 = cy * srx;
    const r22 = cx * cy;

    const m = new Float32Array(16);
    m[0] = r00 * sx;
    m[1] = r10 * sx;
    m[2] = r20 * sx;
    m[3] = 0;

    m[4] = r01 * sy;
    m[5] = r11 * sy;
    m[6] = r21 * sy;
    m[7] = 0;

    m[8] = r02 * sz;
    m[9] = r12 * sz;
    m[10] = r22 * sz;
    m[11] = 0;

    m[12] = tx;
    m[13] = ty;
    m[14] = tz;
    m[15] = 1;
    return m;
  }

  function vec3Normalize(x, y, z) {
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  }

  function vec3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  function vec3Dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  // --- Constructeur de maillages 3D étanches ---
  // Format par sommet (11 floats) :
  // pos(3), normal(3), color(3), spec(1), palId(1)
  // palId : 0 = RGB fixe, 1 = --litha-accent, 2 = --litha-surligne, 3 = --litha-cyan
  function createMeshBuilder() {
    const data = [];
    let count = 0;

    function pushVertex(p, n, col, spec, palId) {
      data.push(
        p[0], p[1], p[2],
        n[0], n[1], n[2],
        col[0], col[1], col[2],
        spec,
        palId || 0
      );
      count++;
    }

    function pushTri(p0, p1, p2, n0, n1, n2, col, spec, palId) {
      pushVertex(p0, n0, col, spec, palId);
      pushVertex(p1, n1, col, spec, palId);
      pushVertex(p2, n2, col, spec, palId);
    }

    // Quad CCW vu de l'extérieur : (a, b, c, d) -> (a,b,c) + (a,c,d)
    function pushQuad(a, b, c, d, na, nb, nc, nd, col, spec, palId) {
      pushTri(a, b, c, na, nb, nc, col, spec, palId);
      pushTri(a, c, d, na, nc, nd, col, spec, palId);
    }

    // Boîte chanfreinée étanche (54 quads, normales lisses sur les biseaux et plates sur les faces)
    function addBevelBox(x0, y0, z0, x1, y1, z1, bevel, col, spec, palId) {
      const cx = (x0 + x1) * 0.5;
      const cy = (y0 + y1) * 0.5;
      const cz = (z0 + z1) * 0.5;
      const hx = (x1 - x0) * 0.5;
      const hy = (y1 - y0) * 0.5;
      const hz = (z1 - z0) * 0.5;
      const b = Math.min(bevel, hx * 0.45, hy * 0.45, hz * 0.45);

      // 6 repères directs (U x V = W sortant)
      const faces = [
        [[1, 0, 0], [0, 1, 0], [0, 0, 1], hx, hy, hz],   // +Z
        [[-1, 0, 0], [0, 1, 0], [0, 0, -1], hx, hy, hz], // -Z
        [[0, 0, -1], [0, 1, 0], [1, 0, 0], hz, hy, hx],  // +X
        [[0, 0, 1], [0, 1, 0], [-1, 0, 0], hz, hy, hx],  // -X
        [[1, 0, 0], [0, 0, -1], [0, 1, 0], hx, hz, hy],  // +Y
        [[1, 0, 0], [0, 0, 1], [0, -1, 0], hx, hz, hy],  // -Y
      ];

      const offs = [-1, 0, 0, 1];

      for (let f = 0; f < 6; f++) {
        const [U, V, W, hu, hv, hw] = faces[f];
        const uCores = [-hu + b, -hu + b, hu - b, hu - b];
        const vCores = [-hv + b, -hv + b, hv - b, hv - b];
        const wCore = hw - b;

        const gridP = [];
        const gridN = [];
        for (let j = 0; j < 4; j++) {
          const rowP = [];
          const rowN = [];
          for (let i = 0; i < 4; i++) {
            const uo = offs[i];
            const vo = offs[j];
            const nx = U[0] * uo + V[0] * vo + W[0];
            const ny = U[1] * uo + V[1] * vo + W[1];
            const nz = U[2] * uo + V[2] * vo + W[2];
            const n = vec3Normalize(nx, ny, nz);

            const uc = uCores[i];
            const vc = vCores[j];
            const px = cx + U[0] * uc + V[0] * vc + W[0] * wCore + n[0] * b;
            const py = cy + U[1] * uc + V[1] * vc + W[1] * wCore + n[1] * b;
            const pz = cz + U[2] * uc + V[2] * vc + W[2] * wCore + n[2] * b;

            rowP.push([px, py, pz]);
            rowN.push(n);
          }
          gridP.push(rowP);
          gridN.push(rowN);
        }

        for (let j = 0; j < 3; j++) {
          for (let i = 0; i < 3; i++) {
            pushQuad(
              gridP[j][i],
              gridP[j][i + 1],
              gridP[j + 1][i + 1],
              gridP[j + 1][i],
              gridN[j][i],
              gridN[j][i + 1],
              gridN[j + 1][i + 1],
              gridN[j + 1][i],
              col,
              spec,
              palId
            );
          }
        }
      }
    }

    // Révolution autour d'un axe (Y par défaut, ou Z si axisZ = true pour boutons/LEDs en façade)
    // pointsProfil : tableau de [r, h] du bas vers le haut
    function addLathe(cx, cy, cz, profile, segs, col, spec, palId, capBot, capTop, axisZ) {
      function mapPt(r, h, sa, ca) {
        if (axisZ) return [cx + r * sa, cy + r * ca, cz + h];
        return [cx + r * sa, cy + h, cz + r * ca];
      }
      function mapNorm(nr, nh, sa, ca) {
        if (axisZ) return vec3Normalize(nr * sa, nr * ca, nh);
        return vec3Normalize(nr * sa, nh, nr * ca);
      }

      for (let k = 0; k < profile.length - 1; k++) {
        const [r0, h0] = profile[k];
        const [r1, h1] = profile[k + 1];
        const dh = h1 - h0;
        const dr = r1 - r0;

        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const sa0 = Math.sin(a0), ca0 = Math.cos(a0);
          const sa1 = Math.sin(a1), ca1 = Math.cos(a1);

          const p00 = mapPt(r0, h0, sa0, ca0);
          const p10 = mapPt(r0, h0, sa1, ca1);
          const p11 = mapPt(r1, h1, sa1, ca1);
          const p01 = mapPt(r1, h1, sa0, ca0);

          const n0 = mapNorm(dh, -dr, sa0, ca0);
          const n1 = mapNorm(dh, -dr, sa1, ca1);

          if (axisZ) {
            // Pour l'axe Z : (sa, ca, z) a B x T opposé à (sa, y, ca), on inverse l'ordre pour garder CCW sortant
            pushQuad(p00, p01, p11, p10, n0, n0, n1, n1, col, spec, palId);
          } else {
            pushQuad(p00, p10, p11, p01, n0, n1, n1, n0, col, spec, palId);
          }
        }
      }

      if (capBot && profile[0][0] > 0.001) {
        const [rb, hb] = profile[0];
        const center = mapPt(0, hb, 0, 1);
        const nb = axisZ ? [0, 0, -1] : [0, -1, 0];
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = mapPt(rb, hb, Math.sin(a0), Math.cos(a0));
          const p1 = mapPt(rb, hb, Math.sin(a1), Math.cos(a1));
          if (axisZ) pushTri(center, p0, p1, nb, nb, nb, col, spec, palId);
          else pushTri(center, p1, p0, nb, nb, nb, col, spec, palId);
        }
      }

      if (capTop && profile[profile.length - 1][0] > 0.001) {
        const [rt, ht] = profile[profile.length - 1];
        const center = mapPt(0, ht, 0, 1);
        const nt = axisZ ? [0, 0, 1] : [0, 1, 0];
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = mapPt(rt, ht, Math.sin(a0), Math.cos(a0));
          const p1 = mapPt(rt, ht, Math.sin(a1), Math.cos(a1));
          if (axisZ) pushTri(center, p1, p0, nt, nt, nt, col, spec, palId);
          else pushTri(center, p0, p1, nt, nt, nt, col, spec, palId);
        }
      }
    }

    // Tube 3D courbé le long d'une polyligne (repère sans torsion)
    function addTube(pts, radii, segs, col, spec, palId, capEnds) {
      const m = pts.length;
      if (m < 2) return;

      const ringsP = [];
      const ringsN = [];
      let prevN = null;
      let firstT = null;
      let lastT = null;

      for (let k = 0; k < m; k++) {
        const pPrev = pts[Math.max(0, k - 1)];
        const pNext = pts[Math.min(m - 1, k + 1)];
        const T = vec3Normalize(pNext[0] - pPrev[0], pNext[1] - pPrev[1], pNext[2] - pPrev[2]);
        if (k === 0) firstT = T;
        if (k === m - 1) lastT = T;

        let N;
        if (!prevN) {
          const ref = Math.abs(T[1]) > 0.85 ? [0, 0, 1] : [0, 1, 0];
          N = vec3Normalize(...vec3Cross(ref, T));
        } else {
          const dot = vec3Dot(prevN, T);
          N = vec3Normalize(prevN[0] - T[0] * dot, prevN[1] - T[1] * dot, prevN[2] - T[2] * dot);
        }
        prevN = N;
        const B = vec3Cross(T, N);

        const r = Array.isArray(radii) ? radii[k] : radii;
        const ringP = [];
        const ringN = [];
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const nx = N[0] * ca + B[0] * sa;
          const ny = N[1] * ca + B[1] * sa;
          const nz = N[2] * ca + B[2] * sa;
          ringN.push([nx, ny, nz]);
          ringP.push([pts[k][0] + nx * r, pts[k][1] + ny * r, pts[k][2] + nz * r]);
        }
        ringsP.push(ringP);
        ringsN.push(ringN);
      }

      for (let k = 0; k < m - 1; k++) {
        for (let i = 0; i < segs; i++) {
          const next = (i + 1) % segs;
          // Ordre (k,i), (k,next), (k+1,next), (k+1,i) -> B x T = +N sortant CCW
          pushQuad(
            ringsP[k][i],
            ringsP[k][next],
            ringsP[k + 1][next],
            ringsP[k + 1][i],
            ringsN[k][i],
            ringsN[k][next],
            ringsN[k + 1][next],
            ringsN[k + 1][i],
            col,
            spec,
            palId
          );
        }
      }

      if (capEnds) {
        const nStart = [-firstT[0], -firstT[1], -firstT[2]];
        const nEnd = [lastT[0], lastT[1], lastT[2]];
        for (let i = 0; i < segs; i++) {
          const next = (i + 1) % segs;
          pushTri(pts[0], ringsP[0][next], ringsP[0][i], nStart, nStart, nStart, col, spec, palId);
          pushTri(pts[m - 1], ringsP[m - 1][i], ringsP[m - 1][next], nEnd, nEnd, nEnd, col, spec, palId);
        }
      }
    }

    // Sphère / Ellipsoïde ou Grain de café 3D sculpté avec sillon
    function addBeanOrSphere(cx, cy, cz, rx, ry, rz, uSegs, vSegs, col, grooveCol, spec, isBean) {
      const gridP = [];
      const gridC = [];

      for (let iv = 0; iv <= vSegs; iv++) {
        const v = iv / vSegs;
        const phi = v * Math.PI; // 0 (pôle +Y) -> PI (pôle -Y)
        const sp = Math.sin(phi), cp = Math.cos(phi);
        const rowP = [];
        const rowC = [];

        for (let iu = 0; iu <= uSegs; iu++) {
          const u = iu / uSegs;
          const theta = u * Math.PI * 2;
          const st = Math.sin(theta), ct = Math.cos(theta);

          let x = rx * sp * st;
          let y = ry * cp;
          let z = rz * sp * ct;
          let c = col;

          if (isBean) {
            // Aplatir légèrement l'arrière et creuser le sillon en S à l'avant (+Z)
            if (z < 0) z *= 0.72;
            const sCurve = x - Math.sin((y / ry) * 1.8) * (rx * 0.14);
            const groove = Math.exp(-(sCurve * sCurve) / (rx * rx * 0.045)) * Math.max(0, ct);
            const endFade = Math.sin(phi);
            const indent = groove * endFade;
            z -= indent * (rz * 0.58);
            if (indent > 0.18) {
              const tMix = clamp((indent - 0.18) * 1.5, 0, 1);
              c = [
                col[0] * (1 - tMix) + grooveCol[0] * tMix,
                col[1] * (1 - tMix) + grooveCol[1] * tMix,
                col[2] * (1 - tMix) + grooveCol[2] * tMix,
              ];
            }
          }

          rowP.push([cx + x, cy + y, cz + z]);
          rowC.push(c);
        }
        gridP.push(rowP);
        gridC.push(rowC);
      }

      for (let iv = 0; iv <= vSegs; iv++) {
        const rowN = [];
        for (let iu = 0; iu <= uSegs; iu++) {
          if (iv === 0) {
            rowN.push([0, 1, 0]);
          } else if (iv === vSegs) {
            rowN.push([0, -1, 0]);
          } else {
            const pUp = gridP[iv - 1][iu];
            const pDown = gridP[iv + 1][iu];
            const iuPrev = (iu - 1 + uSegs) % uSegs;
            const iuNext = (iu + 1) % uSegs;
            const pLeft = gridP[iv][iuPrev];
            const pRight = gridP[iv][iuNext];
            const dV = [pDown[0] - pUp[0], pDown[1] - pUp[1], pDown[2] - pUp[2]];
            const dU = [pRight[0] - pLeft[0], pRight[1] - pLeft[1], pRight[2] - pLeft[2]];
            const n = vec3Cross(dV, dU);
            rowN.push(vec3Normalize(n[0], n[1], n[2]));
          }
        }
        gridP[iv]._norms = rowN;
      }

      for (let iv = 0; iv < vSegs; iv++) {
        const nRow0 = gridP[iv]._norms;
        const nRow1 = gridP[iv + 1]._norms;
        for (let iu = 0; iu < uSegs; iu++) {
          const p00 = gridP[iv][iu];
          const p10 = gridP[iv + 1][iu];
          const p11 = gridP[iv + 1][iu + 1];
          const p01 = gridP[iv][iu + 1];

          const n00 = nRow0[iu];
          const n10 = nRow1[iu];
          const n11 = nRow1[iu + 1];
          const n01 = nRow0[iu + 1];

          pushTri(p00, p10, p11, n00, n10, n11, gridC[iv][iu], spec, 0);
          pushTri(p00, p11, p01, n00, n11, n01, gridC[iv][iu + 1], spec, 0);
        }
      }
    }

    // Soude automatiquement les normales de silhouette aux sommets partagés (zéro fente d'outline)
    function toFloat32() {
      const strideIn = 11;
      const strideOut = 14;
      const out = new Float32Array(count * strideOut);
      const sums = new Map();

      for (let i = 0; i < count; i++) {
        const base = i * strideIn;
        const kx = Math.round(data[base] * 20);
        const ky = Math.round(data[base + 1] * 20);
        const kz = Math.round(data[base + 2] * 20);
        const key = kx + "," + ky + "," + kz;
        let acc = sums.get(key);
        if (!acc) {
          acc = [0, 0, 0];
          sums.set(key, acc);
        }
        acc[0] += data[base + 3];
        acc[1] += data[base + 4];
        acc[2] += data[base + 5];
      }

      for (let i = 0; i < count; i++) {
        const bi = i * strideIn;
        const bo = i * strideOut;
        for (let j = 0; j < 11; j++) out[bo + j] = data[bi + j];
        const key =
          Math.round(data[bi] * 20) +
          "," +
          Math.round(data[bi + 1] * 20) +
          "," +
          Math.round(data[bi + 2] * 20);
        const acc = sums.get(key);
        const on = vec3Normalize(acc[0], acc[1], acc[2]);
        out[bo + 11] = on[0];
        out[bo + 12] = on[1];
        out[bo + 13] = on[2];
      }
      return out;
    }

    // Version rapide sans soudure Map pour les maillages dynamiques (zéro allocation Map/GC)
    function toFloat32Fast(reusableBuf) {
      const strideIn = 11;
      const strideOut = 14;
      const needed = count * strideOut;
      const out = reusableBuf && reusableBuf.length >= needed ? reusableBuf : new Float32Array(needed);
      for (let i = 0; i < count; i++) {
        const bi = i * strideIn;
        const bo = i * strideOut;
        for (let j = 0; j < 11; j++) out[bo + j] = data[bi + j];
        out[bo + 11] = data[bi + 3];
        out[bo + 12] = data[bi + 4];
        out[bo + 13] = data[bi + 5];
      }
      return out.subarray(0, needed);
    }

    return {
      addBevelBox,
      addLathe,
      addTube,
      addBeanOrSphere,
      pushQuad,
      pushTri,
      toFloat32,
      toFloat32Fast,
      getCount: () => count,
    };
  }

  // --- Shaders GLSL ---
  const VERT_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    attribute vec3 aColor;
    attribute float aSpec;
    attribute float aPalId;
    attribute vec3 aOutlineNormal;

    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;
    uniform vec3 uAccent;
    uniform vec3 uHighlight;
    uniform vec3 uCyan;
    uniform vec3 uOverrideColor;
    uniform float uUseOverride;
    uniform float uOutlineWidth;

    varying vec3 vViewPos;
    varying vec3 vViewNormal;
    varying vec3 vColor;
    varying float vSpec;

    void main() {
      vec3 baseCol = aColor;
      if (aPalId > 2.5) baseCol = uCyan;
      else if (aPalId > 1.5) baseCol = uHighlight;
      else if (aPalId > 0.5) baseCol = uAccent;
      if (uUseOverride > 0.5) baseCol = uOverrideColor;

      mat4 mv = uView * uModel;
      vec4 vp = mv * vec4(aPos, 1.0);
      vec3 s2 = max(vec3(
        dot(uModel[0].xyz, uModel[0].xyz),
        dot(uModel[1].xyz, uModel[1].xyz),
        dot(uModel[2].xyz, uModel[2].xyz)
      ), vec3(0.0001));
      vec3 vn = normalize(mat3(mv) * (aNormal / s2));

      if (uOutlineWidth > 0.0) {
        vec3 von = normalize(mat3(mv) * (aOutlineNormal / s2));
        vp.xyz += von * uOutlineWidth;
      }

      vViewPos = vp.xyz;
      vViewNormal = vn;
      vColor = baseCol;
      vSpec = aSpec;
      gl_Position = uProj * vp;
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    varying vec3 vViewPos;
    varying vec3 vViewNormal;
    varying vec3 vColor;
    varying float vSpec;

    uniform float uAlpha;
    uniform float uIsOutline;
    uniform float uIsGlass;
    uniform float uEmissive;

    void main() {
      if (uIsOutline > 0.5) {
        gl_FragColor = vec4(0.02, 0.03, 0.06, 1.0);
        return;
      }

      vec3 N = normalize(vViewNormal);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(-vViewPos);

      // Éclairage 3 points studio / diorama
      vec3 L1 = normalize(vec3(-0.42, 0.72, 0.55));
      vec3 L2 = normalize(vec3(0.65, -0.20, 0.45));

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0) * 0.25;

      // Quantification douce (style maq4 net mais avec vrai volume 3D)
      float lit = 0.54 + diff1 * 0.46 + diff2;

      vec3 H = normalize(L1 + V);
      float spec = pow(max(dot(N, H), 0.0), 28.0) * vSpec;

      if (uIsGlass > 0.5) {
        float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.4);
        float alpha = clamp(uAlpha + fresnel * 0.52 + spec * 0.65, 0.06, 0.88);
        vec3 glassCol = mix(vColor, vec3(1.0), clamp(fresnel * 0.65 + spec * 0.9, 0.0, 1.0));
        gl_FragColor = vec4(glassCol, alpha);
        return;
      }

      vec3 col = vColor * lit + vec3(spec * 0.45);
      col = mix(col, vColor * 1.25, uEmissive);
      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  const LINE_VERT_SRC = `
    attribute vec3 aPos;
    attribute float aFade;
    uniform mat4 uProj;
    uniform mat4 uView;
    varying float vFade;
    void main() {
      vFade = aFade;
      gl_Position = uProj * uView * vec4(aPos, 1.0);
    }
  `;

  const LINE_FRAG_SRC = `
    precision mediump float;
    varying float vFade;
    uniform vec3 uLineColor;
    uniform float uLineAlpha;
    void main() {
      gl_FragColor = vec4(uLineColor, uLineAlpha * vFade);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    return prog;
  }

  function uploadMesh(gl, builder, usage) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, builder.toFloat32(), usage || gl.STATIC_DRAW);
    return { buf, count: builder.getCount() };
  }

  // --- Construction du modèle 3D Litha Espresso amélioré ---
  const C_DARK = [0.063, 0.09, 0.141];      // #101724 SlateCutaway
  const C_BLACK = [0.043, 0.059, 0.09];     // #0B0F17 Void
  const C_PAPER = [0.957, 0.945, 0.918];    // #F4F1EA Paper
  const C_METAL = [0.85, 0.86, 0.88];       // Acier / Chrome
  const C_ROAST = [0.32, 0.17, 0.11];       // Café torréfié
  const C_GROOVE = [0.13, 0.07, 0.05];      // Sillon grain

  const CUP_X = 0;
  const CUP_Z = 15;
  const CUP_BOT_Y = -51.8;
  const CUP_TOP_Y = -13.5;
  const CUP_BOT_R = 13.8;
  const CUP_TOP_R = 19.8;

  function buildStaticMachineMesh(gl) {
    const b = createMeshBuilder();

    // 1. Pieds antidérapants + Socle principal + Grille d'égouttage en relief
    const feetCoords = [[-46, -30], [46, -30], [-46, 34], [46, 34]];
    feetCoords.forEach(([fx, fz]) => {
      b.addLathe(fx, -68, fz, [[5, 0], [5.5, 3]], 14, C_BLACK, 0.2, 0, true, false, false);
    });

    b.addBevelBox(-56, -65.5, -40, 56, -56, 44, 2.2, C_DARK, 0.35, 0);
    // Plaque d'égouttage jaune/dorée (#FACC15 via palId=2)
    b.addBevelBox(-46, -56.2, -5, 46, -52.2, 39, 1.2, C_PAPER, 0.55, 2);
    // Fentes en relief 3D (zéro z-fighting, décalées à y = -52.2..-51.6)
    for (let gx = -36; gx <= 36; gx += 12) {
      b.addBevelBox(gx - 2.2, -52.3, 2, gx + 2.2, -51.6, 33, 0.3, C_DARK, 0.2, 0);
    }
    // Badge vert Litha (#165C2E via palId=1) sur l'avant droit du socle
    b.addBevelBox(30, -62.5, 43.2, 49, -58.8, 45.2, 0.6, C_PAPER, 0.4, 1);

    // 2. Corps arrière + Joues latérales encadrant l'alcôve + Fond crème
    b.addBevelBox(-55, -56.2, -40, 55, 52, -8, 2.4, C_DARK, 0.35, 0);
    b.addBevelBox(-55, -56.2, -10, -44, 15.5, 10, 1.8, C_DARK, 0.35, 0);
    b.addBevelBox(44, -56.2, -10, 55, 15.5, 10, 1.8, C_DARK, 0.35, 0);
    // Paroi intérieure crème (#F4F1EA) nettement devant z = -8
    b.addBevelBox(-44.2, -56.2, -8.2, 44.2, 15.5, -4.2, 1.0, C_PAPER, 0.25, 0);

    // 3. Tête de commande (#F4F1EA) + Liseré vert Litha (#165C2E)
    b.addBevelBox(-53, 15, -9, 53, 52, 32, 2.4, C_PAPER, 0.3, 0);
    b.addBevelBox(-53.5, 11.4, -8.5, 53.5, 15.2, 32.6, 0.9, C_PAPER, 0.45, 1);

    // Cadre d'écran digital en relief 3D (z: 31.2 -> 33.4)
    b.addBevelBox(-19, 27, 31.2, 19, 44.5, 33.4, 1.0, C_BLACK, 0.5, 0);

    // 4 boutons tactiles cylindriques en relief 3D sur la façade (axe Z)
    const btnProfile = [[0, 0], [5.0, 0], [5.0, 1.4], [4.2, 2.6], [0, 2.6]];
    b.addLathe(-35, 39, 31.8, btnProfile, 20, C_PAPER, 0.5, 2, false, true, true);
    b.addLathe(-35, 25.5, 31.8, btnProfile, 20, C_PAPER, 0.5, 2, false, true, true);
    b.addLathe(35, 39, 31.8, btnProfile, 20, C_PAPER, 0.5, 1, false, true, true);
    b.addLathe(35, 25.5, 31.8, btnProfile, 20, C_PAPER, 0.5, 2, false, true, true);

    // 4. Groupe d'extraction, Porte-filtre, Manche ergonomique & Double bec
    b.addLathe(0, 6.2, CUP_Z, [[15.5, 0], [16.2, 5.5]], 24, C_DARK, 0.4, 0, true, false, false);
    b.addLathe(0, 0.5, CUP_Z, [[12.8, 0], [14.2, 1.5], [14.6, 6.0]], 24, C_PAPER, 0.65, 2, true, false, false);

    // Manche du porte-filtre orienté vers l'avant-gauche (bague métal + poignée noire)
    b.addTube(
      [[-12.5, 3.8, CUP_Z], [-18.5, 3.6, CUP_Z + 2.2]],
      [2.3, 2.5],
      14,
      C_METAL,
      0.8,
      0,
      true
    );
    b.addTube(
      [[-18.0, 3.6, CUP_Z + 2.0], [-30, 3.1, CUP_Z + 6.5], [-43, 2.6, CUP_Z + 11.2]],
      [2.8, 3.4, 3.1],
      16,
      C_DARK,
      0.35,
      0,
      true
    );

    // Double bec verseur courbé
    b.addTube(
      [[-4.5, 1.2, CUP_Z], [-5.8, -2.0, CUP_Z], [-6.2, -5.2, CUP_Z]],
      [2.4, 2.0, 1.6],
      12,
      C_METAL,
      0.8,
      0,
      true
    );
    b.addTube(
      [[4.5, 1.2, CUP_Z], [5.8, -2.0, CUP_Z], [6.2, -5.2, CUP_Z]],
      [2.4, 2.0, 1.6],
      12,
      C_METAL,
      0.8,
      0,
      true
    );

    // 5. Buse vapeur articulée en acier (à droite)
    b.addBeanOrSphere(33, 11.2, 13, 3.6, 3.6, 3.6, 14, 10, C_METAL, C_METAL, 0.8, false);
    b.addTube(
      [[33, 11.2, 13], [35.2, 1.0, 14.5], [37.0, -13.0, 15.5], [35.5, -26.5, 15.0]],
      [1.8, 1.8, 1.7, 2.4],
      14,
      C_METAL,
      0.85,
      0,
      true
    );
    // Manchon isolant noir sur la buse
    b.addTube(
      [[34.6, 4.0, 14.1], [36.2, -6.5, 15.1]],
      [2.6, 2.6],
      14,
      C_DARK,
      0.25,
      0,
      true
    );

    // 6. Haut de la machine : base trémie, dôme de grains, couvercle & base/couvercle réservoir
    // Trémie gauche (cx = -25, cz = -24)
    b.addLathe(-25, 51.5, -24, [[15.5, 0], [16.2, 4.5], [14.5, 5.0]], 24, C_DARK, 0.4, 0, false, true, false);
    // Dôme de grains de café torréfiés visible à travers la trémie
    b.addLathe(-25, 55.5, -24, [[14.2, 0], [14.8, 10], [11.5, 14.5], [5.0, 16.5], [0.01, 17.2]], 20, C_ROAST, 0.25, 0, false, false, false);
    // Quelques grains 3D individuels posés sur le dôme
    const topBeans = [[-29, 70, -21], [-21, 70.5, -25], [-25, 71.5, -28], [-26, 69.5, -18]];
    topBeans.forEach(([bx, by, bz]) => {
      b.addBeanOrSphere(bx, by, bz, 3.2, 2.1, 2.2, 10, 8, C_ROAST, C_GROOVE, 0.3, true);
    });
    // Couvercle trémie + bouton jaune
    b.addLathe(-25, 74, -24, [[17.8, 0], [18.2, 3.2], [16.8, 4.0], [0.01, 4.2]], 24, C_DARK, 0.4, 0, true, false, false);
    b.addLathe(-25, 78, -24, [[3.8, 0], [4.4, 2.8], [0.01, 3.2]], 16, C_PAPER, 0.5, 2, false, false, false);

    // Réservoir droit : socle & couvercle
    b.addBevelBox(8, 51.5, -38, 48, 55.5, -10, 1.5, C_DARK, 0.35, 0);
    b.addBevelBox(7.5, 74, -38.5, 48.5, 78.2, -9.5, 1.5, C_DARK, 0.4, 0);

    // 7. Anse courbée 3D de la tasse (tube en C à droite du verre)
    b.addTube(
      [
        [CUP_X + 17.8, -20.5, CUP_Z],
        [CUP_X + 26.5, -21.5, CUP_Z],
        [CUP_X + 28.5, -31.0, CUP_Z],
        [CUP_X + 25.5, -40.5, CUP_Z],
        [CUP_X + 15.2, -42.0, CUP_Z],
      ],
      [2.2, 2.3, 2.3, 2.2, 2.1],
      14,
      C_PAPER,
      0.5,
      0,
      true
    );

    return uploadMesh(gl, b, gl.STATIC_DRAW);
  }

  function buildTransparentMeshes(gl) {
    // 1. Paroi transparente de la trémie à grains
    const bHopper = createMeshBuilder();
    bHopper.addLathe(-25, 55.2, -24, [[15.6, 0], [17.2, 19.0]], 20, [0.95, 0.9, 0.82], 0.85, 0, false, false, false);

    // 2. Eau cyan dans le réservoir + paroi du réservoir
    const bTank = createMeshBuilder();
    bTank.addBevelBox(9.2, 55.2, -36.8, 46.8, 71.0, -11.2, 1.4, [0.02, 0.71, 0.83], 0.75, 3);
    bTank.addBevelBox(8.6, 55.2, -37.4, 47.4, 74.2, -10.6, 1.6, [0.85, 0.96, 1.0], 0.9, 0);

    // 3. Verre espresso/cappuccino en cristal 3D (fond épais + paroi lisse + lèvre arrondie)
    const bCup = createMeshBuilder();
    const cupProfile = [
      [0.01, CUP_BOT_Y - 0.1],
      [CUP_BOT_R - 1.2, CUP_BOT_Y],
      [CUP_BOT_R, CUP_BOT_Y + 1.0],
      [CUP_BOT_R + 0.5, CUP_BOT_Y + 3.2],
      [CUP_TOP_R, CUP_TOP_Y - 0.8],
      [CUP_TOP_R + 0.5, CUP_TOP_Y],
      [CUP_TOP_R - 0.4, CUP_TOP_Y + 0.5],
    ];
    bCup.addLathe(CUP_X, 0, CUP_Z, cupProfile, 28, [0.88, 0.96, 1.0], 0.95, 0, false, false, false);

    return {
      hopper: uploadMesh(gl, bHopper, gl.STATIC_DRAW),
      tank: uploadMesh(gl, bTank, gl.STATIC_DRAW),
      cup: uploadMesh(gl, bCup, gl.STATIC_DRAW),
    };
  }

  function buildDynamicPartPrototypes(gl) {
    // Dôme LED
    const bLed = createMeshBuilder();
    bLed.addLathe(0, 0, 0, [[2.8, 0], [2.6, 1.0], [1.6, 1.8], [0.01, 2.1]], 12, [1, 1, 1], 0.6, 0, false, false, true);

    // Barre de progression unitaire (0..1 en X)
    const bBar = createMeshBuilder();
    bBar.addBevelBox(0, -2.2, 0, 1, 2.2, 1.2, 0.35, [1, 1, 1], 0.4, 1);

    // Grain de café 3D sculpté flottant
    const bBean = createMeshBuilder();
    bBean.addBeanOrSphere(0, 0, 0, 7.6, 5.2, 4.8, 16, 12, [0.44, 0.24, 0.15], C_GROOVE, 0.45, true);

    // Bouffée de vapeur sphérique
    const bSteam = createMeshBuilder();
    bSteam.addBeanOrSphere(0, 0, 0, 1, 1, 1, 8, 6, [0.92, 0.95, 0.98], [0.92, 0.95, 0.98], 0.1, false);

    // Disque d'ombre portée au sol
    const bShadow = createMeshBuilder();
    bShadow.addLathe(0, -68.05, 2, [[0.01, 0], [76, 0]], 24, [0.01, 0.02, 0.04], 0.0, 0, false, true, false);

    return {
      led: uploadMesh(gl, bLed, gl.STATIC_DRAW),
      bar: uploadMesh(gl, bBar, gl.STATIC_DRAW),
      bean: uploadMesh(gl, bBean, gl.STATIC_DRAW),
      steam: uploadMesh(gl, bSteam, gl.STATIC_DRAW),
      shadow: uploadMesh(gl, bShadow, gl.STATIC_DRAW),
    };
  }

  function buildGridLines(gl) {
    const verts = [];
    const size = 165;
    const step = 22;
    const segs = 6;

    function pushLineWithFade(x0, z0, x1, z1) {
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const ax = x0 + (x1 - x0) * t0;
        const az = z0 + (z1 - z0) * t0;
        const bx = x0 + (x1 - x0) * t1;
        const bz = z0 + (z1 - z0) * t1;
        const fa = clamp(1 - Math.hypot(ax, az) / (size * 1.05), 0, 1);
        const fb = clamp(1 - Math.hypot(bx, bz) / (size * 1.05), 0, 1);
        verts.push(ax, -68.2, az, fa, bx, -68.2, bz, fb);
      }
    }

    for (let g = -size; g <= size; g += step) {
      pushLineWithFade(g, -size, g, size);
      pushLineWithFade(-size, g, size, g);
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    return { buf, count: verts.length / 4 };
  }

  // Construit le liquide 3D + mousse/crema + filets d'écoulement dans un buffer dynamique
  let reusableLiqArray = new Float32Array(2800 * 14);
  function updateLiquidBuffer(gl, dynBuf, progress, boisson, etat, t, reducedMotion) {
    const b = createMeshBuilder();
    const innerBotY = CUP_BOT_Y + 3.2; // au-dessus du fond épais en verre
    const innerTopY = CUP_TOP_Y - 1.2;
    const totalH = innerTopY - innerBotY;

    function radiusAtY(y) {
      const frac = clamp((y - CUP_BOT_Y) / (CUP_TOP_Y - CUP_BOT_Y), 0, 1);
      return CUP_BOT_R + (CUP_TOP_R - CUP_BOT_R) * frac - 1.15;
    }

    const maxFill = boisson === "espresso" ? 0.58 : 0.9;
    const fillFrac = clamp(progress * maxFill, 0, maxFill);
    const liqH = totalH * fillFrac;
    const liqTopY = innerBotY + liqH;

    if (liqH > 0.6) {
      const rBot = radiusAtY(innerBotY);
      const rTop = radiusAtY(liqTopY);

      if (boisson === "cappuccino") {
        const y1 = innerBotY + liqH * 0.36;
        const y2 = innerBotY + liqH * 0.7;
        const r1 = radiusAtY(y1);
        const r2 = radiusAtY(y2);
        b.addLathe(CUP_X, 0, CUP_Z, [[rBot, innerBotY], [r1, y1]], 24, [0.95, 0.85, 0.7], 0.25, 0, true, false, false);
        b.addLathe(CUP_X, 0, CUP_Z, [[r1, y1], [r2, y2]], 24, [0.72, 0.45, 0.27], 0.25, 0, false, false, false);
        b.addLathe(CUP_X, 0, CUP_Z, [[r2, y2], [rTop, liqTopY]], 24, [0.33, 0.17, 0.1], 0.3, 0, false, false, false);
      } else if (boisson === "espresso") {
        b.addLathe(CUP_X, 0, CUP_Z, [[rBot, innerBotY], [rTop, liqTopY]], 24, [0.22, 0.1, 0.06], 0.35, 0, true, false, false);
      } else {
        b.addLathe(CUP_X, 0, CUP_Z, [[rBot, innerBotY], [rTop, liqTopY]], 24, [0.38, 0.2, 0.12], 0.3, 0, true, false, false);
      }

      // Dôme de mousse / crema sculpté en 3D
      const ripple = !reducedMotion && etat === "extraction" ? Math.sin(t * 11) * 0.45 : 0;
      const foamCol =
        boisson === "cappuccino"
          ? [1.0, 0.99, 0.96]
          : boisson === "espresso"
          ? [0.86, 0.62, 0.31]
          : [0.82, 0.66, 0.46];
      const domeH = boisson === "cappuccino" ? 3.8 : 2.0;

      b.addLathe(
        CUP_X,
        0,
        CUP_Z,
        [
          [rTop, liqTopY],
          [rTop * 0.98, liqTopY + domeH * 0.45],
          [rTop * 0.72, liqTopY + domeH * 0.85 + ripple * 0.5],
          [rTop * 0.32, liqTopY + domeH + ripple],
          [0.01, liqTopY + domeH + ripple * 1.1],
        ],
        24,
        foamCol,
        0.35,
        0,
        false,
        false,
        false
      );
    }

    // Filets de café 3D pendant l'extraction
    if (etat === "extraction") {
      const targetY = liqH > 0.6 ? liqTopY + 0.5 : innerBotY;
      const spouts = [-6.2, 6.2];
      spouts.forEach((sx, idx) => {
        const pulse = reducedMotion ? 0 : Math.sin(t * 22 + idx * 2.1) * 0.22;
        const rMid = 1.15 + pulse;
        b.addLathe(
          sx,
          0,
          CUP_Z,
          [
            [1.0, targetY],
            [rMid, (targetY - 5.2) * 0.5],
            [1.35, -5.2],
          ],
          10,
          [0.29, 0.15, 0.08],
          0.7,
          0,
          false,
          false,
          false
        );
      });
    }

    const view = b.toFloat32Fast(reusableLiqArray);
    if (view.length > reusableLiqArray.length) reusableLiqArray = new Float32Array(view.length);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, view, gl.DYNAMIC_DRAW);
    return b.getCount();
  }

  // --- Montage & Boucle de rendu WebGL ---
  function mountScene(canvas) {
    const gl =
      canvas.getContext("webgl", { antialias: true, alpha: true, depth: true, stencil: false }) ||
      canvas.getContext("experimental-webgl", { antialias: true, alpha: true, depth: true });
    if (!gl) return null;

    const prog = createProgram(gl, VERT_SRC, FRAG_SRC);
    const lineProg = createProgram(gl, LINE_VERT_SRC, LINE_FRAG_SRC);
    if (!prog || !lineProg) return null;

    const loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNormal: gl.getAttribLocation(prog, "aNormal"),
      aColor: gl.getAttribLocation(prog, "aColor"),
      aSpec: gl.getAttribLocation(prog, "aSpec"),
      aPalId: gl.getAttribLocation(prog, "aPalId"),
      aOutlineNormal: gl.getAttribLocation(prog, "aOutlineNormal"),
      uProj: gl.getUniformLocation(prog, "uProj"),
      uView: gl.getUniformLocation(prog, "uView"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uAccent: gl.getUniformLocation(prog, "uAccent"),
      uHighlight: gl.getUniformLocation(prog, "uHighlight"),
      uCyan: gl.getUniformLocation(prog, "uCyan"),
      uOverrideColor: gl.getUniformLocation(prog, "uOverrideColor"),
      uUseOverride: gl.getUniformLocation(prog, "uUseOverride"),
      uOutlineWidth: gl.getUniformLocation(prog, "uOutlineWidth"),
      uAlpha: gl.getUniformLocation(prog, "uAlpha"),
      uIsOutline: gl.getUniformLocation(prog, "uIsOutline"),
      uIsGlass: gl.getUniformLocation(prog, "uIsGlass"),
      uEmissive: gl.getUniformLocation(prog, "uEmissive"),
    };

    const lineLoc = {
      aPos: gl.getAttribLocation(lineProg, "aPos"),
      aFade: gl.getAttribLocation(lineProg, "aFade"),
      uProj: gl.getUniformLocation(lineProg, "uProj"),
      uView: gl.getUniformLocation(lineProg, "uView"),
      uLineColor: gl.getUniformLocation(lineProg, "uLineColor"),
      uLineAlpha: gl.getUniformLocation(lineProg, "uLineAlpha"),
    };

    const machineMesh = buildStaticMachineMesh(gl);
    const glassMeshes = buildTransparentMeshes(gl);
    const parts = buildDynamicPartPrototypes(gl);
    const gridMesh = buildGridLines(gl);
    const liquidBuf = gl.createBuffer();

    const STRIDE = 14 * 4;
    function enableMainAttribs() {
      gl.enableVertexAttribArray(loc.aPos);
      gl.enableVertexAttribArray(loc.aNormal);
      gl.enableVertexAttribArray(loc.aColor);
      gl.enableVertexAttribArray(loc.aSpec);
      gl.enableVertexAttribArray(loc.aPalId);
      gl.enableVertexAttribArray(loc.aOutlineNormal);
    }

    function bindMainMesh(buf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, STRIDE, 0);
      gl.vertexAttribPointer(loc.aNormal, 3, gl.FLOAT, false, STRIDE, 12);
      gl.vertexAttribPointer(loc.aColor, 3, gl.FLOAT, false, STRIDE, 24);
      gl.vertexAttribPointer(loc.aSpec, 1, gl.FLOAT, false, STRIDE, 36);
      gl.vertexAttribPointer(loc.aPalId, 1, gl.FLOAT, false, STRIDE, 40);
      gl.vertexAttribPointer(loc.aOutlineNormal, 3, gl.FLOAT, false, STRIDE, 44);
    }

    function disableMainAttribs() {
      if (loc.aNormal >= 0) gl.disableVertexAttribArray(loc.aNormal);
      if (loc.aColor >= 0) gl.disableVertexAttribArray(loc.aColor);
      if (loc.aSpec >= 0) gl.disableVertexAttribArray(loc.aSpec);
      if (loc.aPalId >= 0) gl.disableVertexAttribArray(loc.aPalId);
      if (loc.aOutlineNormal >= 0) gl.disableVertexAttribArray(loc.aOutlineNormal);
    }

    function drawWithOutline(mesh, modelMat, outlineW, overrideCol, emissive) {
      bindMainMesh(mesh.buf);
      gl.uniformMatrix4fv(loc.uModel, false, modelMat);

      if (overrideCol) {
        gl.uniform1f(loc.uUseOverride, 1.0);
        gl.uniform3fv(loc.uOverrideColor, overrideCol);
      } else {
        gl.uniform1f(loc.uUseOverride, 0.0);
      }
      gl.uniform1f(loc.uEmissive, emissive || 0.0);

      // Passe 1 : Silhouette noire soudée (Inverted Hull + PolygonOffset anti-acné)
      if (outlineW > 0) {
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(2.0, 2.0);
        gl.cullFace(gl.FRONT);
        gl.uniform1f(loc.uIsOutline, 1.0);
        gl.uniform1f(loc.uOutlineWidth, outlineW);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }

      // Passe 2 : Surface éclairée
      gl.cullFace(gl.BACK);
      gl.uniform1f(loc.uIsOutline, 0.0);
      gl.uniform1f(loc.uOutlineWidth, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    const dialog = canvas.closest(".litha") || document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let yawUser = 0;
    let pitchUser = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    function onPointerDown(e) {
      if (reducedMotion) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      // Rotation libre fluide grâce au Z-buffer matériel !
      yawUser = clamp(yawUser + dx * 0.011, -1.8, 1.8);
      pitchUser = clamp(pitchUser + dy * 0.008, -0.22, 0.45);
    }

    function onPointerUp(e) {
      if (!dragging) return;
      dragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const steamPuffs = Array.from({ length: 8 }, (_, i) => ({
      phase: i / 8,
      ox: ((i % 3) - 1) * 4.5,
      oz: ((i % 2) - 0.5) * 4.5,
    }));

    const identityMat = mat4Identity();
    let raf = 0;
    let destroyed = false;
    let lastLiqKey = "";
    let lastLiqCount = 0;
    const startTime = performance.now();

    function draw(now) {
      if (destroyed) return;
      if (document.hidden && !reducedMotion) {
        raf = 0;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(240, Math.round(rect.width || 600));
      const h = Math.max(180, Math.round(rect.height || 380));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const etat = dialog.dataset.etat || "chauffe";
      const boisson = dialog.dataset.boisson || "cappuccino";
      const styles = getComputedStyle(dialog);
      const progress = clamp(parseFloat(styles.getPropertyValue("--progress")) || 0, 0, 1);

      const accentRgb = hexToRgb01(styles.getPropertyValue("--litha-accent"), [0.086, 0.361, 0.18]);
      const highlightRgb = hexToRgb01(styles.getPropertyValue("--litha-surligne"), [0.98, 0.8, 0.082]);
      const cyanRgb = hexToRgb01(styles.getPropertyValue("--litha-cyan"), [0.024, 0.714, 0.831]);

      const t = reducedMotion ? 0 : (now - startTime) / 1000;
      if (!dragging && !reducedMotion) {
        yawUser *= 0.965;
        pitchUser *= 0.965;
      }

      const autoYaw = reducedMotion ? -0.28 : Math.sin(t * 0.68) * 0.34 - 0.15;
      const autoPitch = reducedMotion ? 0.24 : 0.24 + Math.sin(t * 0.45) * 0.035;
      const yaw = autoYaw + yawUser;
      const pitch = clamp(autoPitch + pitchUser, 0.04, 0.68);

      const vibX = !reducedMotion && etat === "chauffe" ? Math.sin(t * 48) * 0.28 : 0;
      const projMat = mat4Perspective((34 * Math.PI) / 180, w / h, 120, 820);
      const viewMat = mat4OrbitView(yaw, pitch, -4, 330);
      viewMat[12] = vibX;

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);

      // =====================================================================
      // 1. Grille architecturale 3D cyan au sol
      // =====================================================================
      disableMainAttribs();
      gl.useProgram(lineProg);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.bindBuffer(gl.ARRAY_BUFFER, gridMesh.buf);
      gl.enableVertexAttribArray(lineLoc.aPos);
      gl.vertexAttribPointer(lineLoc.aPos, 3, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(lineLoc.aFade);
      gl.vertexAttribPointer(lineLoc.aFade, 1, gl.FLOAT, false, 16, 12);

      gl.uniformMatrix4fv(lineLoc.uProj, false, projMat);
      gl.uniformMatrix4fv(lineLoc.uView, false, viewMat);
      gl.uniform3fv(lineLoc.uLineColor, cyanRgb);
      gl.uniform1f(lineLoc.uLineAlpha, 0.26);
      gl.drawArrays(gl.LINES, 0, gridMesh.count);
      gl.disableVertexAttribArray(lineLoc.aFade);

      // =====================================================================
      // 2. Objets 3D opaques (Z-buffer matériel activé en écriture)
      // =====================================================================
      gl.useProgram(prog);
      enableMainAttribs();
      gl.uniformMatrix4fv(loc.uProj, false, projMat);
      gl.uniformMatrix4fv(loc.uView, false, viewMat);
      gl.uniform3fv(loc.uAccent, accentRgb);
      gl.uniform3fv(loc.uHighlight, highlightRgb);
      gl.uniform3fv(loc.uCyan, cyanRgb);
      gl.uniform1f(loc.uIsGlass, 0.0);

      // Ombre de contact douce sous le socle
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.uniform1f(loc.uAlpha, 0.48);
      drawWithOutline(parts.shadow, identityMat, 0, null, 0);

      // Passage en mode opaque strict
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.uniform1f(loc.uAlpha, 1.0);

      // Corps complet de la machine Litha Espresso
      drawWithOutline(machineMesh, identityMat, 1.05, null, 0);

      // Barre de progression 3D sur l'écran digital (z = 33.4, zéro z-fighting)
      const barWidth = 30 * Math.max(0.08, progress);
      const barMat = mat4TransformTRS(-15, 35.8, 33.4, 0, 0, 0, barWidth, 1, 1);
      drawWithOutline(parts.bar, barMat, 0, accentRgb, 0.45);

      // 3 voyants LED 3D bombés sous l'écran
      const ledStates = [
        etat === "chauffe"
          ? Math.sin(t * 9) > 0
            ? [[0.94, 0.27, 0.27], 0.65]
            : [[0.55, 0.12, 0.12], 0.1]
          : [accentRgb, 0.5],
        etat === "extraction" || etat === "pret" ? [accentRgb, 0.5] : [highlightRgb, 0.15],
        etat === "pret" ? [accentRgb, 0.55] : [highlightRgb, 0.15],
      ];
      for (let i = 0; i < 3; i++) {
        const lx = -10 + i * 10;
        const ledMat = mat4TransformTRS(lx, 20.8, 32.1, 0, 0, 0, 1, 1, 1);
        drawWithOutline(parts.led, ledMat, 0.5, ledStates[i][0], ledStates[i][1]);
      }

      // Grains de café 3D flottants et tournants
      const b1Y = reducedMotion ? -14 : -14 + Math.sin(t * 2.0) * 5;
      const b2Y = reducedMotion ? -2 : -2 + Math.cos(t * 1.8) * 5;
      const bRot1 = reducedMotion ? 0.35 : t * 0.7;
      const bRot2 = reducedMotion ? -0.4 : -t * 0.65;
      drawWithOutline(parts.bean, mat4TransformTRS(-76, b1Y, 12, 0.35, bRot1, -0.42, 1, 1, 1), 0.85, null, 0);
      drawWithOutline(parts.bean, mat4TransformTRS(76, b2Y, 8, -0.28, bRot2, 0.45, 1, 1, 1), 0.85, null, 0);

      // Liquide 3D multicouche + mousse/crema + filets d'écoulement (cache hors extraction)
      const liqKey = etat === "extraction" ? "" : `${etat}:${boisson}:${Math.round(progress * 500)}`;
      if (!liqKey || liqKey !== lastLiqKey) {
        lastLiqCount = updateLiquidBuffer(gl, liquidBuf, progress, boisson, etat, t, reducedMotion);
        lastLiqKey = liqKey;
      }
      if (lastLiqCount > 0) {
        drawWithOutline({ buf: liquidBuf, count: lastLiqCount }, identityMat, 0.65, null, 0);
      }

      // =====================================================================
      // 3. Objets 3D transparents (Verre Fresnel, Réservoir, Trémie, Vapeur)
      // =====================================================================
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(loc.uUseOverride, 0.0);
      gl.uniform1f(loc.uEmissive, 0.0);
      gl.uniform1f(loc.uIsOutline, 0.0);
      gl.uniform1f(loc.uOutlineWidth, 0.0);
      gl.uniformMatrix4fv(loc.uModel, false, identityMat);

      function drawGlassTwoPass(mesh, baseAlpha) {
        bindMainMesh(mesh.buf);
        gl.uniform1f(loc.uIsGlass, 1.0);
        gl.uniform1f(loc.uAlpha, baseAlpha);
        gl.cullFace(gl.FRONT);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        gl.cullFace(gl.BACK);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      }

      drawGlassTwoPass(glassMeshes.hopper, 0.16);
      drawGlassTwoPass(glassMeshes.tank, 0.28);
      drawGlassTwoPass(glassMeshes.cup, 0.12);

      // Vapeur 3D volumétrique au-dessus de la tasse
      if ((etat === "extraction" || etat === "pret") && !reducedMotion) {
        gl.uniform1f(loc.uIsGlass, 0.0);
        gl.cullFace(gl.BACK);
        bindMainMesh(parts.steam.buf);

        for (let i = 0; i < steamPuffs.length; i++) {
          const s = steamPuffs[i];
          const progS = (t * 0.38 + s.phase) % 1;
          const sy = -11 + progS * 28;
          const sx = CUP_X - 8 + s.ox + Math.sin(progS * 5 + i) * 4.5;
          const sz = CUP_Z + s.oz;
          const rad = 2.6 + progS * 4.8;
          const alpha = Math.sin(progS * Math.PI) * 0.24;

          gl.uniform1f(loc.uAlpha, alpha);
          gl.uniformMatrix4fv(loc.uModel, false, mat4TransformTRS(sx, sy, sz, 0, 0, 0, rad, rad * 0.88, rad));
          gl.drawArrays(gl.TRIANGLES, 0, parts.steam.count);
        }
      }

      gl.depthMask(true);
      gl.disable(gl.BLEND);

      if (!reducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    }

    raf = requestAnimationFrame(draw);

    function onVisibilityChange() {
      if (!document.hidden && !destroyed && !reducedMotion && !raf) {
        raf = requestAnimationFrame(draw);
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    let attrObserver = null;
    if (reducedMotion && typeof MutationObserver !== "undefined") {
      attrObserver = new MutationObserver(() => draw(performance.now()));
      attrObserver.observe(dialog, {
        attributes: true,
        attributeFilter: ["style", "data-etat", "data-boisson"],
      });
    }

    return function destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (attrObserver) attrObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }

  // Auto-initialisation dès que .litha-3d-canvas est inséré dans le DOM
  const active = new WeakMap();

  function scan() {
    document.querySelectorAll(".litha-3d-canvas").forEach((canvas) => {
      if (!active.has(canvas)) {
        const destroy = mountScene(canvas);
        if (destroy) active.set(canvas, destroy);
      }
    });
  }

  if (typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.removedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.matches && node.matches(".litha-3d-canvas")) {
            const destroy = active.get(node);
            if (destroy) {
              destroy();
              active.delete(node);
            }
          }
          if (node.querySelectorAll) {
            node.querySelectorAll(".litha-3d-canvas").forEach((c) => {
              const destroy = active.get(c);
              if (destroy) {
                destroy();
                active.delete(c);
              }
            });
          }
        });
      }
      scan();
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener("DOMContentLoaded", () => {
        observer.observe(document.body, { childList: true, subtree: true });
        scan();
      });
    }
  }

  if (document.readyState !== "loading") scan();
})();
