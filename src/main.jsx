import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function useCamera(videoRef) {
  const [error, setError] = useState('');
  useEffect(() => {
    let stream;
    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera is not available. Use HTTPS or localhost.');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      } catch (e) { setError(e.message || 'Camera permission was denied.'); }
    }
    start();
    return () => stream?.getTracks().forEach(t => t.stop());
  }, [videoRef]);
  return error;
}

function useLightDetection(videoRef) {
  const [level, setLevel] = useState('Detecting');
  const [brightness, setBrightness] = useState(50);
  const canvas = useRef(document.createElement('canvas'));
  useEffect(() => {
    const timer = setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !video.videoWidth) return;
      const c = canvas.current, ctx = c.getContext('2d', { willReadFrequently: true });
      c.width = 64; c.height = 64; ctx.drawImage(video, 0, 0, 64, 64);
      const data = ctx.getImageData(0, 0, 64, 64).data;
      let total = 0;
      for (let i = 0; i < data.length; i += 4) total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      const value = Math.round(total / (data.length / 4));
      setBrightness(value);
      setLevel(value < 35 ? 'Dark' : value < 85 ? 'Normal' : 'Bright');
    }, 1000);
    return () => clearInterval(timer);
  }, [videoRef]);
  return { level, brightness };
}

function App() {
  const videoRef = useRef(null);
  const error = useCamera(videoRef);
  const { level, brightness: detected } = useLightDetection(videoRef);
  const [auto, setAuto] = useState(true);
  const [manual, setManual] = useState(70);
  const [mirror, setMirror] = useState(true);
  const [warm, setWarm] = useState(false);

  const autoBrightness = detected < 35 ? 100 : detected < 85 ? 55 : 0;
  const ring = auto ? autoBrightness : manual;

  useEffect(() => {
    const theme = document.querySelector('meta[name="theme-color"]');
    if (theme) theme.setAttribute('content', '#050505');
  }, []);

  return <main className="app">
    <video ref={videoRef} className={mirror ? 'camera mirror' : 'camera'} autoPlay playsInline muted />
    <div className="ring" style={{ opacity: ring / 100, filter: warm ? 'sepia(.35)' : 'none' }} aria-hidden="true" />
    <header className="topbar">
      <div><strong>Smart Mirror</strong><span>Live camera mirror</span></div>
      <div className={'status ' + level.toLowerCase()}>{level === 'Dark' ? '🌙' : level === 'Bright' ? '☀️' : '💡'} {level}</div>
    </header>
    {error && <div className="permission"><h2>Camera access needed</h2><p>{error}</p><small>Allow camera permission in your browser, then reload.</small></div>}
    <section className="panel">
      <div className="row"><button className={auto ? 'active' : ''} onClick={() => setAuto(v => !v)}>Auto Light {auto ? 'ON' : 'OFF'}</button><button onClick={() => setMirror(v => !v)}>Mirror {mirror ? 'ON' : 'OFF'}</button><button onClick={() => setWarm(v => !v)}>{warm ? 'Warm' : 'Natural'}</button></div>
      {!auto && <label className="slider">Manual brightness <input type="range" min="0" max="100" value={manual} onChange={e => setManual(+e.target.value)} /><b>{manual}%</b></label>}
      <div className="meter"><span>Detected light</span><div><i style={{ width: Math.min(detected, 100) + '%' }} /></div><b>{detected}%</b></div>
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
