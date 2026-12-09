import { useEffect, useState } from "react";
import "./css/Logo.css";
import logoMp4 from "../assets/videos/logo.mp4"; 

function Logo({ onFinish }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        onFinish();
      }, 500);
    }, 6000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className={`logo-container ${fadeOut ? "fade-out" : ""}`}>
      <video className="logo-video" autoPlay muted>
        <source src={logoMp4} type="video/mp4" />
        Seu navegador não suporta vídeo.
      </video>
    </div>
  );
}

export default Logo;