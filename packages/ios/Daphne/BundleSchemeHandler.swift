import Foundation
import WebKit

/// Serves the staged Vite build to the web view over a private scheme.
///
/// Loading `index.html` straight off disk with `loadFileURL` would be shorter,
/// but WebKit gives every `file://` document its own opaque origin. The
/// renderer is an ES module that imports more modules, starts a Worker for the
/// offline bounce, and hands the AudioWorklet a module URL. Under that rule all
/// three are cross-origin fetches, and all three are refused. Answering the
/// requests here puts the whole bundle on one ordinary origin, so the imports
/// resolve the way they do on a web server.
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "daphne"

    /// Where the page is loaded from. The host is a label, not a name to resolve.
    static let entryPoint = URL(string: "\(scheme)://app/index.html")!

    private let root: URL

    /// - Parameter root: the directory holding `index.html`, inside the app bundle.
    init(root: URL) {
        self.root = root.standardizedFileURL
        super.init()
    }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else {
            task.didFailWithError(URLError(.badURL))
            return
        }

        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }

        // `standardizedFileURL` resolves any .. in the request. Without the
        // prefix check that follows, a crafted path in the page could read any
        // file in the bundle, which is a larger surface than the renderer needs.
        let target = root.appendingPathComponent(path).standardizedFileURL
        guard target.path == root.path || target.path.hasPrefix(root.path + "/") else {
            task.didFailWithError(URLError(.noPermissionsToReadFile))
            return
        }

        guard let data = try? Data(contentsOf: target) else {
            let missing = HTTPURLResponse(
                url: url,
                statusCode: 404,
                httpVersion: "HTTP/1.1",
                headerFields: ["Content-Type": "text/plain; charset=utf-8", "Content-Length": "0"]
            )!
            task.didReceive(missing)
            task.didFinish()
            return
        }

        let response = HTTPURLResponse(
            url: url,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: [
                "Content-Type": Self.mimeType(forExtension: target.pathExtension),
                "Content-Length": String(data.count),
                "Cache-Control": "no-cache",
            ]
        )!

        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        // Nothing to cancel. Every request is answered before `start` returns,
        // so a task can never still be in flight when this is called. Calling
        // back into a task after it has been stopped is what crashes
        // WKWebView, and reading the bundle synchronously is what rules that
        // out here.
    }

    /// The types the renderer's own files need, by extension.
    ///
    /// A fixed table rather than `UTType.preferredMIMEType`, because the answer
    /// for `.js` has to be a JavaScript type exactly: WebKit refuses to
    /// evaluate a module script served as anything else, and the system's own
    /// mapping has answered `application/javascript` and
    /// `text/plain` for it at different times.
    private static let mimeTypes: [String: String] = [
        "html": "text/html; charset=utf-8",
        "js": "text/javascript; charset=utf-8",
        "mjs": "text/javascript; charset=utf-8",
        "css": "text/css; charset=utf-8",
        "json": "application/json; charset=utf-8",
        "map": "application/json; charset=utf-8",
        "wasm": "application/wasm",
        "svg": "image/svg+xml",
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "gif": "image/gif",
        "webp": "image/webp",
        "ico": "image/vnd.microsoft.icon",
        "woff": "font/woff",
        "woff2": "font/woff2",
        "ttf": "font/ttf",
        "otf": "font/otf",
        "wav": "audio/wav",
        "mid": "audio/midi",
        "pdf": "application/pdf",
        "txt": "text/plain; charset=utf-8",
    ]

    static func mimeType(forExtension ext: String) -> String {
        mimeTypes[ext.lowercased()] ?? "application/octet-stream"
    }
}
