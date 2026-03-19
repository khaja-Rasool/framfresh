import React, { useEffect } from 'react';

const VideoBackground = ({ src }) => {
    useEffect(() => {
        // Save the old background style
        const oldBackground = document.body.style.background;
        const oldBgColor = document.body.style.backgroundColor;

        // Make body background transparent so the video behind it is visible
        document.body.style.background = 'none';
        document.body.style.backgroundColor = 'transparent';

        // Restore on unmount
        return () => {
            document.body.style.background = oldBackground;
            document.body.style.backgroundColor = oldBgColor;
        };
    }, [src]);

    console.log("VideoBackground mounting for:", src);

    return (
        <video
            autoPlay
            loop
            muted
            playsInline
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                zIndex: -3, // Even further back
                opacity: 1, // Full opacity for testing
                pointerEvents: 'none'
            }}
        >
            <source src={src} type="video/mp4" />
        </video>
    );
};

export default VideoBackground;
