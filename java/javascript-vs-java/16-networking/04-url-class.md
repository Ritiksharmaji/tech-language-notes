# URL Class and Methods — JavaScript vs Java

> Companion to [04-url-class.md](../../geeksforgeeks-notes/16-networking/04-url-class.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Both languages follow the same idea of a URL (scheme, host, port, path, query, fragment), but the APIs differ: JavaScript has one global, WHATWG-standard `URL` class (same in browsers and Node) plus `URLSearchParams`; Java splits the job between `URI` (parse, compare, resolve) and `URL` (open a connection). None of the examples below touch the internet.

## At a glance

| | JavaScript | Java |
|---|---|---|
| Parse | `new URL(str)` | `URI.create(str)` / `new URI(str)`, then `.toURL()` if you need to open it |
| Bad input | `TypeError` (`code: "ERR_INVALID_URL"`) or `URL.canParse()` → `false` | `URISyntaxException` (checked) / `IllegalArgumentException` from `URI.create` |
| Parts | properties: `protocol`, `hostname`, `port`, `pathname`, `search`, `hash` | getters: `getProtocol()`, `getHost()`, `getPort()`, `getPath()`, `getQuery()`, `getRef()` |
| No port written | `port === ""` | `getPort() == -1` (`getDefaultPort()` gives 443/80) |
| Mutable? | yes — assign `url.pathname = …` | no — `URI`/`URL` are immutable |
| Query params | `URLSearchParams` (get, append, iterate) | no built-in parser — split + `URLDecoder`, build with `URLEncoder` |
| Relative links | `new URL(rel, base)` | `base.resolve(rel)` |
| Equality | compare `href` strings | `URI.equals` (string-based); avoid `URL.equals` (may hit DNS) |

## 1. Taking a URL apart

**JavaScript**
```js
const u = new URL("https://user@shop.example.com:8443/orders/list.html?status=paid&page=2#top");
console.log(u.protocol);   // https:
console.log(u.username);   // user
console.log(u.host);       // shop.example.com:8443
console.log(u.hostname);   // shop.example.com
console.log(u.port);       // 8443
console.log(u.pathname);   // /orders/list.html
console.log(u.search);     // ?status=paid&page=2
console.log(u.hash);       // #top
console.log(u.origin);     // https://shop.example.com:8443

const plain = new URL("https://shop.example.com/");
console.log(JSON.stringify(plain.port));   // "" — default port is not stored
```

**Java**
```java
URI uri = URI.create("https://user@shop.example.com:8443/orders/list.html?status=paid&page=2#top");
URL u = uri.toURL();                        // modern way: go through URI (new URL(String) is deprecated in 20+)
System.out.println(u.getProtocol());        // https
System.out.println(u.getUserInfo());        // user
System.out.println(u.getAuthority());       // user@shop.example.com:8443
System.out.println(u.getHost());            // shop.example.com
System.out.println(u.getPort());            // 8443
System.out.println(u.getPath());            // /orders/list.html
System.out.println(u.getQuery());           // status=paid&page=2
System.out.println(u.getFile());            // /orders/list.html?status=paid&page=2
System.out.println(u.getRef());             // top

URL plain = URI.create("https://shop.example.com/").toURL();
System.out.println(plain.getPort() + " " + plain.getDefaultPort());   // -1 443
```

**What changed:** JS gives properties with their punctuation kept (`"https:"`, `"?status…"`, `"#top"`); Java's getters strip it (`https`, `status=…`, `top`). A missing port is `""` in JS and `-1` in Java. Java adds `getFile()` (path + query); JS adds `origin`.

## 2. Invalid URLs

**JavaScript**
```js
console.log(URL.canParse("https://ok.example"), URL.canParse("no scheme here")); // true false
try {
  new URL("no scheme here");
} catch (e) {
  console.log(e.name, e.code);   // TypeError ERR_INVALID_URL
}
```

**Java**
```java
try {
    new URI("https://bad host/");                      // spaces are illegal in a URI
} catch (URISyntaxException e) {
    System.out.println("URISyntaxException at index " + e.getIndex());   // URISyntaxException at index 8
}
try {
    URI.create("no scheme here").toURL();              // first: the space → IllegalArgumentException
} catch (IllegalArgumentException e) {
    System.out.println("IllegalArgumentException");    // IllegalArgumentException
}
try {
    URI.create("relative/path").toURL();               // a valid URI, but not an absolute URL
} catch (IllegalArgumentException | MalformedURLException e) {
    System.out.println(e.getMessage());                // URI is not absolute
}
```

**What changed:** JS has one error type (`TypeError`) and a non-throwing `URL.canParse()` (Node 19.9+). Java has a **checked** `URISyntaxException` from `new URI(...)`, an unchecked wrapper from `URI.create(...)`, and `MalformedURLException` / `IllegalArgumentException` when turning a URI into a URL. Java's `URI` also accepts relative references that JS's `URL` rejects without a base.

## 3. Query strings — `URLSearchParams` vs encode/decode by hand

**JavaScript**
```js
const u = new URL("https://cafe.example/search");
u.searchParams.append("q", "masala dosa & chai");   // encoded for you
u.searchParams.append("page", "2");
console.log(u.href);       // https://cafe.example/search?q=masala+dosa+%26+chai&page=2

const back = new URL(u.href);
console.log(back.searchParams.get("q"));           // masala dosa & chai
console.log(Object.fromEntries(back.searchParams)); // { q: 'masala dosa & chai', page: '2' }
```

**Java**
```java
import java.nio.charset.StandardCharsets;

String q = URLEncoder.encode("masala dosa & chai", StandardCharsets.UTF_8);   // form-style: space → +
URI u = URI.create("https://cafe.example/search?q=" + q + "&page=2");
System.out.println(u);     // https://cafe.example/search?q=masala+dosa+%26+chai&page=2

Map<String, String> params = new LinkedHashMap<>();
for (String pair : u.getRawQuery().split("&")) {   // raw = still encoded, so "&" inside values stays %26
    String[] kv = pair.split("=", 2);
    params.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8),
               URLDecoder.decode(kv.length > 1 ? kv[1] : "", StandardCharsets.UTF_8));
}
System.out.println(params);                   // {q=masala dosa & chai, page=2}
System.out.println(u.getQuery());             // q=masala+dosa+&+chai&page=2  ← decoded too early: ambiguous
```

**What changed:** JS's `URLSearchParams` encodes, decodes and iterates for you. Java has only `URLEncoder` / `URLDecoder` (pass the charset!) and you split the query yourself — on `getRawQuery()`, because `getQuery()` already turned `%26` back into `&`. Both use form-style `+` for spaces.

## 4. Resolving relative links

**JavaScript**
```js
const base = new URL("https://docs.example/guide/net/sockets.html");
console.log(new URL("servers.html", base).href);     // https://docs.example/guide/net/servers.html
console.log(new URL("../io/files.html", base).href); // https://docs.example/guide/io/files.html
console.log(new URL("/index.html", base).href);      // https://docs.example/index.html
console.log(new URL("https://docs.example/a/./b/../c").href); // https://docs.example/a/c — always normalized
```

**Java**
```java
URI base = URI.create("https://docs.example/guide/net/sockets.html");
System.out.println(base.resolve("servers.html"));       // https://docs.example/guide/net/servers.html
System.out.println(base.resolve("../io/files.html"));   // https://docs.example/guide/io/files.html
System.out.println(base.resolve("/index.html"));        // https://docs.example/index.html

URI messy = URI.create("https://docs.example/a/./b/../c");
System.out.println(messy + " → " + messy.normalize()); // https://docs.example/a/./b/../c → https://docs.example/a/c
URI dir = URI.create("https://docs.example/guide/");
System.out.println(dir.relativize(URI.create("https://docs.example/guide/net/x.html")));   // net/x.html
```

**What changed:** `new URL(rel, base)` ≈ `base.resolve(rel)`. JS always normalizes (`.` / `..` removed) when parsing; Java keeps the text as written until you call `normalize()`. Java also has `relativize()`, which JS lacks.

## 5. Comparing URLs

**JavaScript**
```js
const a = new URL("https://Shop.Example.com:443/cart");
const b = new URL("https://shop.example.com/cart");
console.log(a === b);            // false — different objects
console.log(a.href === b.href);  // true — host lower-cased, default port dropped
console.log(a.href);             // https://shop.example.com/cart
```

**Java**
```java
URI a = URI.create("https://Shop.Example.com:443/cart");
URI b = URI.create("https://shop.example.com/cart");
System.out.println(a.equals(b));   // false — port 443 written vs not written
System.out.println(a.equals(URI.create("https://shop.example.com:443/cart")));   // true — host compared ignoring case
Set<URI> seen = new HashSet<>(List.of(b, URI.create("https://shop.example.com/cart")));
System.out.println(seen.size());   // 1
// URL.equals()/hashCode() may resolve host names through DNS — never use URL as a map key.
```

**What changed:** JS `URL` objects have no value equality, but parsing canonicalizes them, so comparing `href` strings works well. Java's `URI.equals` is value-based and offline but does **not** canonicalize default ports; `URL.equals` is the trap (it can do network lookups).

## 6. Opening a URL — a local `file:` URL

**JavaScript**
```js
import { writeFileSync, readFileSync, rmSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "urlnote-"));
const file = join(dir, "menu.txt");
writeFileSync(file, "idli\nvada\n");
const url = pathToFileURL(file);
console.log(url.protocol);                       // file:
console.log(readFileSync(url, "utf8").split("\n")[0]);   // idli — fs accepts file: URL objects
rmSync(dir, { recursive: true });
// for http(s): const res = await fetch(url) — not run here
```

**Java**
```java
Path dir = Files.createTempDirectory("urlnote-");
Path file = dir.resolve("menu.txt");
Files.writeString(file, "idli\nvada\n");
URL url = file.toUri().toURL();
System.out.println(url.getProtocol());          // file
try (var in = new BufferedReader(new InputStreamReader(url.openStream()))) {
    System.out.println(in.readLine());          // idli
}
Files.delete(file); Files.delete(dir);
// for http(s): HttpClient.send(HttpRequest.newBuilder(uri).timeout(...).build(), ...) — not run here
```

**What changed:** a Java `URL` can open itself (`openStream()` / `openConnection()`) through protocol handlers; a JS `URL` is just data — you pass it to `fs` (for `file:`) or `fetch` (for `http(s):`). For HTTP, both now recommend the newer client (`fetch`, `HttpClient`) with a timeout.

## Summary

| Task | JavaScript | Java |
|---|---|---|
| Parse | `new URL(s)` | `URI.create(s)` → `.toURL()` |
| Check without throwing | `URL.canParse(s)` | none — catch `URISyntaxException` |
| Scheme / host / port | `protocol` (`"https:"`), `hostname`, `port` (`""` if default) | `getProtocol()` (`"https"`), `getHost()`, `getPort()` (`-1`) + `getDefaultPort()` |
| Path / query / fragment | `pathname`, `search` (`"?…"`), `hash` (`"#…"`) | `getPath()`, `getQuery()`, `getRef()` (no punctuation) |
| Query params | `url.searchParams` | split `getRawQuery()` + `URLDecoder`; build with `URLEncoder` |
| Relative link | `new URL(rel, base)` | `base.resolve(rel)`, `normalize()`, `relativize()` |
| Equality | `a.href === b.href` | `URI.equals` (never `URL.equals`) |
| Read the resource | `fs` / `fetch` with the URL | `url.openStream()` / `HttpClient` |
