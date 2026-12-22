import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

/**
 * Standalone Java + HTML/CSS web server for "tap to shatter my heart :(".
 * Compile & run:
 *   javac standalone/HeartShatterApp.java
 *   java -cp standalone HeartShatterApp
 * Open http://localhost:8081 in your browser. Zero JavaScript required.
 */
public class HeartShatterApp {
    private static int cracks = 0;
    private static int shatters = 0;
    private static int apologies = 0;
    private static boolean healed = false;
    private static String message = "I promise I'll handle it like a mature adult. (I will not.)";

    private static final String[][] CRACK_STEPS = {
        {"Ow! Okay, rude.", "Was that an accidental tap or a tiny declaration of war?"},
        {"Whoa, easy there.", "I am a delicate porcelain feeling, not a stress ball."},
        {"Fine. Opening sad playlist.", "Queuing up rainy-window songs and staring at the ceiling."},
        {"One more and I'm cooked.", "Last chance to look at this cute face and reconsider."}
    };

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(8081), 0);
        server.createContext("/", HeartShatterApp::handleRequest);
        server.setExecutor(null);
        System.out.println("Fragile Heart (Java) running at http://localhost:8081");
        server.start();
    }

    private static void handleRequest(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if ("/tap".equals(path)) {
            healed = false;
            cracks++;
            if (cracks >= 5) {
                shatters++;
                message = "Five taps flat. Honestly, I'm a little impressed and mostly sobbing.";
            } else {
                message = CRACK_STEPS[cracks - 1][1];
            }
        } else if ("/apologize".equals(path)) {
            cracks = 0;
            apologies++;
            message = "Okay fine, I forgive you. Just share your fries next time.";
        } else if ("/repair".equals(path)) {
            cracks = 0;
            healed = true;
            message = "Patched with golden glue & mild delusion.";
        }

        byte[] bytes = renderHtml().getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
        exchange.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String renderHtml() {
        String headline;
        if (cracks == 0 && !healed) {
            headline = "tap to shatter my heart :(";
        } else if (cracks >= 1 && cracks <= 4) {
            headline = CRACK_STEPS[cracks - 1][0];
        } else if (cracks >= 5) {
            headline = "Well. You actually did it.";
        } else {
            headline = "Patched & suspiciously cheerful.";
        }

        String visual;
        String controls;
        if (cracks >= 5) {
            visual = "<svg viewBox='0 0 280 230' width='260' height='214'>"
                + "<g transform='translate(-28,-6) rotate(-14 90 100)'>"
                + "<path d='M140 54 C134 40 122 28 100 28 C62 28 30 56 30 98 C30 162 110 218 140 242 L130 150 L146 112 L132 76 Z' fill='#ef4a72' stroke='#8f1736' stroke-width='3.5'/></g>"
                + "<g transform='translate(30,10) rotate(16 190 120)'>"
                + "<path d='M140 54 C146 40 158 28 180 28 C218 28 250 56 250 98 C250 162 170 218 140 242 L130 150 L146 112 L132 76 Z' fill='#c8254e' stroke='#8f1736' stroke-width='3.5'/></g></svg>";
            controls = "<div class='actions'><a class='btn btn-primary' href='/repair'>Put it back together</a></div>";
        } else {
            StringBuilder crackSvg = new StringBuilder();
            if (cracks >= 1) crackSvg.append("<path d='M140 53 L132 76 L146 92' fill='none' stroke='#561023' stroke-width='3.5' stroke-linecap='round'/>");
            if (cracks >= 2) crackSvg.append("<path d='M146 92 L131 124 L147 148' fill='none' stroke='#561023' stroke-width='3.5' stroke-linecap='round'/>");
            if (cracks >= 3) crackSvg.append("<path d='M147 148 L138 184 L140 242' fill='none' stroke='#561023' stroke-width='3.8' stroke-linecap='round'/>");
            if (cracks >= 4) crackSvg.append("<path d='M147 148 L184 168 M138 184 L104 196' fill='none' stroke='#420a19' stroke-width='3.8' stroke-linecap='round'/>");
            String gold = healed && cracks == 0
                ? "<path d='M139 54 L131 82 L149 102 L134 134 L152 162 L140 242' fill='none' stroke='#f7c24e' stroke-width='4.5'/>"
                : "";
            visual = "<a href='/tap' class='heart-link'><svg viewBox='0 0 280 268' width='260' height='248'>"
                + "<path d='M140 242 C134 238 30 174 30 98 C30 56 62 28 100 28 C122 28 134 40 140 54 C146 40 158 28 180 28 C218 28 250 56 250 98 C250 174 146 238 140 242 Z' fill='#e83f67' stroke='#8f1736' stroke-width='3.8'/>"
                + gold + crackSvg
                + "<ellipse cx='107' cy='118' rx='11' ry='11' fill='#fff' stroke='#36101b' stroke-width='3'/>"
                + "<ellipse cx='173' cy='118' rx='11' ry='11' fill='#fff' stroke='#36101b' stroke-width='3'/>"
                + "<circle cx='107' cy='118' r='5' fill='#2d1a21'/><circle cx='173' cy='118' r='5' fill='#2d1a21'/>"
                + "<path d='M126 149 Q140 162 154 149' fill='none' stroke='#36101b' stroke-width='4' stroke-linecap='round'/>"
                + "</svg></a>";
            if (cracks >= 1) {
                int integrity = Math.max(0, (5 - cracks) * 20);
                controls = "<p class='hint'>Integrity · " + integrity + "% intact</p>"
                    + "<div class='actions'><a class='btn btn-soft' href='/apologize'>Apologize nicely</a></div>";
            } else {
                controls = "<p class='hint'>Tap the heart five times · Served by Java</p>";
            }
        }

        return "<!doctype html><html lang='en'><head><meta charset='UTF-8'/>"
            + "<meta name='viewport' content='width=device-width,initial-scale=1.0'/>"
            + "<title>tap to shatter my heart :(</title>"
            + "<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;"
            + "background:#fff7f5;color:#2d1a21;font-family:system-ui,sans-serif;text-align:center}"
            + ".wrap{max-width:520px;width:100%}h1{font-family:Georgia,serif;font-size:2.6rem;margin:0 0 10px}"
            + "p.sub{color:#6e505b;margin:0 0 22px}.actions{margin-top:18px;display:flex;gap:10px;justify-content:center}"
            + ".btn{text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600;font-size:.9rem}"
            + ".btn-primary{background:#e13c64;color:#fff}.btn-soft{background:#fff;color:#2d1a21;border:1px solid #f0d5d1}"
            + ".hint{color:#6e505b;font-size:.86rem}footer{margin-top:26px;padding-top:14px;border-top:1px solid #f2dcd8;color:#6e505b;font-size:.82rem}</style>"
            + "</head><body><main class='wrap'><h1>" + escapeHtml(headline) + "</h1>"
            + "<p class='sub'>" + escapeHtml(message) + "</p>"
            + visual + controls
            + "<footer>Shatters " + shatters + " · Apologies " + apologies + "</footer>"
            + "</main></body></html>";
    }

    private static String escapeHtml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
