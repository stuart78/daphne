import SwiftUI
import WebKit

/// The web view that holds the editor.
struct WebHost: UIViewRepresentable {
    let bridge: Bridge

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()

        // Without both of these the AudioContext never starts. The renderer
        // already waits for a tap before it opens one, as every browser
        // requires; WebKit's own gesture requirement is a second, separate gate
        // that the tap does not satisfy, and it fails silently.
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        if let root = Bundle.main.url(forResource: "web", withExtension: nil) {
            configuration.setURLSchemeHandler(
                BundleSchemeHandler(root: root),
                forURLScheme: BundleSchemeHandler.scheme
            )
        } else {
            NSLog("[daphne] no staged renderer in the bundle; run `pnpm --filter @oramics/ios run stage`")
        }

        let content = WKUserContentController()
        content.addScriptMessageHandler(bridge, contentWorld: .page, name: Bridge.channelName)
        if let script = Self.bridgeScript {
            content.addUserScript(
                WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true)
            )
        }
        content.addUserScript(
            WKUserScript(source: Self.canvasRules, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        )
        configuration.userContentController = content

        let webView = WKWebView(frame: .zero, configuration: configuration)
        bridge.webView = webView

        webView.backgroundColor = Bridge.rememberedBackground ?? .systemBackground
        webView.isOpaque = false
        webView.allowsLinkPreview = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never

        webView.load(URLRequest(url: BundleSchemeHandler.entryPoint))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    /// The page's half of the bridge, read out of the bundle.
    private static var bridgeScript: String? {
        guard let url = Bundle.main.url(forResource: "bridge", withExtension: "js"),
              let source = try? String(contentsOf: url, encoding: .utf8)
        else {
            NSLog("[daphne] bridge.js is not in the bundle; the page will fall back to browser behaviour")
            return nil
        }
        return source
    }

    /// What a touch on a drawing surface has to mean.
    ///
    /// The lanes and the slide are canvases the editor draws on with pointer
    /// events. By default WebKit reads a drag on them as a scroll and a long
    /// press as a text selection, so a drawn line arrives as a handful of
    /// points and then a magnifier. `touch-action: none` is the part that
    /// matters; the rest stops the selection and the callout.
    private static let canvasRules = """
    (function () {
      var style = document.createElement('style');
      style.textContent = 'canvas {' +
        'touch-action: none;' +
        '-webkit-user-select: none;' +
        '-webkit-touch-callout: none;' +
      '}';
      document.head.appendChild(style);
    })();
    """
}
