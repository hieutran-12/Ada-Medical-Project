'use client';

import { useEffect } from 'react';

/* Đưa khối u BraTS và nốt phổi vào thẳng cảnh 3D của <model-viewer>, bên trong lớp vỏ
   não kính. Nhờ vậy u bị vỏ não phủ lên và xoay cùng não, thay vì là nhãn
   SVG dán trên mặt. Nếu không lấy được cảnh 3D thì giữ nguyên nhãn SVG. */

/* eslint-disable @typescript-eslint/no-explicit-any */

type Spec = { pos: [number, number, number]; r: number; seed: number; kind: 'brain' | 'lung' };

function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/* Quả cầu UV bị nhiễu: ra khối u gồ ghề, không tròn như bi. */
function blob(Geo: any, Attr: any, radius: number, seed: number, bump: number) {
  const rand = rng(seed);
  const phase = Array.from({ length: 6 }, () => rand() * 6.28);
  const seg = 36, rings = 24;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let y = 0; y <= rings; y++) {
    const v = y / rings, th = v * Math.PI;
    for (let x = 0; x <= seg; x++) {
      const u = x / seg, ph = u * Math.PI * 2;
      const nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.sin(ph);
      const d = 1
        + bump * Math.sin(nx * 3.1 + phase[0]) * Math.cos(ny * 2.7 + phase[1]) * Math.sin(nz * 3.4 + phase[2])
        + bump * 0.5 * Math.sin(nx * 6.3 + phase[3]) * Math.cos(ny * 5.9 + phase[4]) * Math.sin(nz * 6.7 + phase[5]);
      pos.push(nx * radius * d, ny * radius * d, nz * radius * d);
    }
  }
  for (let y = 0; y < rings; y++) {
    for (let x = 0; x < seg; x++) {
      const a = y * (seg + 1) + x, b = a + seg + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new Geo();
  g.setAttribute('position', new Attr(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function inject(el: any, specs: Spec[]): boolean {
  const sym = Object.getOwnPropertySymbols(el).find((s) => s.description === 'scene');
  const scene = sym ? el[sym] : null;
  if (!scene || !scene.target) return false;

  let probe: any = null;
  scene.target.traverse((o: any) => { if (!probe && o.isMesh) probe = o; });
  if (!probe) return false;
  // gốc của mô hình: con trực tiếp của target, cùng hệ toạ độ với data-position
  let root = probe;
  while (root.parent && root.parent !== scene.target) root = root.parent;

  const Mesh = probe.constructor;
  const Geo = probe.geometry.constructor;
  const Attr = probe.geometry.attributes.position.constructor;
  const Mat = (Array.isArray(probe.material) ? probe.material[0] : probe.material).constructor;

  // dọn lần chèn trước (nếu mô hình tải lại)
  root.children.filter((c: any) => c.userData?.innerTumor).forEach((c: any) => root.remove(c));

  const layer = (spec: Spec, k: number, color: number, emissive: number, opacity: number, order: number, seedOff: number, bump: number, sq: number[]) => {
    const mat = new Mat({
      color, emissive, emissiveIntensity: 0.9,
      roughness: 0.9, metalness: 0,
      transparent: opacity < 1, opacity,
      depthWrite: opacity >= 1,
    });
    const m = new Mesh(blob(Geo, Attr, spec.r * k, spec.seed + seedOff, bump), mat);
    m.position.set(...spec.pos);
    m.scale.set(sq[0], sq[1], sq[2]);
    m.renderOrder = order; // vẽ trước vỏ não → vỏ phủ lên u
    m.userData.innerTumor = true;
    root.add(m);
  };

  // Đỉnh của mô hình, quy về hệ toạ độ của root, để đặt nốt vào thân phổi thật
  let pts: number[] | null = null;
  const collect = () => {
    if (pts) return pts;
    pts = [];
    scene.updateMatrixWorld?.(true);
    root.updateMatrixWorld?.(true);
    const V = probe.position.constructor;
    const inv = root.matrixWorld.clone().invert();
    const v = new V();
    root.traverse((o: any) => {
      if (!o.isMesh || o.userData?.innerTumor) return;
      const m = inv.clone().multiply(o.matrixWorld);
      const a = o.geometry.attributes.position;
      const step = Math.max(1, Math.floor(a.count / 40000));
      for (let i = 0; i < a.count; i += step) {
        v.set(a.getX(i), a.getY(i), a.getZ(i)).applyMatrix4(m);
        pts!.push(v.x, v.y, v.z);
      }
    });
    return pts;
  };
  // Tìm điểm giữa độ dày phổi tại (x, y); nếu trượt thì dịch về tâm phổi đó.
  const seat = (spec: Spec) => {
    const P = collect();
    if (P.length < 300) return;
    let [x, y] = spec.pos;
    const side = Math.sign(x) || 1;
    let sx = 0, sy = 0, n = 0;
    for (let i = 0; i < P.length; i += 3) {
      if (Math.sign(P[i]) === side) { sx += P[i]; sy += P[i + 1]; n++; }
    }
    const cx = n ? sx / n : 0, cy = n ? sy / n : 0;
    for (let k = 0; k < 14; k++) {
      const rad = spec.r * 2.2;
      let lo = Infinity, hi = -Infinity, cnt = 0;
      for (let i = 0; i < P.length; i += 3) {
        if (Math.abs(P[i] - x) < rad && Math.abs(P[i + 1] - y) < rad) {
          cnt++;
          if (P[i + 2] < lo) lo = P[i + 2];
          if (P[i + 2] > hi) hi = P[i + 2];
        }
      }
      if (cnt >= 12 && hi - lo > spec.r * 3) {
        spec.pos = [x, y, (lo + hi) / 2];
        return;
      }
      x += (cx - x) * 0.18;
      y += (cy - y) * 0.18;
    }
  };

  specs.forEach((s) => {
    if (s.kind === 'lung') {
      try { seat(s); } catch (e) { console.warn('[InnerTumors] seat lỗi:', e); }
      // nốt phổi: quầng kính mờ (GGO) + lõi đặc, nhỏ hơn u não
      layer(s, 1.0, 0xff9a2e, 0x7a3a00, 0.38, -2, 1, 0.22, [1, 1, 1]);
      layer(s, 0.5, 0xff2a4d, 0x9a0a22, 1, -1, 3, 0.3, [1, 1, 1]);
      return;
    }
    layer(s, 1.0, 0xffa31f, 0x7a4300, 0.38, -3, 1, 0.26, [1.15, 1, 1.05]); // ED: phù nề
    layer(s, 0.62, 0xff3d8f, 0x80104a, 0.85, -2, 2, 0.2, [1, 1, 1]);       // ET: viền ngấm thuốc
    layer(s, 0.34, 0xff1f2e, 0x9a0a12, 1, -1, 3, 0.25, [1, 1, 1]);         // NCR: lõi hoại tử
  });
  scene.queueRender?.();
  return true;
}

export function InnerTumors() {
  useEffect(() => {
    let cancelled = false;
    const bound = new WeakSet<Element>();

    const setup = (el: any) => {
      if (bound.has(el)) return;
      const marks = Array.from(el.querySelectorAll('.lesion-marker-wrap, .nodule-marker-wrap')) as HTMLElement[];
      if (!marks.length) return;
      bound.add(el);
      const specs: Spec[] = marks.map((m, i) => {
        const [x, y, z] = (m.dataset.position || '0m 0m 0m').split(/\s+/).map((v) => parseFloat(v));
        const size = parseFloat(m.querySelector('svg')?.getAttribute('width') || '100');
        const lung = m.classList.contains('nodule-marker-wrap');
        // phổi mỏng hơn não: kéo nốt về giữa độ dày phổi
        return {
          pos: [x, y, lung ? Math.min(z, 10) : z] as [number, number, number],
          r: lung ? 9 * (size / 56) : 20 * (size / 110),
          seed: 7 + i * 12,
          kind: lung ? 'lung' : 'brain',
        };
      });
      const run = () => {
        if (cancelled) return;
        try {
          if (inject(el, specs)) marks.forEach((m) => { m.style.display = 'none'; });
        } catch (e) {
          console.warn('[InnerTumors] giữ nhãn SVG:', e);
        }
      };
      if (el.loaded) run();
      el.addEventListener('load', run);
    };

    customElements.whenDefined('model-viewer').then(() => {
      document.querySelectorAll('model-viewer').forEach(setup);
    });
    return () => { cancelled = true; };
  }, []);

  return null;
}
