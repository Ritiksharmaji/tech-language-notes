# Networking — JavaScript vs Java

> Companion to [01-networking.md](../../geeksforgeeks-notes/16-networking/01-networking.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

"JavaScript" here means **Node.js** — browser JS can't open raw TCP/UDP sockets at all (only `fetch` and `WebSocket`). Every example talks to `127.0.0.1` on a port the OS picks (port `0`), so nothing leaves the machine.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Main modules / packages | `node:net` (TCP), `node:dgram` (UDP), `node:http`, global `fetch`, `URL` | `java.net` (`Socket`, `ServerSocket`, `DatagramSocket`, `InetAddress`, `URI`), `java.net.http` |
| Style | **event-driven** — callbacks / events / Promises, one thread | **blocking** streams on threads (NIO for non-blocking) |
| IP address type | plain strings + `net.isIP()` | `InetAddress` objects (`Inet4Address` / `Inet6Address`) |
| TCP | `net.createServer()` / `net.connect()` | `ServerSocket` / `Socket` |
| UDP | `dgram.createSocket("udp4")` | `DatagramSocket` + `DatagramPacket` |
| HTTP client | `fetch` (Node 18+) | `HttpClient` (Java 11+) |
| Errors | `err.code` strings: `ECONNREFUSED`, `EADDRINUSE` | exception classes: `ConnectException`, `BindException` |

## 1. IP addresses and ports

**JavaScript**
```js
import net from "node:net";

// Node keeps addresses as plain strings and only offers checks.
console.log(net.isIP("192.168.1.5"), net.isIP("::1"), net.isIP("not-an-ip")); // 4 6 0
console.log(net.isIPv4("127.0.0.1"));                                        // true

const blocks = new net.BlockList();                    // "is this in a range?" helper
blocks.addSubnet("127.0.0.0", 8, "ipv4");
console.log(blocks.check("127.0.0.1", "ipv4"));        // true — loopback range

const port = 65535;
console.log(port >= 0 && port <= 65535);               // true — ports are 16-bit
```

**Java**
```java
// InetAddress has no public constructor — use factory methods.
InetAddress v4 = InetAddress.getByName("192.168.1.5");     // a literal IP: no DNS lookup
InetAddress v6 = InetAddress.getByName("::1");
InetAddress loop = InetAddress.getLoopbackAddress();
System.out.println(v4.getHostAddress() + " " + (v4 instanceof Inet4Address));  // 192.168.1.5 true
System.out.println(v6 instanceof Inet6Address);                                // true
System.out.println(loop.getHostAddress() + " " + loop.isLoopbackAddress());    // 127.0.0.1 true

InetAddress raw = InetAddress.getByAddress(new byte[] {10, 0, 0, 7});          // from bytes
System.out.println(raw.getHostAddress() + " " + raw.isSiteLocalAddress());     // 10.0.0.7 true
```

**What changed:** Java wraps an address in an `InetAddress` object (with subclasses for v4/v6 and checks like `isLoopbackAddress()`); Node passes strings around and gives you `net.isIP()` / `BlockList` to check them. Careful in Java: `getByName("some.host")` with a **name** does a DNS lookup — only a literal IP is lookup-free.

## 2. TCP — server and client in one program

**JavaScript**
```js
import net from "node:net";

const server = net.createServer((sock) => {
  sock.setEncoding("utf8");
  sock.once("data", (msg) => sock.end("hello " + msg.trim()));   // reply, then close
});
server.listen(0, "127.0.0.1", () => {                             // port 0 = OS picks a free one
  const { port } = server.address();
  const client = net.connect(port, "127.0.0.1", () => client.write("Asha\n"));
  client.setEncoding("utf8");
  client.on("data", (reply) => console.log(reply));               // hello Asha
  client.on("end", () => server.close());
});
```

**Java**
```java
try (ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
    server.setSoTimeout(5000);                                 // accept() gives up after 5 s
    Thread handler = new Thread(() -> {
        try (Socket s = server.accept();
             var in = new BufferedReader(new InputStreamReader(s.getInputStream()));
             var out = new PrintWriter(s.getOutputStream(), true)) {
            out.println("hello " + in.readLine());
        } catch (IOException e) { System.out.println("server: " + e); }
    });
    handler.start();

    try (Socket client = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
         var in = new BufferedReader(new InputStreamReader(client.getInputStream()));
         var out = new PrintWriter(client.getOutputStream(), true)) {
        client.setSoTimeout(5000);                              // read() gives up after 5 s
        out.println("Asha");
        System.out.println(in.readLine());                      // hello Asha
    }
    handler.join();
}
```

**What changed:** same TCP flow (listen → connect → accept → read/write → close). Node does it on one thread with events (`"connection"`, `"data"`, `"end"`); Java's `accept()` and `readLine()` **block**, so the server side needs its own thread, and you add timeouts yourself.

## 3. UDP — datagrams instead of a stream

**JavaScript**
```js
import dgram from "node:dgram";

const receiver = dgram.createSocket("udp4");
receiver.on("message", (msg, from) => {
  console.log("got:", msg.toString(), "from loopback:", from.address === "127.0.0.1"); // got: ping from loopback: true
  receiver.close();
  sender.close();
});
const sender = dgram.createSocket("udp4");
receiver.bind(0, "127.0.0.1", () => {
  sender.send(Buffer.from("ping"), receiver.address().port, "127.0.0.1");   // no connection first
});
```

**Java**
```java
try (DatagramSocket receiver = new DatagramSocket(0, InetAddress.getLoopbackAddress());
     DatagramSocket sender = new DatagramSocket()) {
    receiver.setSoTimeout(3000);                                  // UDP can be lost — never wait forever
    byte[] data = "ping".getBytes();
    sender.send(new DatagramPacket(data, data.length, InetAddress.getLoopbackAddress(), receiver.getLocalPort()));

    byte[] buf = new byte[512];
    DatagramPacket packet = new DatagramPacket(buf, buf.length);
    receiver.receive(packet);                                     // blocks until a packet arrives
    System.out.println("got: " + new String(packet.getData(), 0, packet.getLength())
        + " from loopback: " + packet.getAddress().isLoopbackAddress());   // got: ping from loopback: true
}
```

**What changed:** both send whole packets with no handshake. Java makes you allocate the receive buffer and wrap data in a `DatagramPacket`; Node hands you a `Buffer` plus the sender's info in a `"message"` event.

## 4. HTTP — `fetch` vs `HttpClient`

**JavaScript**
```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.setHeader("content-type", "text/plain");
  res.end("hi from " + req.url);
});
server.listen(0, "127.0.0.1", async () => {
  const url = `http://127.0.0.1:${server.address().port}/menu`;
  const res = await fetch(url, { signal: AbortSignal.timeout(3000) });   // timeout
  console.log(res.status, await res.text());                              // 200 hi from /menu
  server.close();
});
```

**Java**
```java
import com.sun.net.httpserver.HttpServer;
import java.net.http.*;
import java.time.Duration;

HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
server.createContext("/", exchange -> {
    byte[] body = ("hi from " + exchange.getRequestURI()).getBytes();
    exchange.sendResponseHeaders(200, body.length);
    try (var os = exchange.getResponseBody()) { os.write(body); }
});
server.start();

HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
URI uri = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/menu");
HttpRequest req = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3)).GET().build();
HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
System.out.println(res.statusCode() + " " + res.body());   // 200 hi from /menu
server.stop(0);
```

**What changed:** Node has HTTP server + `fetch` built in; Java has `HttpClient` in `java.net.http` and a small server in the JDK module `jdk.httpserver` (`com.sun.net.httpserver`). Java's `send()` blocks (use `sendAsync()` for a `CompletableFuture`), `fetch` always returns a Promise.

## 5. Errors and timeouts

**JavaScript**
```js
import net from "node:net";

// Find a free port, then close it so nobody listens there.
const probe = net.createServer();
await new Promise((r) => probe.listen(0, "127.0.0.1", r));
const freePort = probe.address().port;
await new Promise((r) => probe.close(r));

const sock = net.connect(freePort, "127.0.0.1");
sock.on("error", (err) => console.log(err.code));   // ECONNREFUSED
```

**Java**
```java
int freePort;
try (ServerSocket probe = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) {
    freePort = probe.getLocalPort();
}                                                     // closed — nobody listens now

try (Socket s = new Socket()) {
    s.connect(new InetSocketAddress(InetAddress.getLoopbackAddress(), freePort), 2000); // 2 s connect timeout
} catch (ConnectException e) {
    System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage().startsWith("Connection refused"));
    // ConnectException: true
}
```

**What changed:** Node reports failures through an `"error"` event with a string `code`; Java throws a specific exception subclass (`ConnectException`, `BindException`, `SocketTimeoutException`, `UnknownHostException`). In both, the defaults wait a long time — always set connect and read timeouts.

## Summary

| Idea | JavaScript (Node.js) | Java |
|---|---|---|
| Address | string + `net.isIP()` | `InetAddress.getByName()` / `getLoopbackAddress()` |
| TCP server | `net.createServer(cb).listen(0, host)` | `new ServerSocket(0, backlog, addr)` + `accept()` |
| TCP client | `net.connect(port, host)` | `new Socket(host, port)` |
| Reading data | `"data"` events | blocking `InputStream` / `BufferedReader` |
| UDP | `dgram` socket + `"message"` event | `DatagramSocket` + `DatagramPacket` |
| HTTP client | `fetch` + `AbortSignal.timeout` | `HttpClient` + `.timeout(Duration)` |
| Free port | `listen(0)` → `server.address().port` | `new ServerSocket(0)` → `getLocalPort()` |
| Errors | `err.code` (`ECONNREFUSED`) | exceptions (`ConnectException`) |
| Concurrency | one event loop | a thread per blocking call (or NIO) |
