import * as THREE from 'three';
import { PETS } from '../config/pets.js';
import { COSMETICS } from '../config/shop.js';
import { BLOCK_SIZE, GRID_SIZE } from '../world/WorldManager.js';
export class PlayerController {
    scene;
    domEl;
    group = new THREE.Group();
    position = new THREE.Vector3(0, 0.5, 0);
    forward = new THREE.Vector3(0, 0, -1);
    nozzleWorldPos = new THREE.Vector3();
    cameraYaw = 0;
    cameraPitch = 0.42;
    cameraDistance = 14;
    velocityY = 0;
    onGround = true;
    walkPhase = 0;
    shakeIntensity = 0;
    bodyMesh;
    visorMesh;
    tankMesh;
    leftLeg;
    rightLeg;
    rightArm;
    nozzleTip;
    // Following 3D pet meshes
    petGroup = new THREE.Group();
    petMeshes = [];
    // Input state
    keys = new Set();
    isFiring = false;
    mobileMove = { x: 0, y: 0 };
    mobileFiring = false;
    draggingCam = false;
    lastPtr = { x: 0, y: 0 };
    constructor(scene, domEl) {
        this.scene = scene;
        this.domEl = domEl;
        this.buildCharacter();
        this.scene.add(this.group);
        this.scene.add(this.petGroup);
        this.bindInputs();
    }
    buildCharacter() {
        const suitMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.45, metalness: 0.15 });
        const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6, metalness: 0.2 });
        const visorMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.45, roughness: 0.2 });
        const tankMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.35, metalness: 0.3 });
        // Torso
        this.bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.62), suitMat);
        this.bodyMesh.position.y = 1.45;
        this.bodyMesh.castShadow = true;
        this.group.add(this.bodyMesh);
        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.75), suitMat);
        head.position.y = 2.42;
        head.castShadow = true;
        this.group.add(head);
        // Glowing Visor
        this.visorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.12), visorMat);
        this.visorMesh.position.set(0, 2.44, -0.37);
        this.group.add(this.visorMesh);
        // Fuel Tank Backpack
        this.tankMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 8), tankMat);
        this.tankMesh.position.set(0, 1.55, 0.44);
        this.tankMesh.castShadow = true;
        this.group.add(this.tankMesh);
        // Legs
        const legGeo = new THREE.BoxGeometry(0.36, 0.85, 0.4);
        this.leftLeg = new THREE.Mesh(legGeo, darkMat);
        this.leftLeg.position.set(-0.24, 0.45, 0);
        this.leftLeg.castShadow = true;
        this.group.add(this.leftLeg);
        this.rightLeg = new THREE.Mesh(legGeo, darkMat);
        this.rightLeg.position.set(0.24, 0.45, 0);
        this.rightLeg.castShadow = true;
        this.group.add(this.rightLeg);
        // Left Arm
        const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.85, 0.32), suitMat);
        leftArm.position.set(-0.66, 1.45, -0.1);
        leftArm.rotation.x = 0.35;
        this.group.add(leftArm);
        // Right Arm + Stylized Arcade Flamethrower
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.65, 1.65, -0.15);
        const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.75, 0.32), suitMat);
        armMesh.position.set(0, -0.18, -0.2);
        armMesh.rotation.x = Math.PI / 2.4;
        this.rightArm.add(armMesh);
        const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 1.15), darkMat);
        gunBody.position.set(0, -0.25, -0.82);
        this.rightArm.add(gunBody);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.38, 8), tankMat);
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(0, -0.25, -1.52);
        this.rightArm.add(nozzle);
        this.nozzleTip = new THREE.Object3D();
        this.nozzleTip.position.set(0, -0.25, -1.8);
        this.rightArm.add(this.nozzleTip);
        this.group.add(this.rightArm);
    }
    applyCosmetic(cosmeticId) {
        const c = COSMETICS.find((x) => x.id === cosmeticId) ?? COSMETICS[0];
        this.bodyMesh.material.color.set(c.suitColor);
        this.visorMesh.material.color.set(c.visorColor);
        this.visorMesh.material.emissive.set(c.visorColor);
        this.tankMesh.material.color.set(c.tankColor);
    }
    syncPets(equippedPets) {
        while (this.petGroup.children.length > 0) {
            const ch = this.petGroup.children[0];
            this.petGroup.remove(ch);
        }
        this.petMeshes = [];
        equippedPets.forEach((op, idx) => {
            const def = PETS.find((p) => p.id === op.petId);
            if (!def)
                return;
            let geo;
            switch (def.shape) {
                case 'sphere':
                    geo = new THREE.SphereGeometry(0.42, 10, 10);
                    break;
                case 'octa':
                    geo = new THREE.OctahedronGeometry(0.48);
                    break;
                case 'cone':
                    geo = new THREE.ConeGeometry(0.42, 0.78, 8);
                    break;
                case 'torus':
                    geo = new THREE.TorusGeometry(0.36, 0.14, 8, 16);
                    break;
                default: geo = new THREE.BoxGeometry(0.68, 0.68, 0.68);
            }
            const mat = new THREE.MeshStandardMaterial({
                color: def.color,
                emissive: op.tier === 'shiny' ? '#fef08a' : def.accent,
                emissiveIntensity: op.tier === 'normal' ? 0.2 : 0.55,
                roughness: 0.3,
                metalness: op.tier === 'shiny' ? 0.65 : 0.2
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.castShadow = true;
            this.petGroup.add(mesh);
            this.petMeshes.push({ mesh, tier: op.tier, idx });
        });
    }
    addShake(amount) {
        this.shakeIntensity = Math.min(0.45, this.shakeIntensity + amount);
    }
    resetPosition() {
        this.position.set(0, 0.6, 0);
        this.velocityY = 0;
        this.onGround = true;
    }
    triggerJump(stats) {
        if (!this.onGround)
            return false;
        this.velocityY = stats.jumpPower;
        this.onGround = false;
        return true;
    }
    bindInputs() {
        window.addEventListener('keydown', (e) => {
            if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName))
                return;
            this.keys.add(e.code);
        });
        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.code);
        });
        window.addEventListener('blur', () => {
            this.keys.clear();
            this.isFiring = false;
            this.draggingCam = false;
        });
        this.domEl.addEventListener('pointerdown', (e) => {
            if (e.button === 0) {
                this.isFiring = true;
            }
            if (e.button === 2 || e.button === 1 || e.pointerType === 'touch') {
                this.draggingCam = true;
                this.lastPtr = { x: e.clientX, y: e.clientY };
            }
        });
        window.addEventListener('pointermove', (e) => {
            if (this.draggingCam || (e.buttons & 2) !== 0 || (this.isFiring && e.pointerType === 'mouse')) {
                const dx = e.movementX || (e.clientX - this.lastPtr.x);
                const dy = e.movementY || (e.clientY - this.lastPtr.y);
                if (this.draggingCam || (e.buttons & 2) !== 0) {
                    this.cameraYaw -= dx * 0.0065;
                    this.cameraPitch = Math.max(0.15, Math.min(1.25, this.cameraPitch + dy * 0.0055));
                }
                else if (this.isFiring && Math.abs(dx) < 80) {
                    this.cameraYaw -= dx * 0.004;
                }
                this.lastPtr = { x: e.clientX, y: e.clientY };
            }
        });
        window.addEventListener('pointerup', (e) => {
            if (e.button === 0)
                this.isFiring = false;
            this.draggingCam = false;
        });
        this.domEl.addEventListener('contextmenu', (e) => e.preventDefault());
        this.domEl.addEventListener('wheel', (e) => {
            this.cameraDistance = Math.max(7, Math.min(34, this.cameraDistance + e.deltaY * 0.012));
        }, { passive: true });
    }
    update(dt, timeSec, stats, world, camera, enableShake, onJump) {
        // Support both ZQSD (AZERTY) and WASD (QWERTY) + Arrow keys
        let moveF = 0;
        let moveR = 0;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp'))
            moveF += 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown'))
            moveF -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight'))
            moveR += 1;
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft'))
            moveR -= 1;
        // Mobile joystick input
        moveR += this.mobileMove.x;
        moveF -= this.mobileMove.y;
        const len = Math.hypot(moveF, moveR);
        const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
        const speed = stats.moveSpeed * (sprinting ? stats.sprintMult : 1);
        const camSin = Math.sin(this.cameraYaw);
        const camCos = Math.cos(this.cameraYaw);
        if (len > 0.05) {
            const nf = moveF / Math.max(1, len);
            const nr = moveR / Math.max(1, len);
            const vx = (-camSin * nf + camCos * nr) * speed;
            const vz = (-camCos * nf - camSin * nr) * speed;
            const bound = (GRID_SIZE * BLOCK_SIZE) * 0.49;
            const nextX = Math.max(-bound, Math.min(bound, this.position.x + vx * dt));
            const nextZ = Math.max(-bound, Math.min(bound, this.position.z + vz * dt));
            const targetGround = world.getGroundHeightAt(nextX, nextZ);
            // Step up low blocks smoothly; collide with high cliffs unless jumping
            if (targetGround <= this.position.y + 1.35) {
                this.position.x = nextX;
                this.position.z = nextZ;
            }
            else {
                const gxOnly = world.getGroundHeightAt(nextX, this.position.z);
                if (gxOnly <= this.position.y + 1.35)
                    this.position.x = nextX;
                const gzOnly = world.getGroundHeightAt(this.position.x, nextZ);
                if (gzOnly <= this.position.y + 1.35)
                    this.position.z = nextZ;
            }
            const targetYaw = Math.atan2(-vx, -vz);
            let diff = targetYaw - this.group.rotation.y;
            while (diff > Math.PI)
                diff -= Math.PI * 2;
            while (diff < -Math.PI)
                diff += Math.PI * 2;
            this.group.rotation.y += diff * Math.min(1, dt * 12);
            this.walkPhase += dt * (sprinting ? 14 : 9.5);
            this.leftLeg.rotation.x = Math.sin(this.walkPhase) * 0.55;
            this.rightLeg.rotation.x = -Math.sin(this.walkPhase) * 0.55;
        }
        else {
            this.leftLeg.rotation.x *= 0.82;
            this.rightLeg.rotation.x *= 0.82;
            if (this.isFiring || this.mobileFiring) {
                // Face camera aim direction while firing
                let diff = this.cameraYaw - this.group.rotation.y;
                while (diff > Math.PI)
                    diff -= Math.PI * 2;
                while (diff < -Math.PI)
                    diff += Math.PI * 2;
                this.group.rotation.y += diff * Math.min(1, dt * 12);
            }
        }
        // Jump & Gravity
        if (this.keys.has('Space') && this.onGround) {
            if (this.triggerJump(stats) && onJump)
                onJump();
        }
        this.velocityY -= 28 * dt;
        this.position.y += this.velocityY * dt;
        const groundY = world.getGroundHeightAt(this.position.x, this.position.z);
        if (this.position.y <= groundY) {
            this.position.y = groundY;
            this.velocityY = 0;
            this.onGround = true;
        }
        this.group.position.copy(this.position);
        this.forward.set(-Math.sin(this.group.rotation.y), 0, -Math.cos(this.group.rotation.y)).normalize();
        this.nozzleTip.getWorldPosition(this.nozzleWorldPos);
        // Update 3D following pets
        for (let i = 0; i < this.petMeshes.length; i++) {
            const pm = this.petMeshes[i];
            const angle = timeSec * 1.35 + (i / Math.max(1, this.petMeshes.length)) * Math.PI * 2;
            const radius = 2.35 + (i % 2) * 0.55;
            const tx = this.position.x + Math.cos(angle) * radius;
            const tz = this.position.z + Math.sin(angle) * radius;
            const ty = this.position.y + 2.3 + Math.sin(timeSec * 3.2 + i * 1.4) * 0.35;
            pm.mesh.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 6));
            pm.mesh.rotation.y += dt * 1.8;
            if (pm.tier === 'rainbow') {
                const mat = pm.mesh.material;
                mat.color.setHSL((timeSec * 0.35 + i * 0.15) % 1, 0.9, 0.58);
            }
        }
        // 3rd person camera with optional subtle shake
        const camX = this.position.x + Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch) * this.cameraDistance;
        const camY = this.position.y + 2.2 + Math.sin(this.cameraPitch) * this.cameraDistance;
        const camZ = this.position.z + Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch) * this.cameraDistance;
        let sx = 0, sy = 0;
        if (enableShake && this.shakeIntensity > 0.005) {
            sx = (Math.random() - 0.5) * this.shakeIntensity;
            sy = (Math.random() - 0.5) * this.shakeIntensity;
        }
        this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.2);
        camera.position.lerp(new THREE.Vector3(camX + sx, camY + sy, camZ), Math.min(1, dt * 12));
        camera.lookAt(this.position.x, this.position.y + 1.8, this.position.z);
    }
}
