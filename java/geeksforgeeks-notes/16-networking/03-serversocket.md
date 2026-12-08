# ServerSocket Class in Java

**Source:** https://www.geeksforgeeks.org/java/java-net-serversocket-class-in-java/
**Date studied:** 2026-12-08

## Key points
- `java.net.ServerSocket` is the **TCP listener** on the server side: it binds to a local address + port, waits for incoming connections, and for each one `accept()` returns a **new `Socket`** used to talk to that client. The `ServerSocket` itself never sends or receives data.
- Declaration: `public class ServerSocket implements Closeable` (so try-with-resources works).
- Constructors:

| Constructor | Meaning |
|---|---|
| `ServerSocket()` | unbound — configure options, then call `bind(...)` |
| `ServerSocket(int port)` | bind to port on all interfaces (port **0** = any free port) |
| `ServerSocket(int port, int backlog)` | + max length of the queue of not-yet-accepted connections (default 50) |
| `ServerSocket(int port, int backlog, InetAddress bindAddr)` | + bind only to one local IP (e.g. loopback so only this machine can connect) |

- Constructors throw `IOException` / `BindException: Address already in use` if the port is taken.
- **How it works:** bind/listen → OS completes TCP handshakes and puts connections in the **backlog** queue → `accept()` (blocking) takes the next one and returns a connected `Socket` → read/write via its streams → close the client socket; loop for more clients; finally close the server socket.
- Methods by group:

| Group | Methods |
|---|---|
| Connection management | `accept()`, `bind(SocketAddress)`, `bind(SocketAddress, backlog)`, `close()`, `isBound()`, `isClosed()` |
| Address / port | `getInetAddress()`, `getLocalPort()`, `getLocalSocketAddress()`, `getChannel()` (non-null only if created via `ServerSocketChannel`), `toString()` |
| Configuration | `setSoTimeout()` / `getSoTimeout()`, `setReuseAddress()` / `getReuseAddress()`, `setReceiveBufferSize()` / `getReceiveBufferSize()`, `setPerformancePreferences()`, `setOption()` / `getOption()` / `supportedOptions()` (Java 9+) |

- **`setSoTimeout(ms)`**: `accept()` throws `SocketTimeoutException` after that long; the server socket stays usable. Default 0 = wait forever.
- **`setReuseAddress(true)`** (call before `bind`): lets you rebind a port whose previous connection is still in `TIME_WAIT` — handy when restarting a server (my addition: explanation).
- `getLocalPort()` returns the real port after binding — essential when you bound to port 0; returns −1 if unbound.
- `close()` makes any thread blocked in `accept()` throw `SocketException` — the usual way to stop an accept loop from another thread (my addition).
- **Multiple clients**: a single `accept()`-then-handle loop serves one client at a time. Hand each accepted `Socket` to an `ExecutorService` so clients are served concurrently (Java 21+: a virtual thread per connection scales very well) (my addition: the code).
- **Security**: plain `ServerSocket` traffic is **unencrypted**. For TLS use `SSLServerSocket` from `SSLServerSocketFactory` / `SSLContext`.
- `ServerSocketFactory` lets code create server sockets without hard-coding the class (plain vs SSL).
- Legacy: `static setSocketFactory(SocketImplFactory)` is **deprecated since Java 17** — avoid.
- Alternative for many connections (my addition): `java.nio.channels.ServerSocketChannel` with a `Selector` (non-blocking, one thread many clients).

