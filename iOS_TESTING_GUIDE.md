# iOS PWA Testing Guide

## 🍎 Prerequisites

- iPhone, iPad, or iOS Simulator (Xcode)
- Safari 15.1+ (iOS 15.1+)
- Home Helper app deployed and accessible via HTTPS

---

## 📱 Installation on iOS

### Method 1: Add to Home Screen

1. **Open Safari**
   ```
   Open the URL: https://your-domain.com (or localhost:3000 for testing)
   ```

2. **Tap Share Icon**
   ```
   Bottom toolbar → Share button (box with arrow)
   ```

3. **Select "Add to Home Screen"**
   ```
   Scroll down in menu → Tap "Add to Home Screen"
   ```

4. **Customize App Details**
   ```
   Name: Home Helper (keep as is)
   Icon: Choose from gallery or use default
   Tap "Add" in top right
   ```

5. **App Installed**
   ```
   Opens home screen automatically
   App icon appears on home screen
   App can be opened like any native app
   ```

---

## ✅ Functionality Testing

### A. Installation Status

#### Check if Installed as Web App
```
1. Open Settings → Safari → App-specific settings
2. Look for "Home Helper"
3. If present: ✅ Installed correctly
```

#### Verify Standalone Mode
```
1. Open app from home screen
2. No Safari UI should be visible (no address bar, toolbar)
3. Full screen experience
4. Status bar at top (time, signal, battery)
```

#### Check Display Mode
```
Expected behavior:
- App takes full screen (except notch)
- Home indicator at bottom still visible
- Smooth launch animation
- No web toolbar visible
```

---

### B. Layout Testing (Portrait)

#### Safe Area (Notch)
```
✓ Content doesn't overlap notch
✓ Top spacing correct (usually 44px)
✓ Home indicator space respected (usually 34px)
```

#### Tab Layout
```
✓ All 3 tabs visible and tappable
✓ Tab labels readable
✓ Tab content below navigation
✓ Proper padding around text
```

#### Input Fields
```
✓ At least 16px font size (no auto-zoom)
✓ Minimum 44x44px tap target
✓ Keyboard doesn't obstruct buttons
✓ Clear/X button visible in input
```

#### Buttons & Controls
```
✓ All buttons tappable (≥44x44px)
✓ Proper spacing between buttons
✓ Visual feedback on tap
✓ No accidental overlapping
```

---

### C. Layout Testing (Landscape)

#### Screen Orientation
```
1. Rotate device to landscape
2. App should reorient automatically
3. Content should be readable
4. Keyboard area should work
```

#### Landscape Layout
```
✓ Content doesn't exceed screen
✓ Tab navigation visible
✓ Forms still usable
✓ Buttons still accessible
✓ Proper padding for home indicator (on bottom in landscape)
```

#### Safe Areas in Landscape
```
On iPhone X/11/12/13/14+:
- Notch may appear on left or right
- Content should avoid notch
- Maximum available width: measure carefully
```

---

### D. Dark Mode Testing

#### System Dark Mode
```
1. Settings → Display & Brightness → Dark
2. App should follow system setting
3. Text readable on dark background
4. Colors not inverted (uses CSS custom properties)
```

#### Toggle Between Modes
```
1. Set phone to Light mode
2. Open app
3. Close app completely
4. Set phone to Dark mode
5. Reopen app from home screen
6. Verify theme applied correctly
```

---

## 🔄 Service Worker Testing

### Check Service Worker Installation

```
1. Open Settings → Safari → Advanced → Web Inspector
2. Wait for app to load
3. In Safari Web Inspector (inspect element in Safari):
   - Look for service worker registration messages
   - Should show "Service Worker registered successfully"
4. Verify no errors in console
```

### Force Service Worker Update

```
1. Settings → Safari → Clear History and Website Data
2. Force close app
3. Reopen app
4. App should download latest version
5. Service worker should re-register
```

---

## 📴 Offline Mode Testing

### Test Offline Functionality

#### Set Device to Offline
```
Method 1: Airplane Mode
- Control Center → Airplane mode ON
- Or: Settings → Airplane Mode → ON

Method 2: WiFi Off, Cellular Off
- Settings → WiFi → OFF
- Settings → Cellular → OFF
- Or: Control Center → WiFi/Cellular toggles
```

