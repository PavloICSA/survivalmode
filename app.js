// --- Haptic Feedback System ---
window.haptics = {
    available: 'vibrate' in navigator,
    
    // Безопасная обертка для вибрации
    vibrate(pattern) {
        if (!this.available) return;
        try {
            navigator.vibrate(pattern);
        } catch (e) {
            console.error('Haptic feedback error:', e);
        }
    },
    
    // Легкий клик (15ms)
    click() {
        this.vibrate(15);
    },
    
    // Двойной клик (два коротких импульса)
    doubleClick() {
        this.vibrate([10, 20, 10]);
    },
    
    // Паттерн для вдоха (мягкое нарастание)
    breatheIn() {
        this.vibrate([5, 10, 10, 15, 15]);
    },
    
    // Паттерн для задержки дыхания (мягкий импульс)
    breatheHold() {
        this.vibrate([20]);
    },
    
    // Паттерн для выдоха (убывающий импульс)
    breatheOut() {
        this.vibrate([15, 10, 10, 5, 5]);
    },
    
    // Успешное действие
    success() {
        this.vibrate([10, 30, 20]);
    },
    
    // Внимание/предупреждение
    warning() {
        this.vibrate([30, 50, 30]);
    }
};

// --- Modal System ---
window.modal = {
    callback: null,
    show(type, title, message, confirmText = 'OK', cancelText = 'Cancel') {
        document.getElementById('modal-title').innerText = title;
        document.getElementById('modal-message').innerText = message;
        
        const cancelBtn = document.getElementById('modal-cancel-btn');
        const confirmBtn = document.getElementById('modal-confirm-btn');
        
        cancelBtn.innerText = cancelText;
        confirmBtn.innerText = confirmText;
        
        if (type === 'alert') {
            cancelBtn.style.display = 'none';
        } else {
            cancelBtn.style.display = 'block';
        }
        
        if (type === 'danger') {
            confirmBtn.className = 'px-4 py-2 rounded-xl font-medium bg-rose-900/20 hover:bg-rose-900/35 text-rose-200 border border-rose-400/30 hover:border-rose-400/50 focus:outline-none focus:ring-2 focus:ring-rose-400/40 transition-colors duration-200 cursor-pointer';
        } else {
            confirmBtn.className = 'px-4 py-2 rounded-xl font-medium bg-indigo-900/20 hover:bg-indigo-900/35 text-indigo-200 border border-indigo-400/30 hover:border-indigo-400/50 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 transition-colors duration-200 cursor-pointer';
        }
        
        document.getElementById('modal-system').classList.remove('hidden');
    },
    close(result) {
        document.getElementById('modal-system').classList.add('hidden');
        if (this.callback) {
            this.callback(result);
            this.callback = null;
        }
    }
};

window.showAlert = (title, message, buttonText = 'OK') => {
    return new Promise(resolve => {
        window.modal.callback = resolve;
        window.modal.show('alert', title, message, buttonText);
    });
};

window.showDanger = (title, message, confirmText = 'Confirm', cancelText = 'Cancel') => {
    return new Promise(resolve => {
        window.modal.callback = resolve;
        window.modal.show('danger', title, message, confirmText, cancelText);
    });
};

