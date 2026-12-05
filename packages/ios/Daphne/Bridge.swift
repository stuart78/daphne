import Foundation
import UIKit
import UniformTypeIdentifiers
import WebKit

/// The native half of `window.oramics`.
///
/// Method for method, this answers the same calls the Electron preload answers,
/// so the renderer is the same build on both platforms and types itself against
/// one interface. Two calls cannot mean here what they mean on a desktop, and
/// `bridge.js` says so where it defines them: there is no second display to put
/// a projector window on, and there is no synchronous channel into native, so
/// `autosaveNow` posts and returns.
final class Bridge: NSObject, ObservableObject {
    /// The message handler's name, and so `webkit.messageHandlers.oramics`.
    static let channelName = "oramics"

    /// Whether the editor has rendered and the launch cover can come off.
    ///
    /// Published rather than a callback because the cover is a SwiftUI view:
    /// the one place that flips this is `pageReady`, and the one place that
    /// reads it is `DaphneApp`. Written from the script message handler,
    /// which WebKit calls on the main thread; the class carries no actor
    /// annotation for the reason project.yml pins the language mode to 5.
    @Published private(set) var pageHasRendered = false

    /// Set once the web view exists, for pushing commands into the page.
    weak var webView: WKWebView?

    /// The window's own strings, as the language picker last reported them.
    /// Used for the titles on the native pickers so they follow the page.
    private var strings: [String: String] = [:]

    private let files = FileManager.default

    // MARK: - Commands out

    /// Ask the editor to do something, by the same names the desktop menu uses.
    func send(command: String) {
        // Through JSON rather than interpolated straight in, so a name with a
        // quote in it cannot become code. The array is there because JSON's
        // top level is a container; the subscript unwraps it again.
        guard let data = try? JSONSerialization.data(withJSONObject: [command]),
              let literal = String(data: data, encoding: .utf8)
        else { return }
        webView?.evaluateJavaScript("window.__daphneCommand && window.__daphneCommand(\(literal)[0])")
    }

    /// Make the page write its working session now.
    ///
    /// `bridge.js` already turns `visibilitychange` into the `beforeunload` the
    /// editor listens for, which covers backgrounding. This is the same request
    /// from the native side, for a scene phase change that does not hide the
    /// page.
    func askPageToAutosave() {
        webView?.evaluateJavaScript("window.dispatchEvent(new Event('beforeunload'))")
    }

    // MARK: - Stored state

    private var supportDirectory: URL? {
        guard let base = files.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else {
            return nil
        }
        try? files.createDirectory(at: base, withIntermediateDirectories: true)
        return base
    }

    private var autosaveURL: URL? {
        supportDirectory?.appendingPathComponent("autosave.daphne")
    }

    /// The colour to paint behind the web view before the page has drawn.
    static let backgroundKey = "daphne.windowColour"

    static var rememberedBackground: UIColor? {
        guard let hex = UserDefaults.standard.string(forKey: backgroundKey) else { return nil }
        return UIColor(cssHex: hex)
    }

    // MARK: - Presenting

    /// The view controller to hang a document picker on.
    private var presenter: UIViewController? {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        let scene = scenes.first { $0.activationState == .foregroundActive } ?? scenes.first
        var top = scene?.keyWindow?.rootViewController
        while let next = top?.presentedViewController { top = next }
        return top
    }

    private func say(_ key: String, fallback: String) -> String {
        let value = strings[key]
        return (value?.isEmpty == false) ? value! : fallback
    }
}

// MARK: - The channel

extension Bridge: WKScriptMessageHandlerWithReply {
    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard let body = message.body as? [String: Any], let method = body["method"] as? String else {
            replyHandler(nil, "malformed bridge call")
            return
        }
        let args = body["args"] as? [Any] ?? []

