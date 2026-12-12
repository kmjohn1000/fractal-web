// An ES module: every top-level declaration is exported (test-hooks.js and the importing files rely on it).

// The one kind of address the app opens for a person: an English Wikipedia article (the "Learn more" row in the
// info card). https only, on en.wikipedia.org itself (no other host, port or login), so nothing else can be
// reached through openLink; the Swift side (OpenLinkPlugin) checks the same rule again.
export function isWikipediaUrl(value) {
  if (typeof value !== "string") return false;
  let u;
  try { u = new URL(value); } catch { return false; }
  return u.protocol === "https:" && u.hostname === "en.wikipedia.org" && u.port === "" && u.username === "" && u.password === "";
}

// Web vs. native (Capacitor iOS app) implementations of anything
// platform-specific -- saving and sharing. The app's scripts call only these and
// never checks the platform itself (see CLAUDE.md). The same files serve
// GitHub Pages and the iOS app; inside the app, Capacitor's injected bridge
// defines window.Capacitor before any page script runs.
export const Platform = (() => {
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

  // Where share links point: the page itself on the web, the public site in
  // the app (whose own origin, capacitor://localhost, means nothing to
  // anyone the link is sent to).
  const PUBLIC_URL = "https://kmjohn1000.github.io/fractal-web/";
  const shareBaseUrl = () => (isNative ? PUBLIC_URL : location.origin + location.pathname + location.search);

  // ------------------------------------------------------------ native

  // registerPlugin() lives in capacitor.js, which scripts/build-www.mjs
  // copies into the app bundle only -- the web never requests it. Loaded on
  // first use: hiding the launch screen after the first frame, then taps.
  let pluginsPromise = null;
  function plugins() {
    if (!pluginsPromise) {
      pluginsPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "capacitor.js";
        s.onload = () => {
          const reg = window.Capacitor.registerPlugin;
          resolve({
            Share: reg("Share"),
            Haptics: reg("Haptics"),
            Filesystem: reg("Filesystem"),
            SavePhoto: reg("SavePhoto"), // app-local, ios/App/App/FractalBridgeViewController.swift
            SaveFile: reg("SaveFile"), // app-local, same file: the system's Save to Files picker
            RateApp: reg("RateApp"), // app-local, same file
            OpenLink: reg("OpenLink"), // app-local, same file: opens a Wikipedia article in an in-app Safari view
            Shake: reg("Shake"), // app-local, same file: a "shake" event when the phone is shaken
            QuickActions: reg("QuickActions"), // app-local, same file: Home Screen quick actions
            SplashScreen: reg("SplashScreen"),
            App: reg("App"),
          });
        };
        s.onerror = () => reject(new Error("capacitor.js failed to load"));
        document.head.appendChild(s);
      });
    }
    return pluginsPromise;
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1]);
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
  }

  // Share.share rejects with this message when the sheet is dismissed.
  const isNativeCancel = (err) => /cancel/i.test(err && err.message ? err.message : "");

  // ------------------------------------------------------------ web

  const webCanShareFiles = (() => {
    try {
      return !!(navigator.share && navigator.canShare
        && navigator.canShare({ files: [new File([""], "probe.png", { type: "image/png" })] }));
    } catch {
      return false;
    }
  })();

  function webDownload(blob, fileName) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoke after the click has handed the blob to the download.
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // The app's launch screen (ios/App/App/Base.lproj/LaunchScreen.storyboard)
  // stays up until hideLaunchScreen() -- capacitor.config.json sets
  // launchAutoHide false -- so launch fades straight into a drawn fractal
  // instead of a blank web view. The fallback timer only guarantees it still
  // goes away if the app's scripts throw before the first frame -- it's generous
  // because a debug build under Xcode's debugger on the iPad simulator took
  // ~4.6s to first paint, and a 3s fallback hid the launch screen too early
  // (black screen until the fractal appeared).
  // It also waits for a launch link (see onOpenUrl) to be applied, so an app
  // opened from a shared link fades into that view, not the default one.
  let launchScreenHidden = false;
  let launchUrlHandled = Promise.resolve();
  function hideLaunchScreen() {
    if (!isNative || launchScreenHidden) return;
    launchScreenHidden = true;
    launchUrlHandled
      .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      .then(() => plugins())
      .then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 200 }))
      .catch(() => {});
  }
  // The fallback must not go through hideLaunchScreen: that sets the flag
  // before awaiting launchUrlHandled/plugins(), so if either stalls, a
  // second call would return early and the launch screen would never leave.
  function forceHideLaunchScreen() {
    plugins().then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 200 })).catch(() => {});
  }

  // Universal links: a tapped https://kmjohn1000.github.io/fractal-web/#...
  // share link opens the app (ios/App/App/App.entitlements; the domain's
  // apple-app-site-association lives in the kmjohn1000.github.io repo) and
  // arrives here with its #hash intact. getLaunchUrl covers a cold start,
  // appUrlOpen a link tapped while the app is already running. No-op on the
  // web, where the link simply loads the page with its hash.
  function onOpenUrl(handler) {
    if (!isNative) return;
    const p = plugins();
    // On a cold start the plugin reports the launch link twice: once via
    // getLaunchUrl and again as a retained appUrlOpen event. Apply it once.
    let launchUrl = null;
    launchUrlHandled = p
      .then(({ App }) => App.getLaunchUrl())
      .then((res) => { if (res && res.url) { launchUrl = res.url; handler(res.url); } })
      .catch(() => {});
    p.then(({ App }) => App.addListener("appUrlOpen", (e) => {
      if (e.url === launchUrl) { launchUrl = null; return; }
      handler(e.url);
    })).catch(() => {});
  }
  if (isNative) setTimeout(forceHideLaunchScreen, 10000);

  // Shaking the phone (the app only; the web has no shake, so this never calls the handler there). The Swift
  // side forwards UIKit's motionEnded for a shake, which needs no motion-permission prompt, unlike the web's
  // devicemotion. shake.js decides whether the shake does anything.
  function onShake(handler) {
    if (!isNative) return;
    plugins()
      .then(({ Shake }) => Shake.addListener("shake", () => handler()))
      .catch(() => {});
  }

  // Home Screen quick actions (long-press the app icon; the app only, the web has none). The Swift side keeps
  // the action that launched the app until the page asks: takePending() resolves to its short name
  // ("surprise") and clears it, or to null (always null on the web, and if the plugin fails). onQuickAction
  // handles one chosen while the app was already running. quick-actions.js decides what each does.
  const quickActions = {
    takePending: () => {
      if (!isNative) return Promise.resolve(null);
      return plugins()
        .then(({ QuickActions }) => QuickActions.takePending())
        .then((res) => (res && res.type) || null)
        .catch(() => null);
    },
    onQuickAction: (handler) => {
      if (!isNative) return;
      plugins()
        .then(({ QuickActions }) => QuickActions.addListener("quickAction", (e) => handler(e && e.type)))
        .catch(() => {});
    },
  };

  // A short tap of haptic feedback; the app only, and quietly nothing if it fails.
  function tapHaptic() {
    haptic("land");
  }

  // Haptics at key moments (a flight landing, the compass snapping upright, a palette picked, Reset, the twist
  // crossing 0 degrees), all through this one helper so they stay subtle and consistent: a light tick for the
  // small acknowledgements, a medium tap for the two that finish something bigger. The web has no haptics
  // here, so every kind is a no-op there. Unknown kinds do nothing.
  const HAPTIC_STYLES = { tick: "LIGHT", snap: "LIGHT", land: "MEDIUM", reset: "MEDIUM" };
  function haptic(kind) {
    const style = HAPTIC_STYLES[kind];
    if (!isNative || !style) return;
    plugins().then(({ Haptics }) => Haptics.impact({ style })).catch(() => {});
  }

  // CSS hook for layout that only the website wants (index.html scopes the
  // wide-screen toolbar cap to html.web, so the app's iPad layout is
  // untouched).
  document.documentElement.classList.toggle("web", !isNative);

  // First-visit state for the website's cold open and welcome card. The app
  // never flies or shows the card: isFirstVisit() is false and isDismissed()
  // is true there. localStorage can throw (private mode, blocked storage);
  // a failed read counts as a return visit that hasn't dismissed the card,
  // so nothing flies but the card still shows.
  const VISITED_KEY = "fractalAtlas.visited";
  const DISMISSED_KEY = "fractalAtlas.welcomeDismissed";
  const readFlag = (key) => {
    try { return localStorage.getItem(key) === "1"; } catch { return null; }
  };
  const writeFlag = (key) => {
    try { localStorage.setItem(key, "1"); } catch { /* storage blocked: stay stateless */ }
  };
  const welcome = {
    isFirstVisit: () => !isNative && readFlag(VISITED_KEY) === false,
    markVisited: () => { if (!isNative) writeFlag(VISITED_KEY); },
    isDismissed: () => isNative || readFlag(DISMISSED_KEY) === true,
    dismiss: () => writeFlag(DISMISSED_KEY),
  };

  // The app's first-run tour (first-run-tour.js); the website never shows
  // it (it keeps the welcome card). A failed read counts as "already seen",
  // so blocked storage never brings the tour back on every launch.
  const TOUR_KEY = "fractalAtlas.tourDone";
  const tour = {
    isDue: () => isNative && readFlag(TOUR_KEY) === false,
    done: () => writeFlag(TOUR_KEY),
  };

  // ------------------------------------------------------------ API

  return {
    isNative,
    // A Debug app build: Capacitor's injected bridge prints the JS console to
    // the app's stdout (loggingBehavior "debug"), which `phone logs` on the
    // Mac captures. Off on the web and in App Store builds.
    debugConsole: isNative && window.Capacitor.isLoggingEnabled === true,
    shareBaseUrl,
    hideLaunchScreen,
    onOpenUrl,
    onShake,
    quickActions,
    tapHaptic,
    haptic,
    // Whether the device can shake-to-roll at all (index.html shows the toggle only then).
    canShake: isNative,
    welcome,
    tour,

    saveImageLabel: isNative ? "Save to Photos" : "Save image",

    // Whether to offer "Share…" at all.
    canShare: isNative || !!navigator.share,

    // Web: downloads the PNG. App: saves it to Photos. Resolves true once
    // saved (the app can confirm; a web download gives no signal).
    async saveImage(blob, fileName) {
      if (!isNative) {
        webDownload(blob, fileName);
        return false;
      }
      const { SavePhoto, Haptics } = await plugins();
      await SavePhoto.save({ data: await blobToBase64(blob) });
      Haptics.notification({ type: "SUCCESS" }).catch(() => {});
      return true;
    },

    // Whether to offer "Save to Files": the app only. On the web, Save image
    // already downloads the file to wherever the browser puts downloads.
    canSaveToFiles: isNative,

    // App: iOS's Save to Files picker, where the person chooses the folder.
    // Resolves true once a place was picked, false when the picker was
    // cancelled (and on the web, where it isn't offered).
    async saveToFiles(blob, fileName) {
      if (!isNative) return false;
      const { SaveFile, Haptics } = await plugins();
      const { saved } = await SaveFile.save({ data: await blobToBase64(blob), fileName });
      if (saved) Haptics.notification({ type: "SUCCESS" }).catch(() => {});
      return !!saved;
    },

    // System share sheet with the image (where supported) and link.
    // Resolves quietly if the user dismisses the sheet: true once something
    // was shared, false when the sheet was dismissed.
    // `text` is for sharing words alone (the diagnostics report); a link
    // share leaves it out.
    async share({ blob, fileName, url, title, text }) {
      if (!isNative) {
        try {
          if (webCanShareFiles && blob) {
            const file = new File([blob], fileName, { type: "image/png" });
            await navigator.share({ files: [file], title, text: url, url });
          } else {
            await navigator.share({ title, text, url });
          }
        } catch (err) {
          if (err && err.name === "AbortError") return false;
          throw err;
        }
        return true;
      }
      const { Share, Filesystem } = await plugins();
      const files = [];
      if (blob) {
        const written = await Filesystem.writeFile({
          path: fileName, data: await blobToBase64(blob), directory: "CACHE",
        });
        files.push(written.uri);
      }
      try {
        await Share.share({ title, text, url, files });
      } catch (err) {
        if (isNativeCancel(err)) return false;
        throw err;
      }
      return true;
    },

    // What the "Learn more" row's tap says to a screen reader (aria-description): where the link goes.
    openLinkHint: isNative ? "Opens in a web view" : "Opens in a new tab",

    // Opens an English Wikipedia address (isWikipediaUrl; anything else is refused and returns false, never
    // navigates). Web: a new tab with noopener,noreferrer, so the page cannot reach back and the app's own
    // address is not sent. App: an in-app Safari view (SFSafariViewController) with a Done button; the page is
    // loaded by iOS, not the app, and the web view of the app itself is never navigated away. Resolves true
    // once opened (the web cannot confirm a tab opened), false if refused or it failed.
    async openLink(url) {
      if (!isWikipediaUrl(url)) return false;
      if (!isNative) {
        window.open(url, "_blank", "noopener,noreferrer");
        return true;
      }
      try {
        const { OpenLink } = await plugins();
        await OpenLink.open({ url });
        return true;
      } catch {
        return false;
      }
    },

    // Asks iOS to show its rating sheet (the app only; the web has none).
    // iOS decides whether it appears and never says whether it did, so this
    // resolves true once the request is made, false on the web or on error.
    // review-prompt.js decides when to ask.
    async requestReview() {
      if (!isNative) return false;
      try {
        const { RateApp } = await plugins();
        await RateApp.request();
        return true;
      } catch {
        return false;
      }
    },
  };
})();
