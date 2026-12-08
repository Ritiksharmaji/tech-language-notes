# Socket Programming in Java

**Source:** https://www.geeksforgeeks.org/java/socket-programming-in-java/
**Date studied:** 2026-12-08

## Key points
- A **socket** is one endpoint of a two-way communication link, identified by **IP address + port**. Socket programming lets two programs (on the same or different machines) talk over TCP using `java.net.Socket` (client side) and `java.net.ServerSocket` (server side).
- Model: **client–server**. The client must know the server's IP and port; ports range 0–65535. For testing on one machine use **localhost** (`127.0.0.1`).
- **Client steps:**
  1. Connect: `new Socket(host, port)` — throws `UnknownHostException` (bad host) or `IOException`/`ConnectException` ("Connection refused" if no server listens).
  2. Communicate through `socket.getInputStream()` / `socket.getOutputStream()`, usually wrapped in readers/writers or `DataInputStream`/`DataOutputStream`.
  3. Close the socket (closing it also closes its streams).
- **Server steps:**
  1. `new ServerSocket(port)` — start listening.
  2. `accept()` — **blocks** until a client connects, then returns a new `Socket` for that client.
  3. Read/write via that socket's streams.
  4. Close the client socket, and eventually the `ServerSocket` (the article's server forgets to close the `ServerSocket`).
- **Start the server first** — otherwise the client gets `ConnectException: Connection refused`.
- The article's protocol: client sends lines; `"Over"` is a **sentinel** that tells both sides to stop. Any agreed end marker (or closing the stream → `readLine()` returns `null`, `readUTF()` throws `EOFException`) works.
- Stream choices:

| Wrapper | Write / read | Framing |
|---|---|---|
| `DataOutputStream` / `DataInputStream` | `writeUTF` / `readUTF` | 2-byte length prefix + modified UTF-8; max 65 535 bytes per string; both sides must use it |
| `PrintWriter` / `BufferedReader` | `println` / `readLine` | newline-terminated text; human-readable, works with `nc`/telnet |
| raw `OutputStream` / `InputStream` | `write(byte[])` / `read(byte[])` | none — you design it |

- Modern style (my addition, the article uses manual `close()` in `finally`): open sockets and streams in **try-with-resources**, specify `StandardCharsets.UTF_8`, and set timeouts: `socket.connect(addr, connectTimeoutMs)` and `socket.setSoTimeout(readTimeoutMs)` (`read` then throws `SocketTimeoutException`).
- One `accept()` = one client. To serve many clients, loop on `accept()` and hand each `Socket` to a thread / `ExecutorService` (my addition; see `03-serversocket.md`).
- Half-close (my addition): `socket.shutdownOutput()` tells the peer "I'm done sending" (it sees end-of-stream) while you can still read its reply.
- Running it the article's way = two programs in two terminals. In my single-file example the server runs on a background thread instead, on an OS-chosen port (port 0).

## Example
```java
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.net.ConnectException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.util.List;

public class Main {
    public static void main(String[] args) throws Exception {
        InetAddress localhost = InetAddress.getLoopbackAddress();

        try (ServerSocket server = new ServerSocket(0, 50, localhost)) { // port 0 → OS picks a free port
            server.setSoTimeout(5000);                                  // never wait more than 5 s in accept()
            int port = server.getLocalPort();

            // ---- server side (background thread) ----
            Thread serverThread = new Thread(() -> {
                try (Socket client = server.accept();
                     DataInputStream in = new DataInputStream(client.getInputStream());
                     DataOutputStream out = new DataOutputStream(client.getOutputStream())) {
                    client.setSoTimeout(5000);
                    String line;
                    while (!(line = in.readUTF()).equals("Over")) {      // "Over" = agreed end marker
                        System.out.println("[server] got: " + line);
                        out.writeUTF("ack: " + line.length() + " chars");
                        out.flush();
                    }
                    System.out.println("[server] closing connection");
                } catch (IOException e) {
                    System.out.println("[server] error: " + e);
                }
            }, "server");
            serverThread.start();

            // ---- client side (main thread) ----
            try (Socket socket = new Socket()) {
                socket.connect(new InetSocketAddress(localhost, port), 3000); // connect timeout
                socket.setSoTimeout(3000);                                    // read timeout
                DataOutputStream out = new DataOutputStream(socket.getOutputStream());
                DataInputStream in = new DataInputStream(socket.getInputStream());

                for (String msg : List.of("Hi, this is Asha", "Order 2 samosas")) {
                    out.writeUTF(msg);
                    out.flush();
                    System.out.println("[client] " + in.readUTF());
                }
                out.writeUTF("Over");
                out.flush();
                // reading after the server closed → EOFException (end of stream)
                try {
                    in.readUTF();
                } catch (EOFException e) {
                    System.out.println("[client] server closed the connection");
                }
            }
            serverThread.join();
            // [server] got: Hi, this is Asha
            // [client] ack: 16 chars
            // [server] got: Order 2 samosas
            // [client] ack: 15 chars
            // [server] closing connection
            // [client] server closed the connection
            // (each request/reply pair is in this order because the client waits for the ack)

            // read timeout demo: the server accepts but never replies
            Thread silent = new Thread(() -> {
                try (Socket s = server.accept()) {
                    Thread.sleep(1000);                                  // say nothing for 1 s
                } catch (Exception ignored) { }
            });
            silent.start();
            try (Socket s = new Socket()) {
                s.connect(new InetSocketAddress(localhost, port), 3000);
                s.setSoTimeout(200);
                s.getInputStream().read();
            } catch (SocketTimeoutException e) {
                System.out.println("read timed out: " + e.getMessage()); // read timed out: Read timed out
            }
            silent.join();
        }

        // connecting when nothing listens → ConnectException
        int freePort;
        try (ServerSocket tmp = new ServerSocket(0, 1, localhost)) { freePort = tmp.getLocalPort(); } // now closed
        try (Socket s = new Socket()) {
            s.connect(new InetSocketAddress(localhost, freePort), 2000);
        } catch (ConnectException e) {
            System.out.println("no server: ConnectException");          // no server: ConnectException
        }
    }
}
```

## Common mistakes / gotchas
- Starting the client before the server → `Connection refused`.
- Forgetting `flush()` on a buffered stream → both sides wait for each other forever (deadlock over the network).
- Mixing framings (client `writeUTF`, server `readLine`) → garbage or hangs; both sides must speak the same protocol.
- `readUTF()`/`writeUTF()` strings are limited to 65 535 encoded bytes — use length-prefixed `byte[]` for bigger payloads.
- Not handling `readLine()` returning `null` (peer closed) → `NullPointerException` or an infinite loop.
- Catching `IOException` inside a read loop and continuing — a dead connection then spins forever (the article's server does this).
- No timeouts → one stuck peer blocks the thread forever.
- Closing a stream obtained from a socket closes the **whole socket**.

## My doubts / to revisit
- [ ] What does `setTcpNoDelay(true)` (disabling Nagle's algorithm) change for small messages?
- [ ] How do I design a length-prefixed binary protocol properly?
- [ ] How does `SO_LINGER` affect `close()`?