        switch method {
        case "saveFile":
            guard args.count >= 3,
                  let base64 = args[0] as? String,
                  let name = args[1] as? String,
                  let kind = args[2] as? String,
                  let bytes = Data(base64Encoded: base64)
            else {
                replyHandler(nil, "saveFile expects (base64, name, kind)")
                return
            }
            let title: String
            switch kind {
            case "pdf": title = say("dialog.export.pdf", fallback: "Export sheet")
            case "wav": title = say("dialog.export.wav", fallback: "Export audio")
            default: title = say("dialog.export.midi", fallback: "Export MIDI")
            }
            export(bytes, named: name, title: title, replyHandler: replyHandler)

        case "saveSession":
            guard let text = args.first as? String, let bytes = text.data(using: .utf8) else {
                replyHandler(nil, "saveSession expects (text)")
                return
            }
            export(
                bytes,
                named: "performance.daphne",
                title: say("dialog.save.title", fallback: "Save performance"),
                replyHandler: replyHandler
            )

        case "openSession":
            openSession(replyHandler: replyHandler)

        case "setStrings":
            strings = (args.first as? [String: Any])?.compactMapValues { $0 as? String } ?? [:]
            replyHandler(nil, nil)

        case "autosave", "autosaveNow":
            guard let text = args.first as? String, let url = autosaveURL else {
                replyHandler(nil, nil)
                return
            }
            // `atomically` writes a neighbouring temporary file and renames it,
            // so a kill partway through leaves the previous session intact
            // rather than a half-written one.
            do {
                try text.write(to: url, atomically: true, encoding: .utf8)
                replyHandler(nil, nil)
            } catch {
                replyHandler(nil, "autosave failed: \(error.localizedDescription)")
            }

        case "restore":
            guard let url = autosaveURL, let text = try? String(contentsOf: url, encoding: .utf8) else {
                replyHandler(nil, nil)
                return
            }
            replyHandler(text, nil)

        case "rememberBackground":
            if let colour = args.first as? String {
                UserDefaults.standard.set(colour, forKey: Self.backgroundKey)
            }
            replyHandler(nil, nil)

        case "pageReady":
            // Idempotent: the page can be reloaded, and a second cover is not
            // put back, so a second signal must not be an error either.
            pageHasRendered = true
            replyHandler(nil, nil)

        case "openExternal":
            openExternal(args.first as? String, replyHandler: replyHandler)

        case "setTelemetryEnabled":
            Telemetry.setEnabled(args.first as? Bool ?? true)
            replyHandler(nil, nil)

        case "log":
            let level = (args.first as? String) ?? "log"
            let text = (args.count > 1 ? args[1] as? String : nil) ?? ""
            NSLog("[daphne/page] %@: %@", level, text)
            replyHandler(nil, nil)

        default:
            replyHandler(nil, "unknown bridge method \(method)")
        }
    }

    // MARK: - Files

    /// Write the bytes somewhere temporary, then let the user place a copy.
    ///
    /// Replies with the path the copy went to, or nil if they backed out, which
    /// is what the renderer expects from the desktop save dialog.
    private func export(
        _ bytes: Data,
        named name: String,
        title: String,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard let presenter else {
            replyHandler(nil, "no window to present from")
            return
        }

        // Its own directory, so the name the user sees in the picker is the
        // name the renderer asked for and not a uniqued variant of it.
        let staging = files.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        let staged = staging.appendingPathComponent(name.isEmpty ? "export" : name)
        do {
            try files.createDirectory(at: staging, withIntermediateDirectories: true)
            try bytes.write(to: staged)
        } catch {
            replyHandler(nil, "could not stage the export: \(error.localizedDescription)")
            return
        }

        let picker = UIDocumentPickerViewController(forExporting: [staged], asCopy: true)
        picker.title = title

        PickerSession { [files] urls in
            try? files.removeItem(at: staging)
            replyHandler(urls.first?.path, nil)
        }.present(picker, from: presenter)
    }

    /// Hand a Help link to the system, if it is one of ours.
    ///
    /// Checked against the three literals rather than against a pattern. The
    /// page can be showing a performance file somebody else wrote, and
    /// `UIApplication.open` will launch another app for a scheme it owns, so
    /// an address the renderer chose freely is a way out of here. An exact
    /// match has no edge cases to get wrong.
    ///
    /// The list is HELP_LINKS in packages/i18n. Nothing compiles these two
    /// together, so links.test.ts checks this file as text.
    private static let helpLinks: Set<String> = [
        "https://signalfunctionset.com/projects/daphne/",
        "https://signalfunctionset.com/guides/oramics-machine/",
        "https://github.com/stuart78/daphne",
    ]

    private func openExternal(_ address: String?, replyHandler: @escaping (Any?, String?) -> Void) {
        guard let address, Self.helpLinks.contains(address), let url = URL(string: address) else {
            NSLog("[daphne] refused to open %@", address ?? "a missing address")
            replyHandler(nil, "not a help link")
            return
        }
        UIApplication.shared.open(url)
        replyHandler(nil, nil)
    }

    private func openSession(replyHandler: @escaping (Any?, String?) -> Void) {
        guard let presenter else {
            replyHandler(nil, "no window to present from")
            return
        }

        // The declared performance type, plus JSON, which is what the editor's
        // own save filter offers as a second choice on the desktop.
        var types: [UTType] = [.json]
        if let performance = UTType("net.oramics.daphne.performance") {
            types.insert(performance, at: 0)
        }

        let picker = UIDocumentPickerViewController(forOpeningContentTypes: types, asCopy: true)
        picker.title = say("dialog.open.title", fallback: "Open performance")
        picker.allowsMultipleSelection = false

        PickerSession { urls in
            guard let url = urls.first else {
                replyHandler(nil, nil)
                return
            }
            do {
                let text = try String(contentsOf: url, encoding: .utf8)
                replyHandler(["path": url.path, "text": text], nil)
            } catch {
                replyHandler(nil, "could not read \(url.lastPathComponent): \(error.localizedDescription)")
            }
        }.present(picker, from: presenter)
    }
}

