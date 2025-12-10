import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import '../styles/three-scene.css';

interface ParticleSystem {
  particles: THREE.Points;
  velocities: Float32Array;
  life: Float32Array;
  update: () => void;
}

const ThreeScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particleSystemRef = useRef<ParticleSystem | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050812);
    sceneRef.current = scene;

    // Cámara
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 30;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Crear sistema de partículas
    const particleCount = 3000;
    const geometry = new THREE.BufferGeometry();
    
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const life = new Float32Array(particleCount);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      // Posiciones iniciales en un rango
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

      // Velocidades
      velocities[i * 3] = (Math.random() - 0.5) * 0.5;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

      // Vida de las partículas
      life[i] = Math.random();

      // Colores - gradiente pastel de azul a púrpura suave
      const hue = Math.random() * 0.2 + 0.6; // Entre 0.6 y 0.8 (azul-púrpura)
      const color = new THREE.Color().setHSL(hue, 0.4, 0.7); // Saturación baja (0.4) y luminosidad alta (0.7) para efecto pastel
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Crear una textura circular para las partículas
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(255, 255, 255, 1)';
      ctx.beginPath();
      ctx.arc(32, 32, 32, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 0.7,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
      map: texture,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Sistema de partículas
    const particleSystem: ParticleSystem = {
      particles,
      velocities,
      life,
      update: () => {
        const positions = particles.geometry.attributes.position.array as Float32Array;
        const colors = particles.geometry.attributes.color.array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          // Actualizar posición
          positions[i * 3] += velocities[i * 3];
          positions[i * 3 + 1] += velocities[i * 3 + 1];
          positions[i * 3 + 2] += velocities[i * 3 + 2];

          // Actualizar vida
          life[i] -= 0.005;

          // Reiniciar partículas muertas
          if (life[i] <= 0) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

            velocities[i * 3] = (Math.random() - 0.5) * 0.5;
            velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
            velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

            life[i] = 1;
          }

          // Actualizar opacidad basada en vida
          const alpha = Math.max(0, life[i]);
          colors[i * 3 + 2] = alpha; // Usar el canal azul como indicador de vida para el shader
        }

        particles.geometry.attributes.position.needsUpdate = true;
        particles.geometry.attributes.color.needsUpdate = true;
      },
    };

    particleSystemRef.current = particleSystem;

    // Luz
    const light = new THREE.PointLight(0x6600ff, 1);
    light.position.set(20, 20, 20);
    scene.add(light);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    // Manejar movimiento del mouse
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Manejar redimensionamiento
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Animación
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Rotar escena basado en posición del mouse
      scene.rotation.x = mouseRef.current.y * 0.3;
      scene.rotation.y = mouseRef.current.x * 0.3;

      // Aplicar gravedad leve
      for (let i = 0; i < particleCount; i++) {
        velocities[i * 3 + 1] -= 0.001; // Gravedad
      }

      particleSystem.update();
      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="scene-canvas-container" />;
};

export default ThreeScene;
