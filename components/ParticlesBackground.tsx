import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ParticlesBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Performance optimization
    mountRef.current.appendChild(renderer.domElement);

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 700;
    
    const posArray = new Float32Array(particlesCount * 3);
    
    for(let i = 0; i < particlesCount * 3; i++) {
        // Spread particles widely
        posArray[i] = (Math.random() - 0.5) * 15; 
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    // Material
    const material = new THREE.PointsMaterial({
        size: 0.025,
        color: 0x0066FF, // Royal Blue
        transparent: true,
        opacity: 0.6,
    });
    
    // Mesh
    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);
    
    camera.position.z = 3;

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;

    const animateParticles = (event: MouseEvent) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
    }

    document.addEventListener('mousemove', animateParticles);

    // Animation Loop
    let animationFrameId: number;

    const tick = () => {
        const elapsedTime = Date.now() * 0.00005;
        
        particlesMesh.rotation.y = elapsedTime * 0.5;
        particlesMesh.rotation.x = elapsedTime * 0.2;

        if (mouseX > 0) {
            particlesMesh.rotation.y += mouseX * 0.00005;
            particlesMesh.rotation.x += mouseY * 0.00005;
        }

        renderer.render(scene, camera);
        animationFrameId = window.requestAnimationFrame(tick);
    }

    tick();

    // Handle Resize
    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('mousemove', animateParticles);
        window.cancelAnimationFrame(animationFrameId);
        if (mountRef.current && mountRef.current.contains(renderer.domElement)) {
            mountRef.current.removeChild(renderer.domElement);
        }
        particlesGeometry.dispose();
        material.dispose();
        renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden opacity-60 pointer-events-none" />;
};

export default ParticlesBackground;