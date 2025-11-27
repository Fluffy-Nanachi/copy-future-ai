import React, { useRef, useEffect } from "react";
import Video from "../assets/video.mp4";
import Logo from "../assets/logo.png";

function Home() {
  const videoRef = useRef(null);
  const videoSrc = Video;

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = 0.5;
  }, []);

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative h-screen w-screen flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative z-9 flex flex-col text-center items-center text-white px-6">
          <img
            src={Logo}
            alt="logo"
            className="w-60 h-60 mx-auo tdrop-shadow-xl animate-bounce"
          />
          <h1 className="text-7xl font-extrabold drop-shadow-lg font-horizon-like text-glow absolute  mt-50 tracking-wide">
            HANIME
          </h1>
          <p className="text-lg opacity-90 mt-3 max-w-xl mx-auto absolute mt-70">
            Discover premium anime figures, merch, collectibles & more!
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
