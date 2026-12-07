import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";

// ================================
// Scene
// ================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const editableObjects = [];

// ================================
// 空の画像
// ================================

const textureLoader = new THREE.TextureLoader();

const skyTexture = textureLoader.load("images/Sky.jpg");

const skyGeometry = new THREE.CylinderGeometry(
    200, 200, 200, 64, 1, true
);

const skyMaterial = new THREE.MeshBasicMaterial({
    map: skyTexture,
    side: THREE.BackSide
});

const sky = new THREE.Mesh(skyGeometry, skyMaterial);
sky.position.y = 50;
scene.add(sky);

// ================================
// Camera
// ================================

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(34, 24, 42);
camera.lookAt(0, 0, 0);

// ================================
// Renderer
// ================================

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ================================
// OrbitControls
// ================================

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// ================================
// Light
// ================================

const light = new THREE.PointLight(0xffffff, 300, 100);
light.position.set(5, 8, 5);
scene.add(light);

const ambientLight = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambientLight);

// ================================
// Wheel Class
// ================================

class Wheel extends THREE.Object3D {
    constructor(radius, width, color, x, y, z) {
        super();

        const geometry = new THREE.CylinderGeometry(
            radius, radius, width, 16
        );

        const material = new THREE.MeshPhongMaterial({
            color: color,
            wireframe: true
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.rotation.x = Math.PI / 2;
        this.position.set(x, y, z);
        this.add(this.mesh);
    }

    rotateWheel(speed) {
        this.rotation.z += speed;
    }
}

// ================================
// ToyTrain Class
// ================================

class ToyTrain extends THREE.Group {
    constructor(color) {
        super();

        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(1, 1, 4, 16),
            new THREE.MeshPhongMaterial({
                color: color,
                wireframe: true
            })
        );

        body.rotation.z = Math.PI / 2;
        body.position.set(0, 1, 0);
        this.add(body);

        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(2, 3, 2),
            new THREE.MeshPhongMaterial({
                color: color,
                wireframe: true
            })
        );

        cabin.position.set(2, 2, 0);
        this.add(cabin);

        const chimney = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.3, 1, 16),
            new THREE.MeshPhongMaterial({
                color: color,
                wireframe: true
            })
        );

        chimney.position.set(-1.5, 2.2, 0);
        this.add(chimney);

        this.wheels = [];

        const wheel1 = new Wheel(0.9, 0.3, 0xff0000, 2.0, 1.0, -1.1);
        const wheel2 = new Wheel(0.9, 0.3, 0xff0000, 2.0, 1.0, 1.1);
        const wheel3 = new Wheel(0.55, 0.25, 0xffff00, -1.0, 0.45, -1.1);
        const wheel4 = new Wheel(0.55, 0.25, 0xffff00, 0.2, 0.45, -1.1);
        const wheel5 = new Wheel(0.55, 0.25, 0xffff00, -1.0, 0.45, 1.1);
        const wheel6 = new Wheel(0.55, 0.25, 0xffff00, 0.2, 0.45, 1.1);

        this.add(wheel1, wheel2, wheel3, wheel4, wheel5, wheel6);
        this.wheels.push(wheel1, wheel2, wheel3, wheel4, wheel5, wheel6);

        const customPivot = new THREE.Vector3(2, 0, 0);

        this.children.forEach((child) => {
            child.position.sub(customPivot);
        });
    }

    rotateWheels(speed) {
        this.wheels.forEach((wheel) => {
            wheel.rotateWheel(speed);
        });
    }
}

// ================================
// 円形線路
// ================================

const centerRadius = 9.5;
const railWidth = 1.5;
const railThickness = 0.08;

const RailGroup = new THREE.Group();

const innerRadius = centerRadius - railWidth / 2;
const outerRadius = centerRadius + railWidth / 2;

const railMaterial = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.4,
    metalness: 0.2
});

const innerRail = new THREE.Mesh(
    new THREE.TorusGeometry(innerRadius, railThickness, 12, 100),
    railMaterial
);
innerRail.rotation.x = Math.PI / 2;

const outerRail = new THREE.Mesh(
    new THREE.TorusGeometry(outerRadius, railThickness, 12, 100),
    railMaterial
);
outerRail.rotation.x = Math.PI / 2;

RailGroup.add(innerRail, outerRail);

// ================================
// 枕木
// ================================