// --- Application Logic ---
const app = {
    currentScreen: 'ENERGY_SELECTION',
    currentEnergy: null,
    tasksCompleted: {},
    settings: {
        userName: 'Friend',
        sosContactNumber: '',
        crisisHelpline: '988',
        sosMessageTemplate: 'I am experiencing severe symptoms right now. I cannot talk, but I wanted you to know. Please check in via text when you can.',
        messagePresets: [
            'I need quiet support',
            'I\'m having a panic attack, please text me',
            'Please call me back urgently'
        ],
        hapticEnabled: true,
        customTasks: {
            1: [],
            2: [],
            3: []
        }
    },
    lastStateUpdate: null,
    breathingAnimationId: null,
    selectedEnergyForCustomTask: null,
    currentPanicTab: 'breathing',
    groundingStep: 0,

    taskRegistry: {
        1: [
            { id: 'l1_water', text: 'Take a single sip of water from a nearby glass or bottle.' },
            { id: 'l1_movement', text: 'Wiggle your toes and stretch your fingers for 5 seconds.' },
            { id: 'l1_reposition', text: 'Shift your body or turn over to a more comfortable position.' }
        ],
        2: [
            { id: 'l2_meds', text: 'Take your prescribed medications if scheduled.' },
            { id: 'l2_wash', text: 'Splash cool water on your face or wipe your hands.' },
            { id: 'l2_nourish', text: 'Eat something requiring zero prep (a banana, a yogurt, or a snack).' }
        ],
        3: [
            { id: 'l3_hydrate', text: 'Refill your water vessel fully.' },
            { id: 'l3_hygiene', text: 'Brush your teeth or use mouthwash.' },
            { id: 'l3_environment', text: 'Move one piece of trash or clutter away from your immediate resting space.' }
        ]
    },

    affirmations: {
        0: 'You are safe here.',
        1: 'You did a thing. Remarkable.',
        2: 'Look at you go. That matters.',
        3: 'Outstanding. You did it. Go rest now.'
    },

    init() {
        this.loadState();
        this.render();
    },

    loadState() {
        const savedState = localStorage.getItem('survival_mode_state');
        if (savedState) {
            const state = JSON.parse(savedState);
            this.currentEnergy = state.energyLevel;
            this.tasksCompleted = state.tasksCompleted || {};
            this.lastStateUpdate = state.lastStateUpdate;
        }

        const savedSettings = localStorage.getItem('survival_mode_settings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }

        this.currentScreen = this.currentEnergy === null ? 'ENERGY_SELECTION' : 'DASHBOARD';
    },

    saveState() {
        const state = {
            energyLevel: this.currentEnergy,
            tasksCompleted: this.tasksCompleted,
            lastStateUpdate: new Date().toISOString()
        };
        localStorage.setItem('survival_mode_state', JSON.stringify(state));
    },

    saveSettings() {
        localStorage.setItem('survival_mode_settings', JSON.stringify(this.settings));
    },

    saveSettingsFromInput() {
        this.settings.userName = document.getElementById('setting-name').value;
        this.settings.sosContactNumber = document.getElementById('setting-phone').value;
        this.settings.crisisHelpline = document.getElementById('setting-helpline').value;
        this.settings.sosMessageTemplate = document.getElementById('setting-message').value;
        this.settings.messagePresets = [
            document.getElementById('setting-preset-1').value || 'I need quiet support',
            document.getElementById('setting-preset-2').value || 'I\'m having a panic attack, please text me',
            document.getElementById('setting-preset-3').value || 'Please call me back urgently'
        ];
        this.settings.hapticEnabled = document.getElementById('setting-haptic').checked;
        this.saveSettings();
    },

    selectEnergy(level) {
        this.currentEnergy = level;
        this.tasksCompleted = {};
        this.currentScreen = 'DASHBOARD';
        this.saveState();
        
        // Haptic feedback для выбора уровня энергии
        if (this.settings.hapticEnabled) {
            window.haptics.doubleClick();
        }
        
        this.render();
    },

    toggleTask(taskId) {
        this.tasksCompleted[taskId] = !this.tasksCompleted[taskId];
        this.saveState();
        
        // Haptic feedback для переключения чекбокса
        if (this.settings.hapticEnabled) {
            if (this.tasksCompleted[taskId]) {
                window.haptics.success();
            } else {
                window.haptics.click();
            }
        }
        
        this.renderTasks();
        this.renderAffirmation();
    },

    resetEnergyLevel() {
        this.currentEnergy = null;
        this.tasksCompleted = {};
        this.currentScreen = 'ENERGY_SELECTION';
        this.stopBreathingHaptics();
        this.closeSettings();
        this.saveState();
        this.render();
    },

    async resetAllData() {
        const confirmed = await window.showDanger(
            'Reset All Data?',
            'This will permanently clear all your tasks, completion progress, and settings.',
            'Reset Everything',
            'Cancel'
        );

        if (confirmed) {
            localStorage.clear();
            this.currentEnergy = null;
            this.tasksCompleted = {};
            this.stopBreathingHaptics();
            this.settings = {
                userName: 'Friend',
                sosContactNumber: '',
                crisisHelpline: '988',
                sosMessageTemplate: 'I am experiencing severe symptoms right now. I cannot talk, but I wanted you to know. Please check in via text when you can.',
                messagePresets: [
                    'I need quiet support',
                    'I\'m having a panic attack, please text me',
                    'Please call me back urgently'
                ],
                hapticEnabled: true,
                customTasks: {
                    1: [],
                    2: [],
                    3: []
                }
            };
            this.currentScreen = 'ENERGY_SELECTION';
            this.closeSettings();
            this.saveState();
            this.render();
            
            // Haptic feedback для сброса данных
            if (this.settings.hapticEnabled) {
                window.haptics.doubleClick();
            }
        }
    },

    enterPanicMode() {
        this.currentScreen = 'PANIC_MODE';
        document.getElementById('screen-panic').classList.remove('hidden');
        document.getElementById('screen-panic').classList.add('flex');
        
        // Haptic feedback при входе в режим паники
        if (this.settings.hapticEnabled) {
            window.haptics.warning();
        }
        
        // Запуск синхронизированной вибрации с дыханием
        this.startBreathingHaptics();
    },

    exitPanicMode() {
        this.currentScreen = 'DASHBOARD';
        document.getElementById('screen-panic').classList.add('hidden');
        document.getElementById('screen-panic').classList.remove('flex');
        
        // Остановить дыхательную вибрацию
        this.stopBreathingHaptics();
        
        // Reset grounding exercise
        this.resetGrounding();
        
        // Reset to breathing tab
        this.switchPanicTab('breathing');
        
        // Haptic feedback при выходе из режима паники
        if (this.settings.hapticEnabled) {
            window.haptics.success();
        }
    },

    async triggerSOS() {
        // Показываем выбор между контактом и горячей линией
        const action = await window.showSOSOptions();
        
        if (action === 'contact') {
            await this.sendSOSToContact();
        } else if (action === 'hotline') {
            await this.callCrisisHotline();
        }
    },

    async sendSOSToContact() {
        const phoneNumber = this.settings.sosContactNumber;
        
        if (!phoneNumber) {
            await window.showAlert(
                'Emergency Contact Required',
                'Please add your emergency contact number in settings before using this action.'
            );
            return;
        }

        // Показываем выбор шаблона сообщения
        await this.showMessagePresetSelection();
    },

    async showMessagePresetSelection() {
        const presets = this.settings.messagePresets;
        const custom = this.settings.sosMessageTemplate;
        
        // Show styled confirmation before system SMS dialog
        const confirmed = await window.showDanger(
            'Send SOS Message',
            `Message to send:\n\n"${custom}"\n\nTo: ${this.settings.sosContactNumber}`,
            'Send',
            'Cancel'
        );

        if (confirmed) {
            // Haptic feedback before sending
            if (this.settings.hapticEnabled) {
                window.haptics.success();
            }
            
            // Copy message and number to clipboard
            navigator.clipboard.writeText(`${this.settings.sosContactNumber}: ${custom}`).catch(err => {
                console.log('Clipboard copy failed:', err);
            });
            
            // Open sms: protocol
            // The browser's system dialog is unavoidable for security reasons
            const smsLink = document.createElement('a');
            smsLink.href = `sms:${this.settings.sosContactNumber}?body=${encodeURIComponent(custom)}`;
            smsLink.click();
        }
    },

    async callCrisisHotline() {
        const helpline = this.settings.crisisHelpline;
        
        if (!helpline) {
            await window.showAlert(
                'Crisis Hotline Not Set',
                'Please add a crisis hotline number in settings.'
            );
            return;
        }

        // Show styled confirmation BEFORE system dialog
        const confirmed = await window.showDanger(
            'Call Crisis Hotline',
            `Ready to call:\n\n${helpline}\n\nYou are not alone. Help is available.`,
            'Call Now',
            'Cancel'
        );

        if (confirmed) {
            // Haptic feedback before call
            if (this.settings.hapticEnabled) {
                window.haptics.success();
            }
            
            // Copy number to clipboard
            navigator.clipboard.writeText(helpline).catch(err => {
                console.log('Clipboard copy failed:', err);
            });
            
            // Open tel: protocol
            // The browser's system dialog is unavoidable for security reasons
            // This opens the Phone app
            const telLink = document.createElement('a');
            telLink.href = `tel:${helpline}`;
            telLink.click();
        }
    },

    async callHelpline() {
        // Вызов горячей линии из настроек
        if (this.settings.hapticEnabled) {
            window.haptics.warning();
        }
        
        await this.callCrisisHotline();
    },

    openSettings() {
        document.getElementById('setting-name').value = this.settings.userName;
        document.getElementById('setting-phone').value = this.settings.sosContactNumber;
        document.getElementById('setting-helpline').value = this.settings.crisisHelpline;
        document.getElementById('setting-message').value = this.settings.sosMessageTemplate;
        document.getElementById('setting-preset-1').value = this.settings.messagePresets[0];
        document.getElementById('setting-preset-2').value = this.settings.messagePresets[1];
        document.getElementById('setting-preset-3').value = this.settings.messagePresets[2];
        document.getElementById('setting-haptic').checked = this.settings.hapticEnabled;
        
        // Инициализируем выбор энергии для новых задач
        this.selectedEnergyForCustomTask = this.currentEnergy || 1;
        document.getElementById('custom-task-level').value = this.selectedEnergyForCustomTask;
        
        this.renderCustomTasksList();
        document.getElementById('screen-settings').classList.remove('hidden');
        
        // Haptic feedback при открытии настроек
        if (this.settings.hapticEnabled) {
            window.haptics.click();
        }
    },

    closeSettings() {
        document.getElementById('screen-settings').classList.add('hidden');
    },

    render() {
        // Управление экранами
        document.getElementById('screen-energy').classList.toggle('hidden', this.currentScreen !== 'ENERGY_SELECTION');
        
        const dashboard = document.getElementById('screen-dashboard');
        if (this.currentScreen === 'DASHBOARD') {
            dashboard.classList.remove('hidden');
            dashboard.classList.add('flex');
            document.getElementById('energy-level-text').innerText = `Energy Level: ${this.currentEnergy}`;
            this.renderTasks();
            this.renderAffirmation();
        } else {
            dashboard.classList.add('hidden');
            dashboard.classList.remove('flex');
        }
    },

    renderTasks() {
        const container = document.getElementById('tasks-list');
        container.innerHTML = '';
        
        // Объединяем стандартные и пользовательские задачи
        const standardTasks = this.taskRegistry[this.currentEnergy] || [];
        const customTasks = this.settings.customTasks[this.currentEnergy] || [];
        const allTasks = [...standardTasks, ...customTasks];
        
        allTasks.forEach(task => {
            const isDone = !!this.tasksCompleted[task.id];
            
            const div = document.createElement('div');
            div.className = `p-5 rounded-3xl bg-slate-700/20 border border-slate-400/10 backdrop-blur-sm flex items-start gap-4 transition-all duration-300 hover:bg-slate-700/30 hover:border-slate-400/15 ${isDone ? 'opacity-70 border-emerald-400/20 bg-emerald-900/10' : ''}`;
            
            div.innerHTML = `
                <input 
                    type="checkbox" 
                    ${isDone ? 'checked' : ''} 
                    onchange="app.toggleTask('${task.id}')"
                    class="w-6 h-6 rounded-lg bg-slate-900/50 border border-slate-400/20 text-emerald-400 focus:ring-emerald-400/30 mt-0.5 cursor-pointer accent-emerald-400"
                    style="font-family: 'Satoshi', sans-serif;"
                >
                <p class="text-slate-200 text-base leading-relaxed flex-1 ${isDone ? 'text-slate-400' : ''}" style="font-family: 'Satoshi', sans-serif;">${task.text}</p>
            `;
            container.appendChild(div);
        });
    },

    renderAffirmation() {
        const completedCount = Object.values(this.tasksCompleted).filter(Boolean).length;
        const text = this.affirmations[completedCount] || this.affirmations[0];
        document.getElementById('affirmation-text').innerText = text;
    },

    // Синхронизация вибрации с дыхательным циклом (12 секунд)
    startBreathingHaptics() {
        if (!this.settings.hapticEnabled) return;
        
        // Очистить предыдущий цикл если есть
        this.stopBreathingHaptics();
        
        const breatheCycle = () => {
            // 0-4s: Вдох (Inhale)
            setTimeout(() => {
                if (this.currentScreen === 'PANIC_MODE') {
                    window.haptics.breatheIn();
                }
            }, 0);
            
            // 4-8s: Задержка (Hold)
            setTimeout(() => {
                if (this.currentScreen === 'PANIC_MODE') {
                    window.haptics.breatheHold();
                }
            }, 4000);
            
            // 8-12s: Выдох (Exhale)
            setTimeout(() => {
                if (this.currentScreen === 'PANIC_MODE') {
                    window.haptics.breatheOut();
                }
            }, 8000);
        };
        
        // Запустить первый цикл
        breatheCycle();
        
        // Повторять каждые 12 секунд
        this.breathingAnimationId = setInterval(() => {
            if (this.currentScreen === 'PANIC_MODE') {
                breatheCycle();
            }
        }, 12000);
    },

    stopBreathingHaptics() {
        if (this.breathingAnimationId) {
            clearInterval(this.breathingAnimationId);
            this.breathingAnimationId = null;
        }
        // Остановить любые текущие вибрации
        window.haptics.vibrate(0);
    },

    // Методы для работы с пользовательскими задачами
    addCustomTask() {
        const taskText = document.getElementById('custom-task-input').value.trim();
        const selectedLevel = parseInt(document.getElementById('custom-task-level').value);
        
        if (!taskText) {
            window.showAlert('Empty Task', 'Please enter a task description.');
            return;
        }
        
        // Проверка лимита (максимум 2 пользовательские задачи на уровень)
        if (this.settings.customTasks[selectedLevel].length >= 2) {
            window.showAlert('Task Limit', 'You can add maximum 2 custom tasks per energy level.');
            return;
        }
        
        // Генерируем уникальный ID
        const taskId = `custom_${selectedLevel}_${Date.now()}`;
        
        // Добавляем задачу
        this.settings.customTasks[selectedLevel].push({
            id: taskId,
            text: taskText
        });
        
        this.saveSettings();
        document.getElementById('custom-task-input').value = '';
        this.renderCustomTasksList();
        
        // Haptic feedback при добавлении
        if (this.settings.hapticEnabled) {
            window.haptics.success();
        }
    },

    deleteCustomTask(taskId) {
        // Удаляем задачу из всех уровней
        for (let level in this.settings.customTasks) {
            this.settings.customTasks[level] = this.settings.customTasks[level].filter(t => t.id !== taskId);
        }
        
        // Удаляем статус выполнения если задача была выполнена
        delete this.tasksCompleted[taskId];
        
        this.saveSettings();
        this.saveState();
        this.renderCustomTasksList();
        
        // Обновляем Dashboard если находимся в нем
        if (this.currentScreen === 'DASHBOARD') {
            this.renderTasks();
            this.renderAffirmation();
        }
        
        // Haptic feedback при удалении
        if (this.settings.hapticEnabled) {
            window.haptics.click();
        }
    },

    renderCustomTasksList() {
        const container = document.getElementById('custom-tasks-list');
        if (!container) return;
        
        container.innerHTML = '';
        
        for (let level = 1; level <= 3; level++) {
            const tasks = this.settings.customTasks[level] || [];
            
            if (tasks.length > 0) {
                const levelLabel = document.createElement('div');
                levelLabel.className = 'text-xs font-semibold tracking-widest uppercase text-indigo-300/60 mb-2 mt-4 first:mt-0';
                levelLabel.textContent = `Energy Level ${level}`;
                container.appendChild(levelLabel);
                
                tasks.forEach(task => {
                    const taskDiv = document.createElement('div');
                    taskDiv.className = 'p-3 rounded-2xl bg-slate-700/15 border border-slate-400/10 flex items-center gap-3 group hover:bg-slate-700/25 hover:border-slate-400/20 transition-all';
                    
                    taskDiv.innerHTML = `
                        <span class="text-sm text-slate-300 flex-1" style="font-family: 'Satoshi', sans-serif;">${task.text}</span>
                        <button onclick="app.deleteCustomTask('${task.id}')" class="p-1.5 rounded-lg opacity-60 group-hover:opacity-100 hover:bg-rose-900/30 text-rose-300 transition-all" title="Delete task">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    `;
                    container.appendChild(taskDiv);
                });
            }
        }
        
        if (container.children.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.className = 'text-sm text-slate-500 italic text-center py-4';
            emptyMsg.textContent = 'No custom tasks yet. Create one to get started!';
            container.appendChild(emptyMsg);
        }
    },

    // Panic Mode - Tab Switching
    switchPanicTab(tab) {
        this.currentPanicTab = tab;
        
        // Update tab buttons styling
        const breathingTab = document.getElementById('tab-breathing');
        const groundingTab = document.getElementById('tab-grounding');
        
        if (tab === 'breathing') {
            breathingTab.className = 'px-6 py-2 rounded-xl bg-indigo-900/30 hover:bg-indigo-900/40 text-indigo-200 border border-indigo-400/30 hover:border-indigo-400/50 font-medium transition-all text-sm active-tab';
            groundingTab.className = 'px-6 py-2 rounded-xl bg-slate-700/30 hover:bg-slate-700/40 text-slate-400 border border-slate-400/10 hover:border-slate-400/20 font-medium transition-all text-sm';
        } else {
            breathingTab.className = 'px-6 py-2 rounded-xl bg-slate-700/30 hover:bg-slate-700/40 text-slate-400 border border-slate-400/10 hover:border-slate-400/20 font-medium transition-all text-sm';
            groundingTab.className = 'px-6 py-2 rounded-xl bg-indigo-900/30 hover:bg-indigo-900/40 text-indigo-200 border border-indigo-400/30 hover:border-indigo-400/50 font-medium transition-all text-sm active-tab';
        }
        
        // Update content visibility
        document.getElementById('panic-breathing-content').classList.toggle('hidden', tab !== 'breathing');
        document.getElementById('panic-grounding-content').classList.toggle('hidden', tab !== 'grounding');
        
        // Update button controls visibility
        document.getElementById('breathing-controls').classList.toggle('hidden', tab !== 'breathing');
        document.getElementById('grounding-controls').classList.toggle('hidden', tab !== 'grounding');
        
        // Initialize grounding if switching to it for the first time
        if (tab === 'grounding' && this.groundingStep === 0) {
            this.initializeGrounding();
        }
        
        // Haptic feedback
        if (this.settings.hapticEnabled) {
            window.haptics.click();
        }
    },

    // Grounding Exercise Data
    groundingSteps: [
        {
            count: 5,
            sense: 'see',
            title: 'Find 5 things you can see',
            description: 'Look around you slowly. Notice colors, shapes, textures. There is no rush.'
        },
        {
            count: 4,
            sense: 'touch',
            title: 'Acknowledge 4 things you can touch',
            description: 'Feel the textures around you. Notice temperature, softness, roughness.'
        },
        {
            count: 3,
            sense: 'hear',
            title: 'Acknowledge 3 things you hear',
            description: 'Listen carefully. Distant sounds, close sounds, any vibrations.'
        },
        {
            count: 2,
            sense: 'smell',
            title: 'Acknowledge 2 things you can smell',
            description: 'Notice any scents, familiar or unfamiliar. Just observe without judgment.'
        },
        {
            count: 1,
            sense: 'taste',
            title: 'Acknowledge 1 thing you can taste',
            description: 'Notice any flavors in your mouth. Your breath, food residue, anything.'
        }
    ],

    // Initialize Grounding Exercise
    initializeGrounding() {
        this.groundingStep = 1;
        this.updateGroundingDisplay();
    },

    // Update Grounding Display
    updateGroundingDisplay() {
        if (this.groundingStep > this.groundingSteps.length) {
            // Show completion message
            document.getElementById('grounding-title').parentElement.classList.add('hidden');
            document.getElementById('grounding-complete').classList.remove('hidden');
            document.getElementById('grounding-next-btn').textContent = 'Return to Tasks';
            document.getElementById('grounding-next-btn').onclick = () => this.exitPanicMode();
            
            // Haptic feedback for completion
            if (this.settings.hapticEnabled) {
                window.haptics.success();
            }
            return;
        }

        const step = this.groundingSteps[this.groundingStep - 1];
        
        // Update title and description
        document.getElementById('grounding-title').textContent = step.title;
        document.getElementById('grounding-description').textContent = step.description;
        
        // Update progress dots
        for (let i = 1; i <= 5; i++) {
            const dot = document.getElementById(`grounding-step-${i}`);
            if (i <= this.groundingStep) {
                dot.classList.remove('bg-indigo-400/40', 'w-2', 'h-2');
                dot.classList.add('bg-indigo-400', 'w-3', 'h-3');
            } else {
                dot.classList.remove('bg-indigo-400', 'w-3', 'h-3');
                dot.classList.add('bg-indigo-400/40', 'w-2', 'h-2');
            }
        }
        
        // Update button text
        if (this.groundingStep < this.groundingSteps.length) {
            document.getElementById('grounding-next-btn').textContent = 'Done — Next Step';
            document.getElementById('grounding-next-btn').onclick = () => this.nextGroundingStep();
        } else {
            document.getElementById('grounding-next-btn').textContent = 'Complete Exercise';
            document.getElementById('grounding-next-btn').onclick = () => {
                this.groundingStep++;
                this.updateGroundingDisplay();
            };
        }
    },

    // Move to Next Grounding Step
    nextGroundingStep() {
        this.groundingStep++;
        this.updateGroundingDisplay();
        
        // Haptic feedback
        if (this.settings.hapticEnabled) {
            window.haptics.doubleClick();
        }
    },

    // Reset Grounding on Exit
    resetGrounding() {
        this.groundingStep = 0;
        document.getElementById('grounding-title').parentElement.classList.remove('hidden');
        document.getElementById('grounding-complete').classList.add('hidden');
    }
};

// SOS Modal Helper - показываем выбор между контактом и горячей линией
window.showSOSOptions = () => {
    return new Promise(resolve => {
        const modal = document.createElement('div');
        modal.id = 'sos-options-modal';
        modal.className = 'fixed inset-0 z-[9999] flex items-center justify-center p-4';
        modal.style.background = 'rgba(0, 0, 0, 0.6)';
        modal.style.backdropFilter = 'blur(8px)';
        
        modal.innerHTML = `
            <div class="bg-slate-800/70 rounded-3xl border border-slate-400/15 shadow-2xl max-w-sm w-full backdrop-blur-xl p-6 space-y-4">
                <h3 class="text-lg font-medium text-slate-100" style="font-family: 'Fraunces', serif;">What do you need right now?</h3>
                
                <button onclick="document.getElementById('sos-options-modal').remove(); window.sosOptionsResolve('contact')" class="w-full py-3 px-4 rounded-2xl bg-slate-700/40 hover:bg-slate-700/60 text-slate-200 font-medium transition-all border border-slate-400/15 hover:border-slate-400/25" style="font-family: 'Satoshi', sans-serif;">
                    💬 Text Trusted Contact
                </button>
                
                <button onclick="document.getElementById('sos-options-modal').remove(); window.sosOptionsResolve('hotline')" class="w-full py-3 px-4 rounded-2xl bg-rose-900/20 hover:bg-rose-900/35 text-rose-200 font-medium transition-all border border-rose-400/20 hover:border-rose-400/35" style="font-family: 'Satoshi', sans-serif;">
                    📞 Call Crisis Hotline
                </button>
                
                <button onclick="document.getElementById('sos-options-modal').remove(); window.sosOptionsResolve(null)" class="w-full py-3 px-4 rounded-2xl bg-slate-700/20 hover:bg-slate-700/30 text-slate-300 font-medium transition-all border border-slate-400/10" style="font-family: 'Satoshi', sans-serif;">
                    Cancel
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        window.sosOptionsResolve = resolve;
    });
};

// Запуск при загрузке DOM
document.addEventListener('DOMContentLoaded', () => app.init());

// Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(err => {
        console.log('Service Worker registration failed:', err);
    });
}