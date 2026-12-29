"use client";
import { useEffect, useRef } from "react";
import { stageRect } from "@/lib/frameEngine";

// Soft oxblood light behind the character. Dithered so the dark gradient never bands.
const fragment = /* glsl */ `
  precision highp float;
  uniform vec2 uRes; uniform vec2 uCenter; uniform float uSize; uniform float uTime;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
  void main(){
    vec2 p = (gl_FragCoord.xy - uCenter) / uSize;
    float breathe = 1.0 + 0.05 * sin(uTime * 0.45);
    float wide = exp(-dot(p * vec2(0.95, 1.05), p * vec2(0.95, 1.05)) * 2.6);
    vec2 q = p - vec2(0.05, 0.10);
    float core = exp(-dot(q, q) * 8.5);
    vec3 base = vec3(5.0, 3.0, 4.0) / 255.0;
    vec3 deep = vec3(110.0, 10.0, 18.0) / 255.0;
    vec3 warm = vec3(140.0, 15.0, 26.0) / 255.0;
    vec3 c = base + deep * wide * 0.31 * breathe + warm * core * 0.25 * breathe;
    c += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 1.6;
    gl_FragColor = vec4(c, 1.0);
  }`;

export default function Glow() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let stop = () => {};
    let gone = false;
    void import("three").then((T) => {
      if (gone || !host.current) return;
      let gl: InstanceType<typeof T.WebGLRenderer>;
      try {
        gl = new T.WebGLRenderer({ antialias: false, depth: false, stencil: false });
      } catch {
        return; // the CSS gradient on .glow stays as the fallback
      }
      gl.outputColorSpace = T.LinearSRGBColorSpace;
      gl.setPixelRatio(1);
      host.current.appendChild(gl.domElement);
      const uniforms = {
        uRes: { value: new T.Vector2() },
        uCenter: { value: new T.Vector2() },
        uSize: { value: 1 },
        uTime: { value: 0 },
      };
      const scene = new T.Scene();
      const mat = new T.ShaderMaterial({
        uniforms,
        fragmentShader: fragment,
        vertexShader: "void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",
        depthTest: false,
      });
      const geo = new T.PlaneGeometry(2, 2);
      const mesh = new T.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      const cam = new T.Camera();
      const size = () => {
        const w = host.current!.clientWidth, h = host.current!.clientHeight;
        gl.setSize(w, h);
        const r = stageRect(w, h);
        uniforms.uRes.value.set(w, h);
        uniforms.uCenter.value.set(w / 2, h - (r.y + r.h * 0.52));
        uniforms.uSize.value = r.stacked ? w * 0.95 : r.h * 0.95;
      };
      size();
      addEventListener("resize", size);
      let raf = 0, last = 0;
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        if (t - last < 125) return; // one breath takes 14 s: 8 steps a second are already below one colour level
        last = t;
        uniforms.uTime.value = t / 1000;
        gl.render(scene, cam);
      };
      raf = requestAnimationFrame(loop);
      stop = () => {
        cancelAnimationFrame(raf);
        removeEventListener("resize", size);
        geo.dispose();
        mat.dispose();
        gl.dispose();
        gl.domElement.remove();
      };
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  return <div ref={host} className="glow" aria-hidden />;
}