const sleeperGeometry = new THREE.BoxGeometry(0.3, 0.2, 2.3);

const sleeperMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b5a2b,
    roughness: 0.9
});

const sleeperTemplate = new THREE.Mesh(
    sleeperGeometry,
    sleeperMaterial
);

const sleepersGroup = new THREE.Group();

for (let i = 0; i < 30; i++) {
    const pivot = new THREE.Group();
    const sleeper = sleeperTemplate.clone();

    sleeper.position.set(0, 0, centerRadius);
    pivot.add(sleeper);

    pivot.rotation.y = i * Math.PI * 2 / 30;
    sleepersGroup.add(pivot);
}

RailGroup.add(sleepersGroup);
scene.add(RailGroup);

// ================================
// 機関車
// ================================

const toytrain = new ToyTrain(0x00ff00);
const orbitGroup = new THREE.Group();

orbitGroup.add(toytrain);
toytrain.position.set(centerRadius, 0, 0);
toytrain.rotation.y = Math.PI / 2;

scene.add(orbitGroup);

// ================================
// Grassland（草原の画像）
// ================================

const grassTexture = textureLoader.load("images/grass1.jpg");

grassTexture.wrapS = THREE.RepeatWrapping;
grassTexture.wrapT = THREE.RepeatWrapping;
grassTexture.repeat.set(8, 8);

const grassGeometry = new THREE.PlaneGeometry(200, 200);

const grassMaterial = new THREE.MeshStandardMaterial({
    map: grassTexture,
    roughness: 1
});

const grassland = new THREE.Mesh(grassGeometry, grassMaterial);
grassland.rotation.x = -Math.PI / 2;
grassland.position.set(0, -0.1, -15);

scene.add(grassland);

// ================================
// River（川）
// ================================

const riverShape = new THREE.Shape();

riverShape.moveTo(-50, 10);
riverShape.bezierCurveTo(-30, 20, -20, 0, -5, 5);
riverShape.bezierCurveTo(10, 10, 20, 25, 35, 15);
riverShape.bezierCurveTo(45, 10, 50, 5, 55, 5);
riverShape.lineTo(55, -3);
riverShape.bezierCurveTo(35, 0, 20, 15, 5, -2);
riverShape.bezierCurveTo(-10, -15, -25, -8, -50, 2);
riverShape.closePath();

const riverGeometry = new THREE.ShapeGeometry(riverShape);

const riverMaterial = new THREE.MeshStandardMaterial({
    color: 0x45b9e8,
    roughness: 0.3,
    side: THREE.DoubleSide
});

const river = new THREE.Mesh(riverGeometry, riverMaterial);
river.rotation.x = -Math.PI / 2;
river.position.y = -0.05;
scene.add(river);

// ================================
// Bridge（橋）
// ================================

const bridge = new THREE.Group();

const deck = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.3, 4.8),
    new THREE.MeshStandardMaterial({
        color: 0x795438,
        roughness: 0.9
    })
);

deck.position.set(0, 0.35, 0);
bridge.add(deck);

const bridgeRailGeometry = new THREE.BoxGeometry(10, 0.35, 0.15);
const bridgeRailMaterial = new THREE.MeshStandardMaterial({
    color: 0x573923
});

const rail1 = new THREE.Mesh(bridgeRailGeometry, bridgeRailMaterial);
rail1.position.set(0, 0.65, -2.25);
bridge.add(rail1);

const rail2 = new THREE.Mesh(bridgeRailGeometry, bridgeRailMaterial);
rail2.position.set(0, 0.65, 2.25);
bridge.add(rail2);

bridge.position.set(6, 0.12, -5.5);
bridge.rotation.y = -Math.PI / 4;
scene.add(bridge);

// ================================
// Hill（丘）
// ================================

const hillMaterial = new THREE.MeshStandardMaterial({
    color: 0x6b9b58,
    roughness: 1
});

function createHill(x, y, z, sx, sy, sz) {
    const hill = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        hillMaterial
    );

    hill.scale.set(sx, sy, sz);
    hill.position.set(x, y, z);

    scene.add(hill);
    hill.userData.editable = true;
    editableObjects.push(hill);

    return hill;
}

createHill(-30, 3, -35, 18, 7, 10);
createHill(5, 2, -42, 15, 6, 12);
createHill(35, 4, -32, 20, 8, 12);

