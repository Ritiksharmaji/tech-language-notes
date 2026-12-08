# URL Class in Java

**Source:** https://www.geeksforgeeks.org/java/url-class-java-examples/
**Date studied:** 2026-12-08

## Key points
- `java.net.URL` (**Uniform Resource Locator**) represents the address of a resource — a web page, file, API endpoint — **and** knows how to open a connection to it (`openConnection()`, `openStream()`) through a protocol handler (http, https, file, jar, ftp…).
- Parts of a URL, using `https://user@shop.example.com:8443/orders/list.html?status=paid&page=2#top`:

| Part | Value | `URL` method |
|---|---|---|
| Protocol / scheme | `https` | `getProtocol()` |
| Authority | `user@shop.example.com:8443` | `getAuthority()` |
| User info | `user` | `getUserInfo()` |
| Host | `shop.example.com` | `getHost()` (IPv6 hosts come in `[...]`) |
| Port | `8443` (−1 if not written) | `getPort()` |
| Default port of protocol | `443` | `getDefaultPort()` |
| Path | `/orders/list.html` | `getPath()` (`""` if empty) |
| Query (after `?`) | `status=paid&page=2` | `getQuery()` (null if none) |
| File = path + query | `/orders/list.html?status=paid&page=2` | `getFile()` |
| Fragment / reference (after `#`) | `top` | `getRef()` |

