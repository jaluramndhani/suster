import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getBalance, processTransaction } from './api';
import { ASSETS, LUCKY_BAR_PASSIVE, LUCKY_BAR_ACTIVE } from './constants/assets';
import {
  SYMBOLS, MULTIPLIERS, GRID_COLS, GRID_ROWS, TOTAL_CELLS,
  MIN_BET, MAX_BET, BET_STEP, MIN_WIN_COUNT, WIN_RATE,
  getRandomSymbol
} from './constants/symbols';
import { LUCKY_BAR_POSITIONS_PASSIVE, LUCKY_BAR_POSITIONS_ACTIVE } from './constants/luckyBarLayout';

import spinSoundFile from './assets/sounds/wheel-spin-click-slow-down-101152.mp3';
import coinDropSound from './assets/sounds/coin-drop-on-concrete-103555.mp3';
import winSoundFile from './assets/sounds/win sound.mp3';
import collectSoundFile from './assets/sounds/collect.mp3';
import youWinSfx from './assets/sounds/you-win-sfx-442128.mp3';
import bgMusicFile from './assets/sounds/backsound.mp3';
import bonusBgMusicFile from './assets/bonus-mode/bonus mode.mp3';

const CASCADE_MULTIPLIERS = [1, 2, 4, 6, 8, 9, 10];