#### Test Cached Content
```
1. Close app completely
2. Enable Airplane Mode
3. Reopen app from home screen
4. Verify content loads (from cache)
5. Should show cached data

Expected:
- ✓ Dashboard shows last loaded data
- ✓ Lists display cached items
- ✓ No loading spinner
- ✓ No "Cannot connect" error
```

#### Test New Data Input (Offline)
```
1. Try to add new grocery item
2. Try to create appointment
3. Try to add task

Expected:
- ✓ Shows error message
- ✓ No crash
- ✓ User can dismiss error
- ✓ App remains functional
```

#### Go Back Online
```
1. Disable Airplane Mode
2. Close app completely
3. Reopen app
4. Verify app still works normally
5. Verify new data syncs (if implemented)
```

---

## 🎨 Visual Testing

### Check Visual Elements

#### Logo & Icons
```
✓ Logo displays correctly
✓ Tab icons visible (if used)
✓ Button icons clear
✓ Home screen icon looks good
✓ No pixelated/blurry images
```

#### Colors & Contrast
```
✓ Text readable (WCAG AA: 4.5:1 ratio minimum)
✓ Buttons visually distinct
✓ Hover/active states clear
✓ Dark mode colors appropriate
✓ No color-only information
```

#### Fonts
```
✓ Typography consistent
✓ Font size appropriate for iOS
✓ Line spacing comfortable
✓ No text cut off
✓ Readable at various zoom levels
```

---

## ⚡ Performance Testing

### Measure Load Time

#### Cold Start (Fresh App Load)
```
1. Force close app
2. Reopen from home screen
3. Measure time to full interactivity
   - Should be < 2 seconds
   - Should be < 3 seconds with network delay
```

#### Warm Start (Already Cached)
```
1. Reopen app immediately
2. Measure time to full interactivity
   - Should be < 1 second
3. Data should load from cache immediately
```

#### After Switching Apps
```
1. Open app
2. Switch to another app (hold home/swipe)
3. Return to app
4. Verify app state preserved
5. No reload should occur
```

### Test Responsiveness

#### Scroll Performance
```
✓ Smooth scrolling through lists
✓ No stuttering or jank
✓ 60fps expected (smooth motion)
✓ No lag when scrolling fast
```

#### Input Response
```
✓ Buttons respond immediately on tap
✓ Forms input smoothly
✓ No delay between tap and action
✓ Loading indicators appear quickly
```

#### Animation Smoothness
```
✓ Tab switches smooth
✓ Modal openings smooth
✓ List item animations smooth
✓ No frame drops
```

---

## 🔐 Security Testing

### Verify HTTPS

```
1. Open Safari Web Inspector
2. Check if URL shows "https://" (not "http://")
3. Verify certificate is valid:
   - Tap lock icon
   - Check certificate details
   - Should show your domain
   - Expiration date should be in future
```

### Test Data Security

```
✓ No passwords in localStorage
✓ No tokens in URLs
✓ Sensitive data only in secure storage
✓ API calls use HTTPS only
✓ No clear-text storage of PINs
```

---

## 🔊 Audio & Notifications (If Implemented)

### Test Sound
```
1. If app plays sounds:
   - Mute switch OFF (should hear sound)
   - Mute switch ON (should be silent)
   - Volume buttons work
```

### Test Notifications
```
1. Close app completely
2. Trigger notification event
3. Notification should appear on lock screen
4. Tap notification opens app
5. App shows correct content
```

---

## 🌐 Network Testing

### Test on Different Networks

#### WiFi
```
1. Connect to WiFi
2. Open app
3. Test all features
4. Verify speed acceptable
```

#### Cellular (3G/4G/5G)
```
1. Disable WiFi
2. Use cellular data
3. Open app
4. Test all features
5. Verify works (slower, but functional)
```

#### Slow Network (3G Simulation)
```
1. If tethering from computer:
   - Use network throttler to simulate 3G
2. Expected behavior:
   ✓ App still loads (might take longer)
   ✓ Loading indicators show
   ✓ No crashes
   ✓ Offline cache activates as backup
```

