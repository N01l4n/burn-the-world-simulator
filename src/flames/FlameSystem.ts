import * as THREE from 'three';
import { FlameConfig, QualityPreset } from '../config/types';

interface FlameParticle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
  kind: 'core' | 'smoke' | 'spark';
}

export class FlameSystem {
  private readonly maxParticles = 340;
  private particles: FlameParticle[] = [];
  private cursor = 0;
  private mesh: THREE.InstancedMesh;
  private light: THREE.PointLight;
  private emitBudget = 1.0;

  private readonly tmpMat = new THREE.Matrix4();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpColor = new THREE.Color();
  private readonly cCore = new THREE.Color();
  private readonly cMid = new THREE.Color();
  private readonly cOuter = new THREE.Color();
  private readonly cSmoke = new THREE.Color();

  constructor(scene: THREE.Scene) {
    const geo = new THREE.IcosahedronGeometry(0.42, 0);
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92 });
    this.mesh = new THREE.InstancedMesh(geo, mat, this.maxParticles);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);

    this.light = new THREE.PointLight('#f97316', 0, 18, 1.5);
    scene.add(this.light);

    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.5,
        baseScale: 1,
        kind: 'core'
      });
      this.tmpMat.makeScale(0, 0, 0);
      this.mesh.setMatrixAt(i, this.tmpMat);
      this.mesh.setColorAt(i, this.tmpColor);
    }
  }

  public setQuality(quality: QualityPreset): void {
    this.emitBudget = quality === 'low' ? 0.38 : quality === 'medium' ? 0.65 : quality === 'high' ? 0.9 : 1.0;
  }

  public emit(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    flame: FlameConfig,
    range: number,
    aoeRadius: number,
    dt: number
  ): void {
    const count = Math.max(2, Math.floor((140 * this.emitBudget) * dt));
    const speed = Math.max(12, range * 2.1);
    const spread = Math.min(0.65, 0.14 + aoeRadius * 0.045);

    for (let i = 0; i < count; i++) {
      const p = this.particles[this.cursor];
      this.cursor = (this.cursor + 1) % this.maxParticles;
      const roll = Math.random();
      p.active = true;
      p.kind = roll < 0.72 ? 'core' : roll < 0.88 ? 'spark' : 'smoke';
      p.pos.copy(origin);
      p.vel.set(
        dir.x * speed + (Math.random() - 0.5) * speed * spread,
        (Math.random() - 0.25) * 3.5 + (p.kind === 'smoke' ? 2.8 : 0.4),
        dir.z * speed + (Math.random() - 0.5) * speed * spread
      );
      p.maxLife = p.kind === 'smoke' ? 0.65 : p.kind === 'spark' ? 0.45 : Math.min(0.62, range / speed);
      p.life = p.maxLife;
      p.baseScale = p.kind === 'spark' ? 0.28 : (0.55 + aoeRadius * 0.14);
    }

    this.light.position.set(origin.x + dir.x * 2.5, origin.y + 1.2, origin.z + dir.z * 2.5);
    this.light.color.set(flame.midColor);
    this.light.intensity = 3.2 + Math.random() * 1.4;
  }

  public update(dt: number, timeSec: number, flame: FlameConfig, isFiring: boolean): void {
    if (!isFiring) {
      this.light.intensity = Math.max(0, this.light.intensity - dt * 18);
    }
    this.cCore.set(flame.coreColor);
    this.cMid.set(flame.midColor);
    this.cOuter.set(flame.outerColor);
    this.cSmoke.set(flame.smokeColor);

    let anyActive = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyActive = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this.tmpMat.makeScale(0, 0, 0);
        this.mesh.setMatrixAt(i, this.tmpMat);
        continue;
      }
      const prog = 1 - p.life / p.maxLife;
      p.pos.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(1 - dt * 2.2);
      p.vel.y += (p.kind === 'smoke' ? 3.2 : 1.6) * dt;

      const s = p.kind === 'spark'
        ? p.baseScale * (1 - prog * 0.8)
        : p.baseScale * (0.45 + prog * 1.35) * (1 - prog * 0.72);
      this.tmpQuat.identity();
      this.tmpScale.set(s, s, s);
      this.tmpMat.compose(p.pos, this.tmpQuat, this.tmpScale);
      this.mesh.setMatrixAt(i, this.tmpMat);

      if (flame.rainbow && p.kind !== 'smoke') {
        this.tmpColor.setHSL((timeSec * 0.7 + prog * 0.6 + i * 0.02) % 1, 0.95, 0.58);
      } else if (p.kind === 'smoke') {
        this.tmpColor.copy(this.cSmoke);
      } else if (p.kind === 'spark') {
        this.tmpColor.copy(this.cCore);
      } else {
        if (prog < 0.45) this.tmpColor.copy(this.cCore).lerp(this.cMid, prog / 0.45);
        else this.tmpColor.copy(this.cMid).lerp(this.cOuter, (prog - 0.45) / 0.55);
      }
      this.mesh.setColorAt(i, this.tmpColor);
    }

    if (anyActive) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }
}
