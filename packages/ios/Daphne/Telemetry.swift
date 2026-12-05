import Foundation
import TelemetryDeck

/// Anonymous usage counts, from the native side.
///
/// The editor has its own TelemetryDeck client for the desktop and the
/// browser, and it switches itself off when it finds it is running in here.
/// Two reasons the counting is native on iOS rather than shared:
///
///  - The version numbers are right. The SDK reads the bundle's own version,
///    build number and whether the copy came from TestFlight or the store,
///    which the page cannot see.
///  - A launch is a launch even when the page never renders. If the renderer
///    fails, the web view's client cannot report it, which loses exactly the
///    launches worth knowing about.
///
/// What is sent is the same short vocabulary the page uses, listed in
/// `packages/app/src/telemetry.ts`. Nothing drawn, no file names, no paths.
enum Telemetry {
    /// The app to report to, or nil, which means report nothing.
    ///
    /// Comes from the build setting through Info.plist, so it is absent in a
    /// clone and in a development build unless someone sets it on purpose.
    private static var appID: String? {
        guard let value = Bundle.main.object(forInfoDictionaryKey: "TelemetryDeckAppID") as? String,
              // An unset build setting expands to the empty string rather
              // than being left out of the plist, so empty is the normal
              // "not configured" case and not an error worth logging.
              !value.isEmpty
        else { return nil }
        return value
    }

    /// Whether the person has turned reporting off.
    ///
    /// The switch is in the editor's Help menu, which writes it to
    /// `localStorage`, somewhere this process cannot read. So the page tells
    /// native what it says, and until it does the answer is the last one
    /// stored here. A fresh install reports, which is what the store listing
    /// and the privacy policy both say happens.
    private static let optOutKey = "daphne.telemetry.off"

    static var isEnabled: Bool {
        appID != nil && !UserDefaults.standard.bool(forKey: optOutKey)
    }

    static func setEnabled(_ on: Bool) {
        UserDefaults.standard.set(!on, forKey: optOutKey)
    }

    /// Start reporting, if this build can and the person has not said no.
    static func start() {
        guard let appID, isEnabled else { return }
        let configuration = TelemetryDeck.Config(appID: appID)
        // A build run from Xcode is tagged as a test signal by the SDK
        // already. This is the belt to that braces: a debug build should
        // never move the numbers for a released one.
        #if DEBUG
        configuration.testMode = true
        #endif
        TelemetryDeck.initialize(config: configuration)
    }

    /// Report one thing. Does nothing at all when reporting is off.
    static func signal(_ name: String, parameters: [String: String] = [:]) {
        guard isEnabled else { return }
        TelemetryDeck.signal(name, parameters: parameters)
    }
}
