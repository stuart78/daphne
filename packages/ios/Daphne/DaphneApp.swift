import AVFoundation
import SwiftUI

@main
struct DaphneApp: App {
    /// One bridge for the life of the app: the web view is created once and the
    /// autosave path and the strings belong with it.
    private let bridge = Bridge()

    @Environment(\.scenePhase) private var phase

    init() {
        Self.startAudioSession()
    }

    var body: some Scene {
        WindowGroup {
            WebHost(bridge: bridge)
                // Inside the safe area on purpose. The editor's own CSS knows
                // nothing about a notch or a home indicator, and the lanes run
                // to the edge of the window, so taking the full screen would
                // put the top lane under the sensor housing.
                .background(Color(uiColor: Bridge.rememberedBackground ?? .systemBackground))
                .onChange(of: phase) { _, now in
                    // Hiding the page fires this through visibilitychange
                    // already. Going inactive without hiding, which is what a
                    // phone call or the app switcher does, does not.
                    if now == .inactive { bridge.askPageToAutosave() }
                }
        }
    }

    /// Make the instrument audible the way an instrument should be.
    ///
    /// The default category for a web view is ambient, which the ringer switch
    /// silences. A phone in a workshop lives with that switch on, so a drawn
    /// line would produce nothing and the machine would look broken.
    private static func startAudioSession() {
        // Off the main thread. Activating a session talks to the audio server
        // and can block for long enough to drop frames, which the runtime
        // flags as a hang risk; nothing on screen depends on the answer.
        Task.detached(priority: .userInitiated) {
            let session = AVAudioSession.sharedInstance()
            do {
                try session.setCategory(.playback, mode: .default)
                try session.setActive(true)
            } catch {
                NSLog("[daphne] could not start the audio session: %@", error.localizedDescription)
            }
        }
    }
}
