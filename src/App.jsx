import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import { CONFIG } from './config';
import ThreeStage from './ThreeStage';
import './App.css';

// Unicode, Emoji & Devanagari Grapheme-Safe Splitter
function splitGraphemes(text) {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

// Tokenize text so romantic/important words become interactive glowing/bouncing spans
function tokenizeWithHighlights(text, highlightWords) {
  if (!text) return [];
  const sorted = [...(highlightWords || [])]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (sorted.length === 0) {
    return [{ text, highlight: false, graphemes: splitGraphemes(text) }];
  }

  const escaped = sorted.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex).filter((p) => p.length > 0);

  return parts.map((part) => {
    const isMatch = sorted.some((w) => w.toLowerCase() === part.toLowerCase());
    return {
      text: part,
      highlight: isMatch,
      graphemes: splitGraphemes(part),
    };
  });
}

// Interactive Highlighted Word (Bounces & glows on tap or hover — strictly silent)
function MagicWord({ children }) {
  const [bouncing, setBouncing] = useState(false);

  const triggerBounce = (e) => {
    e.stopPropagation();
    setBouncing(false);
    requestAnimationFrame(() => setBouncing(true));
  };

  return (
    <span
      className={`magic-word ${bouncing ? 'is-bouncing' : ''}`}
      onClick={triggerBounce}
      onAnimationEnd={() => setBouncing(false)}
    >
      {children}
    </span>
  );
}

// Completely Silent Slow-Mo Unicode/Emoji-Safe Typewriter
function SlowTypewriter({
  text,
  speed = CONFIG.typingSpeed.normal,
  start = true,
  onComplete,
  className = '',
  hideCursorOnDone = true,
}) {
  const tokens = useMemo(
    () => tokenizeWithHighlights(text, CONFIG.highlightWords),
    [text]
  );

  const totalGraphemes = useMemo(
    () => tokens.reduce((sum, tk) => sum + tk.graphemes.length, 0),
    [tokens]
  );

  const [count, setCount] = useState(0);
  const doneCalledRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    setCount(0);
    doneCalledRef.current = false;
  }, [text]);

  useEffect(() => {
    if (!start) return;
    if (count >= totalGraphemes) {
      if (!doneCalledRef.current) {
        doneCalledRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    const timer = setTimeout(() => {
      setCount((c) => c + 1);
    }, speed);

    return () => clearTimeout(timer);
  }, [start, count, totalGraphemes, speed]);

  if (!start && count === 0) return null;

  let remaining = count;
  const rendered = [];

  for (let i = 0; i < tokens.length; i++) {
    if (remaining <= 0) break;
    const tk = tokens[i];
    const take = Math.min(remaining, tk.graphemes.length);
    const sliceStr = tk.graphemes.slice(0, take).join('');
    remaining -= take;

    if (tk.highlight) {
      rendered.push(<MagicWord key={i}>{sliceStr}</MagicWord>);
    } else {
      rendered.push(<React.Fragment key={i}>{sliceStr}</React.Fragment>);
    }
  }

  const isFinished = count >= totalGraphemes;

  return (
    <span className={`typed-text ${className}`}>
      {rendered}
      {!(hideCursorOnDone && isFinished) && (
        <span className="typing-cursor">|</span>
      )}
    </span>
  );
}

// Pleasant Musical Happy Birthday Ringtone Melody (Web Audio API — Music Box Celesta)
// ONLY triggered when the 3D cake is cut!
function playHappyBirthdayRingtone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const notes = {
      C5: 523.25,
      D5: 587.33,
      E5: 659.25,
      F5: 698.46,
      G5: 783.99,
      A5: 880.0,
      Bb5: 932.33,
      C6: 1046.5,
      C4: 261.63,
      F4: 349.23,
      G4: 392.0,
    };

    // [note, durationSec, harmonyNote]
    const melody = [
      ['C5', 0.3, 'F4'],
      ['C5', 0.16, null],
      ['D5', 0.44, 'G4'],
      ['C5', 0.44, 'F4'],
      ['F5', 0.44, 'C4'],
      ['E5', 0.82, 'G4'],

      ['C5', 0.3, 'G4'],
      ['C5', 0.16, null],
      ['D5', 0.44, 'G4'],
      ['C5', 0.44, 'F4'],
      ['G5', 0.44, 'C4'],
      ['F5', 0.84, 'F4'],

      ['C5', 0.3, 'F4'],
      ['C5', 0.16, null],
      ['C6', 0.44, 'F4'],
      ['A5', 0.44, 'C4'],
      ['F5', 0.44, 'F4'],
      ['E5', 0.44, 'G4'],
      ['D5', 0.78, 'G4'],

      ['Bb5', 0.3, 'F4'],
      ['Bb5', 0.16, null],
      ['A5', 0.44, 'C4'],
      ['F5', 0.44, 'F4'],
      ['G5', 0.44, 'G4'],
      ['F5', 1.0, 'F4'],
    ];

    let startTime = ctx.currentTime + 0.04;

    const triggerTone = (freq, time, dur, gainPeak, type = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(gainPeak, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur + 0.4);
    };

    melody.forEach(([note, dur, harmony]) => {
      const f = notes[note];
      if (f) {
        // Warm music-box fundamental + gentle shimmer overtone
        triggerTone(f, startTime, dur, 0.18, 'sine');
        triggerTone(f * 2, startTime, dur * 0.6, 0.045, 'triangle');
      }
      if (harmony && notes[harmony]) {
        triggerTone(notes[harmony], startTime, dur * 1.1, 0.075, 'sine');
      }
      startTime += dur;
    });
  } catch {
    // Gracefully ignore audio errors if blocked by browser policy
  }
}

