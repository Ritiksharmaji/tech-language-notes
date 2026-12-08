# Networking in Java

**Source:** https://www.geeksforgeeks.org/java/java-networking/
**Date studied:** 2026-12-08

## Key points
- Networking = programs on (possibly different) machines exchanging data. Java's core API is the **`java.net`** package (sockets, addresses, URLs) plus **`java.net.http`** (Java 11+ HTTP client) and `java.nio.channels` for non-blocking I/O (my addition).
- Two transport protocols:

| | TCP | UDP |
|---|---|---|
| Connection | connection-oriented (handshake first) | connectionless |
| Reliability | delivery, order, no duplicates guaranteed (acks, retransmits) | none — packets can be lost, reordered, duplicated |
| Data model | continuous **byte stream** | separate **datagrams** (packets) |
| Speed / overhead | slower, more overhead | faster, lightweight |
| Used for | web (HTTP/1.1, HTTP/2), email, file transfer, SSH | DNS, streaming, games, VoIP (and HTTP/3 via QUIC — my addition) |
| Java classes | `Socket`, `ServerSocket` | `DatagramSocket`, `DatagramPacket`, `MulticastSocket` |

- Terminology:
  - **IP address** — identifies a host. IPv4 = 32-bit (`192.168.1.5`, range 0.0.0.0–255.255.255.255); IPv6 = 128-bit (`::1`). The article only gives the IPv4 range (my addition: IPv6).
  - **Port** — 16-bit number (0–65535) identifying a process/service on a host. 0–1023 are "well-known" (80 HTTP, 443 HTTPS, 22 SSH) and usually need admin rights to bind (my addition).
  - **Socket** — one endpoint of a connection = IP + port. A TCP connection is identified by (local IP, local port, remote IP, remote port).
  - **Protocol** — agreed rules for communication (TCP, UDP, HTTP, FTP, …).
  - **MAC address** — hardware address of a network card (link layer; Java exposes it via `NetworkInterface.getHardwareAddress()`).
  - **localhost / loopback** — `127.0.0.1` / `::1`: talks to your own machine, never leaves it.
- Important `java.net` classes: `InetAddress` (IP + hostname), `Socket`/`ServerSocket` (TCP), `DatagramSocket`/`DatagramPacket`/`MulticastSocket` (UDP), `URI`/`URL` (addresses of resources), `URLConnection`/`HttpURLConnection` (old HTTP API), `URLEncoder`/`URLDecoder`, `CookieManager`/`CookieHandler`, `Proxy`, `Authenticator`, `NetworkInterface`. Interfaces: `SocketOption`, `CookiePolicy`, `CookieStore`, `ProtocolFamily`, `FileNameMap`, `SocketImplFactory`.
- **TCP client–server flow:** server creates `ServerSocket` and listens → client creates `Socket(host, port)` → server's `accept()` returns a `Socket` → both sides read/write via `getInputStream()`/`getOutputStream()` → close. Details in `02-socket-programming.md` and `03-serversocket.md`.
- **`InetAddress`**: no public constructor; use factories:
  - `getByName("host-or-ip")` (may do a DNS lookup), `getAllByName(...)`, `getByAddress(byte[])` (no lookup), `getLocalHost()`, `getLoopbackAddress()`.
  - `getHostName()`, `getHostAddress()`, `isLoopbackAddress()`, `isReachable(timeout)`.
  - Subclasses `Inet4Address` / `Inet6Address`. Unicast = one host; multicast = a group (224.0.0.0–239.255.255.255 for IPv4).
- **URL** — protocol, host, port, path, query, fragment. See `04-url-class.md`.
- **HTTP Client (`java.net.http`, Java 11)** — `HttpClient` sends, `HttpRequest` describes (URI, method, headers, body), `HttpResponse<T>` holds status, headers, body. Supports HTTP/2, sync `send()` and async `sendAsync()` (`CompletableFuture`). Prefer it to `HttpURLConnection` in new code.

```java
HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
HttpRequest req = HttpRequest.newBuilder(URI.create("https://example.com")).GET().build();
HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
System.out.println(res.statusCode());   // depends on the server — not run in my example
```

