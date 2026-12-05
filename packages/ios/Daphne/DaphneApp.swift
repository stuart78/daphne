import AVFoundation
import SwiftUI

@main
struct DaphneApp: App {
    /// One bridge for the life of the app: the web view is created once and the
    /// autosave path and the strings belong with it.
    @StateObject private var bridge = Bridge()

    /// Whether to keep the launch cover up regardless of what the page says.
    ///
    /// The backstop for a page that never reports in: a renderer that throws
    /// before `main.tsx` reaches its last line would otherwise leave the
    /// cover there for the life of the process, which is a worse failure
    /// than a blank editor because it hides the problem.
    @State private var coverTimedOut = false

    @Environment(\.scenePhase) private var phase

    init() {
        Self.startAudioSession()
        Telemetry.start()
        // Here rather than when the page reports in: a launch where the
        // renderer never comes up is still a launch, and is the one most
        // worth knowing about.
        Telemetry.signal("App.launched", parameters: ["shell": "ios"])
    }

    var body: some Scene {
        WindowGroup {
            WebHost(bridge: bridge)
                // Inside the safe area on purpose. The editor's own CSS knows
                // nothing about a notch or a home indicator, and the lanes run
                // to the edge of the window, so taking the full screen would
                // put the top lane under the sensor housing.
                .background(Color(uiColor: Bridge.rememberedBackground ?? .systemBackground))
                // Over the web view, not behind it. WebKit starts three
                // helper processes before the page runs, which measured over
                // four seconds on a simulator, and the window is a flat
                // colour until they are up. index.html has a splash of its
                // own, but it cannot draw before WebKit can draw anything.
                .overlay {
                    if !bridge.pageHasRendered && !coverTimedOut {
                        LaunchCover()
                            .transition(.opacity)
                    }
                }
                .animation(.easeOut(duration: 0.2), value: bridge.pageHasRendered)
                .task {
                    try? await Task.sleep(for: .seconds(8))
                    coverTimedOut = true
                }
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

/// What is on screen while WebKit starts up.
///
/// Deliberately the same thing index.html draws, so the handover from this to
/// the page's own splash is not a visible change. The colour comes from the
/// background the editor last reported, which is how the rest of the launch
/// path already avoids a flash of the wrong theme.
private struct LaunchCover: View {
    @State private var sweeping = false

    private var ink: Color {
        (Bridge.rememberedBackground ?? .systemBackground).contrastingInk
    }

    var body: some View {
        ZStack {
            Color(uiColor: Bridge.rememberedBackground ?? .systemBackground)
                .ignoresSafeArea()
            VStack(spacing: 14) {
                Text("daphne")
                    .font(.system(size: 15, weight: .medium))
                    .kerning(2.7)
                    .foregroundStyle(ink)
                // The scanning spot crossing a slide, which is what the
                // machine did. Same gesture as the page's own splash.
                ZStack(alignment: .leading) {
                    Capsule()
                        .fill(ink.opacity(0.18))
                        .frame(width: 140, height: 2)
                    Circle()
                        // The ink, not an accent. There is no accent colour
                        // in the bundle and the six themes disagree about
                        // what theirs is, so reaching for one would mean a
                        // wrong-coloured dot handing over to a right-coloured
                        // one two seconds later.
                        .fill(ink)
                        .frame(width: 6, height: 6)
                        .offset(x: sweeping ? 134 : 0)
                }
                .frame(width: 140, height: 6)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("Daphne is starting"))
        .onAppear {
            // Honours Reduce Motion on its own: SwiftUI drops a repeating
            // animation to its end state rather than pacing it.
            withAnimation(.easeInOut(duration: 1).repeatForever(autoreverses: true)) {
                sweeping = true
            }
        }
    }
}

private extension UIColor {
    /// Ink that will be legible on this background.
    ///
    /// The six themes are three dark and three light, and the cover has to
    /// read on all of them without carrying a copy of the palette that would
    /// then need keeping in step with styles.css.
    var contrastingInk: Color {
        var white: CGFloat = 0
        var alpha: CGFloat = 0
        guard getWhite(&white, alpha: &alpha) else { return Color.primary }
        return white > 0.5 ? Color.black.opacity(0.75) : Color.white.opacity(0.85)
    }
}