---

## 🐛 Debugging

### Open Web Inspector

```
1. Connect iPhone to Mac
2. Open Mac Safari
3. Develop menu → [Your iPhone] → Choose page
4. Inspect page like desktop Safari
5. View console logs and errors
6. Debug network requests
```

### Check Console Errors

```
Common errors to look for:
- Service worker registration errors
- Failed CORS requests
- Manifest loading errors
- Uncaught JavaScript errors
- Memory warnings
```

### Monitor Network Requests

```
1. Web Inspector → Network tab
2. Reload page
3. Check all requests succeed (200 status)
4. Look for failed requests (404, 500, etc.)
5. Verify response times acceptable
```

---

## 📊 Testing Checklist

### Essential Tests (Must Pass)

- [ ] App installs to home screen
- [ ] Standalone mode works (no Safari UI)
- [ ] Portrait layout correct
- [ ] All tabs functional
- [ ] Input fields work (≥16px)
- [ ] Buttons tappable (≥44x44px)
- [ ] No console errors
- [ ] API calls succeed
- [ ] Data persists
- [ ] Offline mode works
- [ ] Returns online gracefully

### Extended Tests (Should Pass)

- [ ] Landscape orientation works
- [ ] Dark mode supported
- [ ] Service worker installed
- [ ] Smooth scrolling
- [ ] Fast interactions
- [ ] HTTPS verified
- [ ] No memory leaks
- [ ] Touch targets correct
- [ ] Text readable (contrast)
- [ ] Icons display correctly

### Performance Tests (Nice to Have)

- [ ] Cold start < 2s
- [ ] Warm start < 1s
- [ ] 60fps scrolling
- [ ] Responsive buttons
- [ ] Smooth transitions

---

## 🆘 Troubleshooting

### App Not Installing

**Problem**: "Add to Home Screen" button missing
```
Solution:
1. Verify HTTPS connection (https:// not http://)
2. Check manifest.json exists and loads
3. Verify Service Worker registered
4. Clear Safari cache and retry
5. Update iOS to latest version
```

### Safe Area Issues

**Problem**: Content overlaps notch
```
Solution:
1. Check CSS uses env(safe-area-inset-*)
2. Verify viewport meta tag present
3. Test on actual device (simulator may differ)
4. Add padding to match safe areas
```

### Service Worker Not Registering

**Problem**: Service Worker errors
```
Solution:
1. Verify HTTPS (required for Service Worker)
2. Check sw.js file exists in public/
3. Verify manifest linked in HTML head
4. Clear website data: Settings → Safari → Clear History and Website Data
5. Reopen app
```

### Offline Mode Not Working

**Problem**: App shows error when offline
```
Solution:
1. Force close app completely
2. Close Safari if open
3. Enable Airplane Mode
4. Reopen app from home screen
5. Should load from cache
6. Disable Airplane Mode
7. Refresh to sync
```

### Keyboard Zoom on Input

**Problem**: Input fields auto-zoom on focus
```
Solution:
1. Verify input font-size ≥ 16px
2. Check CSS has: font-size: 16px !important;
3. Clear browser cache
4. Reload page
5. Should not zoom
```

---

## 📸 Test Screenshots

Consider capturing:
1. Home screen with installed app icon
2. App in standalone mode (portrait)
3. App in landscape mode
4. All three tabs
5. Dark mode layout
6. Offline fallback screen
7. Error messages
8. Loading states

---

## ✅ Final Verification

Before releasing to production:

```
Functionality:  ✓ All features work
Layout:         ✓ Responsive on all iOS devices
Performance:    ✓ Loads in <2 seconds
PWA:            ✓ Installable and standalone
Offline:        ✓ Works without connection
Security:       ✓ HTTPS, no data leaks
Accessibility:  ✓ Touch targets ≥44x44px
```

---

## 📞 Support

If issues occur during testing:

1. Check console in Web Inspector
2. Review this guide's troubleshooting section
3. Check CLOUDFLARE_REFACTOR.md for setup issues
4. Review PWA_MOBILE_TESTING.md for general PWA tests

---

**Happy Testing on iOS!** 🎉