- Always set **timeouts** (connect + read) — the defaults are "wait forever" for most socket APIs (my addition).
- `InetAddress` caches DNS lookups (successful lookups cached for 30 s by default without a security manager; tunable with `networkaddress.cache.ttl`) (my addition).

## Example
```java
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URI;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. InetAddress — only loopback / literal IPs, so no DNS or internet needed
        InetAddress loop = InetAddress.getLoopbackAddress();
        System.out.println(loop.getHostAddress());                 // 127.0.0.1
        System.out.println(loop.isLoopbackAddress());              // true
        InetAddress byBytes = InetAddress.getByAddress(new byte[]{(byte) 192, (byte) 168, 1, 20});
        System.out.println(byBytes.getHostAddress());              // 192.168.1.20
        System.out.println(InetAddress.getByName("::1").getHostAddress()); // 0:0:0:0:0:0:0:1  (IPv6 literal, no lookup)
        System.out.println(InetAddress.getByName("230.0.0.1").isMulticastAddress()); // true

        // 2. TCP: tiny "uppercase" server on an ephemeral port (0 = let the OS pick)
        try (ServerSocket server = new ServerSocket(0, 50, loop)) {
            server.setSoTimeout(5000);                             // accept() waits max 5 s
            int port = server.getLocalPort();
            Thread serverThread = new Thread(() -> {
                try (Socket client = server.accept();
                     BufferedReader in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
                     PrintWriter out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8)) {
                    out.println(in.readLine().toUpperCase());
                } catch (Exception e) {
                    System.out.println("server error: " + e);
                }
            });
            serverThread.start();

            try (Socket socket = new Socket()) {
                socket.connect(new InetSocketAddress(loop, port), 3000); // connect timeout
                socket.setSoTimeout(3000);                             // read timeout
                PrintWriter out = new PrintWriter(socket.getOutputStream(), true, StandardCharsets.UTF_8);
                BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
                out.println("hello from asha");
                System.out.println("TCP reply: " + in.readLine());     // TCP reply: HELLO FROM ASHA
                System.out.println("server port matches: " + (socket.getPort() == port)); // server port matches: true
            }
            serverThread.join();
        }

        // 3. UDP: send one datagram to ourselves on localhost
        try (DatagramSocket receiver = new DatagramSocket(0, loop);
             DatagramSocket sender = new DatagramSocket()) {
            receiver.setSoTimeout(3000);                            // receive() waits max 3 s
            byte[] data = "ping from ravi".getBytes(StandardCharsets.UTF_8);
            sender.send(new DatagramPacket(data, data.length, loop, receiver.getLocalPort()));

            byte[] buf = new byte[100];
            DatagramPacket packet = new DatagramPacket(buf, buf.length);
            receiver.receive(packet);
            System.out.println("UDP got: " + new String(packet.getData(), 0, packet.getLength(), StandardCharsets.UTF_8)); // UDP got: ping from ravi
        }

        // 4. URL/URI parts (parsing only, nothing is downloaded)
        URI uri = URI.create("https://shop.example.com:8443/orders/42?view=full#items");
        System.out.println(uri.getScheme() + " | " + uri.getHost() + " | " + uri.getPort() + " | " + uri.getPath());
        // https | shop.example.com | 8443 | /orders/42
    }
}
```

## Common mistakes / gotchas
- Hard-coding a port (e.g. 5000) in tests → "Address already in use" when something else has it. Use port 0 and ask `getLocalPort()`.
- No timeouts → `accept()`, `connect()`, `read()` can block forever.
- Assuming one `write` on TCP = one `read` on the other side. TCP is a byte stream; message boundaries are your job (lines, length prefixes).
- Assuming UDP packets arrive (or arrive in order).
- `InetAddress.getByName("some.host")` does a **blocking DNS lookup** — can be slow or throw `UnknownHostException`.
- Forgetting `flush()` (or `autoFlush=true` on `PrintWriter`) → data sits in a buffer and the other side waits.
- Using the platform default charset for network text — specify `UTF_8`.

## My doubts / to revisit
- [ ] Non-blocking I/O with `java.nio` `Selector` / `SocketChannel` — how does a single thread serve many clients?
- [ ] How does TLS fit in (`SSLSocket`, `SSLContext`)?
- [ ] Try `HttpClient.sendAsync` against a local `com.sun.net.httpserver.HttpServer`.
