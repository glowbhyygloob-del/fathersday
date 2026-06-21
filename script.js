/* fathers_day/script.js */
document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const introOverlay = document.getElementById('overlay');
    const bgMusic = document.getElementById('bg-music');
    const portholes = document.querySelectorAll('.porthole-wrapper');
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close-btn');
    const modalOverlays = document.querySelectorAll('.modal-overlay');

    let audioCtx = null;

    // Beautiful procedural generation of ambient ocean noise using Web Audio API
    // This provides a seamless baseline wave sound layered perfectly with the main song
    function startAmbientSeaSounds() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            
            audioCtx = new AudioContext();
            
            // Generate pink/brownish noise buffer for smooth roaring ocean quality
            const bufferSize = 4 * audioCtx.sampleRate;
            const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                // Brown noise filter formula
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 3.5; // Gain compensation
            }
            
            const noiseSource = audioCtx.createBufferSource();
            noiseSource.buffer = noiseBuffer;
            noiseSource.loop = true;
            
            // Create a lowpass filter to mimic heavy water rolling
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.Q.value = 1;
            
            // Create a low frequency oscillator (LFO) to automate wave swelling parameters
            const lfo = audioCtx.createOscillator();
            lfo.frequency.value = 0.12; // Wave cycle roughly every 8 seconds
            
            const lfoGain = audioCtx.createGain();
            lfoGain.gain.value = 300; // Modulate cutoff frequency range
            
            const mainGain = audioCtx.createGain();
            mainGain.gain.value = 0.08; // Delicate, non-intrusive background volume
            
            // Connect modulation routing
            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);
            
            // Base setting for filter frequency
            filter.frequency.value = 400;
            
            // Connect audio graph
            noiseSource.connect(filter);
            filter.connect(mainGain);
            mainGain.connect(audioCtx.destination);
            
            // Turn on sound synthesis generators
            lfo.start();
            noiseSource.start();
        } catch (e) {
            console.log("Web Audio ambient synth bypassed or unsupported.");
        }
    }

    // Trigger opening sequences and cinematic play state
    startBtn.addEventListener('click', () => {
        // Smoothly fade out greeting panel
        introOverlay.classList.add('fade-out');
        
        // Safely play background soundtrack
        bgMusic.volume = 0.45;
        bgMusic.play().catch(err => console.log("Audio autoplay restriction: ", err));
        
        // Start synthesizing real-time custom wave nodes
        startAmbientSeaSounds();
    });

    // Porthole click interactions to launch corresponding structural modals
    portholes.forEach(porthole => {
        porthole.addEventListener('click', () => {
            const targetModalId = porthole.getAttribute('data-target');
            const targetModal = document.getElementById(targetModalId);
            if (targetModal) {
                targetModal.classList.add('active');
                // Subtle volume dip to pull emphasis closer onto letters
                bgMusic.semiMuted = true;
                bgMusic.volume = 0.15;
            }
        });
    });

    // Unified closing sequence function
    const closeModalWindows = () => {
        modals.forEach(modal => modal.classList.remove('active'));
        // Bring back original cinematic theme mixing levels smoothly
        if (bgMusic) {
            bgMusic.volume = 0.45;
        }
    };

    // Connect close triggers across cross-marks and window blurring overlays
    closeButtons.forEach(btn => btn.addEventListener('click', closeModalWindows));
    modalOverlays.forEach(overlay => overlay.addEventListener('click', closeModalWindows));

    // Support close commands over standard escape key configurations
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModalWindows();
        }
    });
});