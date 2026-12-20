import * as THREE from 'three';
import { fbm2D, hash2D } from '../utils/rng.js';
export const GRID_SIZE = 100;
export const CHUNK_SIZE = 10;
export const CHUNKS_PER_AXIS = GRID_SIZE / CHUNK_SIZE;
export const BLOCK_SIZE = 1.6;
export const TOTAL_BLOCKS = GRID_SIZE * GRID_SIZE;
export class WorldManager {
    group = new THREE.Group();
    chunks = [];
    hp = new Float32Array(TOTAL_BLOCKS);
    maxHp = new Float32Array(TOTAL_BLOCKS);
    heightY = new Float32Array(TOTAL_BLOCKS);
    alive = new Uint8Array(TOTAL_BLOCKS);
    burnHeat = new Float32Array(TOTAL_BLOCKS);
    shrinkAnim = new Float32Array(TOTAL_BLOCKS);
    baseColors = [];
    activeBurning = new Set();
    activeShrinking = new Set();
    blockGeo = new THREE.BoxGeometry(BLOCK_SIZE * 0.96, BLOCK_SIZE, BLOCK_SIZE * 0.96);
    blockMat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.08 });
    groundMesh;
    worldConfig;
    destroyedCount = 0;
    // Pooled debris & coin-rain particles
    maxDebris = 280;
    debrisPool = [];
    debrisMesh;
    debrisCursor = 0;
    tmpMat = new THREE.Matrix4();
    tmpPos = new THREE.Vector3();
    tmpQuat = new THREE.Quaternion();
    tmpScale = new THREE.Vector3();
    tmpColor = new THREE.Color();
    burnColor = new THREE.Color('#ff5500');
    constructor(scene) {
        scene.add(this.group);
        // Base ground beneath destructible blocks
        const groundGeo = new THREE.PlaneGeometry(GRID_SIZE * BLOCK_SIZE + 40, GRID_SIZE * BLOCK_SIZE + 40);
        const groundMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.9, metalness: 0.05 });
        this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
        this.groundMesh.rotation.x = -Math.PI / 2;
        this.groundMesh.position.y = -0.05;
        this.groundMesh.receiveShadow = true;
        this.group.add(this.groundMesh);
        // Pooled debris + coin particles
        const dGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
        const dMat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.35 });
        this.debrisMesh = new THREE.InstancedMesh(dGeo, dMat, this.maxDebris);
        this.debrisMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.debrisMesh.frustumCulled = false;
        this.group.add(this.debrisMesh);
        for (let i = 0; i < this.maxDebris; i++) {
            this.debrisPool.push({
                active: false,
                pos: new THREE.Vector3(),
                vel: new THREE.Vector3(),
                rot: new THREE.Euler(),
                scale: 1,
                life: 0,
                maxLife: 1,
                isCoin: false,
                color: new THREE.Color('#ffffff')
            });
            this.tmpMat.makeScale(0, 0, 0);
            this.debrisMesh.setMatrixAt(i, this.tmpMat);
            this.debrisMesh.setColorAt(i, this.tmpColor);
        }
        // Create 10x10 chunked InstancedMeshes (100 blocks each -> fast culling & partial updates)
        for (let cz = 0; cz < CHUNKS_PER_AXIS; cz++) {
            for (let cx = 0; cx < CHUNKS_PER_AXIS; cx++) {
                const mesh = new THREE.InstancedMesh(this.blockGeo, this.blockMat, CHUNK_SIZE * CHUNK_SIZE);
                mesh.castShadow = false;
                mesh.receiveShadow = true;
                mesh.frustumCulled = true;
                const centerX = ((cx * CHUNK_SIZE + CHUNK_SIZE / 2) - GRID_SIZE / 2) * BLOCK_SIZE;
                const centerZ = ((cz * CHUNK_SIZE + CHUNK_SIZE / 2) - GRID_SIZE / 2) * BLOCK_SIZE;
                mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(centerX, 6, centerZ), CHUNK_SIZE * BLOCK_SIZE * 1.1);
                this.group.add(mesh);
                this.chunks.push({ cx, cz, mesh, dirtyMatrix: false, dirtyColor: false });
            }
        }
    }
    setQuality(quality) {
        const castShadows = quality === 'high' || quality === 'ultra';
        for (const c of this.chunks) {
            c.mesh.castShadow = castShadows;
        }
    }
    getDestroyedCount() {
        return this.destroyedCount;
    }
    getDestroyedPercent() {
        return (this.destroyedCount / TOTAL_BLOCKS) * 100;
    }
    gridToWorld(gx, gz) {
        return {
            x: (gx - GRID_SIZE / 2 + 0.5) * BLOCK_SIZE,
            z: (gz - GRID_SIZE / 2 + 0.5) * BLOCK_SIZE
        };
    }
    worldToGrid(wx, wz) {
        return {
            gx: Math.floor(wx / BLOCK_SIZE + GRID_SIZE / 2),
            gz: Math.floor(wz / BLOCK_SIZE + GRID_SIZE / 2)
        };
    }
    getGroundHeightAt(wx, wz) {
        const { gx, gz } = this.worldToGrid(wx, wz);
        if (gx < 0 || gx >= GRID_SIZE || gz < 0 || gz >= GRID_SIZE)
            return 0;
        const idx = gz * GRID_SIZE + gx;
        if (!this.alive[idx])
            return 0;
        return this.heightY[idx] + BLOCK_SIZE;
    }
    loadWorld(config, preDestroyedCount = 0) {
        this.worldConfig = config;
        this.activeBurning.clear();
        this.activeShrinking.clear();
        this.destroyedCount = 0;
        this.baseColors = new Array(TOTAL_BLOCKS);
        this.groundMesh.material.color.set(config.groundColor);
        const palette = config.blockColors.map((hex) => new THREE.Color(hex));
        const seed = config.id * 97 + 13;
        // Reset debris
        for (let i = 0; i < this.maxDebris; i++) {
            this.debrisPool[i].active = false;
            this.tmpMat.makeScale(0, 0, 0);
            this.debrisMesh.setMatrixAt(i, this.tmpMat);
        }
        this.debrisMesh.instanceMatrix.needsUpdate = true;
        const targetPreDestroy = Math.min(TOTAL_BLOCKS - 25, Math.max(0, Math.floor(preDestroyedCount)));
        const half = GRID_SIZE / 2;
        for (let gz = 0; gz < GRID_SIZE; gz++) {
            for (let gx = 0; gx < GRID_SIZE; gx++) {
                const idx = gz * GRID_SIZE + gx;
                const distCenter = Math.hypot(gx - half, gz - half);
                // Flat spawn plaza in the center (radius 4)
                const noise = fbm2D(gx, gz, seed);
                const rawH = distCenter < 4.5 ? 0 : Math.floor(noise * config.heightScale);
                const hY = rawH * (BLOCK_SIZE * 0.55);
                this.heightY[idx] = hY;
                // Determine if already destroyed from saved progress (radial clearing around spawn)
                const isSpawnClear = distCenter < 3.2;
                const radialOrder = distCenter * 100 + hash2D(gx, gz, seed + 5) * 40;
                const preDestroyed = isSpawnClear || (targetPreDestroy > 0 && radialOrder < Math.sqrt(targetPreDestroy / Math.PI) * 100);
                const hpScale = 1 + rawH * 0.22;
                const mHp = config.baseHp * config.resistance * hpScale;
                this.maxHp[idx] = mHp;
                this.hp[idx] = preDestroyed ? 0 : mHp;
                this.alive[idx] = preDestroyed ? 0 : 1;
                this.burnHeat[idx] = 0;
                this.shrinkAnim[idx] = 0;
                if (preDestroyed && !isSpawnClear)
                    this.destroyedCount++;
                const colIdx = Math.floor(hash2D(gx, gz, seed + 31) * palette.length) % palette.length;
                const c = palette[colIdx].clone();
                c.offsetHSL(0, 0, (rawH / Math.max(1, config.heightScale)) * 0.08 - 0.04);
                this.baseColors[idx] = c;
                this.writeInstance(gx, gz, preDestroyed ? 0 : 1, c);
            }
        }
        for (const chunk of this.chunks) {
            chunk.mesh.instanceMatrix.needsUpdate = true;
            if (chunk.mesh.instanceColor)
                chunk.mesh.instanceColor.needsUpdate = true;
            chunk.dirtyMatrix = false;
            chunk.dirtyColor = false;
        }
    }
    getChunkAndLocal(gx, gz) {
        const cx = Math.floor(gx / CHUNK_SIZE);
        const cz = Math.floor(gz / CHUNK_SIZE);
        const lx = gx - cx * CHUNK_SIZE;
        const lz = gz - cz * CHUNK_SIZE;
        return {
            chunk: this.chunks[cz * CHUNKS_PER_AXIS + cx],
            localIdx: lz * CHUNK_SIZE + lx
        };
    }
    writeInstance(gx, gz, scale, color) {
        const idx = gz * GRID_SIZE + gx;
        const { chunk, localIdx } = this.getChunkAndLocal(gx, gz);
        if (scale <= 0.001) {
            this.tmpMat.makeScale(0, 0, 0);
        }
        else {
            const { x, z } = this.gridToWorld(gx, gz);
            const y = this.heightY[idx] + (BLOCK_SIZE * scale) * 0.5;
            this.tmpPos.set(x, y, z);
            this.tmpQuat.identity();
            this.tmpScale.set(scale, scale, scale);
            this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
        }
        chunk.mesh.setMatrixAt(localIdx, this.tmpMat);
        chunk.dirtyMatrix = true;
        if (color) {
            chunk.mesh.setColorAt(localIdx, color);
            chunk.dirtyColor = true;
        }
    }
    applyFlameDamage(origin, dir, range, aoeRadius, damage, critChance, critMult, chainChance, chainCount) {
        const destroyed = [];
        // Compute cone impact center in front of player
        const hitX = origin.x + dir.x * (range * 0.52);
        const hitZ = origin.z + dir.z * (range * 0.52);
        const searchRad = range * 0.55 + aoeRadius;
        const minGx = Math.max(0, Math.floor((hitX - searchRad) / BLOCK_SIZE + GRID_SIZE / 2));
        const maxGx = Math.min(GRID_SIZE - 1, Math.ceil((hitX + searchRad) / BLOCK_SIZE + GRID_SIZE / 2));
        const minGz = Math.max(0, Math.floor((hitZ - searchRad) / BLOCK_SIZE + GRID_SIZE / 2));
        const maxGz = Math.min(GRID_SIZE - 1, Math.ceil((hitZ + searchRad) / BLOCK_SIZE + GRID_SIZE / 2));
        const queue = [];
        for (let gz = minGz; gz <= maxGz; gz++) {
            for (let gx = minGx; gx <= maxGx; gx++) {
                const idx = gz * GRID_SIZE + gx;
                if (!this.alive[idx])
                    continue;
                const { x, z } = this.gridToWorld(gx, gz);
                const dx = x - origin.x;
                const dz = z - origin.z;
                const dist = Math.hypot(dx, dz);
                if (dist > range + aoeRadius)
                    continue;
                // Check cone alignment or immediate proximity
                if (dist > aoeRadius * 0.85) {
                    const dot = (dx * dir.x + dz * dir.z) / Math.max(0.001, dist);
                    if (dot < 0.42)
                        continue;
                }
                queue.push({ gx, gz, dmg: damage });
            }
        }
        for (let q = 0; q < queue.length; q++) {
            const item = queue[q];
            const idx = item.gx + item.gz * GRID_SIZE;
            if (!this.alive[idx])
                continue;
            const isCrit = Math.random() < critChance;
            const finalDmg = item.dmg * (isCrit ? critMult : 1);
            this.hp[idx] -= finalDmg;
            this.burnHeat[idx] = 1.0;
            this.activeBurning.add(idx);
            if (this.hp[idx] <= 0) {
                this.alive[idx] = 0;
                this.destroyedCount++;
                this.shrinkAnim[idx] = 1.0;
                this.activeShrinking.add(idx);
                const { x, z } = this.gridToWorld(item.gx, item.gz);
                const pos = new THREE.Vector3(x, this.heightY[idx] + BLOCK_SIZE * 0.6, z);
                const col = this.baseColors[idx];
                this.spawnDebris(pos, col, isCrit ? 5 : 3, true);
                destroyed.push({
                    worldPos: pos,
                    coinValue: this.worldConfig.coinValue,
                    gemChance: this.worldConfig.gemChance,
                    crit: isCrit,
                    color: col
                });
                // Chain destruction propagation
                if (chainChance > 0 && Math.random() < chainChance && queue.length < 180) {
                    let added = 0;
                    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
                    for (const [ox, oz] of dirs) {
                        if (added >= chainCount)
                            break;
                        const nx = item.gx + ox;
                        const nz = item.gz + oz;
                        if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE && this.alive[nz * GRID_SIZE + nx]) {
                            queue.push({ gx: nx, gz: nz, dmg: damage * 0.85 });
                            added++;
                        }
                    }
                }
            }
        }
        return destroyed;
    }
    applyPassiveAura(center, radius, damage) {
        if (damage <= 0)
            return [];
        return this.applyFlameDamage(center, new THREE.Vector3(0, 0, 1), 0.1, radius, damage, 0.05, 2, 0, 0);
    }
    spawnDebris(pos, color, count, includeCoins = false) {
        for (let i = 0; i < count; i++) {
            const p = this.debrisPool[this.debrisCursor];
            this.debrisCursor = (this.debrisCursor + 1) % this.maxDebris;
            p.active = true;
            p.isCoin = includeCoins && i === 0;
            p.pos.copy(pos);
            p.vel.set((Math.random() - 0.5) * 7.5, 4.5 + Math.random() * 6.5, (Math.random() - 0.5) * 7.5);
            p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
            p.scale = p.isCoin ? 0.85 : (0.65 + Math.random() * 0.65);
            p.maxLife = p.isCoin ? 0.95 : 0.65;
            p.life = p.maxLife;
            p.color.copy(p.isCoin ? this.tmpColor.set('#facc15') : color);
        }
    }
    spawnConfetti(center) {
        const colors = ['#facc15', '#38bdf8', '#f43f5e', '#22c55e', '#c084fc', '#fb923c'];
        for (let i = 0; i < 40; i++) {
            const col = new THREE.Color(colors[i % colors.length]);
            this.spawnDebris(new THREE.Vector3(center.x + (Math.random() - 0.5) * 4, center.y + 3, center.z + (Math.random() - 0.5) * 4), col, 1, false);
        }
    }
    update(dt, playerPos, autoCollectRadius) {
        // 1. Update burning glow blocks
        for (const idx of this.activeBurning) {
            if (!this.alive[idx]) {
                this.activeBurning.delete(idx);
                continue;
            }
            this.burnHeat[idx] = Math.max(0, this.burnHeat[idx] - dt * 1.8);
            const gx = idx % GRID_SIZE;
            const gz = (idx - gx) / GRID_SIZE;
            const dmgRatio = 1 - Math.max(0, this.hp[idx]) / Math.max(1, this.maxHp[idx]);
            const heat = Math.max(this.burnHeat[idx] * 0.7, dmgRatio * 0.65);
            this.tmpColor.copy(this.baseColors[idx]).lerp(this.burnColor, Math.min(0.92, heat));
            const { chunk, localIdx } = this.getChunkAndLocal(gx, gz);
            chunk.mesh.setColorAt(localIdx, this.tmpColor);
            chunk.dirtyColor = true;
            if (this.burnHeat[idx] <= 0.01 && dmgRatio < 0.05) {
                this.activeBurning.delete(idx);
            }
        }
        // 2. Update shrinking destruction animations
        for (const idx of this.activeShrinking) {
            this.shrinkAnim[idx] -= dt * 5.2;
            const gx = idx % GRID_SIZE;
            const gz = (idx - gx) / GRID_SIZE;
            if (this.shrinkAnim[idx] <= 0) {
                this.shrinkAnim[idx] = 0;
                this.activeShrinking.delete(idx);
                this.writeInstance(gx, gz, 0);
            }
            else {
                this.writeInstance(gx, gz, this.shrinkAnim[idx]);
            }
        }
        // Flush dirty chunks only
        for (const chunk of this.chunks) {
            if (chunk.dirtyMatrix) {
                chunk.mesh.instanceMatrix.needsUpdate = true;
                chunk.dirtyMatrix = false;
            }
            if (chunk.dirtyColor && chunk.mesh.instanceColor) {
                chunk.mesh.instanceColor.needsUpdate = true;
                chunk.dirtyColor = false;
            }
        }
        // 3. Update pooled debris & magnetized coins
        let anyDebris = false;
        for (let i = 0; i < this.maxDebris; i++) {
            const p = this.debrisPool[i];
            if (!p.active)
                continue;
            anyDebris = true;
            p.life -= dt;
            if (p.life <= 0) {
                p.active = false;
                this.tmpMat.makeScale(0, 0, 0);
                this.debrisMesh.setMatrixAt(i, this.tmpMat);
                continue;
            }
            p.vel.y -= 18 * dt;
            if (p.isCoin) {
                const dist = p.pos.distanceTo(playerPos);
                if (dist < autoCollectRadius * 2.5) {
                    p.vel.x += (playerPos.x - p.pos.x) * 14 * dt;
                    p.vel.z += (playerPos.z - p.pos.z) * 14 * dt;
                    p.vel.y += (playerPos.y + 1.2 - p.pos.y) * 10 * dt;
                }
            }
            p.pos.addScaledVector(p.vel, dt);
            if (p.pos.y < 0.15) {
                p.pos.y = 0.15;
                p.vel.y *= -0.35;
            }
            p.rot.x += dt * 7;
            p.rot.y += dt * 9;
            const s = p.scale * (p.life / p.maxLife);
            this.tmpQuat.setFromEuler(p.rot);
            this.tmpScale.set(s, p.isCoin ? s * 0.35 : s, s);
            this.tmpMat.compose(p.pos, this.tmpQuat, this.tmpScale);
            this.debrisMesh.setMatrixAt(i, this.tmpMat);
            this.debrisMesh.setColorAt(i, p.color);
        }
        if (anyDebris) {
            this.debrisMesh.instanceMatrix.needsUpdate = true;
            if (this.debrisMesh.instanceColor)
                this.debrisMesh.instanceColor.needsUpdate = true;
        }
    }
}