// ================================
// Mountain（山）
// ================================

const mountainMaterial = new THREE.MeshStandardMaterial({
    color: 0x668477,
    roughness: 1
});

function createMountain(x, y, z, radius, height) {
    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(radius, height, 8),
        mountainMaterial
    );

    mountain.position.set(x, y, z);
    scene.add(mountain);

    mountain.userData.editable = true;
    editableObjects.push(mountain);

    return mountain;
}

createMountain(-25, 11, -55, 12, 22);
createMountain(10, 14, -60, 16, 28);

// ================================
// Distant Mountain（遠くの山）
// ================================

const farMountainMaterial = new THREE.MeshStandardMaterial({
    color: 0x9bb9b0,
    roughness: 1
});

function createFarMountain(x, y, z, radius, height) {
    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(radius, height, 8),
        farMountainMaterial
    );

    mountain.position.set(x, y, z);
    scene.add(mountain);

    mountain.userData.editable = true;
    editableObjects.push(mountain);

    return mountain;
}

createFarMountain(-35, 12, -90, 25, 30);
createFarMountain(20, 14, -95, 30, 35);

// ================================
// Tree（木）
// ================================

function createTree(x, z, size) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.6, 3, 8),
        new THREE.MeshStandardMaterial({ color: 0x79502b })
    );

    trunk.position.y = 1.5;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(2, 5, 8),
        new THREE.MeshStandardMaterial({ color: 0x287a38 })
    );

    leaves.position.y = 5;
    tree.add(leaves);

    tree.position.set(x, -1.7, z);
    tree.scale.set(size, size, size);

    scene.add(tree);
    tree.userData.editable = true;
    editableObjects.push(tree);

    return tree;
}

createTree(-18, -18, 1.5);
createTree(-25, 5, 1.2);
createTree(22, -20, 1.5);
createTree(28, 10, 1.3);
createTree(-35, 25, 1.8);
createTree(35, 30, 1.6);

// ================================
// House（家）
// ================================

const house = new THREE.Group();

const houseBody = new THREE.Mesh(
    new THREE.BoxGeometry(5, 3.5, 4),
    new THREE.MeshStandardMaterial({ color: 0xe8dfc9 })
);

houseBody.position.y = 1.75;
house.add(houseBody);

const houseRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.5, 2.5, 4),
    new THREE.MeshStandardMaterial({ color: 0x8b3028 })
);

houseRoof.rotation.y = Math.PI / 4;
houseRoof.position.y = 4.6;
house.add(houseRoof);

// 家を少し手前に移動
house.position.set(1, -1.7, -28);

scene.add(house);

house.userData.editable = true;
editableObjects.push(house);

// ================================
// Railway Station（駅）
// ================================

function createStation(x, z, rotation) {
    const station = new THREE.Group();

    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x999999
    });

    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xf0dfbd
    });

    const roofMaterial = new THREE.MeshStandardMaterial({
        color: 0x65432d
    });

    const woodMaterial = new THREE.MeshStandardMaterial({
        color: 0x79502b
    });

    // Platform
    const platform = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.5, 5),
        platformMaterial
    );

    platform.position.y = 0.25;
    station.add(platform);

    // Station building
    const building = new THREE.Mesh(
        new THREE.BoxGeometry(6, 3, 4),
        wallMaterial
    );

    building.position.set(-3, 2, 0);
    station.add(building);

    // Roof
    const stationRoof = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.4, 5),
        roofMaterial
    );

    stationRoof.position.set(-3, 3.7, 0);
    station.add(stationRoof);

    // Shelter posts
    for (let z = -2; z <= 2; z += 4) {
        const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 3, 0.25),
            woodMaterial
        );

        post.position.set(4, 1.75, z);
        station.add(post);
    }

    // Shelter roof
    const shelterRoof = new THREE.Mesh(
        new THREE.BoxGeometry(5, 0.3, 5),
        roofMaterial
    );

    shelterRoof.position.set(4, 3.3, 0);
    station.add(shelterRoof);

    // Station sign
    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 1, 0.2),
        woodMaterial
    );

    sign.position.set(0, 4.5, -2.2);
    station.add(sign);

    // Bench
    const bench = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.25, 0.7),
        woodMaterial
    );

    bench.position.set(4, 1, 0);
    station.add(bench);

    // 駅全体の高さを少し上げる
    station.position.set(x, -1.2, z);
    station.rotation.y = rotation;

    scene.add(station);

    station.userData.editable = true;
    editableObjects.push(station);

    return station;
}