export default function App() {
  // 8 Stages:
  // 'welcome' -> 'lock' -> 'kitten_door' -> 'rose_zoom' -> 'kitten_run' -> 'royal_gate' -> 'candle' -> 'cake' -> 'card' -> 'shayari'
  const [stage, setStage] = useState('welcome');

  // Optional background audio (public/music.mp3)
  const bgAudioRef = useRef(null);
  const [musicOn, setMusicOn] = useState(false);

  // Stage 1 state
  const [welcomeTyped, setWelcomeTyped] = useState(false);

  // Stage 2 (Quiz Lock) state
  const [qIndex, setQIndex] = useState(0);
  const [lockUnlocked, setLockUnlocked] = useState(false);
  const [wrongBtnIdx, setWrongBtnIdx] = useState(null);
  const [wrongMsgKey, setWrongMsgKey] = useState(0);
  const [showWrongMsg, setShowWrongMsg] = useState(false);
  const [unlockLine1Done, setUnlockLine1Done] = useState(false);
  const [unlockLine2Done, setUnlockLine2Done] = useState(false);

  // Stage 3A & 3B
  const [doorTextDone, setDoorTextDone] = useState(false);
  const [roseTextDone, setRoseTextDone] = useState(false);

  // Stage 4B (Royal Gate)
  const [gateOpening, setGateOpening] = useState(false);

  // Stage 5 (Candle)
  const [candleBlown, setCandleBlown] = useState(false);
  const [candleNextTyped, setCandleNextTyped] = useState(false);

  // Stage 6 (Cake)
  const [cakeCut, setCakeCut] = useState(false);

  // Stage 7 (3D Royal Scroll Card sequential typing + parallax tilt)
  const [cardStep, setCardStep] = useState(0);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });

  // Stage 8 (Shayari sequential typing)
  const [shayariStep, setShayariStep] = useState(0);

  // Optional BG music toggle (silent fallback if public/music.mp3 isn't present)
  const toggleBgMusic = () => {
    if (!CONFIG.musicPath) return;
    if (!bgAudioRef.current) {
      const audio = new Audio(CONFIG.musicPath);
      audio.loop = true;
      audio.volume = 0.35;
      bgAudioRef.current = audio;
    }
    if (musicOn) {
      bgAudioRef.current.pause();
      setMusicOn(false);
    } else {
      bgAudioRef.current
        .play()
        .then(() => setMusicOn(true))
        .catch(() => setMusicOn(false));
    }
  };

  // Stage 4A auto-run to 4B Royal Gate
  useEffect(() => {
    if (stage === 'kitten_run') {
      const t = setTimeout(() => {
        setStage('royal_gate');
      }, 3300);
      return () => clearTimeout(t);
    }
  }, [stage]);

  // Stage 6 Cake Cut -> Auto-transition to Stage 7 after 2.4 seconds (NO button click needed!)
  useEffect(() => {
    if (stage === 'cake' && cakeCut) {
      const t = setTimeout(() => {
        setCardStep(0);
        setStage('card');
      }, CONFIG.cake.autoTransitionMs);
      return () => clearTimeout(t);
    }
  }, [stage, cakeCut]);

  // Quiz answer logic
  const handleQuizAnswer = (optIdx) => {
    const currentQ = CONFIG.quiz.questions[qIndex];
    if (optIdx === currentQ.correctIndex) {
      setShowWrongMsg(false);
      setWrongBtnIdx(null);
      if (qIndex + 1 < CONFIG.quiz.questions.length) {
        setQIndex((prev) => prev + 1);
      } else {
        setLockUnlocked(true);
      }
    } else {
      setWrongBtnIdx(optIdx);
      setShowWrongMsg(true);
      setWrongMsgKey((k) => k + 1);
      setTimeout(() => setWrongBtnIdx(null), 550);
    }
  };

  const handleRoseAccept = useCallback(() => {
    setStage('kitten_run');
  }, []);

  const handleOpenGate = useCallback(() => {
    if (gateOpening) return;
    setGateOpening(true);
    setTimeout(() => {
      setStage('candle');
    }, 1750);
  }, [gateOpening]);

  const handleBlowCandle = useCallback(() => {
    setCandleBlown(true);
  }, []);

  const handleCutCake = useCallback(() => {
    setCakeCut((alreadyCut) => {
      if (!alreadyCut) {
        playHappyBirthdayRingtone();
      }
      return true;
    });
  }, []);

  // Subtle 3D Parallax tilt on the Royal Scroll card
  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ rx: -y * 8, ry: x * 8 });
  };

  const currentQuestion = CONFIG.quiz.questions[qIndex];

  return (
    <div className="app-shell">
      {/* Real-time 60FPS Three.js 3D Engine */}
      <ThreeStage
        stage={stage}
        lockUnlocked={lockUnlocked}
        gateOpening={gateOpening}
        candleBlown={candleBlown}
        cakeCut={cakeCut}
        onRoseTap={handleRoseAccept}
        onGateTap={handleOpenGate}
        onCandleTap={handleBlowCandle}
        onCakeCut={handleCutCake}
      />

      {/* Optional Background Music Toggle (Top Right) */}
      <button
        type="button"
        className="music-pill"
        onClick={toggleBgMusic}
        title="Background Music (public/music.mp3)"
      >
        {musicOn ? '🎵 Music On' : '🎶 Music'}
      </button>

      {/* Interactive UI Overlay */}
      <main className={`ui-layer stage-${stage}`}>
        {/* ================= STAGE 1: WELCOME SCREEN ================= */}
        {stage === 'welcome' && (
          <section className="glass-card bottom-dock fade-in-up">
            <p className="romantic-text lead-text">
              <SlowTypewriter
                text={CONFIG.welcome.text}
                speed={CONFIG.typingSpeed.normal}
                onComplete={() => setWelcomeTyped(true)}
              />
            </p>
            {welcomeTyped && (
              <div className="btn-row pop-in">
                <button
                  type="button"
                  className="btn-3d btn-rose"
                  onClick={() => setStage('lock')}
                >
                  {CONFIG.welcome.buttonText}
                </button>
              </div>
            )}
          </section>
        )}

        {/* ================= STAGE 2: 3-QUESTION 3D PADLOCK ================= */}
        {stage === 'lock' && (
          <section className="glass-card bottom-dock quiz-card fade-in-up">
            {!lockUnlocked ? (
              <>
                <div className="quiz-badge">
                  सवाल {qIndex + 1} / {CONFIG.quiz.questions.length} 🔐
                </div>
                <h2 className="romantic-text quiz-question" key={`q-${qIndex}`}>
                  <SlowTypewriter
                    text={currentQuestion.question}
                    speed={CONFIG.typingSpeed.normal}
                  />
                </h2>

                <div className="options-grid">
                  {currentQuestion.options.map((opt, idx) => (
                    <button
                      key={`${qIndex}-${idx}`}
                      type="button"
                      className={`btn-3d btn-option ${
                        wrongBtnIdx === idx ? 'shake-error' : ''
                      }`}
                      onClick={() => handleQuizAnswer(idx)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {showWrongMsg && (
                  <p
                    className="wrong-alert romantic-text"
                    key={`err-${wrongMsgKey}`}
                  >
                    <SlowTypewriter
                      text={CONFIG.quiz.wrongMessage}
                      speed={34}
                    />
                  </p>
                )}
              </>
            ) : (
              <div className="unlock-panel">
                <p className="romantic-text unlock-text">
                  <SlowTypewriter
                    text={CONFIG.quiz.unlockSuccessText}
                    speed={CONFIG.typingSpeed.normal}
                    onComplete={() => setUnlockLine1Done(true)}
                  />
                </p>
                {unlockLine1Done && (
                  <p className="romantic-text unlock-sub">
                    <SlowTypewriter
                      text={CONFIG.quiz.unlockPromptText}
                      speed={CONFIG.typingSpeed.normal}
                      onComplete={() => setUnlockLine2Done(true)}
                    />
                  </p>
                )}
                {unlockLine2Done && (
                  <div className="btn-row pop-in">
                    <button
                      type="button"
                      className="btn-3d btn-gold"
                      onClick={() => setStage('kitten_door')}
                    >
                      {CONFIG.quiz.unlockButtonText}
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ================= STAGE 3A: DOOR OPENS + KITTEN WITH ROSE ================= */}
        {stage === 'kitten_door' && (
          <section className="speech-bubble bottom-dock fade-in-up">
            <div className="speech-tail" />
            <p className="romantic-text lead-text">
              <SlowTypewriter
                text={CONFIG.kittenDoor.speechText}
                speed={CONFIG.typingSpeed.slow}
                onComplete={() => setDoorTextDone(true)}
              />
            </p>
            {doorTextDone && (
              <div className="btn-row pop-in">
                <button
                  type="button"
                  className="btn-3d btn-rose"
                  onClick={() => setStage('rose_zoom')}
                >
                  {CONFIG.kittenDoor.buttonText}
                </button>
              </div>
            )}
          </section>
        )}

        {/* ================= STAGE 3B: 3D ROSE ZOOM & ACCEPT ================= */}
        {stage === 'rose_zoom' && (
          <section className="glass-card bottom-dock fade-in-up">
            <p className="romantic-text lead-text">
              <SlowTypewriter
                text={CONFIG.roseZoom.promptText}
                speed={CONFIG.typingSpeed.normal}
                onComplete={() => setRoseTextDone(true)}
              />
            </p>
            {roseTextDone && (
              <div className="btn-row pop-in">
                <button
                  type="button"
                  className="btn-3d btn-rose"
                  onClick={handleRoseAccept}
                >
                  {CONFIG.roseZoom.buttonText}
                </button>
              </div>
            )}
          </section>
        )}

        {/* ================= STAGE 4A: KITTEN RUNS TO ROYAL GATE ================= */}
        {stage === 'kitten_run' && (
          <section className="glass-card compact-pill bottom-dock fade-in-up">
            <p className="romantic-text">
              <SlowTypewriter
                text={CONFIG.gateSequence.runningText}
                speed={CONFIG.typingSpeed.normal}
              />
            </p>
          </section>
        )}

        {/* ================= STAGE 4B: FULL-SCREEN 3D ROYAL GATE ================= */}
        {stage === 'royal_gate' && (
          <section
            className="gate-tap-overlay"
            onClick={handleOpenGate}
            role="button"
            tabIndex={0}
          >
            {!gateOpening && (
              <div className="glass-card bottom-dock pulse-border fade-in-up">
                <p className="romantic-text lead-text">
                  <SlowTypewriter
                    text={CONFIG.gateSequence.gatePromptText}
                    speed={CONFIG.typingSpeed.normal}
                  />
                </p>
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn-3d btn-gold"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenGate();
                    }}
                  >
                    रूम खोलो 🚪✨
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================= STAGE 5: GIANT MAGICAL 3D CANDLE ================= */}
        {stage === 'candle' && (
          <section
            className={`glass-card bottom-dock fade-in-up ${
              !candleBlown ? 'clickable-card' : ''
            }`}
            onClick={() => {
              if (!candleBlown) handleBlowCandle();
            }}
          >
            {!candleBlown ? (
              <p className="romantic-text lead-text">
                <SlowTypewriter
                  text={CONFIG.candle.litPrompt}
                  speed={CONFIG.typingSpeed.normal}
                />
              </p>
            ) : (
              <>
                <p className="romantic-text lead-text">
                  <SlowTypewriter
                    text={CONFIG.candle.blownOutPrompt}
                    speed={CONFIG.typingSpeed.normal}
                    onComplete={() => setCandleNextTyped(true)}
                  />
                </p>
                {candleNextTyped && (
                  <div className="btn-row pop-in">
                    <button
                      type="button"
                      className="btn-3d btn-rose"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStage('cake');
                      }}
                    >
                      {CONFIG.candle.nextButtonText}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* ================= STAGE 6: 3D CAKE + DRAGGABLE KNIFE ================= */}
        {stage === 'cake' && (
          <section className="glass-card bottom-dock fade-in-up">
            {!cakeCut ? (
              <>
                <p className="romantic-text lead-text">
                  <SlowTypewriter
                    text={CONFIG.cake.promptText}
                    speed={CONFIG.typingSpeed.normal}
                  />
                </p>
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn-3d btn-gold"
                    onClick={handleCutCake}
                  >
                    केक काटो 🎂🔪
                  </button>
                </div>
              </>
            ) : (
              <div className="celebration-banner pop-in">
                <h1 className="romantic-text celebration-title">
                  <SlowTypewriter
                    text={CONFIG.cake.celebrationText}
                    speed={36}
                  />
                </h1>
              </div>
            )}
          </section>
        )}

        {/* ================= STAGE 7: 3D UNROLLING ROYAL SCROLL CARD ================= */}
        {stage === 'card' && (
          <section className="scroll-stage-wrap">
            <div
              className="royal-scroll-3d"
              onPointerMove={handleCardPointerMove}
              onPointerLeave={() => setCardTilt({ rx: 0, ry: 0 })}
              style={{
                transform: `perspective(1200px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
              }}
            >
              <div className="scroll-roller roller-top" />
              <div className="scroll-parchment">
                <div className="scroll-ornament">✦ ❦ ✦</div>

                <h1 className="romantic-text scroll-title">
                  <SlowTypewriter
                    text={CONFIG.card.title}
                    speed={CONFIG.typingSpeed.slow}
                    start={true}
                    onComplete={() => setCardStep((s) => Math.max(s, 1))}
                  />
                </h1>

                {cardStep >= 1 && (
                  <h2 className="romantic-text scroll-subtitle">
                    <SlowTypewriter
                      text={CONFIG.card.subtitle}
                      speed={CONFIG.typingSpeed.normal}
                      start={cardStep >= 1}
                      onComplete={() => setCardStep((s) => Math.max(s, 2))}
                    />
                  </h2>
                )}

                {cardStep >= 2 && (
                  <p className="romantic-text scroll-message">
                    <SlowTypewriter
                      text={CONFIG.card.message}
                      speed={CONFIG.typingSpeed.card}
                      start={cardStep >= 2}
                      onComplete={() => setCardStep((s) => Math.max(s, 3))}
                    />
                  </p>
                )}

                {cardStep >= 3 && (
                  <p className="romantic-text scroll-callout">
                    <SlowTypewriter
                      text={CONFIG.card.callout}
                      speed={CONFIG.typingSpeed.normal}
                      start={cardStep >= 3}
                      onComplete={() => setCardStep((s) => Math.max(s, 4))}
                    />
                  </p>
                )}

                {cardStep >= 4 && (
                  <div className="btn-row pop-in">
                    <button
                      type="button"
                      className="btn-3d btn-rose"
                      onClick={() => {
                        setShayariStep(0);
                        setStage('shayari');
                      }}
                    >
                      {CONFIG.card.buttonText}
                    </button>
                  </div>
                )}
              </div>
              <div className="scroll-roller roller-bottom" />
            </div>
          </section>
        )}

        {/* ================= STAGE 8: SHAYARI + LOVE HIGHLIGHT + KITTEN THANK YOU ================= */}
        {stage === 'shayari' && (
          <section className="shayari-layout">
            <div className="glass-card shayari-card fade-in-up">
              <div className="shayari-lines">
                {CONFIG.shayari.lines.map((line, i) => (
                  <p
                    key={i}
                    className={`romantic-text shayari-line ${
                      shayariStep >= i ? 'visible' : ''
                    }`}
                  >
                    <SlowTypewriter
                      text={line}
                      speed={CONFIG.typingSpeed.shayari}
                      start={shayariStep >= i}
                      onComplete={() =>
                        setShayariStep((s) => Math.max(s, i + 1))
                      }
                    />
                  </p>
                ))}
              </div>

              {shayariStep >= CONFIG.shayari.lines.length && (
                <div className="love-highlight-box pop-in">
                  <p className="romantic-text love-highlight">
                    <SlowTypewriter
                      text={CONFIG.shayari.loveHighlight}
                      speed={CONFIG.typingSpeed.slow}
                      start={true}
                      onComplete={() =>
                        setShayariStep((s) =>
                          Math.max(s, CONFIG.shayari.lines.length + 1)
                        )
                      }
                    />
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Finale Badge below the 3D Kitten spreading both arms wide */}
            {shayariStep >= CONFIG.shayari.lines.length + 1 && (
              <div className="thank-you-finale pop-in">
                <span className="romantic-text thank-you-text">
                  <SlowTypewriter
                    text={CONFIG.shayari.thankYouText}
                    speed={75}
                    start={true}
                  />
                </span>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
