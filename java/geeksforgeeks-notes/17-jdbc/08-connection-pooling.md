# Connection Pooling in JDBC in Java

**Source:** https://www.geeksforgeeks.org/java/how-to-handle-connection-pooling-in-jdbc-in-java/
**Date studied:** 2026-12-08

## Key points
- Opening a DB connection is **expensive**: TCP handshake, TLS, authentication, session setup on the server. Doing it per request wastes tens of milliseconds and can overload the DB.
- A **connection pool** opens a set of connections once and **lends** them out: borrow → use → return. In JDBC code, "return" is just `conn.close()`: the pool hands you a wrapper whose `close()` puts the real connection back instead of closing it.
- Apps get connections from a `javax.sql.DataSource` (`ds.getConnection()`), not `DriverManager`. The pool *is* the `DataSource`, so code doesn't change when you add pooling.
- **HikariCP** is the de-facto standard (Spring Boot's default). The article's setup:

```java
HikariConfig cfg = new HikariConfig();
cfg.setJdbcUrl("jdbc:mysql://localhost:3306/shop");
cfg.setUsername(System.getenv("DB_USER"));
cfg.setPassword(System.getenv("DB_PASSWORD"));
cfg.setMaximumPoolSize(10);          // default is already 10
HikariDataSource ds = new HikariDataSource(cfg);
try (Connection c = ds.getConnection()) { ... }   // close() returns it to the pool
ds.close();                                       // on app shutdown
```

- Important HikariCP settings (my addition):

| Setting | Default | Meaning |
|---|---|---|
| `maximumPoolSize` | 10 | max connections (idle + in use) |
| `minimumIdle` | = max | idle connections kept ready (Hikari recommends a fixed-size pool) |
| `connectionTimeout` | 30 000 ms | how long `getConnection()` waits before `SQLTransientConnectionException` |
| `idleTimeout` | 600 000 ms | idle connection retired after this (only if `minimumIdle` < max) |
| `maxLifetime` | 1 800 000 ms | retire connections before the DB/firewall kills them; set a bit below DB `wait_timeout` |
| `keepaliveTime` | 120 000 ms (newer versions) | pings idle connections |
| `leakDetectionThreshold` | 0 (off) | logs a stack trace if a connection is held longer than this |
| `poolName`, `autoCommit`, `readOnly`, `transactionIsolation` | — | defaults applied to every connection |
| `dataSource.cachePrepStmts` etc. | — | driver properties (e.g. MySQL statement cache) |

  Spring Boot equivalent: `spring.datasource.hikari.maximum-pool-size=10` etc.
- **Pool size**: bigger isn't better. A DB has limited CPU cores/disks; a starting point is `cores * 2 + effective spindles`, then measure. Many app instances × pool size must stay below the DB's `max_connections` (my addition).
- What a pool must handle (shown by the hand-rolled pool below): blocking with a **timeout** when empty, returning on `close()`, **validating** connections (`isValid`) before lending, **resetting** state (auto-commit, read-only, isolation) on return, and closing everything on shutdown.
- Other pools: Apache Commons DBCP2, c3p0 (old), Tomcat JDBC pool, Agroal; app servers provide JNDI `DataSource`s.
- Article issues: the `if (connection != null)` check is dead code (`getConnection()` throws instead of returning null); it closes resources in `finally` instead of try-with-resources; no versions/coordinates given (`com.zaxxer:HikariCP`).

## Example
```java
// A tiny hand-rolled pool, java.sql only, to show the idea (use HikariCP in real code).
// Run with H2 on the classpath:   java -cp h2-2.3.232.jar Main.java
//
// Expected output with H2 (thread order may vary):
// pool ready: 2 physical connections
// task 1 by worker-... -> orders=3
// task 2 by worker-... -> orders=3
// task 3 by worker-... -> orders=3
// task 4 by worker-... -> orders=3
// physical connections opened: 2 (for 4 tasks)
// borrow on empty pool: timed out after ~200 ms
// autoCommit reset on return: true
// pool closed
import java.lang.reflect.*;
import java.sql.*;
import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        String url = "jdbc:h2:mem:shop;DB_CLOSE_DELAY=-1";   // keep the in-memory DB alive between connections
        try (TinyPool pool = new TinyPool(url, "sa", "", 2)) {
            System.out.println("pool ready: " + pool.size() + " physical connections");

            try (Connection c = pool.getConnection(); Statement st = c.createStatement()) {
                st.executeUpdate("CREATE TABLE orders (id INT PRIMARY KEY, item VARCHAR(20))");
                st.executeUpdate("INSERT INTO orders VALUES (1,'rice'), (2,'dal'), (3,'roti')");
            } // close() = give back to pool

            // 4 tasks share 2 connections
            ExecutorService workers = Executors.newFixedThreadPool(4, r -> new Thread(r, "worker-" + UUID.randomUUID().toString().substring(0, 4)));
            List<Future<String>> results = new ArrayList<>();
            for (int i = 1; i <= 4; i++) {
                int task = i;
                results.add(workers.submit(() -> {
                    try (Connection c = pool.getConnection();
                         PreparedStatement ps = c.prepareStatement("SELECT COUNT(*) FROM orders WHERE id <= ?")) {
                        ps.setInt(1, 10);
                        try (ResultSet rs = ps.executeQuery()) {
                            rs.next();
                            Thread.sleep(50);                       // simulate work while holding it
                            return "task " + task + " by " + Thread.currentThread().getName() + " -> orders=" + rs.getInt(1);
                        }
                    }
                }));
            }
            for (Future<String> f : results) System.out.println(f.get());
            workers.shutdown();
            workers.awaitTermination(5, TimeUnit.SECONDS);
            System.out.println("physical connections opened: " + pool.opened() + " (for 4 tasks)");

            // empty pool -> borrower waits, then gets a timeout instead of hanging forever
            Connection a = pool.getConnection();
            Connection b = pool.getConnection();
            long start = System.nanoTime();
            try {
                pool.getConnection();
            } catch (SQLTransientConnectionException e) {
                long ms = (System.nanoTime() - start) / 1_000_000;
                System.out.println("borrow on empty pool: timed out after ~" + (ms / 100 * 100) + " ms");
            }

            // state is reset when a connection comes back
            a.setAutoCommit(false);
            a.close();
            b.close();
            try (Connection c = pool.getConnection(); Connection d = pool.getConnection()) {
                System.out.println("autoCommit reset on return: " + (c.getAutoCommit() && d.getAutoCommit()));
            }
        }
        System.out.println("pool closed");
    }
}

class TinyPool implements AutoCloseable {
    private final BlockingQueue<Connection> idle;
    private final List<Connection> all = new ArrayList<>();
    private final String url, user, password;
    private int opened;

    TinyPool(String url, String user, String password, int size) throws SQLException {
        this.url = url; this.user = user; this.password = password;
        this.idle = new ArrayBlockingQueue<>(size);
        for (int i = 0; i < size; i++) idle.add(open());
    }

    private Connection open() throws SQLException {
        Connection c = DriverManager.getConnection(url, user, password);
        synchronized (all) { all.add(c); opened++; }
        return c;
    }

    int size() { synchronized (all) { return all.size(); } }
    int opened() { synchronized (all) { return opened; } }

    /** Borrow: wait up to 200 ms, validate, and hand out a proxy whose close() returns it. */
    Connection getConnection() throws SQLException {
        Connection real;
        try {
            real = idle.poll(200, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new SQLException("interrupted while waiting for a connection", e);
        }
        if (real == null) throw new SQLTransientConnectionException("pool exhausted (timeout 200 ms)");
        if (!real.isValid(1)) {                         // replace a dead connection
            synchronized (all) { all.remove(real); }
            real = open();
        }
        return wrap(real);
    }

    private Connection wrap(Connection real) {
        boolean[] returned = {false};
        InvocationHandler h = (proxy, method, args) -> {
            switch (method.getName()) {
                case "close":
                    if (!returned[0]) {
                        returned[0] = true;
                        if (!real.getAutoCommit()) { real.rollback(); real.setAutoCommit(true); } // reset state
                        idle.offer(real);
                    }
                    return null;
                case "isClosed":
                    return returned[0];
                default:
                    if (returned[0]) throw new SQLException("connection already returned to pool");
                    try {
                        return method.invoke(real, args);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();                 // unwrap the real SQLException
                    }
            }
        };
        return (Connection) Proxy.newProxyInstance(
                Connection.class.getClassLoader(), new Class<?>[]{Connection.class}, h);
    }

    @Override
    public void close() throws SQLException {
        synchronized (all) {
            for (Connection c : all) c.close();         // really close the physical connections
            all.clear();
        }
        idle.clear();
    }
}
```

## Common mistakes / gotchas
- Forgetting to `close()` a pooled connection: it never returns, the pool drains, and every later request waits for `connectionTimeout` then fails (a **connection leak**; enable `leakDetectionThreshold` to find it).
- Thinking `close()` closes the physical connection when pooled; it only returns it. Closing the **pool** (`ds.close()`) at shutdown is what really closes them.
- Making the pool huge "for performance": more connections than the DB can run in parallel just adds contention.
- Leaving state on a returned connection (auto-commit off, read-only, temp tables, session variables); the next borrower inherits it unless the pool resets it.
- `maxLifetime` longer than the DB/firewall idle cut-off → "connection closed" errors on the first query after a quiet period.
- Creating a new pool per request or per DAO instead of one shared `DataSource` per database.
- Holding a connection while doing slow non-DB work (HTTP calls, file I/O).

## My doubts / to revisit
- [ ] How HikariCP's `ConcurrentBag` avoids lock contention compared to a `BlockingQueue`
- [ ] Pool sizing with virtual threads (Java 21): does the DB pool become the real limit?
- [ ] PgBouncer / ProxySQL (server-side pooling) vs app-side pools
