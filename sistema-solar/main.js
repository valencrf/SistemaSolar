// Crear la escena (como un escenario)
const scene = new THREE.Scene();

// Crear la cámara (nuestros ojos)
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);

// Crear el renderizador (lo que dibuja todo)
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Agregar luz
const luz = new THREE.PointLight(0xffffff, 2, 500);
scene.add(luz);

// ===== CREAR EL SOL =====
const sol = new THREE.Mesh(
  new THREE.SphereGeometry(10, 32, 32),
  new THREE.MeshBasicMaterial({ 
    color: 0xfdb813
  })
);
scene.add(sol);

// Brillo del sol
const brilloSol = new THREE.Mesh(
  new THREE.SphereGeometry(12, 32, 32),
  new THREE.MeshBasicMaterial({
    color: 0xfdb813,
    transparent: true,
    opacity: 0.3
  })
);
scene.add(brilloSol);

// ===== CREAR ESTRELLAS =====
const estrellas = [];
for (let i = 0; i < 1000; i++) {
  const x = (Math.random() - 0.5) * 1000;
  const y = (Math.random() - 0.5) * 1000;
  const z = (Math.random() - 0.5) * 1000;
  estrellas.push(x, y, z);
}

const estrellasGeo = new THREE.BufferGeometry();
estrellasGeo.setAttribute("position", new THREE.Float32BufferAttribute(estrellas, 3));

const puntosEstrellas = new THREE.Points(
  estrellasGeo,
  new THREE.PointsMaterial({ color: 0xffffff, size: 1.5 })
);
scene.add(puntosEstrellas);

// ===== DATOS DE LOS PLANETAS =====
const planetas = [
  { nombre: "Mercurio", color: 0x8c7853, tamaño: 2, distancia: 25, velocidad: 0.04 },
  { nombre: "Venus", color: 0xe89b3c, tamaño: 2.8, distancia: 35, velocidad: 0.035 },
  { nombre: "Tierra", color: 0x2e64fe, tamaño: 3, distancia: 48, velocidad: 0.03 },
  { nombre: "Marte", color: 0xcd5c5c, tamaño: 2.5, distancia: 62, velocidad: 0.024 },
  { nombre: "Júpiter", color: 0xdaa520, tamaño: 7, distancia: 90, velocidad: 0.013 },
  { nombre: "Saturno", color: 0xf4a460, tamaño: 6, distancia: 120, velocidad: 0.009 },
  { nombre: "Urano", color: 0x4fd0e7, tamaño: 4.5, distancia: 150, velocidad: 0.007 },
  { nombre: "Neptuno", color: 0x4169e1, tamaño: 4.3, distancia: 180, velocidad: 0.005 },
];

// ===== CREAR PLANETAS =====
let misPlanetas = [];

for (let i = 0; i < planetas.length; i++) {
  const p = planetas[i];
  
  // Crear el planeta
  const planeta = new THREE.Mesh(
    new THREE.SphereGeometry(p.tamaño, 32, 32),
    new THREE.MeshStandardMaterial({ color: p.color })
  );
  scene.add(planeta);
  
  // Guardar info del planeta
  misPlanetas.push({
    mesh: planeta,
    distancia: p.distancia,
    velocidad: p.velocidad,
    angulo: Math.random() * Math.PI * 2
  });

  // Crear órbita (línea circular)
  const puntos = [];
  for (let j = 0; j <= 100; j++) {
    const angulo = (j / 100) * Math.PI * 2;
    puntos.push(new THREE.Vector3(
      Math.cos(angulo) * p.distancia,
      0,
      Math.sin(angulo) * p.distancia
    ));
  }
  const lineaOrbita = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(puntos),
    new THREE.LineBasicMaterial({ color: 0x444444, transparent: true, opacity: 0.3 })
  );
  scene.add(lineaOrbita);
}

// Anillos de Saturno
const anilloSaturno = new THREE.Mesh(
  new THREE.RingGeometry(9, 15, 64),
  new THREE.MeshBasicMaterial({
    color: 0xc9b393,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7
  })
);
anilloSaturno.rotation.x = Math.PI / 2;
misPlanetas[5].mesh.add(anilloSaturno);

// Posicionar cámara
camera.position.set(0, 150, 250);
camera.lookAt(0, 0, 0);

// Variables para mover la cámara
let anguloCamara = 0;

// ===== FUNCIÓN DE ANIMACIÓN =====
let tiempo = 0;

function animar() {
  requestAnimationFrame(animar);

  // Mover la cámara alrededor
  anguloCamara += 0.001;
  camera.position.x = Math.cos(anguloCamara) * 300;
  camera.position.y = 150 + Math.sin(tiempo * 0.0005) * 50;
  camera.position.z = Math.sin(anguloCamara) * 300;
  camera.lookAt(0, 0, 0);

  // Rotar el sol
  sol.rotation.y += 0.002;
  brilloSol.rotation.y -= 0.001;

  // Mover cada planeta
  for (let i = 0; i < misPlanetas.length; i++) {
    const p = misPlanetas[i];
    
    // Actualizar ángulo
    p.angulo += p.velocidad * 0.01;
    
    // Calcular nueva posición
    p.mesh.position.x = Math.cos(p.angulo) * p.distancia;
    p.mesh.position.z = Math.sin(p.angulo) * p.distancia;
    
    // Rotar sobre su propio eje
    p.mesh.rotation.y += 0.01;
  }

  tiempo += 0.1;
  renderer.render(scene, camera);
}

// Iniciar animación
animar();

// Ajustar si cambia el tamaño de ventana
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});