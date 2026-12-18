# Socket Programming — JavaScript vs Java

> Companion to [02-socket-programming.md](../../geeksforgeeks-notes/16-networking/02-socket-programming.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

JavaScript here is **Node.js** (`node:net`); browsers have no raw TCP sockets. The Java note runs the server on a background thread on port `0`; the examples below do the same, all on `127.0.0.1`.

## At a glance

| | JavaScript (Node.js) | Java |
|---|---|---|
| Client socket | `net.connect(port, host)` → `net.Socket` | `new Socket(host, port)` |
| Server side | `net.createServer((socket) => …)` | `ServerSocket.accept()` returns a `Socket` |
| Reading | `"data"` events, or `for await` over `readline` | blocking `readLine()` / `readUTF()` / `read()` |
| Writing | `socket.write(str)` | `PrintWriter.println`, `DataOutputStream.writeUTF` |
| End of input | `"end"` event | `readLine()` → `null`, `readUTF()` → `EOFException` |
| Half-close | `socket.end()` (default `allowHalfOpen: false` closes both ways) | `socket.shutdownOutput()` |
| Read timeout | `socket.setTimeout(ms)` → `"timeout"` event (does **not** close) | `setSoTimeout(ms)` → `SocketTimeoutException` |
| Closing | `socket.end()` / `socket.destroy()` | `close()` (try-with-resources) |

## 1. Line-based chat with an `"Over"` sentinel

**JavaScript**
```js
import net from "node:net";
import readline from "node:readline";

const server = net.createServer(async (sock) => {
  const lines = readline.createInterface({ input: sock });
  for await (const line of lines) {               // one line at a time, like readLine()
    if (line === "Over") break;
    console.log("server got:", line);
  }
  sock.end();
  server.close();
});

server.listen(0, "127.0.0.1", () => {
  const client = net.connect(server.address().port, "127.0.0.1", () => {
    client.write("Hi Ravi\nHow are you?\nOver\n");
  });
  client.on("close", () => console.log("client closed"));
});
// server got: Hi Ravi
// server got: How are you?
// client closed
```

**Java**
```java
try (ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
    server.setSoTimeout(5000);
    Thread serverThread = new Thread(() -> {
        try (Socket s = server.accept();
             BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream()))) {
            String line;
            while ((line = in.readLine()) != null && !line.equals("Over")) {
                System.out.println("server got: " + line);
            }
        } catch (IOException e) { System.out.println("server: " + e); }
    });
    serverThread.start();

    try (Socket client = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
         PrintWriter out = new PrintWriter(client.getOutputStream(), true)) {
        out.println("Hi Ravi");
        out.println("How are you?");
        out.println("Over");
    }
    serverThread.join();
    System.out.println("client closed");
}
// server got: Hi Ravi
// server got: How are you?
// client closed
```

**What changed:** the protocol is identical (newline-separated text, `"Over"` ends it). Java reads by **blocking** in a loop on its own thread; Node reads by **awaiting** lines on the single event-loop thread — `readline` over a socket is the closest thing to `BufferedReader.readLine()`.

## 2. Framing — `writeUTF` / `readUTF` vs a length prefix by hand

**JavaScript**
```js
import net from "node:net";

// No writeUTF in Node: build the same frame — 2-byte big-endian length, then the bytes.
const frame = (text) => {
  const body = Buffer.from(text, "utf8");
  const head = Buffer.alloc(2);
  head.writeUInt16BE(body.length);
  return Buffer.concat([head, body]);
};

const server = net.createServer((sock) => {
  let buf = Buffer.alloc(0);
  sock.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);            // TCP may split or join writes
    while (buf.length >= 2 && buf.length >= 2 + buf.readUInt16BE(0)) {
      const len = buf.readUInt16BE(0);
      console.log("message:", buf.subarray(2, 2 + len).toString("utf8"));
      buf = buf.subarray(2 + len);
    }
  });
  sock.on("end", () => server.close());
});
server.listen(0, "127.0.0.1", () => {
  const c = net.connect(server.address().port, "127.0.0.1", () => {
    c.end(Buffer.concat([frame("namaste"), frame("chai ☕")]));  // two messages, one write
  });
});
// message: namaste
// message: chai ☕
```

**Java**
```java
try (ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
    server.setSoTimeout(5000);
    Thread serverThread = new Thread(() -> {
        try (Socket s = server.accept();
             DataInputStream in = new DataInputStream(s.getInputStream())) {
            while (true) System.out.println("message: " + in.readUTF());   // reads exactly one frame
        } catch (EOFException e) {
            // client closed — normal end
        } catch (IOException e) { System.out.println("server: " + e); }
    });
    serverThread.start();

    try (Socket c = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
         DataOutputStream out = new DataOutputStream(c.getOutputStream())) {
        out.writeUTF("namaste");
        out.writeUTF("chai ☕");
    }
    serverThread.join();
}
// message: namaste
// message: chai ☕
```

**What changed:** TCP is a byte stream in both — message boundaries are not kept. Java's `DataInputStream.readUTF()` does the buffering and framing for you; Node hands you raw chunks, so you collect bytes and cut frames yourself. (Java's "modified UTF-8" equals normal UTF-8 for these strings, but not for `\0` or emoji outside the BMP — the JS side would need extra work to talk to `readUTF` for those.)

## 3. Read timeouts