/// One trip through a document picker, kept alive until the user answers.
///
/// A picker's delegate is unowned, and the bridge cannot hold one per call
/// without tracking which reply belongs to which, so each interaction owns
/// itself and lets go when it finishes. Swipe-to-dismiss is handled as well as
/// Cancel: without it that gesture leaves the promise on the page pending for
/// as long as the app runs.
private final class PickerSession: NSObject, UIDocumentPickerDelegate, UIAdaptivePresentationControllerDelegate {
    private let finish: ([URL]) -> Void
    private var answered = false
    private var selfReference: PickerSession?

    init(finish: @escaping ([URL]) -> Void) {
        self.finish = finish
        super.init()
        selfReference = self
    }

    func present(_ picker: UIDocumentPickerViewController, from presenter: UIViewController) {
        picker.delegate = self
        picker.presentationController?.delegate = self
        presenter.present(picker, animated: true)
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        answer(urls)
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        answer([])
    }

    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        answer([])
    }

    private func answer(_ urls: [URL]) {
        guard !answered else { return }
        answered = true
        finish(urls)
        selfReference = nil
    }
}

extension UIColor {
    /// Reads the `#rgb`, `#rrggbb` and `#rrggbbaa` the renderer reports.
    convenience init?(cssHex: String) {
        var text = cssHex.trimmingCharacters(in: .whitespacesAndNewlines)
        guard text.hasPrefix("#") else { return nil }
        text.removeFirst()

        if text.count == 3 || text.count == 4 {
            text = text.map { "\($0)\($0)" }.joined()
        }
        guard text.count == 6 || text.count == 8, let value = UInt32(text, radix: 16) else { return nil }

        let hasAlpha = text.count == 8
        let shift: UInt32 = hasAlpha ? 8 : 0
        let rgb = value >> shift
        let alpha = hasAlpha ? CGFloat(value & 0xFF) / 255 : 1

        self.init(
            red: CGFloat((rgb >> 16) & 0xFF) / 255,
            green: CGFloat((rgb >> 8) & 0xFF) / 255,
            blue: CGFloat(rgb & 0xFF) / 255,
            alpha: alpha
        )
    }
}