// 駅の位置
const station = createStation(10, 12, Math.PI / 6);

// ================================
// Road（曲がった道路）
// ================================

function createRoad(points, width) {
    const roadPoints = points.map(
        p => new THREE.Vector3(p[0], -0.015, p[1])
    );

    const curve = new THREE.CatmullRomCurve3(roadPoints);
    const divisions = 80;

    const vertices = [];
    const indices = [];

    for (let i = 0; i <= divisions; i++) {
        const t = i / divisions;
        const point = curve.getPoint(t);
        const tangent = curve.getTangent(t).normalize();

        const side = new THREE.Vector3(
            -tangent.z, 0, tangent.x
        ).normalize();

        const left = point.clone().addScaledVector(side, width / 2);
        const right = point.clone().addScaledVector(side, -width / 2);

        vertices.push(
            left.x, left.y, left.z,
            right.x, right.y, right.z
        );

        if (i < divisions) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;

            indices.push(a, b, c);
            indices.push(b, d, c);
        }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const road = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
            color: 0x80613e,
            side: THREE.DoubleSide,
            roughness: 1
        })
    );

    scene.add(road);
    road.userData.editable = true;
    editableObjects.push(road);

    return road;
}

// 左下から家の近くへ曲がる道路
createRoad([
    [-25, 25],
    [-20, 22],
    [-16, 20],
    [-13, 17],
    [-10, 18],
    [-7, 15],
    [-5, 12],
    [-2, 10]
], 2.8);

// ================================
// Wooden Fence（木の柵）
// ================================

function createFence(x, z, length, rotation) {
    const fence = new THREE.Group();

    const woodMaterial = new THREE.MeshStandardMaterial({
        color: 0x80552f
    });

    const postCount = Math.max(1, Math.floor(length / 3));

    // 柱
    for (let i = 0; i <= postCount; i++) {
        const post = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 1.5, 0.25),
            woodMaterial
        );

        post.position.set(
            -length / 2 + (length / postCount) * i,
            0.75,
            0
        );

        fence.add(post);
    }

    // 横木
    for (let y = 0.5; y <= 1; y += 0.5) {
        const rail = new THREE.Mesh(
            new THREE.BoxGeometry(length, 0.2, 0.2),
            woodMaterial
        );

        rail.position.set(0, y, 0);
        fence.add(rail);
    }

    fence.position.set(x, -0.1, z);
    fence.rotation.y = rotation;

    scene.add(fence);
    fence.userData.editable = true;
    editableObjects.push(fence);

    return fence;
}

// 右下側に柵
createFence(19, 20, 12, 0);
createFence(19, 26, 12, 0);
createFence(25, 20, 8, Math.PI / 2);

// ================================
// Coordinate Grid（座標グリッド）
// ================================

const gridHelper = new THREE.GridHelper(
    140,
    56,
    0x444444,
    0x999999
);

gridHelper.position.set(0, -0.08, -15);

scene.add(gridHelper);

// ================================
// TransformControls（編集機能）
// ================================

const transformControls = new TransformControls(
    camera,
    renderer.domElement
);

scene.add(transformControls.getHelper());

transformControls.addEventListener("dragging-changed", (event) => {
    controls.enabled = !event.value;
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerdown", (event) => {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(editableObjects, true);

    if (hits.length > 0) {
        let selected = hits[0].object;

        while (selected && !editableObjects.includes(selected)) {
            selected = selected.parent;
        }

        if (selected) {
            transformControls.attach(selected);
        }
    } else {
        transformControls.detach();
    }
});

// G：移動　R：回転　S：拡大・縮小
window.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "g") {
        transformControls.setMode("translate");
    }

    if (event.key.toLowerCase() === "r") {
        transformControls.setMode("rotate");
    }

    if (event.key.toLowerCase() === "s") {
        transformControls.setMode("scale");
    }
});

// ================================
// Animation
// ================================

function animate() {
    requestAnimationFrame(animate);

    orbitGroup.rotation.y -= 0.01;
    toytrain.rotateWheels(0.1);

    controls.update();
    renderer.render(scene, camera);
}

animate();

// ================================
// Resize
// ================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});