**JavaScript**
```js
import net from "node:net";

const server = net.createServer(() => { /* accepts, but never answers */ });
server.listen(0, "127.0.0.1", () => {
  const c = net.connect(server.address().port, "127.0.0.1");
  c.setTimeout(100);                                      // idle for 100 ms → "timeout" event
  c.on("timeout", () => {
    console.log("no data for 100 ms — still open:", !c.destroyed);  // no data for 100 ms — still open: true
    c.destroy();                                          // you must close it yourself
    server.close();
  });
});
```

**Java**
```java
try (ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress());
     Socket c = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort());
     Socket silent = server.accept()) {                    // accepted, but never writes
    c.setSoTimeout(100);                                  // a read waits at most 100 ms
    try {
        c.getInputStream().read();
    } catch (SocketTimeoutException e) {
        System.out.println("no data for 100 ms — still open: " + !c.isClosed());  // no data for 100 ms — still open: true
    }
}
```

**What changed:** both leave the socket open after a timeout. Java **throws** from the blocked `read()`; Node fires a `"timeout"` **event** and keeps going until you call `destroy()`. For connecting, Java uses `socket.connect(addr, ms)`; in Node you'd combine `setTimeout` with the `"connect"` event (or an `AbortSignal`).

## 4. Half-close: "I'm done sending, now answer me"

**JavaScript**
```js
import net from "node:net";

const server = net.createServer({ allowHalfOpen: true }, (sock) => {
  let text = "";
  sock.setEncoding("utf8");
  sock.on("data", (d) => (text += d));
  sock.on("end", () => sock.end(`got ${text.split("\n").filter(Boolean).length} lines`)); // reply after client's end
});
server.listen(0, "127.0.0.1", () => {
  const c = net.connect({ port: server.address().port, host: "127.0.0.1", allowHalfOpen: true }, () => {
    c.end("Asha\nRavi\nMeera\n");                        // sends FIN — still able to read
  });
  c.setEncoding("utf8");
  c.on("data", (d) => console.log(d));                  // got 3 lines
  c.on("close", () => server.close());
});
```

**Java**
```java
try (ServerSocket server = new ServerSocket(0, 50, InetAddress.getLoopbackAddress())) {
    server.setSoTimeout(5000);
    Thread serverThread = new Thread(() -> {
        try (Socket s = server.accept();
             BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream()));
             PrintWriter out = new PrintWriter(s.getOutputStream(), true)) {
            long count = in.lines().count();              // reads until the client's shutdownOutput()
            out.println("got " + count + " lines");
        } catch (IOException e) { System.out.println("server: " + e); }
    });
    serverThread.start();

    try (Socket c = new Socket(InetAddress.getLoopbackAddress(), server.getLocalPort())) {
        c.setSoTimeout(5000);
        PrintWriter out = new PrintWriter(c.getOutputStream(), true);
        out.println("Asha"); out.println("Ravi"); out.println("Meera");
        c.shutdownOutput();                               // sends FIN — still able to read
        System.out.println(new BufferedReader(new InputStreamReader(c.getInputStream())).readLine());  // got 3 lines
    }
    serverThread.join();
}
```

**What changed:** same TCP feature. Java: `shutdownOutput()` and the peer's read returns end-of-stream. Node: `socket.end(data)` sends the FIN, but both sides need `allowHalfOpen: true` — otherwise Node closes the other direction automatically when `"end"` arrives.

## 5. Nobody is listening

**JavaScript**
```js
import net from "node:net";

const probe = net.createServer();
await new Promise((r) => probe.listen(0, "127.0.0.1", r));
const port = probe.address().port;
await new Promise((r) => probe.close(r));       // the port is free again — no server

try {
  await new Promise((resolve, reject) => {
    const s = net.connect(port, "127.0.0.1", resolve);
    s.once("error", reject);
  });
} catch (err) {
  console.log(err.code, err.message.includes("connect")); // ECONNREFUSED true
}
```

**Java**
```java
int port;
try (ServerSocket probe = new ServerSocket(0, 1, InetAddress.getLoopbackAddress())) { port = probe.getLocalPort(); }

try (Socket s = new Socket(InetAddress.getLoopbackAddress(), port)) {
    System.out.println("connected?!");
} catch (ConnectException e) {
    System.out.println("ConnectException " + e.getMessage().contains("refused"));  // ConnectException true
}
```

**What changed:** "start the server first" applies to both. Java throws `ConnectException: Connection refused` from the constructor; Node emits an `"error"` event with `code: "ECONNREFUSED"` — wrap it in a Promise if you want `try/catch`.

## Summary

| Task | JavaScript (Node.js) | Java |
|---|---|---|
| Connect | `net.connect(port, host, cb)` | `new Socket(host, port)` / `connect(addr, timeout)` |
| Accept | `createServer((sock) => …)` callback | `server.accept()` (blocks) |
| Read lines | `readline.createInterface({ input: sock })` | `BufferedReader.readLine()` |
| Write lines | `sock.write("text\n")` | `PrintWriter.println` (autoflush) |
| Framed messages | manual length prefix with `Buffer` | `writeUTF` / `readUTF` |
| End of stream | `"end"` event | `null` / `-1` / `EOFException` |
| Half-close | `end()` + `allowHalfOpen: true` | `shutdownOutput()` |
| Read timeout | `setTimeout(ms)` → `"timeout"` event | `setSoTimeout(ms)` → `SocketTimeoutException` |
| Refused | `err.code === "ECONNREFUSED"` | `ConnectException` |
| Many clients | automatic (event loop) | a thread per client / executor |
