# ServerSocket Class — JavaScript vs Java

> Companion to [03-serversocket.md](../../geeksforgeeks-notes/16-networking/03-serversocket.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Java's `ServerSocket` is the TCP **listener**. Node's equivalent is `net.Server` from `net.createServer()` — but instead of you calling `accept()`, Node calls your function for every new connection.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Listener object | `net.Server` | `ServerSocket` |
| Bind | `server.listen(port, host, backlog)` | `new ServerSocket(port, backlog, addr)` or `bind(...)` |
| Real port after port 0 | `server.address().port` | `getLocalPort()` |
| Get a client | `"connection"` event / callback — pushed to you | `accept()` — you pull, it **blocks** |
| Many clients | concurrent automatically (one event loop) | one at a time unless you use threads / an executor |
| Accept timeout | none (use your own timer) | `setSoTimeout(ms)` → `SocketTimeoutException` |
| Stop | `server.close(cb)` — stops accepting, waits for open sockets | `close()` — a blocked `accept()` throws `SocketException` |
| Port taken | `"error"` with `code: "EADDRINUSE"` | `BindException: Address already in use` |
| TLS | `tls.createServer()` | `SSLServerSocket` (via `SSLServerSocketFactory`) |

## 1. Binding to a free port on loopback

**JavaScript**
```js
import net from "node:net";

const server = net.createServer();
console.log(server.listening);                       // false
server.listen({ port: 0, host: "127.0.0.1", backlog: 50 }, () => {
  const addr = server.address();                     // { address, family, port }
  console.log(server.listening, addr.address, addr.family);   // true 127.0.0.1 IPv4
  console.log(addr.port > 0);                        // true — the real port varies per run
  server.close(() => console.log("closed"));         // closed
});
```

**Java**
```java
ServerSocket server = new ServerSocket();            // unbound: configure first, bind later
System.out.println(server.isBound() + " " + server.getLocalPort());   // false -1
server.setReuseAddress(true);                        // must be set BEFORE bind
server.bind(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
System.out.println(server.isBound() + " " + server.getInetAddress().getHostAddress());   // true 127.0.0.1
System.out.println(server.getLocalPort() > 0);       // true — the real port varies per run
server.close();
System.out.println(server.isClosed());               // true
```

**What changed:** the same three inputs (port, host, backlog). Java can create the socket **unbound** so options like `setReuseAddress` are set before `bind`; Node takes them as `listen()` options (and turns on `SO_REUSEADDR` by default on Unix).

## 2. Serving several clients at once

**JavaScript**
```js
import net from "node:net";

const server = net.createServer((sock) => {          // called once per client, concurrently
  sock.setEncoding("utf8");
  sock.once("data", (name) => setTimeout(() => sock.end(`hi ${name}`), 200));  // slow reply
});
server.listen(0, "127.0.0.1", async () => {
  const ask = (name) => new Promise((resolve) => {
    const c = net.connect(server.address().port, "127.0.0.1", () => c.write(name));
    c.setEncoding("utf8");
    let reply = "";
    c.on("data", (d) => (reply += d));
    c.on("end", () => resolve(reply));
  });
  const start = Date.now();
  const replies = await Promise.all(["Asha", "Ravi", "Meera"].map(ask));
  console.log(replies);                                    // [ 'hi Asha', 'hi Ravi', 'hi Meera' ]
  console.log("overlapped:", Date.now() - start < 500);    // overlapped: true (one by one would take 600 ms+)
  server.close();
});
```

**Java**
```java
ExecutorService pool = Executors.newFixedThreadPool(3);
ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
server.setSoTimeout(5000);
Thread acceptor = new Thread(() -> {
    try {
        while (true) {
            Socket s = server.accept();                      // pull the next client
            pool.submit(() -> {                              // handle it on a pool thread
                try (s; var in = new BufferedReader(new InputStreamReader(s.getInputStream()));
                     var out = new PrintWriter(s.getOutputStream(), true)) {
                    String name = in.readLine();
                    Thread.sleep(200);                       // slow reply
                    out.println("hi " + name);
                } catch (Exception e) { System.out.println("handler: " + e); }
            });
        }
    } catch (IOException e) { /* server closed → leave the loop */ }
});
acceptor.start();

String ask(int port, String name) throws IOException {
    try (Socket c = new Socket(InetAddress.getLoopbackAddress(), port);
         var in = new BufferedReader(new InputStreamReader(c.getInputStream()));
         var out = new PrintWriter(c.getOutputStream(), true)) {
        c.setSoTimeout(5000);
        out.println(name);
        return in.readLine();
    }
}
ExecutorService clients = Executors.newFixedThreadPool(3);
long start = System.nanoTime();
List<Future<String>> fs = new ArrayList<>();
for (String n : List.of("Asha", "Ravi", "Meera")) fs.add(clients.submit(() -> ask(server.getLocalPort(), n)));
List<String> replies = new ArrayList<>();
for (Future<String> f : fs) replies.add(f.get());
System.out.println(replies);                                             // [hi Asha, hi Ravi, hi Meera]
System.out.println("overlapped: " + ((System.nanoTime() - start) / 1_000_000 < 500));  // overlapped: true (one by one would take 600 ms+)
server.close(); acceptor.join(); pool.shutdown(); clients.shutdown();
```

**What changed:** in Node every connection is already handled concurrently by the event loop — no threads to manage. In Java a bare `accept()` loop serves **one client at a time**; you hand each accepted `Socket` to an executor (or, on Java 21+, a virtual thread). The order in which the server sees the three clients is not fixed in either language — only the collected replies are in a fixed order.

## 3. Waiting for a client — with a time limit

**JavaScript**
```js
import net from "node:net";

const server = net.createServer(() => console.log("someone connected"));
server.listen(0, "127.0.0.1", () => {
  // Node has no "accept timeout": add your own timer and close the server if nobody came.
  const timer = setTimeout(() => {
    console.log("nobody connected within 100 ms");   // nobody connected within 100 ms
    server.close();
  }, 100);
  server.on("connection", () => clearTimeout(timer));
});
```

**Java**
```java
try (ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
    server.setSoTimeout(100);                              // accept() waits at most 100 ms
    try {
        server.accept();
    } catch (SocketTimeoutException e) {
        System.out.println("nobody connected within 100 ms");   // nobody connected within 100 ms
    }
    System.out.println("still usable: " + !server.isClosed());  // still usable: true
}
```

**What changed:** Java's `accept()` blocks, so it needs `setSoTimeout` to give up (the server socket stays open afterwards). Node never blocks waiting for a connection — "giving up" just means a timer that calls `server.close()`.

## 4. Shutting the server down

**JavaScript**
```js
import net from "node:net";

const server = net.createServer((sock) => setTimeout(() => sock.end("bye\n"), 50));
server.listen(0, "127.0.0.1", () => {
  const c = net.connect(server.address().port, "127.0.0.1");
  c.setEncoding("utf8");
  c.on("data", (d) => console.log("client got:", d.trim()));
  server.on("connection", () => {
    server.close(() => console.log("server fully closed"));   // waits for the open connection
    console.log("closing — no new connections");
  });
});
// closing — no new connections
// client got: bye
// server fully closed
```

**Java**
```java
ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
Thread loop = new Thread(() -> {
    try {
        while (true) server.accept().close();
    } catch (SocketException e) {
        System.out.println("accept() ended: " + e.getMessage());   // accept() ended: Socket closed
    } catch (IOException e) { System.out.println(e); }
});
loop.start();
Thread.sleep(50);                 // let it block inside accept()
server.close();                   // from another thread → the blocked accept() throws
loop.join();
System.out.println(server.isClosed());                             // true
```

**What changed:** Java's `close()` is abrupt for the listener — a thread blocked in `accept()` gets a `SocketException`, which is the normal way to end an accept loop (already-accepted `Socket`s are separate and must be closed by you). Node's `server.close(cb)` stops accepting but lets open connections finish, and calls `cb` when the last one closes.

## 5. Port already in use

**JavaScript**
```js
import net from "node:net";

const first = net.createServer();
first.listen(0, "127.0.0.1", () => {
  const second = net.createServer();
  second.on("error", (err) => {
    console.log(err.code);                           // EADDRINUSE
    first.close();
  });
  second.listen(first.address().port, "127.0.0.1");
});
```

**Java**
```java
try (ServerSocket first = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
    try (ServerSocket second = new ServerSocket(first.getLocalPort(), 50, InetAddress.getLoopbackAddress())) {
        System.out.println("bound twice?!");
    } catch (BindException e) {
        System.out.println("BindException: " + e.getMessage().startsWith("Address already in use"));
        // BindException: true
    }
}
```

**What changed:** same OS error. Java throws `BindException` from the constructor; Node reports it asynchronously as an `"error"` event with `code: "EADDRINUSE"`. Using port `0` in tests avoids it in both.

## Summary

| Task | JavaScript (Node.js) | Java |
|---|---|---|
| Create + bind | `net.createServer().listen(0, "127.0.0.1")` | `new ServerSocket(0, 50, InetAddress.getLoopbackAddress())` |
| Configure before bind | `listen({ … })` options | `new ServerSocket()` + setters + `bind()` |
| Real port | `server.address().port` | `getLocalPort()` |
| New client | `"connection"` callback | `accept()` returns a `Socket` |
| Concurrency | built in (event loop) | executor / thread per client |
| Accept timeout | own `setTimeout` + `close()` | `setSoTimeout()` → `SocketTimeoutException` |
| Stop | `close(cb)` — graceful | `close()` — `accept()` throws `SocketException` |
| Port in use | `EADDRINUSE` event | `BindException` |
| Encryption | `tls.createServer` | `SSLServerSocket` |
