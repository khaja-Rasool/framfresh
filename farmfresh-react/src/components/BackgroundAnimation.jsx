import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

function BackgroundAnimation() {
    const canvasRef = useRef(null);
    const [imagesLoaded, setImagesLoaded] = useState(0);
    const location = useLocation();

    // Configuration for different routes
    const routeConfig = {
        '/': { folder: 'fruits/frames', count: 240 },
        '/dashboard': { folder: 'fruits/frames', count: 240 },
        '/admin': { folder: 'fruits/frames', count: 240 },
        '/about': { folder: 'fruits/frames', count: 240 },
        '/orders': { folder: 'vegetable_frames', count: 240 },
        '/cart': { folder: 'lemon_frames', count: 240 },
        '/profile': { folder: 'vegetable_frames', count: 240 }
    };

    const config = routeConfig[location.pathname];
    const showAnimation = !!config;

    const framesRef = useRef([]);
    const currentFrameRef = useRef(0);
    const animationIdRef = useRef(null);
    const lastConfigRef = useRef(null);

    // Effect for preloading frames when config changes
    useEffect(() => {
        if (!showAnimation) return;

        // Reset if folder changed
        if (lastConfigRef.current?.folder !== config.folder) {
            framesRef.current = [];
            setImagesLoaded(0);
            currentFrameRef.current = 0;
            lastConfigRef.current = config;

            const frames = [];
            let loaded = 0;
            for (let i = 1; i <= config.count; i++) {
                const img = new Image();
                const frameNumber = i.toString().padStart(3, '0');
                img.onload = () => {
                    loaded++;
                    if (loaded % 10 === 0 || loaded === config.count) {
                        setImagesLoaded(loaded);
                    }
                };
                img.src = `/${config.folder}/ezgif-frame-${frameNumber}.jpg`;
                frames.push(img);
            }
            framesRef.current = frames;
        }

        const handleResize = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => window.removeEventListener('resize', handleResize);
    }, [showAnimation, config]);

    // Effect to handle body background visibility
    useEffect(() => {
        if (showAnimation) {
            document.body.classList.add('animation-active');
        } else {
            document.body.classList.remove('animation-active');
        }
        return () => document.body.classList.remove('animation-active');
    }, [showAnimation]);

    // Animation Loop
    useEffect(() => {
        if (!showAnimation || !canvasRef.current) {
            cancelAnimationFrame(animationIdRef.current);
            return;
        }

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        const drawFrame = () => {
            if (imagesLoaded < 20) {
                animationIdRef.current = requestAnimationFrame(drawFrame);
                return;
            }

            const frameIdx = currentFrameRef.current;
            const img = framesRef.current[frameIdx];

            if (img && img.complete) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                const canvasRatio = canvas.width / canvas.height;
                const imgRatio = img.width / img.height;
                let drawWidth, drawHeight, drawX, drawY;

                if (canvasRatio > imgRatio) {
                    drawWidth = canvas.width;
                    drawHeight = canvas.width / imgRatio;
                    drawX = 0;
                    drawY = (canvas.height - drawHeight) / 2;
                } else {
                    drawHeight = canvas.height;
                    drawWidth = canvas.height * imgRatio;
                    drawX = (canvas.width - drawWidth) / 2;
                    drawY = 0;
                }

                ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

                // Add dark overlay
                ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            currentFrameRef.current = (frameIdx + 1) % (config?.count || 240);
            animationIdRef.current = requestAnimationFrame(drawFrame);
        };

        animationIdRef.current = requestAnimationFrame(drawFrame);

        return () => cancelAnimationFrame(animationIdRef.current);
    }, [showAnimation, imagesLoaded, config]);

    return (
        <canvas
            ref={canvasRef}
            id="bg-animation"
            style={{
                position: 'fixed',
                top: 0, left: 0,
                width: '100%', height: '100%',
                zIndex: -1,
                pointerEvents: 'none',
                objectFit: 'cover',
                opacity: showAnimation ? 1 : 0,
                transition: 'opacity 1s ease'
            }}
        />
    );
}

export default BackgroundAnimation;
