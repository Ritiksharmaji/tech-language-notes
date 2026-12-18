# Connection Pooling — JavaScript vs Java

> Companion to [08-connection-pooling.md](../../geeksforgeeks-notes/17-jdbc/08-connection-pooling.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver or pool library, so the notes checker skips them. The runnable blocks use pretend connections (plain objects) to show how a pool behaves.

## At a glance

| | JavaScript (Node, `pg.Pool` / `mysql2` pool) | Java (HikariCP behind `DataSource`) |
|---|---|---|
| Create | `new pg.Pool({ max: 10 })` | `new HikariDataSource(config)` |
| Borrow | `await pool.connect()` | `ds.getConnection()` (blocks) |
| Give back | `client.release()` | `conn.close()` (returns, doesn't really close) |
| One-off query | `pool.query(sql)` (borrows + releases for you) | — (always borrow a `Connection`) |
| Max size | `max` (default 10) | `maximumPoolSize` (default 10) |
| Wait limit | `connectionTimeoutMillis` (default: wait forever) | `connectionTimeout` (default 30 s) |
| Shut down | `await pool.end()` | `ds.close()` |
| Concurrency | async tasks on one thread | real threads |

## 1. Why pool at all

**JavaScript**
```js
// Pretend costs: opening a connection (TCP + TLS + login) vs running a small query.
const OPEN_MS = 30, QUERY_MS = 2, REQUESTS = 100;

const perRequest = REQUESTS * (OPEN_MS + QUERY_MS);      // open a new one every time
const pooled = 2 * OPEN_MS + REQUESTS * QUERY_MS;        // open 2 once, reuse them
console.log(perRequest, "ms vs", pooled, "ms");          // 3200 ms vs 260 ms
console.log("connections opened:", REQUESTS, "vs", 2);   // connections opened: 100 vs 2
```

**Java**
```java
final int OPEN_MS = 30, QUERY_MS = 2, REQUESTS = 100;

int perRequest = REQUESTS * (OPEN_MS + QUERY_MS);
int pooled = 2 * OPEN_MS + REQUESTS * QUERY_MS;
System.out.println(perRequest + " ms vs " + pooled + " ms");            // 3200 ms vs 260 ms
System.out.println("connections opened: " + REQUESTS + " vs " + 2);     // connections opened: 100 vs 2
```

**What changed:** nothing: connection setup costs the same from any language, and the database also has a hard `max_connections` limit. Pooling is equally important in both.

## 2. A tiny pool, built by hand

**JavaScript**
```js
// Borrow -> use -> release. Waiters queue up; a borrow that waits too long fails.
class TinyPool {
  constructor(size, timeoutMs) {
    this.timeoutMs = timeoutMs;
    this.idle = [];
    this.waiters = [];
    this.opened = 0;
    for (let i = 0; i < size; i++) this.idle.push({ id: ++this.opened, autoCommit: true });
  }
  connect() {
    if (this.idle.length) return Promise.resolve(this.idle.pop());
    return new Promise((resolve, reject) => {
      const waiter = { resolve };
      waiter.timer = setTimeout(() => {
        this.waiters.splice(this.waiters.indexOf(waiter), 1);
        reject(new Error(`pool exhausted (timeout ${this.timeoutMs} ms)`));
      }, this.timeoutMs);
      this.waiters.push(waiter);
    });
  }
  release(conn) {
    conn.autoCommit = true;                       // reset state for the next borrower
    const next = this.waiters.shift();
    if (next) { clearTimeout(next.timer); next.resolve(conn); }
    else this.idle.push(conn);
  }
}

const pool = new TinyPool(2, 200);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let inUse = 0, peak = 0;

// 4 tasks, 2 connections
const results = await Promise.all([1, 2, 3, 4].map(async (task) => {
  const conn = await pool.connect();
  try {
    peak = Math.max(peak, ++inUse);
    await sleep(50);                              // "query"
    return `task ${task} done`;
  } finally {
    inUse--;
    pool.release(conn);
  }
}));
console.log(results);                             // [ 'task 1 done', 'task 2 done', 'task 3 done', 'task 4 done' ]
console.log("opened:", pool.opened, "peak in use:", peak); // opened: 2 peak in use: 2

// Empty pool: the third borrower times out instead of hanging forever
const a = await pool.connect(), b = await pool.connect();
try {
  await pool.connect();
} catch (e) {
  console.log(e.message);                         // pool exhausted (timeout 200 ms)
}

// State is reset on return
a.autoCommit = false;
pool.release(a);
pool.release(b);
const c = await pool.connect();
console.log("autoCommit after reuse:", c.autoCommit); // autoCommit after reuse: true
```

**Java**
```java
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Proxy;          // not java.net.Proxy
import java.util.concurrent.atomic.AtomicInteger;

// A pretend connection type; close() is what callers use to give it back.
interface Conn extends AutoCloseable {
    int id();
    boolean getAutoCommit();
    void setAutoCommit(boolean on);
    void close();
}

class TinyPool {
    final BlockingQueue<Conn> idle;
    int opened;

    TinyPool(int size) {
        idle = new ArrayBlockingQueue<>(size);
        for (int i = 0; i < size; i++) idle.add(open(++opened));
    }

    // A "physical" connection.
    Conn open(int id) {
        boolean[] autoCommit = {true};
        return new Conn() {
            public int id() { return id; }
            public boolean getAutoCommit() { return autoCommit[0]; }
            public void setAutoCommit(boolean on) { autoCommit[0] = on; }
            public void close() { }
        };
    }

    // Borrow: wait up to 200 ms, then hand out a proxy whose close() returns the real one.
    Conn getConnection() throws InterruptedException {
        Conn real = idle.poll(200, TimeUnit.MILLISECONDS);
        if (real == null) throw new IllegalStateException("pool exhausted (timeout 200 ms)");
        boolean[] returned = {false};
        InvocationHandler h = (proxy, method, args) -> {
            if (method.getName().equals("close")) {
                if (!returned[0]) {
                    returned[0] = true;
                    real.setAutoCommit(true);          // reset state for the next borrower
                    idle.offer(real);
                }
                return null;
            }
            return method.invoke(real, args);
        };
        return (Conn) Proxy.newProxyInstance(Conn.class.getClassLoader(), new Class<?>[]{Conn.class}, h);
    }
}

TinyPool pool = new TinyPool(2);
AtomicInteger inUse = new AtomicInteger(), peak = new AtomicInteger();

// 4 tasks on 4 threads, 2 connections
ExecutorService workers = Executors.newFixedThreadPool(4);
List<Future<String>> results = new ArrayList<>();
for (int i = 1; i <= 4; i++) {
    int task = i;
    results.add(workers.submit(() -> {
        try (Conn c = pool.getConnection()) {          // close() at the end = give back
            peak.accumulateAndGet(inUse.incrementAndGet(), Math::max);
            Thread.sleep(50);                         // "query"
            inUse.decrementAndGet();
            return "task " + task + " done";
        }
    }));
}
List<String> done = new ArrayList<>();
for (Future<String> f : results) done.add(f.get());
workers.shutdown();
System.out.println(done);                                                   // [task 1 done, task 2 done, task 3 done, task 4 done]
System.out.println("opened: " + pool.opened + " peak in use: " + peak.get()); // opened: 2 peak in use: 2

// Empty pool: the third borrower times out instead of hanging forever
Conn a = pool.getConnection(), b = pool.getConnection();
try {
    pool.getConnection();
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());                                     // pool exhausted (timeout 200 ms)
}

// State is reset on return
a.setAutoCommit(false);
a.close();
b.close();
try (Conn c = pool.getConnection(); Conn d = pool.getConnection()) {
    System.out.println("autoCommit after reuse: " + (c.getAutoCommit() && d.getAutoCommit())); // autoCommit after reuse: true
}
```

**What changed:** the pool logic is the same (idle list, waiters, timeout, reset on return). The JS pool hands out the connection itself and you call `release()`; a Java pool hands out a **wrapper** (a proxy) so that the normal `close()` and try-with-resources return it, and your JDBC code never knows a pool is there. Java's waiting is a blocking `poll(timeout)` on a thread; JS's is a pending promise plus a timer.

## 3. Real pools: `pg.Pool` and HikariCP

**JavaScript**
```js
// no-run — needs `npm install pg` and a PostgreSQL server
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DB_URL,
  max: 10,                        // pool size
  idleTimeoutMillis: 30_000,      // close idle clients after 30 s
  connectionTimeoutMillis: 5_000, // give up waiting for a free client after 5 s
});

const { rows } = await pool.query("SELECT now()");   // borrow + release in one call

const client = await pool.connect();                  // borrow for several statements
try {
  await client.query("SELECT 1");
} finally {
  client.release();                                   // forget this and the pool drains
}
await pool.end();                                     // on shutdown
```

**Java**
```java
// no-run — needs HikariCP + a driver on the classpath (com.zaxxer:HikariCP)
import com.zaxxer.hikari.*;
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        HikariConfig cfg = new HikariConfig();
        cfg.setJdbcUrl(System.getenv("DB_URL"));
        cfg.setUsername(System.getenv("DB_USER"));
        cfg.setPassword(System.getenv("DB_PASSWORD"));
        cfg.setMaximumPoolSize(10);                 // pool size
        cfg.setConnectionTimeout(5_000);            // wait for a free connection at most 5 s
        cfg.setMaxLifetime(1_500_000);              // retire before the DB/firewall cuts it
        cfg.setLeakDetectionThreshold(10_000);      // log if a connection is held > 10 s

        try (HikariDataSource ds = new HikariDataSource(cfg)) {           // ds.close() on shutdown
            try (Connection conn = ds.getConnection();                     // borrow
                 PreparedStatement ps = conn.prepareStatement("SELECT 1");
                 ResultSet rs = ps.executeQuery()) {
                rs.next();
                System.out.println(rs.getInt(1));
            }                                                              // close() = give back
        }
    }
}
```

**What changed:** the settings line up almost one-to-one (`max` ↔ `maximumPoolSize`, `connectionTimeoutMillis` ↔ `connectionTimeout`, `idleTimeoutMillis` ↔ `idleTimeout`). The big differences: `pg.Pool` waits forever by default while Hikari gives up after 30 s; Hikari adds `maxLifetime` and leak detection; and Java code only sees a `DataSource`, so switching pools doesn't change your DAO code.

## 4. Leaks: forgetting to give the connection back

**JavaScript**
```js
// A pool of 2 where a code path forgets release() on error.
let free = 2;
const connect = () => { if (free === 0) throw new Error("no free connections"); free--; return {}; };
const release = () => { free++; };

function leaky(fail) {
  const conn = connect();
  if (fail) throw new Error("query failed");   // ❌ release() never runs
  release(conn);
}
function safe(fail) {
  const conn = connect();
  try {
    if (fail) throw new Error("query failed");
  } finally {
    release(conn);                              // ✅ always runs
  }
}

for (let i = 0; i < 2; i++) { try { leaky(true); } catch {} }
console.log("free after 2 leaky errors:", free); // free after 2 leaky errors: 0
try { connect(); } catch (e) { console.log(e.message); } // no free connections

free = 2;
for (let i = 0; i < 5; i++) { try { safe(true); } catch {} }
console.log("free after 5 safe errors:", free);  // free after 5 safe errors: 2
```

**Java**
```java
int[] free = {2};
class Lease implements AutoCloseable {
    Lease() { if (free[0] == 0) throw new IllegalStateException("no free connections"); free[0]--; }
    public void close() { free[0]++; }
}

void leaky(boolean fail) {
    Lease conn = new Lease();
    if (fail) throw new RuntimeException("query failed");   // ❌ close() never runs
    conn.close();
}
void safe(boolean fail) {
    try (Lease conn = new Lease()) {                         // ✅ closed even when it throws
        if (fail) throw new RuntimeException("query failed");
    }
}

for (int i = 0; i < 2; i++) { try { leaky(true); } catch (RuntimeException e) { } }
System.out.println("free after 2 leaky errors: " + free[0]); // free after 2 leaky errors: 0
try { new Lease(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); } // no free connections

free[0] = 2;
for (int i = 0; i < 5; i++) { try { safe(true); } catch (RuntimeException e) { } }
System.out.println("free after 5 safe errors: " + free[0]);  // free after 5 safe errors: 2
```

**What changed:** the bug is the same in both: an exception skips the give-back and the pool slowly drains until every request times out. JS fixes it with `try/finally { client.release() }` (or by using `pool.query()` for single statements); Java fixes it with try-with-resources around the `Connection`, which is why pooled JDBC code looks exactly like unpooled code.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Why | connect is slow, DB has a connection limit | same |
| Library | `pg.Pool`, `mysql2.createPool` | HikariCP (Spring Boot default) behind `DataSource` |
| Borrow / return | `pool.connect()` / `client.release()` | `ds.getConnection()` / `conn.close()` |
| How return works | explicit method | proxy whose `close()` returns it |
| Pool empty | promise waits (forever by default) | thread blocks up to `connectionTimeout` (30 s) |
| Reset on return | pool / your code | pool resets auto-commit etc. |
| Leak fix | `try/finally` + `release()` | try-with-resources |
| Shutdown | `pool.end()` | `ds.close()` |
