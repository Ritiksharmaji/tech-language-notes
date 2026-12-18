# JDBC Connection — JavaScript vs Java

> Companion to [03-jdbc-connection.md](../../geeksforgeeks-notes/17-jdbc/03-jdbc-connection.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver, so the notes checker skips them.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Connection string | `postgres://user:pass@host:5432/db` | `jdbc:postgresql://host:5432/db` (user/password passed separately) |
| Open | `const c = new pg.Client(cfg); await c.connect()` | `DriverManager.getConnection(url, props)` (blocks) |
| Options | config object | `Properties` or URL parameters |
| Timeout | `connectionTimeoutMillis` | `DriverManager.setLoginTimeout(sec)` |
| Health check | `await c.query("SELECT 1")` | `conn.isValid(sec)` |
| Close | `await c.end()` | `conn.close()` / try-with-resources |

## 1. Connection URLs

**JavaScript**
```js
// pg / mysql2 accept a normal URL; credentials may live inside it.
const u = new URL("postgres://asha:secret@localhost:5432/school?sslmode=require");
console.log(u.protocol, u.hostname, u.port);   // postgres: localhost 5432
console.log(u.pathname.slice(1));              // school
console.log(u.username);                       // asha
console.log(u.searchParams.get("sslmode"));    // require
```

**Java**
```java
// A JDBC URL is "jdbc:" + a driver-specific part. Strip the prefix to parse it as a URI.
String url = "jdbc:postgresql://localhost:5432/school?sslmode=require";
URI u = URI.create(url.substring("jdbc:".length()));
System.out.println(u.getScheme() + " " + u.getHost() + " " + u.getPort()); // postgresql localhost 5432
System.out.println(u.getPath().substring(1));                              // school
System.out.println(u.getQuery());                                          // sslmode=require

// Not every JDBC URL is URI-shaped:
System.out.println("jdbc:sqlserver://localhost:1433;databaseName=school".split(";")[1]); // databaseName=school
System.out.println("jdbc:h2:mem:demo;DB_CLOSE_DELAY=-1".split(":")[2]);                  // mem
```

**What changed:** Node drivers take a plain URL (often with the password inside); JDBC URLs always start with `jdbc:<subprotocol>:` and the rest is whatever format that driver chose.

## 2. Credentials from the environment

**JavaScript**
```js
const env = (key, fallback) => process.env[key]?.trim() || fallback;

const config = {
  connectionString: env("DB_URL", "postgres://localhost:5432/school"),
  user: env("DB_USER", "app"),
  password: env("DB_PASSWORD", ""),
};
console.log(config.connectionString, config.user); // postgres://localhost:5432/school app
```

**Java**
```java
import java.util.Properties;

String env(String key, String fallback) {
    String v = System.getenv(key);
    return v == null || v.isBlank() ? fallback : v;
}

String url = env("DB_URL", "jdbc:postgresql://localhost:5432/school");
Properties props = new Properties();            // what getConnection(url, props) reads
props.setProperty("user", env("DB_USER", "app"));
props.setProperty("password", env("DB_PASSWORD", ""));
props.setProperty("ssl", "true");               // driver-specific extras go here too
System.out.println(url + " " + props.getProperty("user")); // jdbc:postgresql://localhost:5432/school app
```

**What changed:** same habit (never hard-code secrets); Java's `getConnection(url, Properties)` overload is the standard place for user, password and driver options, while each Node driver defines its own config object.

## 3. Opening and checking a connection

**JavaScript**
```js
// no-run — needs `npm install pg` and a PostgreSQL server
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DB_URL, connectionTimeoutMillis: 5000 });
await client.connect();
try {
  const { rows } = await client.query("SELECT current_database() AS db, version() AS v");
  console.log(rows[0].db);
  await client.query("CREATE TEMP TABLE students (id INT PRIMARY KEY, name TEXT)");
  await client.query("INSERT INTO students VALUES ($1, $2), ($3, $4)", [1, "Asha", 2, "Ravi"]);
  const r = await client.query("SELECT id, name FROM students ORDER BY id");
  console.log(r.rows.map((s) => `${s.id} ${s.name}`)); // [ '1 Asha', '2 Ravi' ]
} finally {
  await client.end();
}
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String url = "jdbc:h2:mem:demo;DB_CLOSE_DELAY=-1";
        Properties props = new Properties();
        props.setProperty("user", "sa");
        props.setProperty("password", "");
        DriverManager.setLoginTimeout(5);

        Connection keep;
        try (Connection conn = DriverManager.getConnection(url, props)) {
            keep = conn;
            System.out.println("valid: " + conn.isValid(2));                                // valid: true
            System.out.println("product: " + conn.getMetaData().getDatabaseProductName());  // product: H2
            System.out.println("autoCommit: " + conn.getAutoCommit());                      // autoCommit: true
            try (Statement st = conn.createStatement()) {
                st.execute("CREATE TABLE students (id INT PRIMARY KEY, name VARCHAR(40))");
                st.execute("INSERT INTO students VALUES (1, 'Asha'), (2, 'Ravi')");
            }
            List<String> names = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement("SELECT id, name FROM students ORDER BY id");
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) names.add(rs.getInt(1) + " " + rs.getString(2));
            }
            System.out.println(names);                                                      // [1 Asha, 2 Ravi]
        } catch (SQLException e) {
            System.out.println("failed [" + e.getSQLState() + "]: " + e.getMessage());
            return;
        }
        try {
            System.out.println("closed: " + keep.isClosed());                               // closed: true
        } catch (SQLException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

**What changed:** Node's `connect()` returns a promise and the event loop keeps running; JDBC's `getConnection()` blocks the calling thread until the handshake finishes, and `isValid()` replaces the usual `SELECT 1` ping.

## 4. When the server isn't there

**JavaScript**
```js
import net from "node:net";

// What a driver hits underneath when nothing listens on the port: a refused TCP connect.
const err = await new Promise((resolve) => {
  const s = net.connect({ host: "127.0.0.1", port: 1 });
  s.on("connect", () => { s.destroy(); resolve(null); });
  s.on("error", resolve);
});
console.log(err?.code); // ECONNREFUSED
```

**Java**
```java
import java.sql.*;

// Same TCP failure underneath a type-4 driver:
try (Socket s = new Socket()) {
    s.connect(new InetSocketAddress("127.0.0.1", 1), 2000);
} catch (IOException e) {
    System.out.println(e.getClass().getSimpleName()); // ConnectException
}

// And the JDBC-level errors you see first, before any socket is opened:
DriverManager.setLoginTimeout(5);
try {
    DriverManager.getConnection("jdbc:mysql:localhost:3306/school", "app", ""); // missing "//"
} catch (SQLException e) {
    System.out.println(e.getMessage()); // No suitable driver found for jdbc:mysql:localhost:3306/school
}
```

**What changed:** the network error is the same (`ECONNREFUSED` vs `ConnectException`); a JDBC driver wraps it in an `SQLException` (MySQL: "Communications link failure", PostgreSQL: "Connection refused"), and a bad URL fails earlier with "No suitable driver".

## 5. One connection is one session — don't open one per query

**JavaScript**
```js
let opened = 0;
const connect = () => { opened++; return { query: (sql) => `ran ${sql}` }; };

// ❌ new connection for every query
for (let i = 0; i < 3; i++) connect().query("SELECT 1");
console.log("per query:", opened); // per query: 3

// ✅ open once, reuse (or borrow from a pool — see Connection Pooling)
opened = 0;
const conn = connect();
for (let i = 0; i < 3; i++) conn.query("SELECT 1");
console.log("reused:", opened);    // reused: 1
```

**Java**
```java
int[] opened = {0};
Supplier<Function<String, String>> connect = () -> { opened[0]++; return sql -> "ran " + sql; };

// ❌ new connection for every query
for (int i = 0; i < 3; i++) connect.get().apply("SELECT 1");
System.out.println("per query: " + opened[0]); // per query: 3

// ✅ open once, reuse (or borrow from a DataSource pool)
opened[0] = 0;
Function<String, String> conn = connect.get();
for (int i = 0; i < 3; i++) conn.apply("SELECT 1");
System.out.println("reused: " + opened[0]);    // reused: 1
```

**What changed:** the cost model is identical (TCP + TLS + auth per connect); the difference is that a JDBC `Connection` is also not meant to be shared between threads, while a Node client is shared by async code on one thread (queries are queued).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| URL | `postgres://user:pass@host/db` | `jdbc:postgresql://host/db` |
| Credentials | config object / env | `Properties` / env |
| Open | `await client.connect()` | `DriverManager.getConnection(...)` (blocking) |
| Connect timeout | `connectionTimeoutMillis` | `DriverManager.setLoginTimeout` |
| Alive? | `SELECT 1` | `isValid(sec)` |
| Server down | `ECONNREFUSED` | `SQLException` wrapping `ConnectException` |
| Close | `client.end()` | try-with-resources |
