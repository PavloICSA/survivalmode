# Survival Mode PWA

A compassionate, offline-first Progressive Web Application (PWA) designed to provide grounding and support during severe mental health crises. Built with radical validation, radical simplicity, and a deep commitment to privacy.

## Try It Now

**[Launch Survival Mode →](https://survivalmode.netlify.app/)**

Visit https://survivalmode.netlify.app/ to use the app. Best on mobile. Works offline after first load. Zero tracking, zero data collection.

## Features

- **Three Energy Levels**: Select your current capacity (Bedbound, Low Energy, Functional but Fragile)
- **Adaptive Task Lists**: Get 3 tasks matched to your energy level—no brainstorming required, plus the ability to add up to 2 custom tasks per level
- **Panic/SOS Mode**: Full-screen breathing exercise (12-second cycles) with grounding technique (5-4-3-2-1 sensory exercise) and emergency contact options
- **Emergency Contact**: Send SOS messages to trusted contacts via SMS or call crisis helpline (988 default)
- **Haptic Feedback**: Optional vibration patterns synchronized with breathing and interactions
- **Offline-First**: 100% functional without internet—all data stored locally
- **Privacy-Focused**: Zero tracking, zero analytics, zero external dependencies
- **Dark Mode Only**: Muted palette designed for sensitivity and eye strain prevention
- **No Productivity Metrics**: Textual affirmations based on task completion instead of progress bars
- **Compassionate Design**: Recognizes all effort with personalized affirmations at different completion milestones

## Technical Stack

- **Framework**: Vanilla JavaScript (no frameworks required)
- **Styling**: Tailwind CSS (CDN) + custom CSS
- **Storage**: Browser localStorage (100% local, no sync)
- **PWA**: Service Worker with Cache-First strategy
- **Build**: Zero build complexity—single HTML file with embedded JavaScript

## File Structure

```
Survival_Mode/
├── index.html                    # Main SPA with all HTML/UI
├── app.js                        # Application logic and state management
├── style.css                     # Custom CSS (animations, breathing circle, scrollbars)
├── sw.js                         # Service Worker (Cache-First strategy)
├── manifest.webmanifest          # PWA metadata
├── README.md                     # This file
└── Documentation/
    ├── design_requirements.md
    ├── survival_mode_architecture.md
    └── code_guidelines.md
```

## Deployment

### Option 1: Local Testing (Recommended for Development)

```bash
# Start a simple HTTP server
python3 -m http.server 8000

# Visit: http://localhost:8000
```

Note: Service Workers require HTTPS or localhost. HTTP on other domains won't work.

### Option 2: Production Deployment

1. **Static Host Required**: Any static file hosting (Netlify, Vercel, GitHub Pages, Firebase Hosting, etc.)
2. **HTTPS Required**: All domains must use HTTPS (Service Workers require secure context)
3. **No Build Step**: Simply upload the three files (`index.html`, `sw.js`, `manifest.webmanifest`) to your host

#### Example: Netlify Deployment

```bash
# Create a netlify.toml (optional)
[build]
  publish = "."
  command = "echo 'No build required'"

# Deploy
netlify deploy --prod
```

#### Example: GitHub Pages

1. Create a repository with these files
2. Push to GitHub
3. Enable GitHub Pages in repository settings
4. Point to the root directory

## Usage

### First Time
1. User opens the app
2. Selects current energy level (1: Bedbound, 2: Low Energy, 3: Functional but Fragile)
3. Receives 3 contextual tasks matched to that energy level
4. Completes tasks and receives textual affirmations based on progress
5. Can add up to 2 custom tasks per energy level via Settings

### Dashboard
- **Today's Focus**: Shows current energy level (clickable to change)
- **Affirmations**: Displays compassionate affirmations that change as tasks are completed:
  - 0 tasks: "You are safe here."
  - 1 task: "You did a thing. Remarkable."
  - 2 tasks: "Look at you go. That matters."
  - 3+ tasks: "Outstanding. You did it. Go rest now."
- **Task List**: Includes both standard tasks (based on energy level) and custom tasks
- **Panic/SOS Button**: Quick access to emergency support

### Panic Mode
**Breathing Tab:**
- 12-second breathing cycle (4s inhale, 4s hold, 4s exhale)
- Visual animated circle guides the breath
- Text changes dynamically (Inhale → Hold → Exhale)
- Optional haptic feedback synchronized with breathing
- Send SOS button

**Grounding Tab:**
- 5-4-3-2-1 sensory grounding exercise
- 5 progressive steps: see, touch, hear, smell, taste
- Visual progress dots show current step
- Guiding descriptions for each sense
- Send SOS button
- Completion message and encouragement

### Emergency Mode
- Click **Panic / SOS** button to enter full-screen panic mode
- **Breathing Tab**: Follow visual breathing guide (4-4-4 cycle)
- **Grounding Tab**: Work through 5-4-3-2-1 sensory exercise
- **Send SOS** button available in both tabs:
  - Opens modal to choose: Text Trusted Contact OR Call Crisis Hotline
  - Text Trusted Contact: Opens native SMS app with pre-filled message
  - Call Crisis Hotline: Opens phone app with crisis line number
  - Message and number are copied to clipboard for ease of use
- **Back to Tasks**: Exit panic mode at any time
- All interaction triggers optional haptic feedback

### Custom Tasks
Users can:
1. Open Settings (gear icon)
2. Navigate to "My Custom Tasks" section
3. Select an energy level (1, 2, or 3)
4. Enter task description and click "Add" (or press Enter)
5. Add up to 2 custom tasks per energy level
6. Delete tasks via delete button (⊗)
7. Tasks appear alongside standard tasks on the dashboard

### Settings
Users can customize:
- **Your Name**: Used for personalization (default: "Friend")
- **Emergency Contact Number**: Phone number for SOS SMS
- **Crisis Helpline Number**: Number for crisis line (default: 988)
- **SOS Message**: Custom message template sent when triggering SOS
- **Quick Message Presets**: Not actively used in current UI (present for future expansion)
- **Haptic Feedback**: Toggle vibration patterns on/off
- **Custom Tasks**: Add/manage custom tasks per energy level
- **Call Crisis Hotline Now**: Direct button to call hotline from settings
- **Change Energy Level**: Return to energy selection screen
- **Reset All Data**: Clear all data, tasks, and settings (with confirmation)

## Architecture Decisions

### Why Vanilla JavaScript?
- **Zero Dependencies**: No framework build step, no npm bloat
- **Small Bundle**: app.js + minimal CSS loads instantly
- **Offline by Default**: Service Worker doesn't need any framework
- **Perfect for PWA**: Direct DOM manipulation is fast and efficient for this use case
- **No Tooling Overhead**: Works immediately in any browser

### Why Cache-First Strategy?
- **Offline Reliability**: App works completely without network
- **Instant Load**: Cached assets serve immediately
- **Graceful Updates**: New versions loaded in background

### Why localStorage Only?
- **Zero Complexity**: No IndexedDB required for this simple dataset
- **Privacy**: No cloud sync means no data leaves device
- **Performance**: Synchronous access patterns work well for small datasets
- **Persistence**: Data survives app reload and browser restart

### Why No Progress Bars?
- **Psychological Safety**: Percentages can feel like failure metrics
- **Textual Affirmations**: "You did a thing. Remarkable" validates any effort (0, 1, 2, 3+ tasks)
- **Anti-Productivity**: App actively rejects hustle culture
- **Compassionate**: Meets users where they are, not where they "should be"

### Why Haptic Feedback?
- **Multi-sensory Support**: Adds tactile grounding during crisis
- **Optional**: Can be disabled in settings
- **Synchronized**: Breathing patterns align with breathing cycle
- **Accessible**: Toggle for users who need/prefer without vibration

## Color Palette

| Element | Tailwind | Hex | Purpose |
|---------|----------|-----|---------|
| Background | `bg-slate-950` | `#020617` | Deep, safe darkness |
| Surface | `bg-slate-900` | `#0f172a` | Soft contrast |
| Primary Accent | `text-indigo-300` | `#a5b4fc` | Focus, calming |
| Success | `text-emerald-400` | `#34d399` | Task completion |
| Panic | `text-rose-300` | `#f87171` | Urgent, distinct |
| Muted Text | `text-slate-400` | `#94a3b8` | Reduced strain |

## Accessibility

- ✅ WCAG AA compliant (high contrast, readable fonts)
- ✅ Large touch targets (48px–64px minimum)
- ✅ Keyboard navigable (all interactive elements focusable)
- ✅ Semantic HTML
- ✅ Tested on iOS Safari, Chrome Android, Desktop Chrome
- ✅ Respects prefers-reduced-motion (smooth animations disabled for users)

## Browser Support

- ✅ Chrome 50+
- ✅ Firefox 44+
- ✅ Safari 11.1+
- ✅ Edge 15+
- ✅ Chrome Android
- ✅ Safari iOS 11.3+

Service Workers work on all modern browsers. For older devices, the app degrades gracefully to a functional single-page application.

## Privacy & Security

### What Data Is Collected?
- **None externally**. All data remains on user's device.

### What Is Stored Locally?
- Energy level selection
- Task completion status
- User name
- Emergency contact number
- Crisis helpline number
- Custom SOS message
- Custom tasks per energy level
- Haptic preference

### What About SOS?
- Clicking "Send SOS" opens native SMS or phone app with pre-filled content
- No data is sent through Survival Mode servers
- Message/call goes directly from user's phone to recipient/hotline
- Message and phone number are copied to clipboard for manual entry if needed

### What About Updates?
- Service Worker checks for app updates in the background
- Updates are cached locally
- No data is transmitted about user activity
- No tracking cookies or analytics

### Data Deletion
- Users can clear all data via "Reset All Data" button in settings
- Clearing browser storage/cache will remove all app data
- No data stored on any external server

## Data Persistence & Local Storage

### What Gets Saved
- `survival_mode_state`: Energy level, task completion status, last update timestamp
- `survival_mode_settings`: User name, emergency contact, crisis helpline, SOS message, haptic preference, custom tasks

### Data Format (JSON)
```javascript
// State
{
  "energyLevel": 1,
  "tasksCompleted": {
    "l1_water": true,
    "l1_movement": false,
    "custom_1_1234567890": true
  },
  "lastStateUpdate": "2026-07-23T10:30:00.000Z"
}

// Settings
{
  "userName": "Friend",
  "sosContactNumber": "+1 (555) 555-5555",
  "crisisHelpline": "988",
  "sosMessageTemplate": "I am experiencing severe symptoms right now...",
  "messagePresets": ["I need quiet support", "..."],
  "hapticEnabled": true,
  "customTasks": {
    "1": [],
    "2": [],
    "3": []
  }
}
```

## Development

### Extending Task Lists

Edit the `taskRegistry` object in `app.js`:

```javascript
const taskRegistry = {
    1: [ // Level 1: Bedbound
        { id: 'l1_water', text: 'Take a single sip of water from a nearby glass or bottle.' },
        { id: 'l1_movement', text: 'Wiggle your toes and stretch your fingers for 5 seconds.' },
        { id: 'l1_reposition', text: 'Shift your body or turn over to a more comfortable position.' }
    ],
    2: [ // Level 2: Low Energy
        { id: 'l2_meds', text: 'Take your prescribed medications if scheduled.' },
        { id: 'l2_wash', text: 'Splash cool water on your face or wipe your hands.' },
        { id: 'l2_nourish', text: 'Eat something requiring zero prep (a banana, a yogurt, or a snack).' }
    ],
    3: [ // Level 3: Functional but Fragile
        { id: 'l3_hydrate', text: 'Refill your water vessel fully.' },
        { id: 'l3_hygiene', text: 'Brush your teeth or use mouthwash.' },
        { id: 'l3_environment', text: 'Move one piece of trash or clutter away from your immediate resting space.' }
    ]
};
```

### Customizing Affirmations

Edit the `affirmations` object in `app.js`:

```javascript
const affirmations = {
    0: 'You are safe here.',
    1: 'You did a thing. Remarkable.',
    2: 'Look at you go. That matters.',
    3: 'Outstanding. You did it. Go rest now.'
};
```

### Customizing Grounding Steps

Edit the `groundingSteps` array in `app.js` to adjust the 5-4-3-2-1 exercise:

```javascript
const groundingSteps = [
    {
        count: 5,
        sense: 'see',
        title: 'Find 5 things you can see',
        description: 'Look around you slowly. Notice colors, shapes, textures. There is no rush.'
    },
    // ... more steps
];
```

### Changing Colors

All colors are in `index.html` as Tailwind utility classes:
- **Background**: `bg-slate-950`, `bg-slate-900`, `bg-slate-800/30`
- **Accent (Primary)**: `text-indigo-300`, `text-indigo-200`, `bg-indigo-900/20`
- **Success**: `text-emerald-400`, `border-emerald-400`
- **Panic/SOS**: `text-rose-300`, `text-rose-200`, `bg-rose-900/20`
- **Muted Text**: `text-slate-400`, `text-slate-500`

### Haptic Patterns

Customize vibration patterns in `app.js` in the `window.haptics` object:

```javascript
window.haptics = {
    click() { this.vibrate(15); },                           // Light tap
    doubleClick() { this.vibrate([10, 20, 10]); },          // Two short taps
    breatheIn() { this.vibrate([5, 10, 10, 15, 15]); },     // Ramping
    breatheHold() { this.vibrate([20]); },                  // Single pulse
    breatheOut() { this.vibrate([15, 10, 10, 5, 5]); },     // Descending
    success() { this.vibrate([10, 30, 20]); },              // Positive confirmation
    warning() { this.vibrate([30, 50, 30]); }               // Alert
};
```

## Known Limitations & Design Choices

1. **No Cloud Sync**: Data only exists on this device (feature, not bug—protects privacy)
2. **No Analytics**: Can't track user adoption or behavior (intentional design)
3. **No Task Limit Enforcement on Dashboard**: Users can add up to 2 custom tasks per energy level (currently limited in UI)
4. **Offline First**: Requires offline functionality as core design principle
5. **SMS Only for SOS**: Uses native SMS via `sms:` protocol, not WhatsApp/Signal/etc.
6. **No Automatic Daily Reset**: Tasks persist until user manually changes energy level or clears data (simplified for current version)
7. **Single Device**: No multi-device sync (ensures privacy)
8. **Haptic Only**: No sound or visual alerts (respects users in sensitive states)

## Troubleshooting

### App Won't Open
- Ensure you're accessing via HTTPS (or localhost for testing)
- Clear browser cache and refresh
- Try a different browser

### Service Worker Not Caching
- Open DevTools → Application → Service Workers
- Verify registration status shows "active"
- First page load registers SW, second load uses cache
- If problems persist, unregister and reload

### Tasks Not Saving
- Check that localStorage isn't disabled in browser settings
- Open DevTools → Application → Local Storage
- Verify `survival_mode_state` and `survival_mode_settings` keys exist
- Try clearing cache and reloading

### Panic Mode Breathing Not Animating
- Check browser DevTools console for JavaScript errors
- Ensure CSS hasn't been disabled
- Try reloading the page
- Test on a different browser

### Haptic Feedback Not Working
- Device must support vibration API (most modern phones/tablets)
- Verify "Enable Haptic Feedback" is toggled ON in Settings
- Check device vibration settings (may be disabled at OS level)
- Not all browsers support vibration API equally

### SOS Button Not Triggering SMS/Call
- Verify emergency contact number or helpline is set in Settings
- Test that `sms:` and `tel:` protocols work on your device
- Some devices may require the native Phone/Messages app installed
- SMS protocol may not work on desktop (mobile only)

### Data Lost After Update
- Service Worker might be serving old cached version
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Clear service workers in DevTools and reload
- Check localStorage still contains data (DevTools → Storage)

### Custom Tasks Not Appearing
- Verify custom tasks were added (check Settings → My Custom Tasks)
- Confirm you're on the correct energy level dashboard
- Standard tasks appear first, then custom tasks
- Max 2 custom tasks per energy level

## License & Credits

This app is provided as-is for mental health support. Use freely and modify for your needs.

**Designed and built** with deep compassion for anyone facing severe mental health challenges. This is an educational and support tool—not a replacement for professional mental health care.

## Mental Health Resources

If you're in crisis, please reach out:

- **National Suicide Prevention Lifeline** (US): **988** or 1-800-273-8255
  - Available 24/7, free and confidential
- **Crisis Text Line** (US): Text **HOME** to 741741
  - Available 24/7 for text-based support
- **International Association for Suicide Prevention**: [https://www.iasp.info/resources/Crisis_Centres/](https://www.iasp.info/resources/Crisis_Centres/)
  - Global crisis resources by country
- **SAMHSA National Helpline** (US): 1-800-662-4357
  - Free, confidential, 24/7 substance abuse and mental health referral service
- **Veterans Crisis Line** (US): 988 then press 1
  - For veterans, service members, their families
- **Canada Suicide Prevention Service**: 1-833-456-4566
  - Available 24/7

**You matter. Your life matters. Please reach out to someone you trust.**

## Contributing

Community improvements welcome. Please ensure changes maintain the philosophy of radical simplicity and compassion. Test thoroughly on low-powered devices and poor connections.

## Version

**Current Version**: 4.0
- Full grounding exercise (5-4-3-2-1 sensory technique)
- Custom tasks per energy level (up to 2 per level)
- Enhanced haptic feedback patterns
- Improved modal and SOS system
- Better settings organization