## Example
```java
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.BindException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketException;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public class Main {
    public static void main(String[] args) throws Exception {
        InetAddress lo = InetAddress.getLoopbackAddress();

        // 1. unbound constructor → options → bind
        try (ServerSocket server = new ServerSocket()) {
            System.out.println("bound? " + server.isBound() + ", port " + server.getLocalPort()); // bound? false, port -1
            server.setReuseAddress(true);
            server.bind(new InetSocketAddress(lo, 0), 10);              // port 0 = any free port, backlog 10
            System.out.println("bound? " + server.isBound());           // bound? true
            System.out.println("address: " + server.getInetAddress().getHostAddress()); // address: 127.0.0.1
            System.out.println("got a real port: " + (server.getLocalPort() > 0)); // got a real port: true

            // 2. accept() with SO_TIMEOUT: nobody connects → SocketTimeoutException
            server.setSoTimeout(200);
            try {
                server.accept();
            } catch (SocketTimeoutException e) {
                System.out.println("accept timed out, still open: " + !server.isClosed()); // accept timed out, still open: true
            }

            // 3. same port again → BindException
            try (ServerSocket clash = new ServerSocket(server.getLocalPort(), 10, lo)) {
                System.out.println("unexpected");
            } catch (BindException e) {
                System.out.println("second bind: BindException");      // second bind: BindException
            }
        }

        // 4. multi-client server: accept loop + thread pool
        ExecutorService handlers = Executors.newFixedThreadPool(4);
        List<String> served = Collections.synchronizedList(new ArrayList<>());
        try (ServerSocket server = new ServerSocket(0, 50, lo)) {
            server.setSoTimeout(5000);
            int port = server.getLocalPort();

            Thread acceptLoop = new Thread(() -> {
                while (!server.isClosed()) {
                    try {
                        Socket client = server.accept();
                        handlers.execute(() -> handle(client, served));  // one task per connection
                    } catch (SocketException closed) {
                        break;                                         // server.close() from main ends the loop
                    } catch (IOException e) {
                        break;                                         // timeout or other error: stop the demo
                    }
                }
            }, "accept-loop");
            acceptLoop.start();

            // three clients connect concurrently
            List<Thread> clients = new ArrayList<>();
            for (String name : List.of("Asha", "Ravi", "Meera")) {
                Thread c = new Thread(() -> {
                    try (Socket s = new Socket()) {
                        s.connect(new InetSocketAddress(lo, port), 3000);
                        s.setSoTimeout(3000);
                        PrintWriter out = new PrintWriter(s.getOutputStream(), true, StandardCharsets.UTF_8);
                        BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
                        out.println(name);
                        System.out.println(in.readLine());
                    } catch (IOException e) {
                        System.out.println(name + " failed: " + e);
                    }
                });
                clients.add(c);
                c.start();
            }
            for (Thread c : clients) c.join();
            // Welcome, Asha!   }
            // Welcome, Ravi!   } all three lines appear, in a DIFFERENT order each run
            // Welcome, Meera!  }

            server.close();                                            // unblocks accept() in the loop thread
            acceptLoop.join();
        }
        handlers.shutdown();
        handlers.awaitTermination(5, TimeUnit.SECONDS);
        Collections.sort(served);
        System.out.println("served: " + served);                      // served: [Asha, Meera, Ravi]
    }

    static void handle(Socket client, List<String> served) {
        try (client;
             BufferedReader in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
             PrintWriter out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8)) {
            client.setSoTimeout(3000);
            String name = in.readLine();
            served.add(name);
            out.println("Welcome, " + name + "!");
        } catch (IOException e) {
            System.out.println("handler error: " + e);
        }
    }
}
```

## Common mistakes / gotchas
- Handling each client directly inside the accept loop → the second client waits until the first is completely done.
- Hard-coded ports in tests → `BindException: Address already in use`; use port 0 + `getLocalPort()`.
- Calling `setReuseAddress` **after** binding — it has no effect then.
- No `setSoTimeout` → `accept()` blocks forever and the program can't shut down cleanly (or close the `ServerSocket` from another thread).
- Forgetting to close the accepted client `Socket`s → file-descriptor leak ("Too many open files").
- Binding to `0.0.0.0` (all interfaces) during development when only localhost access was intended.
- Thinking `backlog` limits the total number of clients — it only limits connections waiting to be accepted (and the OS may adjust it).

## My doubts / to revisit
- [ ] What exactly happens to connections beyond the backlog — refused or silently dropped (OS-dependent)?
- [ ] Rewrite the multi-client server with `ServerSocketChannel` + `Selector`.
- [ ] Set up an `SSLServerSocket` with a self-signed certificate for local testing.
