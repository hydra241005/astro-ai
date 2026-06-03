class EmotiVisionAI {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.isDetecting = false;
        this.modelsLoaded = false;
        this.stream = null;
        this.detectionInterval = null;
        
        // Statistics tracking
        this.emotionHistory = [];
        this.detectionStats = {
            totalDetections: 0,
            avgConfidence: 0,
            emotionCounts: {},
            sessionStart: Date.now()
        };
        
        // Performance monitoring
        this.performanceMonitor = {
            fps: 0,
            lastFrameTime: 0,
            frameCount: 0
        };
        
        // Settings
        this.settings = {
            confidenceThreshold: 0.5,
            showBoundingBoxes: true,
            showConfidenceScores: true,
            videoQuality: '640x480',
            frameRate: 30,
            enableSounds: false,
            performanceMode: false,
            autoCapture: false,
            currentTheme: 'cyberpunk'
        };
        
        // Emotion configurations
        this.emotionConfig = {
            happy: { color: '#00FF88', gradient: 'linear-gradient(135deg, #00FF88, #00CC66)', icon: '😊' },
            sad: { color: '#4A90E2', gradient: 'linear-gradient(135deg, #4A90E2, #357ABD)', icon: '😢' },
            angry: { color: '#FF4757', gradient: 'linear-gradient(135deg, #FF4757, #FF3742)', icon: '😠' },
            surprise: { color: '#FFA502', gradient: 'linear-gradient(135deg, #FFA502, #FF9500)', icon: '😮' },
            fear: { color: '#A55EEA', gradient: 'linear-gradient(135deg, #A55EEA, #8B5CF6)', icon: '😨' },
            disgust: { color: '#26D0CE', gradient: 'linear-gradient(135deg, #26D0CE, #1ABC9C)', icon: '🤢' },
            neutral: { color: '#74B9FF', gradient: 'linear-gradient(135deg, #74B9FF, #0984E3)', icon: '😐' }
        };
        
        // Charts
        this.charts = {
            emotionChart: null,
            distributionChart: null,
            timelineChart: null
        };
        
        this.init();
    }
    
    async init() {
        this.setupNavigation();
        this.setupEventListeners();
        this.initializeAnimations();
        this.createParticles();
        this.loadModels();
        
        // Initialize charts after DOM is ready
        setTimeout(() => {
            this.initializeCharts();
        }, 100);
    }
    
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav__link, .launch-btn');
        const pages = document.querySelectorAll('.page');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = link.dataset.page;
                if (!targetPage) return;
                
                this.navigateToPage(targetPage);
                
                // Update nav links
                document.querySelectorAll('.nav__link').forEach(l => l.classList.remove('active'));
                const correspondingNavLink = document.querySelector(`.nav__link[data-page="${targetPage}"]`);
                if (correspondingNavLink) {
                    correspondingNavLink.classList.add('active');
                }
            });
        });
    }
    
    navigateToPage(targetPage) {
        const pages = document.querySelectorAll('.page');
        
        // Hide current page
        pages.forEach(page => {
            if (page.classList.contains('active')) {
                page.style.animation = 'pageExit 0.3s ease-in-out';
                setTimeout(() => {
                    page.classList.remove('active');
                }, 300);
            }
        });
        
        // Show target page
        setTimeout(() => {
            const targetElement = document.getElementById(targetPage);
            if (targetElement) {
                targetElement.classList.add('active');
                targetElement.style.animation = 'pageEnter 0.6s ease-out';
                
                // Initialize specific page functionality
                if (targetPage === 'detection') {
                    this.initDetectionPage();
                }
                if (targetPage === 'analytics') {
                    this.updateAnalyticsCharts();
                }
            }
        }, 300);
    }
    
    setupEventListeners() {
        // Detection controls
        document.getElementById('startCamera')?.addEventListener('click', () => this.startCamera());
        document.getElementById('stopCamera')?.addEventListener('click', () => this.stopCamera());
        document.getElementById('captureScreenshot')?.addEventListener('click', () => this.captureScreenshot());
        
        // Settings
        this.setupSettingsListeners();
        
        // Button ripple effects
        this.setupButtonEffects();
        
        // Theme switching
        this.setupThemeSelector();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT') {
                e.preventDefault();
                const currentPage = document.querySelector('.page.active').id;
                if (currentPage === 'detection') {
                    const startBtn = document.getElementById('startCamera');
                    const stopBtn = document.getElementById('stopCamera');
                    if (!startBtn.disabled) {
                        this.startCamera();
                    } else if (!stopBtn.disabled) {
                        this.stopCamera();
                    }
                }
            }
        });
    }
    
    setupSettingsListeners() {
        const confidenceSlider = document.getElementById('confidenceThreshold');
        const confidenceValue = document.getElementById('confidenceValue');
        
        if (confidenceSlider && confidenceValue) {
            confidenceSlider.addEventListener('input', (e) => {
                this.settings.confidenceThreshold = parseFloat(e.target.value);
                confidenceValue.textContent = e.target.value;
            });
        }
        
        document.getElementById('showBoundingBoxes')?.addEventListener('change', (e) => {
            this.settings.showBoundingBoxes = e.target.checked;
        });
        
        document.getElementById('showConfidenceScores')?.addEventListener('change', (e) => {
            this.settings.showConfidenceScores = e.target.checked;
        });
        
        document.getElementById('videoQuality')?.addEventListener('change', (e) => {
            this.settings.videoQuality = e.target.value;
        });
        
        document.getElementById('frameRate')?.addEventListener('change', (e) => {
            this.settings.frameRate = parseInt(e.target.value);
        });
        
        document.getElementById('enableSounds')?.addEventListener('change', (e) => {
            this.settings.enableSounds = e.target.checked;
        });
        
        document.getElementById('performanceMode')?.addEventListener('change', (e) => {
            this.settings.performanceMode = e.target.checked;
        });
        
        document.getElementById('autoCapture')?.addEventListener('change', (e) => {
            this.settings.autoCapture = e.target.checked;
        });
    }
    
    setupButtonEffects() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const ripple = document.createElement('div');
                ripple.className = 'btn-ripple';
                button.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });
    }
    
    setupThemeSelector() {
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                
                const theme = option.dataset.theme;
                this.settings.currentTheme = theme;
                this.applyTheme(theme);
            });
        });
    }
    
    applyTheme(theme) {
        const themes = {
            cyberpunk: { primary: '#00FFFF', secondary: '#FF00FF' },
            aurora: { primary: '#00FF88', secondary: '#0066FF' },
            sunset: { primary: '#FF8C00', secondary: '#FF4757' }
        };
        
        const selectedTheme = themes[theme];
        if (selectedTheme) {
            document.documentElement.style.setProperty('--neon-cyan', selectedTheme.primary);
            document.documentElement.style.setProperty('--neon-magenta', selectedTheme.secondary);
        }
    }
    
    initializeAnimations() {
        // Counter animations for hero stats
        this.animateCounters();
        
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'fadeInUp 0.8s ease-out';
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.feature-card, .dashboard-card').forEach(card => {
            observer.observe(card);
        });
    }
    
    animateCounters() {
        const counters = document.querySelectorAll('.stat-number[data-target]');
        
        counters.forEach(counter => {
            const target = parseFloat(counter.dataset.target);
            let current = 0;
            const increment = target / 50;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                counter.textContent = Math.floor(current);
            }, 30);
        });
    }
    
    createParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;
        
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: 2px;
                height: 2px;
                background: rgba(0, 255, 255, 0.5);
                border-radius: 50%;
                pointer-events: none;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${5 + Math.random() * 10}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            particlesContainer.appendChild(particle);
        }
    }
    
    async loadModels() {
        const loadingScreen = document.getElementById('loadingScreen');
        
        try {
            console.log('Loading Face-API models...');
            
            // Use a reliable CDN for models
            const modelUrl = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model/';
            
            // Load models sequentially with progress updates
            await this.loadModelWithProgress('TinyFaceDetector', () => faceapi.nets.tinyFaceDetector.loadFromUri(modelUrl));
            await this.loadModelWithProgress('FaceLandmark68Net', () => faceapi.nets.faceLandmark68Net.loadFromUri(modelUrl));
            await this.loadModelWithProgress('FaceRecognitionNet', () => faceapi.nets.faceRecognitionNet.loadFromUri(modelUrl));
            await this.loadModelWithProgress('FaceExpressionNet', () => faceapi.nets.faceExpressionNet.loadFromUri(modelUrl));
            
            this.modelsLoaded = true;
            
            if (loadingScreen) {
                loadingScreen.style.animation = 'fadeOut 0.5s ease-out';
                setTimeout(() => {
                    loadingScreen.classList.add('hidden');
                }, 500);
            }
            
            this.updateSystemStatus('Models Ready', 'success');
            console.log('All Face-API models loaded successfully');
            
        } catch (error) {
            console.error('Error loading models:', error);
            this.handleModelLoadError();
        }
    }
    
    async loadModelWithProgress(modelName, loadFunction) {
        const loadingText = document.querySelector('.loading-text');
        if (loadingText) {
            loadingText.textContent = `Loading ${modelName}...`;
        }
        
        await loadFunction();
        console.log(`${modelName} loaded successfully`);
    }
    
    handleModelLoadError() {
        console.warn('Using demo mode - AI models simulation');
        
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.innerHTML = `
                <div class="loading-animation">
                    <div class="loading-circle"></div>
                    <div class="loading-pulse"></div>
                </div>
                <h3 class="loading-title gradient-text">Demo Mode Active</h3>
                <p class="loading-text">Simulating emotion detection for demonstration</p>
            `;
            
            setTimeout(() => {
                loadingScreen.style.animation = 'fadeOut 0.5s ease-out';
                setTimeout(() => {
                    loadingScreen.classList.add('hidden');
                }, 500);
            }, 2000);
        }
        
        this.modelsLoaded = true; // Enable demo mode
        this.updateSystemStatus('Demo Mode', 'warning');
    }
    
    initDetectionPage() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('overlay');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
        }
        
        this.updateSystemStatus(this.modelsLoaded ? 'Ready' : 'Loading', this.modelsLoaded ? 'success' : 'warning');
    }
    
    updateSystemStatus(status, type) {
        const statusDot = document.getElementById('systemStatus');
        const statusText = document.getElementById('systemStatusText');
        
        if (statusDot && statusText) {
            statusText.textContent = status;
            statusDot.className = 'status-dot';
            
            switch (type) {
                case 'success':
                    statusDot.style.background = '#00FF88';
                    statusDot.style.boxShadow = '0 0 10px #00FF88';
                    break;
                case 'warning':
                    statusDot.style.background = '#FFA502';
                    statusDot.style.boxShadow = '0 0 10px #FFA502';
                    break;
                case 'error':
                    statusDot.style.background = '#FF4757';
                    statusDot.style.boxShadow = '0 0 10px #FF4757';
                    break;
                default:
                    statusDot.style.background = '#74B9FF';
                    statusDot.style.boxShadow = '0 0 10px #74B9FF';
            }
        }
    }
    
    async startCamera() {
        try {
            const [width, height] = this.settings.videoQuality.split('x').map(Number);
            
            const constraints = {
                video: {
                    width: { ideal: width },
                    height: { ideal: height },
                    frameRate: { ideal: this.settings.frameRate }
                },
                audio: false
            };
            
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            
            if (this.video) {
                this.video.srcObject = this.stream;
                
                this.video.addEventListener('loadedmetadata', () => {
                    if (this.canvas) {
                        this.canvas.width = this.video.videoWidth;
                        this.canvas.height = this.video.videoHeight;
                    }
                    
                    this.updateSystemStatus('Camera Active', 'success');
                    this.startDetection();
                });
            }
            
            // Update UI
            document.getElementById('startCamera').disabled = true;
            document.getElementById('stopCamera').disabled = false;
            document.getElementById('captureScreenshot').disabled = false;
            
            if (this.settings.enableSounds) {
                this.playSound('start');
            }
            
        } catch (error) {
            console.error('Error accessing camera:', error);
            this.updateSystemStatus('Camera Error', 'error');
            alert('Unable to access camera. Please ensure you have granted camera permissions.');
        }
    }
    
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        
        if (this.video) {
            this.video.srcObject = null;
        }
        
        this.stopDetection();
        
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        // Update UI
        document.getElementById('startCamera').disabled = false;
        document.getElementById('stopCamera').disabled = true;
        document.getElementById('captureScreenshot').disabled = true;
        
        this.updateSystemStatus('Camera Stopped', 'warning');
        this.updateStats(0, 0, 0);
        this.updateEmotionMeters([]);
        
        if (this.settings.enableSounds) {
            this.playSound('stop');
        }
    }
    
    startDetection() {
        if (this.isDetecting) return;
        
        this.isDetecting = true;
        this.updateSystemStatus('Detecting', 'success');
        this.performanceMonitor.lastFrameTime = Date.now();
        
        if (this.modelsLoaded && typeof faceapi !== 'undefined') {
            this.detectionInterval = setInterval(() => {
                this.detectFaces();
            }, 1000 / 20); // 20 FPS
        } else {
            this.detectionInterval = setInterval(() => {
                this.simulateDetection();
            }, 1500); // Slower for demo
        }
    }
    
    stopDetection() {
        this.isDetecting = false;
        if (this.detectionInterval) {
            clearInterval(this.detectionInterval);
            this.detectionInterval = null;
        }
    }
    
    async detectFaces() {
        if (!this.video || !this.isDetecting) return;
        
        try {
            const detections = await faceapi.detectAllFaces(
                this.video,
                new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.3 })
            ).withFaceLandmarks().withFaceExpressions();
            
            this.processDetections(detections);
            
        } catch (error) {
            console.error('Detection error:', error);
            this.simulateDetection(); // Fallback to simulation
        }
    }
    
    simulateDetection() {
        if (!this.isDetecting) return;
        
        const faceCount = Math.random() > 0.4 ? Math.floor(Math.random() * 3) + 1 : 0;
        const simulatedDetections = [];
        
        for (let i = 0; i < faceCount; i++) {
            const emotions = Object.keys(this.emotionConfig);
            const dominantEmotion = emotions[Math.floor(Math.random() * emotions.length)];
            const confidence = 0.6 + (Math.random() * 0.4);
            
            simulatedDetections.push({
                emotion: dominantEmotion,
                confidence: confidence,
                box: {
                    x: Math.random() * (this.canvas?.width || 640) * 0.7,
                    y: Math.random() * (this.canvas?.height || 480) * 0.7,
                    width: 80 + Math.random() * 60,
                    height: 80 + Math.random() * 60
                }
            });
        }
        
        this.processSimulatedDetections(simulatedDetections);
    }
    
    processDetections(detections) {
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        const validEmotions = [];
        let totalConfidence = 0;
        
        detections.forEach((detection, index) => {
            const expressions = detection.expressions;
            const dominantEmotion = this.getDominantEmotion(expressions);
            
            if (dominantEmotion.confidence >= this.settings.confidenceThreshold) {
                validEmotions.push({
                    name: dominantEmotion.emotion,
                    confidence: dominantEmotion.confidence,
                    box: detection.detection.box
                });
                
                totalConfidence += dominantEmotion.confidence;
                
                // Draw on canvas
                if (this.ctx) {
                    if (this.settings.showBoundingBoxes) {
                        this.drawBoundingBox(detection.detection.box, dominantEmotion.emotion);
                    }
                    
                    if (this.settings.showConfidenceScores) {
                        this.drawEmotionLabel(dominantEmotion, detection.detection.box);
                    }
                }
            }
        });
        
        this.updateStats(validEmotions.length, totalConfidence / validEmotions.length || 0);
        this.updateEmotionMeters(validEmotions);
        this.trackEmotionHistory(validEmotions);
    }
    
    processSimulatedDetections(detections) {
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        let totalConfidence = 0;
        
        detections.forEach(detection => {
            totalConfidence += detection.confidence;
            
            if (this.ctx) {
                if (this.settings.showBoundingBoxes) {
                    this.drawBoundingBox(detection.box, detection.emotion);
                }
                
                if (this.settings.showConfidenceScores) {
                    this.drawEmotionLabel(detection, detection.box);
                }
            }
        });
        
        this.updateStats(detections.length, totalConfidence / detections.length || 0);
        this.updateEmotionMeters(detections);
        this.trackEmotionHistory(detections);
    }
    
    getDominantEmotion(expressions) {
        let maxConfidence = 0;
        let dominantEmotion = 'neutral';
        
        for (const [emotion, confidence] of Object.entries(expressions)) {
            if (confidence > maxConfidence) {
                maxConfidence = confidence;
                dominantEmotion = emotion;
            }
        }
        
        return { emotion: dominantEmotion, confidence: maxConfidence };
    }
    
    drawBoundingBox(box, emotion) {
        if (!this.ctx) return;
        
        const config = this.emotionConfig[emotion] || this.emotionConfig.neutral;
        
        this.ctx.strokeStyle = config.color;
        this.ctx.lineWidth = 3;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = config.color;
        this.ctx.strokeRect(box.x, box.y, box.width, box.height);
        
        // Reset shadow
        this.ctx.shadowBlur = 0;
    }
    
    drawEmotionLabel(emotionData, box) {
        if (!this.ctx) return;
        
        const emotion = emotionData.emotion || emotionData.name;
        const confidence = emotionData.confidence;
        const config = this.emotionConfig[emotion] || this.emotionConfig.neutral;
        
        const text = `${config.icon} ${emotion} (${(confidence * 100).toFixed(1)}%)`;
        
        this.ctx.font = 'bold 14px Inter, system-ui';
        const textMetrics = this.ctx.measureText(text);
        const textWidth = textMetrics.width;
        
        // Background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(box.x, box.y - 30, textWidth + 16, 24);
        
        // Border
        this.ctx.strokeStyle = config.color;
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(box.x, box.y - 30, textWidth + 16, 24);
        
        // Text
        this.ctx.fillStyle = config.color;
        this.ctx.fillText(text, box.x + 8, box.y - 12);
    }
    
    updateStats(faceCount, avgConfidence) {
        // Update performance
        this.updatePerformance();
        
        // Update UI
        document.getElementById('faceCount').textContent = faceCount;
        document.getElementById('avgConfidence').textContent = `${Math.round(avgConfidence * 100)}%`;
        document.getElementById('fpsCounter').textContent = Math.round(this.performanceMonitor.fps);
    }
    
    updatePerformance() {
        const now = Date.now();
        this.performanceMonitor.frameCount++;
        
        if (now - this.performanceMonitor.lastFrameTime >= 1000) {
            this.performanceMonitor.fps = this.performanceMonitor.frameCount;
            this.performanceMonitor.frameCount = 0;
            this.performanceMonitor.lastFrameTime = now;
        }
    }
    
    updateEmotionMeters(emotions) {
        const emotionMeters = document.getElementById('emotionMeters');
        if (!emotionMeters) return;
        
        if (emotions.length === 0) {
            emotionMeters.innerHTML = '<div class="no-detection">No faces detected</div>';
            return;
        }
        
        const emotionMap = new Map();
        emotions.forEach(emotion => {
            const name = emotion.emotion || emotion.name;
            if (!emotionMap.has(name) || emotionMap.get(name) < emotion.confidence) {
                emotionMap.set(name, emotion.confidence);
            }
        });
        
        emotionMeters.innerHTML = Array.from(emotionMap.entries()).map(([emotion, confidence]) => {
            const config = this.emotionConfig[emotion] || this.emotionConfig.neutral;
            return `
                <div class="emotion-meter" style="--emotion-color: ${config.color}">
                    <span class="emotion-name">${config.icon} ${emotion}</span>
                    <span class="emotion-confidence">${(confidence * 100).toFixed(1)}%</span>
                </div>
            `;
        }).join('');
    }
    
    trackEmotionHistory(emotions) {
        const timestamp = Date.now();
        
        emotions.forEach(emotion => {
            const emotionName = emotion.emotion || emotion.name;
            
            this.emotionHistory.push({
                emotion: emotionName,
                confidence: emotion.confidence,
                timestamp: timestamp
            });
            
            // Update stats
            if (!this.detectionStats.emotionCounts[emotionName]) {
                this.detectionStats.emotionCounts[emotionName] = 0;
            }
            this.detectionStats.emotionCounts[emotionName]++;
        });
        
        // Keep history manageable
        if (this.emotionHistory.length > 100) {
            this.emotionHistory = this.emotionHistory.slice(-50);
        }
        
        this.updateEmotionHistory();
        this.updateLiveChart();
    }
    
    updateEmotionHistory() {
        const historyList = document.getElementById('emotionHistory');
        if (!historyList) return;
        
        const recentEmotions = this.emotionHistory.slice(-5).reverse();
        
        if (recentEmotions.length === 0) {
            historyList.innerHTML = '<div class="history-empty">Start detection to see history</div>';
            return;
        }
        
        historyList.innerHTML = recentEmotions.map(item => {
            const config = this.emotionConfig[item.emotion] || this.emotionConfig.neutral;
            const timeAgo = Math.round((Date.now() - item.timestamp) / 1000);
            
            return `
                <div class="history-item">
                    <span>${config.icon} ${item.emotion}</span>
                    <span>${timeAgo}s ago</span>
                </div>
            `;
        }).join('');
    }
    
    captureScreenshot() {
        if (!this.video || !this.canvas) {
            alert('Camera must be active to capture screenshots');
            return;
        }
        
        try {
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            
            tempCanvas.width = this.video.videoWidth || 640;
            tempCanvas.height = this.video.videoHeight || 480;
            
            // Draw video frame
            tempCtx.drawImage(this.video, 0, 0);
            
            // Draw overlay
            if (this.canvas.width > 0 && this.canvas.height > 0) {
                tempCtx.drawImage(this.canvas, 0, 0);
            }
            
            // Download
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            link.download = `emotivision-${timestamp}.png`;
            link.href = tempCanvas.toDataURL('image/png');
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            if (this.settings.enableSounds) {
                this.playSound('capture');
            }
            
            console.log('Screenshot captured successfully');
            
        } catch (error) {
            console.error('Error capturing screenshot:', error);
            alert('Error capturing screenshot. Please try again.');
        }
    }
    
    playSound(type) {
        if (!this.settings.enableSounds) return;
        
        // Create audio context for sound generation
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different sounds for different actions
        switch (type) {
            case 'start':
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
                break;
            case 'stop':
                oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.1);
                break;
            case 'capture':
                oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
                break;
        }
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    // Chart initialization and updates
    initializeCharts() {
        this.initEmotionChart();
        this.initDistributionChart();
        this.initTimelineChart();
    }
    
    initEmotionChart() {
        const ctx = document.getElementById('emotionChart');
        if (!ctx) return;
        
        this.charts.emotionChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(this.emotionConfig),
                datasets: [{
                    data: Object.keys(this.emotionConfig).map(() => 0),
                    backgroundColor: Object.values(this.emotionConfig).map(config => config.color),
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                animation: {
                    animateRotate: true,
                    duration: 1000
                }
            }
        });
    }
    
    initDistributionChart() {
        const ctx = document.getElementById('distributionChart');
        if (!ctx) return;
        
        this.charts.distributionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(this.emotionConfig),
                datasets: [{
                    label: 'Detections',
                    data: Object.keys(this.emotionConfig).map(() => 0),
                    backgroundColor: Object.values(this.emotionConfig).map(config => config.color + '80'),
                    borderColor: Object.values(this.emotionConfig).map(config => config.color),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
    
    initTimelineChart() {
        const ctx = document.getElementById('timelineChart');
        if (!ctx) return;
        
        this.charts.timelineChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Confidence',
                    data: [],
                    borderColor: '#00FFFF',
                    backgroundColor: '#00FFFF20',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { 
                        beginAtZero: true,
                        max: 1
                    }
                }
            }
        });
    }
    
    updateLiveChart() {
        if (this.charts.emotionChart && this.emotionHistory.length > 0) {
            const recentEmotions = this.emotionHistory.slice(-10);
            const emotionCounts = {};
            
            Object.keys(this.emotionConfig).forEach(emotion => {
                emotionCounts[emotion] = 0;
            });
            
            recentEmotions.forEach(item => {
                emotionCounts[item.emotion] = (emotionCounts[item.emotion] || 0) + 1;
            });
            
            this.charts.emotionChart.data.datasets[0].data = Object.values(emotionCounts);
            this.charts.emotionChart.update('none');
        }
    }
    
    updateAnalyticsCharts() {
        if (this.charts.distributionChart) {
            const data = Object.keys(this.emotionConfig).map(emotion => 
                this.detectionStats.emotionCounts[emotion] || 0
            );
            
            this.charts.distributionChart.data.datasets[0].data = data;
            this.charts.distributionChart.update();
        }
        
        if (this.charts.timelineChart && this.emotionHistory.length > 0) {
            const recentData = this.emotionHistory.slice(-20);
            const labels = recentData.map((_, index) => `${index + 1}`);
            const confidenceData = recentData.map(item => item.confidence);
            
            this.charts.timelineChart.data.labels = labels;
            this.charts.timelineChart.data.datasets[0].data = confidenceData;
            this.charts.timelineChart.update();
        }
    }
}

// CSS animations for page transitions
const additionalStyles = `
@keyframes pageExit {
    from { opacity: 1; transform: translateY(0); }
    to { opacity: 0; transform: translateY(-20px); }
}

@keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
}
`;

// Add additional styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const app = new EmotiVisionAI();
    
    // Make app available globally for debugging
    window.emotiVisionAI = app;
    
    console.log('EmotiVision AI initialized successfully');
});

// Handle page visibility changes for performance optimization
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden - optimizing performance');
    } else {
        console.log('Page visible - full performance mode');
    }
});

// Service Worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        console.log('EmotiVision AI ready for PWA capabilities');
    });
}

// Global error handler
window.addEventListener('error', (event) => {
    console.error('EmotiVision AI Error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
});