export default function App() {
  const [scale, setScale] = useState(1);
  const [isLandscape, setIsLandscape] = useState(false);
  const [grid, setGrid] = useState(() => Array.from({ length: TOTAL_CELLS }, () => getRandomSymbol()));
  const [isSpinning, setIsSpinning] = useState(false);
  const [stoppedCols, setStoppedCols] = useState(GRID_COLS);
  const [landedCols, setLandedCols] = useState(new Set());
  const [winAmount, setWinAmount] = useState(0);
  const [accumulatedWin, setAccumulatedWin] = useState(0);
  const [coins, setCoins] = useState(0);
  const [poin, setPoin] = useState(50);
  const [displayPoin, setDisplayPoin] = useState(50);
  const [bet, setBet] = useState(10);
  const [powerBar, setPowerBar] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const lockedPower = useRef(0);
  const autoSpinPowerRef = useRef(0);
  const freeSpinStarted = useRef(false);
  const [freeSpinPaused, setFreeSpinPaused] = useState(false);
  const [revealedRows, setRevealedRows] = useState(5);
  const [revealedColCount, setRevealedColCount] = useState(0);
  const [finalGridResult, setFinalGridResult] = useState(null);
  const [username, setUsername] = useState(null);
  const [debugMsg, setDebugMsg] = useState("Initializing...");
  const [winningCells, setWinningCells] = useState([]);
  const [cascadeStep, setCascadeStep] = useState(0);
  const [winStage, setWinStage] = useState('idle');
  const [lightningKey, setLightningKey] = useState(0);
  const [showLightning, setShowLightning] = useState(false);
  const [displayCoins, setDisplayCoins] = useState(0);
  const [displayWin, setDisplayWin] = useState(0);
  const [displayMultiplier, setDisplayMultiplier] = useState(0);
  const [showWinValues, setShowWinValues] = useState(false);
  const [flyingCoins, setFlyingCoins] = useState([]);
  const [gridCoins, setGridCoins] = useState([]);
  const [showCoinBurst, setShowCoinBurst] = useState(false);
  const [multiplierPopUp, setMultiplierPopUp] = useState(false);
  const [multiplierFlyingDown, setMultiplierFlyingDown] = useState(false);
  const [multiplierFadingIn, setMultiplierFadingIn] = useState(false);
  const [isMultiplying, setIsMultiplying] = useState(false);
  const [baseWin, setBaseWin] = useState(0);
  const [autoSpinCount, setAutoSpinCount] = useState(0);
  const [autoSpinActive, setAutoSpinActive] = useState(false);
  const [winAnimationPlaying, setWinAnimationPlaying] = useState(false);
  const [isBonusMode, setIsBonusMode] = useState(false);
  const [freeSpinsRemaining, setFreeSpinsRemaining] = useState(0);
  const [flyingGridMultipliers, setFlyingGridMultipliers] = useState([]);
  const [multiplierReceiving, setMultiplierReceiving] = useState(false);
  const [collectedMultiplierCells, setCollectedMultiplierCells] = useState([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(1);
  const [showTransition, setShowTransition] = useState(false);
  const [transitionStage, setTransitionStage] = useState('idle');
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animationFrameRef = useRef();
  const startTimeRef = useRef(0);
  const symbolImagesRef = useRef([]);

  const spinSound = useRef(null);
  const reelStopSound = useRef(null);
  const winSound = useRef(null);
  const coinCollectSound = useRef(null);
  const multiplierSound = useRef(null);
  const cashInSound = useRef(null);
  const symbolFlipSounds = useRef([]);
  const youWinSound = useRef(null);
  const bgMusic = useRef(null);
  const bonusBgMusic = useRef(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const hasUnlockedSounds = useRef(false);
  const chargeInterval = useRef(null);
  const drainInterval = useRef(null);
  const landedCleanupTimers = useRef([]);
  const hapticCtx = useRef(null);

  const triggerHaptic = useCallback((intensity = 'light') => {
    const patterns = { light: [15], medium: [30, 10, 30], heavy: [50, 20, 50, 20, 80] };
    const durations = { light: 0.025, medium: 0.045, heavy: 0.08 };
    const gains = { light: 0.5, medium: 0.8, heavy: 1.0 };
    const freqs = { light: 60, medium: 40, heavy: 20 };
    try { if (navigator.vibrate) navigator.vibrate(patterns[intensity] || patterns.light); } catch(e) {}
    try {
      if (!hapticCtx.current) hapticCtx.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 44100 });
      const ctx = hapticCtx.current;
      if (ctx.state === 'suspended') ctx.resume();
      const dur = durations[intensity] || 0.03, freq = freqs[intensity] || 40, vol = gains[intensity] || 0.5;
      const osc1 = ctx.createOscillator(), g1 = ctx.createGain();
      osc1.type = 'sine'; osc1.frequency.setValueAtTime(freq, ctx.currentTime); osc1.frequency.exponentialRampToValueAtTime(freq * 0.5, ctx.currentTime + dur);
      g1.gain.setValueAtTime(vol, ctx.currentTime); g1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc1.connect(g1); g1.connect(ctx.destination); osc1.start(ctx.currentTime); osc1.stop(ctx.currentTime + dur);
      const osc2 = ctx.createOscillator(), g2 = ctx.createGain();
      osc2.type = 'square'; osc2.frequency.value = 150;
      g2.gain.setValueAtTime(vol * 0.3, ctx.currentTime); g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.008);
      osc2.connect(g2); g2.connect(ctx.destination); osc2.start(ctx.currentTime); osc2.stop(ctx.currentTime + 0.01);
    } catch(e) {}
  }, []);

  // ==================== INIT ====================
  const fetchUserBalance = (user) => {
    setDebugMsg(`Fetching balance for ${user}...`);
    getBalance(user).then(data => {
      if (data) {
        setPoin(data.points); setDisplayPoin(data.points);
        if (data.tickets !== undefined) { setCoins(data.tickets); setDisplayCoins(data.tickets); }
        else { setCoins(10000); setDisplayCoins(10000); }
        setDebugMsg(`Balance loaded: ${data.points}`);
      } else setDebugMsg(`Failed to load balance for ${user}`);
    });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const user = params.get('username');
    if (user) { setUsername(user); fetchUserBalance(user); }
    else { setDebugMsg("No username"); setPoin(1000); setDisplayPoin(1000); setCoins(10000); setDisplayCoins(10000); }
  }, []);

  useEffect(() => {
    spinSound.current = new Audio(spinSoundFile);
    reelStopSound.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
    winSound.current = new Audio(winSoundFile);
    coinCollectSound.current = new Audio(coinDropSound);
    multiplierSound.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3');
    cashInSound.current = new Audio(coinDropSound);
    symbolFlipSounds.current = Array.from({ length: 3 }, () => { const a = new Audio(collectSoundFile); a.volume = 0.3; return a; });
    youWinSound.current = new Audio(youWinSfx); youWinSound.current.volume = 0.6;
    if (bgMusic.current) { bgMusic.current.pause(); bgMusic.current = null; }
    bgMusic.current = new Audio(bgMusicFile); bgMusic.current.volume = 0.3; bgMusic.current.loop = true;
    bonusBgMusic.current = new Audio(bonusBgMusicFile); bonusBgMusic.current.volume = 0.3; bonusBgMusic.current.loop = true;
    spinSound.current.volume = 0.4; reelStopSound.current.volume = 0.3; winSound.current.volume = 0.5;
    coinCollectSound.current.volume = 0.7; multiplierSound.current.volume = 0.5; cashInSound.current.volume = 0.4;
    [spinSound, reelStopSound, winSound, coinCollectSound, multiplierSound, cashInSound, youWinSound, bgMusic, bonusBgMusic].forEach(s => { if (s.current) s.current.load(); });
    symbolFlipSounds.current.forEach(a => a.load());
    return () => { [spinSound, reelStopSound, winSound, coinCollectSound, multiplierSound, cashInSound, youWinSound, bgMusic, bonusBgMusic].forEach(s => { if (s.current) { s.current.pause(); s.current = null; } }); };
  }, []);

  // ==================== AUDIO HELPERS ====================
  const playSound = (audioRef) => { if (audioRef?.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; audioRef.current.play().catch(() => {}); } };
  const playWinSoundWithDucking = (audioRef) => {
    if (!audioRef?.current) return;
    const activeBg = bonusBgMusic.current && !bonusBgMusic.current.paused ? bonusBgMusic.current : bgMusic.current;
    const origVol = activeBg?.volume || 0.3;
    if (activeBg && activeBg.volume > 0.06) activeBg.volume = 0.06;
    audioRef.current.pause(); audioRef.current.currentTime = 0; audioRef.current.play().catch(() => {});
    const startFadeIn = () => {
      const dur = audioRef.current.duration * 1000; const fadeStart = Math.max(0, dur - 2000);
      setTimeout(() => { if (!activeBg) return; let step = 0; const interval = setInterval(() => { step++; activeBg.volume = Math.min(0.06 + ((origVol - 0.06) / 20) * step, origVol); if (step >= 20) { clearInterval(interval); activeBg.volume = origVol; } }, 100); }, fadeStart);
    };
    if (audioRef.current.duration && !isNaN(audioRef.current.duration)) startFadeIn(); else audioRef.current.onloadedmetadata = startFadeIn;
    audioRef.current.onended = null;
  };
  const playSymbolFlipSound = (index) => { const audio = symbolFlipSounds.current[index % symbolFlipSounds.current.length]; if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); } };
  const toggleMusic = () => {
    const target = isBonusMode ? bonusBgMusic.current : bgMusic.current;
    const other = isBonusMode ? bgMusic.current : bonusBgMusic.current;
    if (!target) return;
    if (isMusicPlaying) { target.pause(); if (other) other.pause(); setIsMusicPlaying(false); }
    else { if (other) other.pause(); target.play().catch(() => {}); setIsMusicPlaying(true); }
  };
  const startMusicOnInteraction = () => { const target = isBonusMode ? bonusBgMusic.current : bgMusic.current; if (target && !isMusicPlaying) { target.play().catch(() => {}); setIsMusicPlaying(true); } };
  const unlockAllSounds = () => {
    [reelStopSound, winSound, coinCollectSound, multiplierSound, cashInSound].forEach(s => {
      if (s.current) { const vol = s.current.volume; s.current.volume = 0; s.current.play().then(() => { s.current.pause(); s.current.currentTime = 0; s.current.volume = vol; }).catch(() => { s.current.volume = vol; }); }
    });
  };

  // ==================== TRANSITION ====================
  useEffect(() => { symbolImagesRef.current = SYMBOLS.map(sym => { const img = new Image(); img.src = sym.src; return img; }); }, []);
  const generateParticles = () => {
    const w = window.innerWidth, h = window.innerHeight, symCount = SYMBOLS.length;
    const count = 30, cellW = w / 6, cellH = h / 5, size = Math.max(cellW, cellH) * 1.3, particles = [];
    for (let i = 0; i < count; i++) {
      const col = i % 6, row = Math.floor(i / 6);
      const targetX = col * cellW + cellW / 2 - size / 2 + (Math.random() * 20 - 10);
      const targetY = row * cellH + cellH / 2 - size / 2 + (Math.random() * 20 - 10);
      const isLeft = Math.random() > 0.5;
      particles.push({ targetX, targetY, startX: isLeft ? -size - Math.random() * w * 0.5 : w + Math.random() * w * 0.5, startY: targetY + (Math.random() * h * 0.3 - h * 0.15), size, rotation: Math.random() * 30 - 15, delay: Math.random() * 500, duration: 1500, symbolIndex: Math.floor(Math.random() * symCount) });
    }
    particlesRef.current = particles;
  };
  useEffect(() => {
    if (!showTransition || !canvasRef.current) return;
    const canvas = canvasRef.current, ctx = canvas.getContext('2d', { alpha: true });
    const handleResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    handleResize(); window.addEventListener('resize', handleResize);
    startTimeRef.current = performance.now();
    const easeOutCubic = x => 1 - Math.pow(1 - x, 3), easeInQuad = x => x * x, imgs = symbolImagesRef.current;
    const animate = (timestamp) => {
      const elapsed = timestamp - startTimeRef.current; ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particlesRef.current) {
        let x, y, sc, rotation, opacity;
        if (transitionStage === 'enter') { const pElapsed = elapsed - p.delay; if (pElapsed < 0) continue; let progress = Math.min(pElapsed / p.duration, 1); progress = easeOutCubic(progress); x = p.startX + (p.targetX - p.startX) * progress; y = p.startY + (p.targetY - p.startY) * progress; sc = 0.5 + 0.5 * progress; rotation = p.rotation * progress; opacity = 1; }
        else if (transitionStage === 'drop') { let progress = Math.min(elapsed / 1200, 1); progress = easeInQuad(progress); x = p.targetX; y = p.targetY + window.innerHeight * 1.5 * progress; sc = 1; rotation = p.rotation + 60 * progress; opacity = 1 - progress; } else continue;
        const img = imgs[p.symbolIndex]; if (!img || !img.complete) continue;
        ctx.save(); ctx.translate(x + p.size / 2, y + p.size / 2); ctx.rotate(rotation * Math.PI / 180); ctx.scale(sc, sc); ctx.globalAlpha = opacity; ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size); ctx.restore();
      }
      if (showTransition) animationFrameRef.current = requestAnimationFrame(animate);
    };
    animationFrameRef.current = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(animationFrameRef.current); window.removeEventListener('resize', handleResize); };
  }, [showTransition, transitionStage]);

  // ==================== BONUS MODE ====================
  const toggleBonusMode = () => {
    if (showTransition) return;
    generateParticles(); setShowTransition(true); setTransitionStage('enter');
    setTimeout(() => {
      const newMode = !isBonusMode; setIsBonusMode(newMode);
      if (newMode) { setFreeSpinsRemaining(15); freeSpinStarted.current = false; setFreeSpinPaused(false); } else { setFreeSpinsRemaining(0); setFreeSpinPaused(false); }
      bgMusic.current?.pause(); bonusBgMusic.current?.pause();
      if (isMusicPlaying) { if (newMode) { if (bonusBgMusic.current) { bonusBgMusic.current.currentTime = 0; bonusBgMusic.current.play().catch(() => {}); } } else { bgMusic.current?.play().catch(() => {}); } }
      setTransitionStage('drop'); startTimeRef.current = performance.now();
      setTimeout(() => { setShowTransition(false); setTransitionStage('idle'); }, 1200);
    }, 2000);
  };

  // ==================== CASCADE ====================
  const handleCascade = (currentGrid, winningIndices, currentStep = 0, currentAccumulatedWin = 0) => {
    const remainingCounts = {};
    currentGrid.forEach((sym, idx) => { if (!winningIndices.includes(idx) && !sym.isMultiplier) { remainingCounts[sym.id] = (remainingCounts[sym.id] || 0) + 1; } });
    let bestSymId = null, maxCount = 0;
    Object.entries(remainingCounts).forEach(([id, count]) => { if (count > maxCount) { maxCount = count; bestSymId = id; } });
    const isLucky = Math.random() < 0.3;
    let targetSymbolDef = null;
    if (isLucky && bestSymId) targetSymbolDef = SYMBOLS.find(s => s.id === bestSymId);
    else if (isLucky && maxCount === 0) targetSymbolDef = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    let newGrid = [...currentGrid];
    for (let col = 0; col < GRID_COLS; col++) {
      let keptCells = [], winCount = 0;
      for (let row = 0; row < GRID_ROWS; row++) { const idx = row * GRID_COLS + col; if (!winningIndices.includes(idx)) keptCells.push({ ...newGrid[idx], originalRow: row }); else winCount++; }
      const newSymbols = [];
      for (let i = 0; i < winCount; i++) { let sym; if (targetSymbolDef && Math.random() < 0.8) sym = { ...targetSymbolDef, instanceId: Math.random(), isMultiplier: false }; else sym = getRandomSymbol(); newSymbols.push({ ...sym, isNew: true }); }
      const finalCol = [...newSymbols, ...keptCells];
      for (let row = 0; row < GRID_ROWS; row++) { const sym = finalCol[row]; const dropRows = sym.isNew ? winCount : row - sym.originalRow; const { originalRow, isNew, ...clean } = sym; newGrid[row * GRID_COLS + col] = { ...clean, dropRows }; }
    }
    setGrid(newGrid); setWinningCells([]); setCollectedMultiplierCells([]); setWinStage('idle');
    setTimeout(() => finishSpin(newGrid, true, currentStep, currentAccumulatedWin), isBonusMode ? 400 : 800);
  };

  // ==================== ANIMATED COUNTERS ====================
  useEffect(() => { if (displayCoins !== coins) { const diff = coins - displayCoins; const step = diff > 0 ? Math.max(1, Math.ceil(diff / 10)) : Math.min(-1, Math.floor(diff / 10)); if (Math.abs(diff) < 5) setDisplayCoins(coins); else { const t = setTimeout(() => setDisplayCoins(p => p + step), 16); return () => clearTimeout(t); } } }, [coins, displayCoins]);
  useEffect(() => { if (displayPoin !== poin) { const diff = poin - displayPoin; const step = diff > 0 ? Math.max(1, Math.ceil(diff / 10)) : Math.min(-1, Math.floor(diff / 10)); if (Math.abs(diff) < 5) setDisplayPoin(poin); else { const t = setTimeout(() => setDisplayPoin(p => p + step), 16); return () => clearTimeout(t); } } }, [poin, displayPoin]);
  useEffect(() => { if (displayWin !== winAmount) { const diff = winAmount - displayWin; const step = diff > 0 ? Math.max(1, Math.ceil(diff / 10)) : Math.min(-1, Math.floor(diff / 10)); if (Math.abs(diff) < 5) setDisplayWin(winAmount); else { const t = setTimeout(() => setDisplayWin(p => p + step), 16); return () => clearTimeout(t); } } }, [winAmount, displayWin]);

  // ==================== RESPONSIVE ====================
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      const landscape = w > h;
      setIsLandscape(landscape);
      if (landscape) setScale(Math.min(w / 1336, h / 753));
      else setScale(Math.min(w / 751.5, h / 1335.5));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ==================== AUTO SPIN ====================
  const autoSpinRef = useRef(null);
  const freeSpinAutoRef = useRef(null);
  useEffect(() => {
    if (autoSpinActive && !isSpinning && !winAnimationPlaying && freeSpinsRemaining === 0) {
      if (autoSpinCount > 0) {
        autoSpinRef.current = setTimeout(() => { executeSpin(autoSpinPowerRef.current); }, 500);
      } else {
        const spins = Math.floor(bet / 10), cost = spins * 10;
        if (spins === 1 && coins >= cost) {
          setCoins(p => p - cost);
          if (username) processTransaction(username, 'bet', cost, `bet-${Date.now()}`).then(res => { if (res?.success) window.parent.postMessage({ type: 'BALANCE_UPDATE' }, '*'); });
          setAutoSpinCount(spins);
        } else {
          setAutoSpinActive(false); drainPowerBar(); autoSpinPowerRef.current = 0;
        }
      }
    }
    if (!isSpinning && !winAnimationPlaying && !autoSpinActive && autoSpinCount <= 0 && freeSpinsRemaining === 0 && autoSpinPowerRef.current > 0) {
      drainPowerBar(); autoSpinPowerRef.current = 0;
    }
    return () => { if (autoSpinRef.current) clearTimeout(autoSpinRef.current); };
  }, [autoSpinActive, autoSpinCount, isSpinning, winAnimationPlaying, freeSpinsRemaining]);
  useEffect(() => {
    if (freeSpinStarted.current && !freeSpinPaused && freeSpinsRemaining > 0 && !isSpinning && !winAnimationPlaying && !autoSpinActive) freeSpinAutoRef.current = setTimeout(() => executeSpin(autoSpinPowerRef.current), 300);
    return () => { if (freeSpinAutoRef.current) clearTimeout(freeSpinAutoRef.current); };
  }, [freeSpinsRemaining, isSpinning, winAnimationPlaying, autoSpinActive, freeSpinPaused]);

  // ==================== SPIN LOGIC ====================
  const startCharging = (e) => {
    if (e.cancelable && e.type === 'touchstart') e.preventDefault();
    if (isSpinning || autoSpinActive) return;
    if (freeSpinsRemaining === 0 && autoSpinCount <= 0 && coins < (Math.floor(bet / 10) * 10)) return;
    if (!hasUnlockedSounds.current) { unlockAllSounds(); hasUnlockedSounds.current = true; }
    if (chargeInterval.current) clearInterval(chargeInterval.current);
    if (drainInterval.current) clearInterval(drainInterval.current);
    setIsCharging(true); setPowerBar(1);
    triggerHaptic('light');
    chargeInterval.current = setInterval(() => { setPowerBar(prev => {
      const next = prev >= 15 ? 15 : prev + 1;
      triggerHaptic(next >= 15 ? 'heavy' : next >= 8 ? 'medium' : 'light');
      return next;
    }); }, 100);
  };
  const stopCharging = (e) => {
    if (!isCharging) return;
    setIsCharging(false);
    if (chargeInterval.current) clearInterval(chargeInterval.current);
    setPowerBar(current => { lockedPower.current = current; return current; });
    setTimeout(() => handleSpin(lockedPower.current), 0);
  };
  const drainPowerBar = () => {
    if (drainInterval.current) clearInterval(drainInterval.current);
    drainInterval.current = setInterval(() => { setPowerBar(prev => { if (prev <= 0) { clearInterval(drainInterval.current); return 0; } return prev - 1; }); }, 80);
  };
  const handleSpin = (powerLevel = 0) => {
    if (!hasUnlockedSounds.current) { unlockAllSounds(); hasUnlockedSounds.current = true; }
    if (isSpinning || autoSpinActive) return;
    startMusicOnInteraction();
    if (freeSpinsRemaining > 0) { if (autoSpinPowerRef.current === 0) autoSpinPowerRef.current = powerLevel; freeSpinStarted.current = true; executeSpin(autoSpinPowerRef.current || powerLevel); return; }
    if (autoSpinCount > 0) { autoSpinPowerRef.current = powerLevel; executeSpin(powerLevel); return; }
    const spins = Math.floor(bet / 10), cost = spins * 10;
    if (coins < cost) return;
    setCoins(p => p - cost);
    if (username) processTransaction(username, 'bet', cost, `bet-${Date.now()}`).then(res => { if (res?.success) window.parent.postMessage({ type: 'BALANCE_UPDATE' }, '*'); });
    autoSpinPowerRef.current = powerLevel; setAutoSpinCount(spins); executeSpin(powerLevel);
  };
  const executeSpin = (powerLevel = 0) => {
    if (isSpinning) return;
    if (freeSpinsRemaining > 0) setFreeSpinsRemaining(p => p - 1); else setAutoSpinCount(p => Math.max(0, p - 1));
    playSound(spinSound); setIsSpinning(true);
    setWinAmount(0); setDisplayWin(0); setWinningCells([]); setWinStage('idle'); setShowWinValues(false); setGridCoins([]); setShowCoinBurst(false);
    setMultiplierPopUp(false); setMultiplierFlyingDown(false); setMultiplierFadingIn(false); setCascadeStep(0);
    setIsMultiplying(false); setBaseWin(0); setDisplayMultiplier(0); setWinAnimationPlaying(false); setCollectedMultiplierCells([]);
    setRevealedRows(0); setRevealedColCount(0);
    const usedLuck = powerLevel > 0 ? powerLevel : Math.floor(Math.random() * 12) + 3;
    if (powerLevel === 0) setPowerBar(usedLuck);
    let finalGrid = Array.from({ length: TOTAL_CELLS }, () => getRandomSymbol());
    if (Math.random() < WIN_RATE) { const winSym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]; const winCount = Math.floor(Math.random() * 5) + 8; const indices = new Set(); while (indices.size < winCount) indices.add(Math.floor(Math.random() * TOTAL_CELLS)); indices.forEach(idx => { finalGrid[idx] = { ...winSym, instanceId: Math.random() }; }); }
    setFinalGridResult(finalGrid); setStoppedCols(0); setLandedCols(new Set());
    landedCleanupTimers.current.forEach(tid => clearTimeout(tid)); landedCleanupTimers.current = [];
    const fast = isBonusMode, spinDuration = fast ? 300 : 600;
    const colDelays = fast ? [75, 90, 110, 135, 165, 200] : [150, 180, 220, 270, 330, 400];
    for (let i = 0; i < GRID_COLS; i++) {
      const delay = spinDuration + colDelays.slice(0, i + 1).reduce((a, b) => a + b, 0);
      setTimeout(() => {
        setStoppedCols(p => p + 1); setLandedCols(prev => new Set([...prev, i])); playSound(reelStopSound);
        setGrid(prev => { const g = [...prev]; for (let row = 0; row < GRID_ROWS; row++) g[row * GRID_COLS + i] = finalGrid[row * GRID_COLS + i]; return g; });
        const tid = setTimeout(() => setLandedCols(prev => { const next = new Set(prev); next.delete(i); return next; }), 500);
        landedCleanupTimers.current.push(tid);
      }, delay);
    }
    const totalTime = spinDuration + colDelays.reduce((a, b) => a + b, 0) + (fast ? 400 : 800);
    setTimeout(() => finishSpin(finalGrid, false, 0, 0), totalTime);
  };

  const finishSpin = (finalGrid, isCascade = false, inputStep = 0, currentAccumulatedWin = 0) => {
    setGrid(finalGrid);
    if (!isCascade) { setIsSpinning(false); setRevealedRows(5); setRevealedColCount(GRID_COLS); setCascadeStep(0); }
    const counts = {}, indices = {};
    finalGrid.forEach((sym, idx) => { if (!sym.isMultiplier) { counts[sym.id] = (counts[sym.id] || 0) + 1; if (!indices[sym.id]) indices[sym.id] = []; indices[sym.id].push(idx); } });
    let spinWin = 0, newWinCells = [];
    Object.entries(counts).forEach(([id, count]) => { if (count >= MIN_WIN_COUNT) { const def = SYMBOLS.find(s => s.id === id); spinWin += count * (def?.value || 0); newWinCells = [...newWinCells, ...indices[id]]; } });
    if (spinWin > 0) {
      const currentStep = isCascade ? Math.min(inputStep + 1, CASCADE_MULTIPLIERS.length - 1) : 0;
      setCascadeStep(currentStep);
      const activeMult = CASCADE_MULTIPLIERS[currentStep], finalAmount = spinWin * activeMult, newTotal = currentAccumulatedWin + finalAmount;
      const fast = isBonusMode;
      playWinSoundWithDucking(youWinSound); setWinAnimationPlaying(true); setBaseWin(spinWin); setWinningCells(newWinCells); setWinStage('highlight');
      setShowLightning(true); setLightningKey(k => k + 1);
      setTimeout(() => setLightningKey(k => k + 1), 200); setTimeout(() => setLightningKey(k => k + 1), 400); setTimeout(() => setShowLightning(false), 600);
      const highlightDur = fast ? 750 : 1500;
      setTimeout(() => { setWinStage('reveal'); for (let i = 0; i < Math.min(newWinCells.length, 3); i++) setTimeout(() => playSymbolFlipSound(i), i * (fast ? 75 : 150)); }, highlightDur);
      if (activeMult > 1) setTimeout(() => { playSound(multiplierSound); setMultiplierPopUp(true); setDisplayMultiplier(activeMult); }, highlightDur + (fast ? 250 : 500));
      setTimeout(() => {
        setWinStage('collect'); playSound(coinCollectSound); setTimeout(() => playSound(cashInSound), fast ? 100 : 200);
        const pointPerSymbol = Math.round(spinWin / newWinCells.length);
        const coinSpawns = newWinCells.map((ci, i) => { const col = ci % GRID_COLS, row = Math.floor(ci / GRID_COLS); return { id: Date.now() + ci, cellIndex: ci, col, row, delay: i * (fast ? 15 : 30), value: pointPerSymbol }; });
        setGridCoins(coinSpawns);
        setTimeout(() => { setShowCoinBurst(true); setWinAmount(newTotal); }, fast ? 300 : 600);
        setTimeout(() => { setGridCoins([]); setShowCoinBurst(false); setWinStage('completed'); handleCascade(finalGrid, newWinCells, currentStep, newTotal); }, fast ? 400 : 800);
      }, highlightDur + (fast ? 550 : 1000));
    } else {
      if (currentAccumulatedWin > 0) {
        const finalMult = CASCADE_MULTIPLIERS[isCascade ? inputStep : 0], finalTotalWin = currentAccumulatedWin * finalMult, fast = isBonusMode;
        const finishSequence = () => {
          playSound(cashInSound);
          const perCoinValue = Math.ceil(finalTotalWin / 8), bal = [];
          for (let i = 0; i < 8; i++) bal.push({ id: Date.now() + 200 + i, stage: 'toBalance', delay: i * (fast ? 30 : 60), value: perCoinValue });
          setFlyingCoins(bal);
          if (username) processTransaction(username, 'win', finalTotalWin, `win-${Date.now()}`).then(r => { if (r?.success) window.parent.postMessage({ type: 'BALANCE_UPDATE' }, '*'); });
          const dec = Math.ceil(finalTotalWin / 8), inc = dec;
          for (let i = 0; i < 8; i++) { setTimeout(() => setWinAmount(p => Math.max(0, p - dec)), i * (fast ? 30 : 60)); setTimeout(() => setPoin(p => p + inc), i * (fast ? 30 : 60) + (fast ? 200 : 400)); }
          setTimeout(() => { setFlyingCoins([]); setWinAmount(0); setAccumulatedWin(0); setWinAnimationPlaying(false); setMultiplierPopUp(false); setMultiplierFadingIn(false); }, fast ? 700 : 1500);
          setDisplayMultiplier(0); setCascadeStep(0);
        };
        if (finalMult > 1) {
          setMultiplierPopUp(true); setDisplayMultiplier(finalMult); setIsMultiplying(true);
          setTimeout(() => { setMultiplierFlyingDown(true); setMultiplierPopUp(false);
            setTimeout(() => { setMultiplierFlyingDown(false); setIsMultiplying(false); setDisplayMultiplier(0); setWinAmount(finalTotalWin); playWinSoundWithDucking(winSound);
              setTimeout(() => finishSequence(), fast ? 400 : 800);
            }, fast ? 350 : 700);
          }, fast ? 250 : 500);
        } else { playWinSoundWithDucking(winSound); finishSequence(); }
      } else { setWinAnimationPlaying(false); setDisplayMultiplier(0); setCascadeStep(0); }
    }
  };

  // ==================== RENDER HELPERS ====================
  const spinsCount = Math.floor(bet / 10);
  const totalCost = spinsCount * 10;
  const progressPercent = ((bet - MIN_BET) / (MAX_BET - MIN_BET)) * 100;
  const canSpin = autoSpinCount > 0 || coins >= totalCost;

  // --- Lucky Bar (15 arc segments — Figma: 168×48 container) ---
  const renderLuckyBar = () => {
    const activeCount = powerBar;
    return (
      <div className="relative" style={{ width: '168px', height: '48px' }}>
        <img src={ASSETS.luckyBarBg} alt="" className="absolute inset-0 w-full h-full object-contain" />
        {LUCKY_BAR_PASSIVE.map((src, i) => (
          <div key={`passive-${i}`} className="absolute" style={LUCKY_BAR_POSITIONS_PASSIVE[i]}>
            <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />
          </div>
        ))}
        {LUCKY_BAR_ACTIVE.map((src, i) => {
          if (i >= activeCount) return null;
          return (
            <div key={`active-${i}`} className="absolute" style={LUCKY_BAR_POSITIONS_ACTIVE[i]}>
              <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />
            </div>
          );
        })}
      </div>
    );
  };

  // --- Shared Reel Grid — Figma: 665.5×465 symbol area ---
  const renderReels = () => (
    <div className="reel-container" style={{ width: '665.5px', height: '465px', padding: '0', '--sym-h': '93px', '--sym-gap': '0px', '--col-gap': '0px' }}>
      {Array.from({ length: GRID_COLS }).map((_, colIndex) => {
        const isColSpinning = isSpinning && colIndex >= stoppedCols;
        const columnSymbols = Array.from({ length: GRID_ROWS }).map((_, rowIndex) => {
          const gridIndex = rowIndex * GRID_COLS + colIndex;
          return { symbol: grid[gridIndex], index: gridIndex };
        });
        const spinStrip = Array.from({ length: 20 }, (_, i) => SYMBOLS[(i * 3 + colIndex * 7) % SYMBOLS.length]);
        return (
          <div key={`col-${colIndex}`} className={`col-${colIndex} reel-col`}>
            <div className={`reel-strip ${isColSpinning ? 'is-spinning' : ''}`} style={{ '--spin-start': '-75%', visibility: isColSpinning ? 'visible' : 'hidden', pointerEvents: 'none' }}>
              {spinStrip.map((sym, i) => (<div key={`spin-${colIndex}-${i}`} className="reel-sym"><img src={sym.src} alt={sym.id} /></div>))}
            </div>
            <div className="reel-strip" style={{ position: 'relative', top: '0', visibility: isColSpinning ? 'hidden' : 'visible' }}>
              {columnSymbols.map(({ symbol, index }, rowIndex) => {
                const isWinning = winningCells.includes(index);
                const isMultiplierCell = symbol.isMultiplier;
                const isAnimating = isWinning || (isMultiplierCell && winStage !== 'idle');
                const winIndex = isWinning ? winningCells.indexOf(index) : (isMultiplierCell ? winningCells.length : -1);
                const staggerDelay = winIndex >= 0 ? `${winIndex * 0.1}s` : '0s';
                const isMultiplierFlying = flyingGridMultipliers.some(m => m.cellIndex === index);
                const isMultiplierCollected = collectedMultiplierCells.includes(index);
                return (
                  <div key={index} className={`reel-sym ${landedCols.has(colIndex) ? 'reel-sym-land' : ''} ${isAnimating ? 'z-20' : 'z-0'} ${(isMultiplierFlying || isMultiplierCollected) ? 'opacity-0' : ''}`} style={{ animationDelay: landedCols.has(colIndex) ? `${rowIndex * 0.07}s` : '0s' }}>
                    {isAnimating ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className={`absolute inset-0 flex items-center justify-center ${winStage === 'highlight' ? 'animate-win-pulse' : ''} ${(winStage === 'reveal' || winStage === 'collect' || winStage === 'completed') ? 'animate-symbol-out' : ''}`} style={{ animationDelay: (winStage === 'reveal' || winStage === 'collect') ? staggerDelay : '0s' }}>
                          <img src={symbol.src} alt={symbol.id} className="w-full h-full object-contain" />
                        </div>
                        {winStage === 'highlight' && <div className="symbol-lightning" />}
                        {(winStage === 'reveal' || winStage === 'collect' || winStage === 'completed') && (
                          <div className={`absolute inset-0 flex items-center justify-center z-10 ${winStage === 'reveal' ? 'animate-coin-in' : ''} ${winStage === 'collect' && !isMultiplierCell ? 'animate-fly-up' : ''}`} style={{ animationDelay: staggerDelay }}>
                            <span className="symbol-value">{symbol.isMultiplier ? `${symbol.multiplier}x` : `+${symbol.value}`}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <img src={symbol.src} alt={symbol.id} className={symbol.dropRows > 0 ? 'animate-cascade-drop' : ''} style={symbol.dropRows > 0 ? { '--drop-rows': symbol.dropRows } : {}} />
                    )}
                    {symbol.isMultiplier && !isMultiplierCollected && !isMultiplierFlying && (
                      <div className="absolute -top-1 -right-1 bg-red-700 text-yellow-300 text-xs font-black px-1 rounded shadow-lg border border-red-400">{symbol.multiplier}x</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  // --- Grid Flying Coins ---
  const renderGridCoins = () => gridCoins.map(coin => {
    const cellW = 665.5 / GRID_COLS, cellH = 465 / GRID_ROWS;
    const startX = coin.col * cellW + cellW / 2, startY = coin.row * cellH + cellH / 2;
    return (
      <div key={coin.id} className="flying-text animate-fly-text-to-win absolute"
        style={{ left: `${startX}px`, top: `${startY}px`, animationDelay: `${coin.delay}ms`,
          '--fly-dx': `${665.5 / 2 - startX}px`, '--fly-dy': `${-(startY + 60)}px` }}>
        +{coin.value}
      </div>
    );
  });

  // --- Free Spin Bar (Figma: displayFreeSpin 441.5×49.5) ---
  const renderFreeSpin = () => (
    <div className="relative" style={{ width: '441.5px', height: '49.5px' }}>
      <img src={ASSETS.displayFreeSpin} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute" style={{ left: '11px', top: '11px', width: '419px', height: '27px' }}>
        <img src={ASSETS.progressBarFreeSpin} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ borderRadius: '4px' }} />
      </div>
      <div className="absolute overflow-hidden" style={{ left: '11px', top: '11px', width: '419px', height: '27px', borderRadius: '4px' }}>
        <div className="absolute inset-0 transition-all duration-300 ease-out" style={{ WebkitMaskImage: `url(${ASSETS.freespinMask})`, WebkitMaskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskImage: `url(${ASSETS.freespinMask})`, maskSize: '100% 100%', maskRepeat: 'no-repeat', clipPath: `inset(0 ${100 - (freeSpinsRemaining / 15) * 100}% 0 0)` }}>
          <img src={ASSETS.freeSpinFill} alt="" className="w-full h-full object-cover" />
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <p className="font-['Inter'] font-black text-[24px] text-white leading-none text-center" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
          {freeSpinsRemaining > 0 ? (<><span className="text-[#fff200]">{freeSpinsRemaining}</span> Spin gratis tersisa</>) : (<>FREE SPIN</>)}
        </p>
      </div>
    </div>
  );

  // --- Spin Controls (Figma: container 404px wide, px-72, inner ~260px) ---
  const renderSpinControls = () => (
    <>
      {/* Lucky bar — centered in 404px container */}
      <div className="absolute flex justify-center" style={{ left: '0', top: '0', width: '404px' }}>
        {renderLuckyBar()}
      </div>
      {/* Spin button — Figma aspect 540/539, padded inside container */}
      <div className={`absolute cursor-pointer spin-btn-touch ${(!canSpin && freeSpinsRemaining === 0) || isSpinning ? 'opacity-50' : ''}`}
        style={{ left: '72px', top: '41px', width: '260px', height: '259px', touchAction: 'none', transform: `scale(${isCharging ? 1 - (powerBar / 15) * 0.15 : 1})`, transition: 'transform 0.15s ease-out' }}
        onMouseDown={startCharging} onMouseUp={stopCharging} onMouseLeave={stopCharging}
        onTouchStart={startCharging} onTouchEnd={stopCharging}
        onDragStart={e => e.preventDefault()} onSelectCapture={e => e.preventDefault()}>
        <div className={`w-full h-full ${isCharging && powerBar >= 15 ? 'animate-spin-shake' : ''}`}>
          <img src={ASSETS.spinButton} alt="SPIN" draggable="false" className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none" />
        </div>
      </div>
      {/* Text: Poin terpakai */}
      <p className="absolute font-['Inter'] font-black text-[26px] text-center text-white whitespace-nowrap" style={{ left: '42px', top: '300px', width: '320px' }}>
        {autoSpinActive ? (spinsCount === 1 ? (<><span className="text-[#fff200] animate-pulse">AUTO SPIN ∞</span></>) : (<><span className="text-[#fff200] animate-pulse">AUTO SPIN</span> sisa <span className="text-[#fff200]">{autoSpinCount} spin</span></>)) : autoSpinCount > 0 ? (<>sisa <span className="text-[#fff200]">{autoSpinCount} spin</span></>) : (<><span className="text-[#fff200]">{totalCost} Poin</span> terpakai (<span className="text-[#fff200]">{spinsCount} spin</span>)</>)}
      </p>
      {/* Bet slider — Figma: image207 404×44, knob 69×48, fill masked */}
      <div className="absolute" style={{ left: '0', top: '340px', width: '404px', height: '48px' }}>
        <img src={ASSETS.betSliderBg} alt="" className="absolute object-cover" style={{ left: '0', top: '2px', width: '404px', height: '44px' }} />
        <div className="absolute overflow-hidden" style={{ left: '12px', top: '12px', width: '381px', height: '25px', borderRadius: '4px' }}>
          <div className="absolute inset-0" style={{ WebkitMaskImage: `url(${ASSETS.betSliderMask})`, WebkitMaskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskImage: `url(${ASSETS.betSliderMask})`, maskSize: '100% 100%', maskRepeat: 'no-repeat', clipPath: `inset(0 ${100 - progressPercent}% 0 0)` }}>
            <img src={ASSETS.betSliderFill} alt="" className="w-full h-full object-cover" />
          </div>
        </div>
        <p className="absolute font-['Inter'] font-black text-[#fff200] text-[20px] text-center leading-none pointer-events-none" style={{ left: '337px', top: '16px', width: '60px' }}>Max</p>
        <div className="absolute pointer-events-none z-20" style={{ left: `${12 + (progressPercent / 100) * 321}px`, top: '0', width: '69px', height: '48px', transform: 'translateX(-50%)' }}>
          <img src={ASSETS.slider} alt="" className="w-full h-full object-contain" />
        </div>
        <input type="range" min={MIN_BET} max={MAX_BET} step={BET_STEP} value={bet} onChange={e => setBet(Number(e.target.value))} className="absolute opacity-0 cursor-pointer z-30" style={{ left: '12px', top: '0', width: '381px', height: '48px', touchAction: 'none' }} disabled={isSpinning || autoSpinActive} />
      </div>
    </>
  );

  // --- Dropdown (Figma node 3:418 — close, volume, auto spin) ---
  const renderDropdown = () => (
    <div className="absolute flex flex-col items-center" onClick={e => e.stopPropagation()} style={{
      top: '100%', left: '50%', transform: 'translateX(-50%)',
      width: '82px',
      overflow: 'hidden',
      maxHeight: showDropdown ? '200px' : '0px',
      transition: 'max-height 0.25s ease-in-out',
      zIndex: 50,
      pointerEvents: showDropdown ? 'auto' : 'none'
    }}>
      {/* Volume button — Figma: 140×142 */}
      <div className="relative cursor-pointer icon-btn-touch" style={{ width: '64px', height: '65px', marginTop: '8px', opacity: showDropdown ? 1 : 0, transition: 'opacity 0.2s ease 0.05s' }} onClick={toggleMusic}>
        <img src={isMusicPlaying ? ASSETS.btnVolume : ASSETS.btnVolumeOff} alt="volume" className="w-full h-full object-contain" />
      </div>
      {/* Auto Spin button — Figma: 140×142 */}
      <div className="cursor-pointer icon-btn-touch" style={{ width: '64px', height: '65px', marginTop: '0px', opacity: showDropdown ? 1 : 0, transition: 'opacity 0.2s ease 0.12s' }} onClick={() => {
        if (freeSpinsRemaining > 0) {
          if (!freeSpinPaused) { setFreeSpinPaused(true); } else { setFreeSpinPaused(false); if (!isSpinning) executeSpin(autoSpinPowerRef.current); }
        } else if (autoSpinActive) {
          setAutoSpinActive(false);
          drainPowerBar(); autoSpinPowerRef.current = 0;
        } else {
          const cost = Math.floor(bet / 10) * 10;
          if (isSpinning || coins < cost) return;
          if (!hasUnlockedSounds.current) { unlockAllSounds(); hasUnlockedSounds.current = true; }
          startMusicOnInteraction();
          setCoins(p => p - cost);
          if (username) processTransaction(username, 'bet', cost, `bet-${Date.now()}`).then(res => { if (res?.success) window.parent.postMessage({ type: 'BALANCE_UPDATE' }, '*'); });
          autoSpinPowerRef.current = 0;
          setAutoSpinCount(Math.floor(bet / 10));
          setAutoSpinActive(true);
        }
      }}>
        <img src={(autoSpinActive || (freeSpinsRemaining > 0 && !freeSpinPaused)) ? ASSETS.btnAutoSpin : ASSETS.btnAutoSpinStart} alt="auto spin" className="w-full h-full object-contain" />
      </div>
    </div>
  );

  // --- Tutorial ---
  const renderTutorial = () => (
    <div className="absolute inset-0 z-[9000] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div className="relative bg-gradient-to-b from-amber-900 to-amber-950 rounded-2xl p-8 mx-8 border-2 border-orange-400 shadow-2xl" style={{ maxWidth: '600px', width: '90%' }}>
        <button className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-amber-700 text-white font-black text-xl flex items-center justify-center border-2 border-orange-300 shadow-lg touch-btn" onClick={() => { setShowTutorial(false); setTutorialStep(1); }}>✕</button>
        <div className="text-center">
          <h2 className="font-['Inter'] font-black text-[#fff200] text-[32px] mb-4" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
            {tutorialStep === 1 && 'Cara Bermain'}{tutorialStep === 2 && 'Tombol Spin'}{tutorialStep === 3 && 'Free Spin'}{tutorialStep === 4 && 'Cara Menang'}
          </h2>
          <div className="text-white text-[20px] leading-relaxed mb-6 font-['Inter']">
            {tutorialStep === 1 && (<div><p className="mb-2">Atur taruhan dengan menggeser <span className="text-[#fff200] font-black">slider</span> di bawah.</p><p className="mb-2">Setiap <span className="text-[#fff200] font-black">10 Poin</span> = 1 spin</p><p>Taruhan <span className="text-[#fff200] font-black">50 Poin</span> = 5 spin otomatis!</p></div>)}
            {tutorialStep === 2 && (<div><p className="mb-2">Tekan tombol <span className="text-[#fff200] font-black">SPIN</span> untuk memutar gulungan.</p><p>Gulungan berhenti satu per satu dari kiri ke kanan.</p></div>)}
            {tutorialStep === 3 && (<div><p className="mb-2">Aktifkan <span className="text-[#fff200] font-black">Mode Bonus</span> untuk mendapat <span className="text-[#fff200] font-black">15 Free Spin!</span></p><p>Free spin tidak mengurangi saldo Poin kamu.</p></div>)}
            {tutorialStep === 4 && (<div><p className="mb-2">Menang dengan <span className="text-[#fff200] font-black">8 atau lebih</span> simbol yang sama!</p><p className="mb-2">Simbol <span className="text-[#fff200] font-black">Multiplier</span> mengalikan kemenanganmu!</p><p>Simbol menang dihapus dan diganti simbol baru (Cascade).</p></div>)}
          </div>
          <div className="flex justify-center gap-4">
            {tutorialStep > 1 && (<button className="px-6 py-3 bg-amber-800 text-white font-black rounded-xl border-2 border-orange-400 touch-btn text-[18px]" onClick={() => setTutorialStep(p => p - 1)}>Sebelumnya</button>)}
            {tutorialStep < 4 ? (<button className="px-6 py-3 bg-yellow-500 text-black font-black rounded-xl border-2 border-yellow-300 touch-btn text-[18px]" onClick={() => setTutorialStep(p => p + 1)}>Selanjutnya</button>) : (<button className="px-6 py-3 bg-green-500 text-white font-black rounded-xl border-2 border-green-300 touch-btn text-[18px]" onClick={() => { setShowTutorial(false); setTutorialStep(1); }}>Mulai Main!</button>)}
          </div>
          <div className="flex justify-center gap-2 mt-4">{[1, 2, 3, 4].map(s => (<div key={s} className={`w-3 h-3 rounded-full ${s === tutorialStep ? 'bg-yellow-400' : 'bg-amber-800'}`} />))}</div>
        </div>
      </div>
    </div>
  );

  // ==============================================================
  //  LANDSCAPE VIEW — Figma node 3:94: 1336 × 753
  // ==============================================================
  if (isLandscape) {
    return (
      <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-black flex items-center justify-center" onContextMenu={e => e.preventDefault()}>
        {showTransition && <canvas ref={canvasRef} className="fixed inset-0 z-[9999] pointer-events-none w-full h-full" style={{ touchAction: 'none' }} />}
        {showLightning && <div key={lightningKey} className="lightning-overlay flash" />}

        <div style={{ width: 1336 * scale, height: 753 * scale, position: 'relative', overflow: 'hidden' }}>
          <div className="relative origin-top-left" style={{ width: '1336px', height: '753px', transform: `scale(${scale})` }}>
            {/* Background — Figma: bg2 1336×753 */}
            <img src={ASSETS.backgroundLandscape} alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />

            {/* === HEADER — Figma: left:36, top:9, flex between w:1272 === */}
            <div className="absolute flex items-end" style={{ left: '36px', top: '9px', width: '1272px', justifyContent: 'space-between' }}>
              <div className="flex items-center gap-[19px]">
                {/* Koin display — Figma: displaySaldo 197×58 */}
                <div className="relative" style={{ width: '230px', height: '64.5px' }}>
                  <img src={ASSETS.displaySaldo} alt="" className="absolute pointer-events-none" style={{ left: '12px', top: '3px', width: '197px', height: '58px', objectFit: 'cover' }} />
                  <p className="absolute font-['Inter'] font-black text-[#fff200] text-[30px] text-right whitespace-nowrap" style={{ left: '99px', top: '15px', width: '120px' }}>{displayPoin.toLocaleString()}</p>
                  <img src={ASSETS.iconKoin} alt="" className="absolute object-contain" style={{ left: '0', top: '5px', width: '69px', height: '48px' }} />
                </div>
                {/* Tiket display */}
                <div className="relative" style={{ width: '244px', height: '64.5px' }}>
                  <img src={ASSETS.displayTiket} alt="" className="absolute pointer-events-none" style={{ left: '18px', top: '0', width: '197px', height: '58px', objectFit: 'cover' }} />
                  <p className="absolute font-['Inter'] font-black text-[#fff200] text-[30px] text-center whitespace-nowrap" style={{ left: '77px', top: '11px' }}>{displayCoins.toLocaleString()}</p>
                  <img src={ASSETS.iconTiket} alt="" className="absolute object-contain drop-shadow-md" style={{ left: '0', top: '0', width: '58px', height: '48px', zIndex: 10 }} />
                </div>
              </div>
              {/* Info + Menu — Figma: gap:46 */}
              <div className="flex items-center gap-[46px]">
                <div className="relative cursor-pointer icon-btn-touch" style={{ width: '82px', height: '56px' }} onClick={() => setShowTutorial(true)}>
                  <img src={ASSETS.buttonInfo} alt="info" className="w-full h-full object-contain" />
                </div>
                <div className="relative" style={{ width: '82px', height: '56px' }}>
                  <div className="cursor-pointer icon-btn-touch w-full h-full" onClick={() => setShowDropdown(prev => !prev)}>
                    <img src={showDropdown ? ASSETS.btnClose : ASSETS.buttonMenu} alt="menu" className="w-full h-full object-contain" />
                  </div>
                  {renderDropdown()}
                </div>
              </div>
            </div>

            {/* === BUBBLE TEXT — Figma: left:792, top:47, w:263, h:144 === */}
            <div className="absolute" style={{ left: '792px', top: '47px', width: '263px', height: '144px' }}>
              <div style={{ transform: 'scaleY(-1) rotate(180deg)', width: '100%', height: '100%' }}>
                <img src={ASSETS.bubbleText} alt="" className="w-full h-full object-contain" />
              </div>
              <div className="absolute font-['Inter'] font-semibold text-[30px] text-black text-center" style={{ left: '50%', top: '32px', transform: 'translateX(-50%)', textShadow: '0 2px 2px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
                <p className="mb-0">Main dan</p><p>Menangkan!</p>
              </div>
            </div>

            {/* === LEFT SIDEBAR — Multiplier + Bonus === */}
            <div className="absolute flex flex-col items-center" style={{ left: '18px', top: '75px', width: '170px' }}>
              {/* Multiplier — Figma: left:18, top:75 */}
              <div className={`font-['Inter'] font-black relative ${multiplierReceiving ? 'animate-multiplier-receive' : ''}`} style={{ width: '134px', height: '150px' }}>
                <div className="absolute text-[#fff200] text-[20px] text-center leading-normal whitespace-nowrap" style={{ left: '50%', top: '0', transform: 'translateX(-50%)', textShadow: '0 2px 2px rgba(0,0,0,0.25)' }}>
                  <p className="mb-0">TOTAL</p><p>MULTIPLIER</p>
                </div>
                <img src={ASSETS.multiplierBg} alt="" className="absolute object-contain" style={{ left: '22px', top: '41px', width: '87px', height: '87px' }} />
                <p className={`absolute text-[#fff200] text-[46px] text-center leading-normal whitespace-nowrap ${multiplierFlyingDown ? 'animate-multiplier-fly-to-win-landscape' : (multiplierFadingIn ? 'animate-multiplier-fade-in' : (multiplierPopUp ? 'animate-multiplier-pop-up' : (displayMultiplier > 0 ? 'animate-multiplier-shimmer' : '')))}`}
                  style={{ left: '50%', top: '95px', transform: 'translateX(-50%)', textShadow: '0 4px 4px rgba(0,0,0,0.25)', '--target-x': '400px', '--target-y': '-50px' }}>
                  {displayMultiplier > 0 ? `${displayMultiplier}x` : '0x'}
                </p>
              </div>
            </div>

            {/* === BONUS MODE — Figma landscape: left:12, top:491 (approx) === */}
            <div className="absolute cursor-pointer bonus-btn-touch" onClick={toggleBonusMode} style={{ left: '12px', top: '491px', width: '185px', height: '182px' }}>
              <img src={ASSETS.bonusMode} alt="" className="absolute inset-0 w-full h-full object-contain" />
              <div className="absolute font-['Inter'] font-black text-center whitespace-nowrap" style={{ left: '50%', top: '30px', transform: 'translateX(-50%)' }}>
                <div className="text-[20px] text-white"><p className="mb-0">MAINKAN</p><p>MODE BONUS</p></div>
                <p className="text-[#fff200] text-[36px]">1.000</p>
              </div>
            </div>

            {/* === SLOT MACHINE — Figma: left:207, top:115, w:665.5, gap:20 === */}
            <div className="absolute flex flex-col items-center" style={{ left: '207px', top: '115px', width: '665.5px', gap: '20px' }}>
              {/* Win Amount — Figma: text only, 64px yellow */}
              <div className="relative" style={{ width: '665.5px', height: '80px' }}>
                <div className={`absolute inset-0 flex items-center justify-center ${isMultiplying ? 'animate-multiply-effect' : ''}`}>
                  <p className={`font-['Inter'] font-black text-[#fff200] text-[64px] text-center leading-none ${displayWin > 0 ? 'animate-pop' : ''}`} style={{ textShadow: '0 4px 8px rgba(0,0,0,0.5)' }}>
                    {displayWin > 0 ? displayWin.toLocaleString() : '0'}
                  </p>
                </div>
                {flyingCoins.filter(c => c.stage === 'toBalance').map(coin => (
                  <div key={coin.id} className="flying-text large animate-fly-text-to-balance-landscape" style={{ left: '50%', top: '50%', animationDelay: `${coin.delay}ms`, '--bal-dx': '-421px', '--bal-dy': '-73px' }}>
                    +{(coin.value || 0).toLocaleString()}
                  </div>
                ))}
              </div>
              {/* Reels: 665.5×465 */}
              <div className={`relative ${winStage === 'highlight' ? 'animate-shake' : ''}`} style={{ width: '665.5px' }}>
                {renderReels()}
                {renderGridCoins()}
              </div>
              {/* Free Spin — Figma: 441.5×49.5 */}
              {renderFreeSpin()}
            </div>

            {/* === SPIN CONTROLS — Figma: left:915, top:377, w:404 === */}
            <div className="absolute" style={{ left: '915px', top: '377px', width: '404px', height: '400px' }}>
              {renderSpinControls()}
            </div>
          </div>
        </div>
        {showTutorial && renderTutorial()}
      </div>
    );
  }

  // ==============================================================
  //  PORTRAIT VIEW — Figma node 3:89: 751.5 × 1335.5
  //  Game frame: 708 × 1259.519 at offset ~(21.75, 38)
  // ==============================================================
  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-black flex justify-center" onContextMenu={e => e.preventDefault()}>
      {showTransition && <canvas ref={canvasRef} className="fixed inset-0 z-[9999] pointer-events-none w-full h-full" style={{ touchAction: 'none' }} />}
      {showLightning && <div key={lightningKey} className="lightning-overlay flash" />}

      <div style={{ width: 751.5 * scale, height: Math.min(1335.5 * scale, window.innerHeight), position: 'relative', overflow: 'hidden' }}>
        <div className="relative origin-top-left" style={{ width: '751.5px', height: '1335.5px', transform: `scale(${scale})` }}>
          {/* Background — Figma: Mockup@2x 751.5×1335.5 */}
          <img src={ASSETS.background} alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" />

          {/* === GAME FRAME — Figma: 708×1259.519, offset within bg === */}
          <div className="absolute" style={{ left: '0', top: '0', width: '708px', height: '1259.52px' }}>

            {/* === HEADER — Figma: flex items-end justify-between w:699 === */}
            <div className="absolute flex items-end" style={{ left: '0', top: '0', width: '699px', justifyContent: 'space-between' }}>
              <div className="flex items-center gap-[19px]">
                {/* Koin display */}
                <div className="relative" style={{ width: '230px', height: '76px' }}>
                  <img src={ASSETS.displaySaldo} alt="" className="absolute pointer-events-none" style={{ left: '12px', top: '3px', width: '197px', height: '58px', objectFit: 'cover' }} />
                  <p className="absolute font-['Inter'] font-black text-[#fff200] text-[30px] text-right whitespace-nowrap" style={{ left: '99px', top: '15px', width: '120px' }}>{displayPoin.toLocaleString()}</p>
                  <img src={ASSETS.iconKoin} alt="" className="absolute object-contain" style={{ left: '0', top: '5px', width: '69px', height: '48px' }} />
                </div>
                {/* Tiket display */}
                <div className="relative" style={{ width: '244px', height: '64.5px' }}>
                  <img src={ASSETS.displayTiket} alt="" className="absolute pointer-events-none" style={{ left: '18px', top: '0', width: '197px', height: '58px', objectFit: 'cover' }} />
                  <p className="absolute font-['Inter'] font-black text-[#fff200] text-[30px] text-center whitespace-nowrap" style={{ left: '77px', top: '11px' }}>{displayCoins.toLocaleString()}</p>
                  <img src={ASSETS.iconTiket} alt="" className="absolute object-contain drop-shadow-md" style={{ left: '0', top: '0', width: '58px', height: '48px', zIndex: 10 }} />
                </div>
              </div>
              {/* Info + Menu */}
              <div className="flex items-center gap-[46px]">
                <div className="relative cursor-pointer icon-btn-touch" style={{ width: '82px', height: '56px' }} onClick={() => setShowTutorial(true)}>
                  <img src={ASSETS.buttonInfo} alt="info" className="w-full h-full object-contain" />
                </div>
                <div className="relative" style={{ width: '82px', height: '56px' }}>
                  <div className="cursor-pointer icon-btn-touch w-full h-full" onClick={() => setShowDropdown(prev => !prev)}>
                    <img src={showDropdown ? ASSETS.btnClose : ASSETS.buttonMenu} alt="menu" className="w-full h-full object-contain" />
                  </div>
                  {renderDropdown()}
                </div>
              </div>
            </div>

            {/* === MULTIPLIER — Figma: left:18, top:75 === */}
            <div className={`absolute font-['Inter'] font-black ${multiplierReceiving ? 'animate-multiplier-receive' : ''}`} style={{ left: '18px', top: '75px', width: '134px', height: '150px' }}>
              <div className="absolute text-[#fff200] text-[20px] text-center leading-normal whitespace-nowrap" style={{ left: '50%', top: '0', transform: 'translateX(-50%)', textShadow: '0 2px 2px rgba(0,0,0,0.25)' }}>
                <p className="mb-0">TOTAL</p><p>MULTIPLIER</p>
              </div>
              <img src={ASSETS.multiplierBg} alt="" className="absolute object-contain" style={{ left: '19px', top: '41px', width: '87px', height: '87px' }} />
              <p className={`absolute text-[#fff200] text-[46px] text-center leading-normal whitespace-nowrap ${multiplierFlyingDown ? 'animate-multiplier-fly-to-win' : (multiplierFadingIn ? 'animate-multiplier-fade-in' : (multiplierPopUp ? 'animate-multiplier-pop-up' : (displayMultiplier > 0 ? 'animate-multiplier-shimmer' : '')))}`}
                style={{ left: '50%', top: '95px', transform: 'translateX(-50%)', textShadow: '0 4px 4px rgba(0,0,0,0.25)' }}>
                {displayMultiplier > 0 ? `${displayMultiplier}x` : '0x'}
              </p>
              {multiplierFlyingDown && (
                <div className="flying-multiplier-text animate-multiplier-fly-to-win absolute" style={{ left: '50%', top: '95px' }}>{displayMultiplier}x</div>
              )}
            </div>

            {/* === BUBBLE TEXT — Figma: left:424, top:58, w:274, h:150 === */}
            <div className="absolute" style={{ left: '424px', top: '58px', width: '274px', height: '150px' }}>
              <img src={ASSETS.bubbleText} alt="" className="w-full h-full object-contain" />
              <div className="absolute font-['Inter'] font-semibold text-[30px] text-black text-center" style={{ left: '50%', top: '36px', transform: 'translateX(-50%)', textShadow: '0 2px 2px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
                <p className="mb-0">Main dan</p><p>Menangkan!</p>
              </div>
            </div>

            {/* === SLOT MACHINE — Figma: left:18.5, top:243, w:665.5, gap:20 === */}
            <div className="absolute flex flex-col items-center" style={{ left: '18.5px', top: '243px', width: '665.5px', gap: '20px' }}>
              {/* Win Amount — Figma: text only, 64px yellow */}
              <div className="relative" style={{ width: '665.5px', height: '80px' }}>
                <div className={`absolute inset-0 flex items-center justify-center ${isMultiplying ? 'animate-multiply-effect' : ''}`}>
                  <p className={`font-['Inter'] font-black text-[#fff200] text-[64px] text-center leading-none ${displayWin > 0 ? 'animate-pop' : ''}`} style={{ textShadow: '0 4px 8px rgba(0,0,0,0.5)' }}>
                    {displayWin > 0 ? displayWin.toLocaleString() : '0'}
                  </p>
                </div>
                {flyingCoins.filter(c => c.stage === 'toBalance').map(coin => (
                  <div key={coin.id} className="flying-text large animate-fly-text-to-balance-portrait" style={{ left: '50%', top: '50%', animationDelay: `${coin.delay}ms`, '--bal-dx': '-200px', '--bal-dy': '-280px' }}>
                    +{(coin.value || 0).toLocaleString()}
                  </div>
                ))}
              </div>
              {/* Reels: 665.5×465 */}
              <div className={`relative ${winStage === 'highlight' ? 'animate-shake' : ''}`} style={{ width: '665.5px' }}>
                {renderReels()}
                {renderGridCoins()}
              </div>
              {/* Free Spin — Figma: 441.5×49.5 */}
              {renderFreeSpin()}
            </div>

            {/* === SPIN CONTROLS — Figma: left:140, top:927, w:404 === */}
            <div className="absolute" style={{ left: '140px', top: '927px', width: '404px', height: '400px' }}>
              {renderSpinControls()}
            </div>

            {/* === BONUS MODE — Figma portrait: bottom-right, inset 80.34%/73.87% === */}
            <div className="absolute cursor-pointer bonus-btn-touch" onClick={toggleBonusMode} style={{ left: '523px', top: '1012px', width: '185px', height: '182px' }}>
              <img src={ASSETS.bonusMode} alt="" className="absolute inset-0 w-full h-full object-contain" />
              <div className="absolute font-['Inter'] font-black text-center whitespace-nowrap" style={{ left: '50%', top: '30px', transform: 'translateX(-50%)' }}>
                <div className="text-[20px] text-white"><p className="mb-0">MAINKAN</p><p>MODE BONUS</p></div>
                <p className="text-[#fff200] text-[36px]">1.000</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showTutorial && renderTutorial()}
    </div>
  );
}