- The six constructors — `URL(String spec)`, `URL(protocol, host, file)`, `URL(protocol, host, port, file)`, `URL(URL context, String spec)` (resolve relative), plus two with a custom `URLStreamHandler` — are **all deprecated since Java 20** (the article doesn't say so). They throw the checked `MalformedURLException` and do little validation (my addition).
- **Recommended way (Java 20+ and good practice on 17 too):** build a **`URI`** and convert: `URI.create("https://...").toURL()` or `new URI(...).toURL()`. Resolve relative links with `URI.resolve(...)`.

| | `URI` | `URL` |
|---|---|---|
| Meaning | identifier (any scheme, even `mailto:`, `urn:`) | locator you can open |
| Validation | strict RFC 2396 parsing | loose |
| `equals`/`hashCode` | pure string comparison | ⚠ may do **DNS lookups** to compare hosts (slow, blocking) |
| Relative refs | `resolve()`, `relativize()`, `normalize()` | context constructor (deprecated) |
| Opening | ❌ — convert with `toURL()` | `openConnection()`, `openStream()` |
| Encoding helpers | multi-arg constructors quote illegal chars | none |

- Never put `URL` objects in a `HashSet`/`HashMap` key — use `URI` (my addition).
- Query values must be **percent-encoded**: `URLEncoder.encode(value, StandardCharsets.UTF_8)` (form-style: spaces → `+`), and `URLDecoder.decode` to reverse (my addition).
- Opening a connection: `url.openConnection()` returns a `URLConnection` (`HttpURLConnection` for http/https). The article claims URL "can connect" but never shows it. For HTTP in new code use **`java.net.http.HttpClient`** (Java 11+): HTTP/2, timeouts, async `sendAsync`, `HttpRequest.newBuilder(uri)` takes a `URI` directly (my addition):

```java
HttpClient client = HttpClient.newHttpClient();
HttpRequest req = HttpRequest.newBuilder(URI.create("https://example.com/api"))
        .timeout(Duration.ofSeconds(5)).GET().build();
HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());  // not run in my example
```

- `file:` URLs can be opened offline — `Path.toUri().toURL()` gives one for a local file (my addition; used in the example).

## Example
```java
import java.io.InputStream;
import java.net.MalformedURLException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. URI → URL (recommended; URL constructors are deprecated since Java 20)
        URL url = URI.create("https://user@shop.example.com:8443/orders/list.html?status=paid&page=2#top").toURL();
        System.out.println(url.getProtocol());     // https
        System.out.println(url.getAuthority());    // user@shop.example.com:8443
        System.out.println(url.getUserInfo());     // user
        System.out.println(url.getHost());         // shop.example.com
        System.out.println(url.getPort());         // 8443
        System.out.println(url.getDefaultPort());  // 443
        System.out.println(url.getPath());         // /orders/list.html
        System.out.println(url.getQuery());        // status=paid&page=2
        System.out.println(url.getFile());         // /orders/list.html?status=paid&page=2
        System.out.println(url.getRef());          // top

        // 2. missing parts → -1 / null / ""
        URL plain = URI.create("http://example.org").toURL();
        System.out.println(plain.getPort() + " " + plain.getDefaultPort() + " " + plain.getQuery() + " [" + plain.getPath() + "]"); // -1 80 null []

        // 3. IPv6 host is returned with brackets
        System.out.println(URI.create("http://[::1]:9090/health").toURL().getHost()); // [::1]

        // 4. resolving relative links with URI
        URI base = URI.create("https://docs.example.com/guide/java/intro.html");
        System.out.println(base.resolve("threads.html"));          // https://docs.example.com/guide/java/threads.html
        System.out.println(base.resolve("../kotlin/start.html"));   // https://docs.example.com/guide/kotlin/start.html
        System.out.println(base.resolve("/home"));                  // https://docs.example.com/home

        // 5. encoding query values
        String q = "masala dosa & chai";
        String encoded = URLEncoder.encode(q, StandardCharsets.UTF_8);
        System.out.println(encoded);                                // masala+dosa+%26+chai
        System.out.println(URLDecoder.decode(encoded, StandardCharsets.UTF_8)); // masala dosa & chai
        URI search = URI.create("https://food.example.com/search?q=" + encoded);
        System.out.println(search.getQuery());                      // q=masala+dosa+&+chai  (getQuery() decodes %26 → & but keeps + — URI does not know form encoding)
        System.out.println(search.getRawQuery());                   // q=masala+dosa+%26+chai

        // 6. invalid input: URI is strict, URL needs a known protocol
        try {
            new URI("https://bad host/");                           // space not allowed
        } catch (URISyntaxException e) {
            System.out.println("URISyntaxException at index " + e.getIndex()); // URISyntaxException at index 8  (points at the start of the bad host)
        }
        try {
            URI.create("abc://x/y").toURL();                         // no handler for "abc"
        } catch (MalformedURLException e) {
            System.out.println("MalformedURLException: " + e.getMessage()); // MalformedURLException: unknown protocol: abc
        }

        // 7. opening a URL WITHOUT the internet: a file: URL in a temp dir
        Path dir = Files.createTempDirectory("url-demo");
        Path file = dir.resolve("menu.txt");
        Files.writeString(file, "idli, vada, coffee");
        URL fileUrl = file.toUri().toURL();
        System.out.println(fileUrl.getProtocol());                  // file
        try (InputStream in = fileUrl.openStream()) {
            System.out.println(new String(in.readAllBytes(), StandardCharsets.UTF_8)); // idli, vada, coffee
        }
        Files.delete(file);
        Files.delete(dir);

        // ⚠ new URL("https://example.com") still compiles on 17, but on Java 20+ javac warns:
        // warning: [deprecation] URL(String) in URL has been deprecated
    }
}
```

## Common mistakes / gotchas
- Using `new URL(String)` in new code — deprecated (Java 20+) and does weak validation; go through `URI`.
- Using `URL.equals()` / `hashCode()` (e.g. as map keys) — can trigger DNS lookups and treat different hosts with the same IP as equal. Use `URI`.
- Expecting `getPort()` to return 443 for `https://host/` — it returns −1 when no port is written; use `getDefaultPort()` for the protocol default.
- Concatenating raw user input into query strings without `URLEncoder` → broken URLs or injection of extra parameters.
- Confusing `getFile()` (path + query) with `getPath()` (path only).
- Calling `openStream()` on an `http` URL with no timeouts → can hang; `HttpClient` with `.timeout(...)` is safer.
- `URLEncoder` is for HTML-form encoding (`+` for space); path segments need `%20` — not the same thing. `URI.getQuery()` decodes `%xx` but leaves `+` as `+`, so mixing the two gives `masala+dosa+&+chai` — an ambiguous `&`.

## My doubts / to revisit
- [ ] Differences between `URI.getQuery()` and `getRawQuery()` for other escaped characters (and why `+` stays `+`).
- [ ] How do custom `URLStreamHandler`s / `URLStreamHandlerProvider` (Java 9) work?
- [ ] Practice `HttpClient` with a local `com.sun.net.httpserver.HttpServer` instead of a real website.
