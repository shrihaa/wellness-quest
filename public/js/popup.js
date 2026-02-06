/**
 * Retro Gaming Popup System
 * Reusable popup with Lottie animations
 */

class GamePopup {
    constructor() {
        this.overlay = null;
        this.lottieInstance = null;
        this.init();
    }

    init() {
        // Create popup HTML structure if it doesn't exist
        if (!document.getElementById('game-popup-overlay')) {
            const popupHTML = `
                <div id="game-popup-overlay" class="popup-overlay">
                    <div class="popup-container" id="game-popup-container">
                        <button class="popup-close" id="popup-close-btn">&times;</button>
                        <div class="popup-animation" id="popup-animation"></div>
                        <h2 class="popup-title" id="popup-title">Title</h2>
                        <p class="popup-description" id="popup-description">Description text goes here.</p>
                        <div class="popup-buttons" id="popup-buttons"></div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', popupHTML);
        }

        this.overlay = document.getElementById('game-popup-overlay');

        // Close on overlay click
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.close();
            }
        });

        // Close button
        document.getElementById('popup-close-btn').addEventListener('click', () => {
            this.close();
        });

        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.overlay.classList.contains('show')) {
                this.close();
            }
        });
    }

    /**
     * Show popup with custom configuration
     * @param {Object} config - Configuration object
     * @param {string} config.type - Popup type: 'success', 'error', 'warning', 'info'
     * @param {string} config.title - Popup title
     * @param {string} config.description - Popup description text
     * @param {string} config.animation - Lottie animation URL or one of: 'success', 'error', 'warning', 'info'
     * @param {Array} config.buttons - Array of button objects {text, style, onClick}
     * @param {boolean} config.closeOnOverlay - Allow closing by clicking overlay (default: true)
     */
    show(config) {
        const {
            type = 'info',
            title = 'Notification',
            description = '',
            animation = type,
            buttons = [{ text: 'OK', style: 'primary' }],
            closeOnOverlay = true
        } = config;

        const container = document.getElementById('game-popup-container');
        const titleEl = document.getElementById('popup-title');
        const descEl = document.getElementById('popup-description');
        const buttonsEl = document.getElementById('popup-buttons');
        const animationEl = document.getElementById('popup-animation');

        // Set type class
        container.className = `popup-container ${type}`;

        // Set content
        titleEl.textContent = title;
        descEl.textContent = description;

        // Load Lottie animation
        this.loadAnimation(animation, animationEl);

        // Create buttons
        buttonsEl.innerHTML = '';
        buttons.forEach((btn, index) => {
            const button = document.createElement('button');
            button.className = `popup-btn popup-btn-${btn.style || 'primary'}`;
            button.textContent = btn.text;
            button.addEventListener('click', () => {
                this.close();
                if (btn.onClick) {
                    btn.onClick();
                }
            });
            buttonsEl.appendChild(button);
        });

        // Show overlay
        this.overlay.classList.add('show');

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    /**
     * Load Lottie animation
     * @param {string} animationSource - URL or preset name
     * @param {HTMLElement} container - Container element
     */
    loadAnimation(animationSource, container) {
        // Destroy previous animation
        if (this.lottieInstance) {
            this.lottieInstance.destroy();
        }

        // Clear container
        container.innerHTML = '';

        // Preset animations
        const presetAnimations = {
            success: '../animations/success.json',
            error: '../animations/error.json',
            warning: '../animations/confirm.json',
            points: '../animations/needmorepoints.json',
            deleted: '../animations/delete.json',
            deleteaccount: '../animations/warning.json',
            confetti: '../animations/confetti.json',
            unlocked: '../animations/unlocked.json',
            upgraded: '../animations/upgraded.json',
            welcome: '../animations/welcome.json'
        };

        const animationURL = presetAnimations[animationSource] || animationSource;

        // Load animation
        if (typeof lottie !== 'undefined') {
            this.lottieInstance = lottie.loadAnimation({
                container: container,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                path: animationURL
            });
        } else {
            // Fallback if Lottie is not loaded
            container.innerHTML = '<div style="font-size: 60px; line-height: 120px;">✨</div>';
        }
    }

    /**
     * Close popup
     */
    close() {
        this.overlay.classList.remove('show');
        document.body.style.overflow = '';

        // Destroy animation after transition
        
            if (this.lottieInstance) {
                this.lottieInstance.destroy();
                this.lottieInstance = null;
            }
    }

    /**
     * Quick success popup
     */
    success(title, description, onOk) {
        this.show({
            type: 'success',
            title: title,
            description: description,
            animation: 'success',
            buttons: [{
                text: 'OK',
                style: 'success',
                onClick: onOk
            }]
        });
    }

    /**
     * Quick error popup
     */
    error(title, description, onOk) {
        this.show({
            type: 'error',
            title: title,
            description: description,
            animation: 'error',
            buttons: [{
                text: 'OK',
                style: 'primary',
                onClick: onOk
            }]
        });
    }

    /**
     * Quick warning popup
     */
    warning(title, description, onOk) {
        this.show({
            type: 'warning',
            title: title,
            description: description,
            animation: 'warning',
            buttons: [{
                text: 'OK',
                style: 'primary',
                onClick: onOk
            }]
        });
    }

    /**
     * Quick info popup
     */
    info(title, description, onOk) {
        this.show({
            type: 'info',
            title: title,
            description: description,
            animation: 'info',
            buttons: [{
                text: 'OK',
                style: 'primary',
                onClick: onOk
            }]
        });
    }

    /**
     * Confirmation popup with OK/Cancel
     */
    confirm(title, description, onConfirm, onCancel) {
        this.show({
            type: 'warning',
            title: title,
            description: description,
            animation: 'deleteaccount',
            buttons: [
                {
                    text: 'Cancel',
                    style: 'secondary',
                    onClick: onCancel
                },
                {
                    text: 'OK',
                    style: 'primary',
                    onClick: onConfirm
                }
            ]
        });
    }
}

// Create global instance
const popup = new GamePopup();
