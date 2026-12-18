# JDBC Drivers — JavaScript vs Java

> Companion to [02-jdbc-drivers.md](../../geeksforgeeks-notes/17-jdbc/02-jdbc-drivers.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real driver installed, so the notes checker skips them.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| What a driver is | an npm package with its **own** API | a jar implementing the **standard** `java.sql` interfaces |
| Shipped with the runtime | only `node:sqlite` (Node 22.5+) | **none** (the JDBC-ODBC bridge was removed in Java 8) |
| How it's found | you `import` it by name | `DriverManager` asks each registered driver `acceptsURL(url)` |
| Registration | importing the module | automatic via `ServiceLoader` (JDBC 4.0+); `Class.forName` is legacy |
| Pure-language driver | `pg`, `mysql2` (pure JS) | Type 4 "thin" drivers (pure Java) |
| Native driver | `pg-native`, `better-sqlite3` (C++ addons) | Type 2 (vendor C library) |

## 1. The runtime ships no driver

**JavaScript**
```js
// Without `npm install pg` the import itself fails.
try {
  await import("pg");
} catch (e) {
  console.log(e.code); // ERR_MODULE_NOT_FOUND
}
```

**Java**
```java
import java.sql.*;

System.out.println(Collections.list(DriverManager.getDrivers())); // []  — nothing registered
try {
    DriverManager.getDriver("jdbc:postgresql://localhost:5432/shop");
} catch (SQLException e) {
    System.out.println(e.getMessage() + " (" + e.getSQLState() + ")"); // No suitable driver (08001)
}
```

**What changed:** in Node the failure happens at `import`; in Java the code compiles fine against `java.sql` and only fails at runtime, when no driver on the classpath accepts the URL.

## 2. Picking a driver by URL

**JavaScript**
```js
// Node has no driver manager. If you want "pick by URL", you write the lookup yourself.
const registry = new Map([
  ["postgres:", "pg"],
  ["mysql:", "mysql2"],
  ["sqlite:", "node:sqlite"],
]);

function driverFor(url) {
  const scheme = new URL(url).protocol;
  return registry.get(scheme) ?? "no driver";
}

console.log(driverFor("postgres://localhost:5432/shop")); // pg
console.log(driverFor("mysql://localhost:3306/shop"));    // mysql2
console.log(driverFor("oracle://localhost:1521/shop"));   // no driver
```

**Java**
```java
import java.sql.*;
import java.util.*;
import java.util.logging.Logger;

public class Main {
    public static void main(String[] args) throws SQLException {
        DriverManager.registerDriver(new ToyDriver());   // a real driver jar does this itself
        for (String url : List.of("jdbc:toy:shop", "jdbc:postgresql://localhost:5432/shop")) {
            try {
                Driver d = DriverManager.getDriver(url);  // asks every driver: acceptsURL(url)?
                System.out.println(url + " -> " + d.getClass().getSimpleName());
            } catch (SQLException e) {
                System.out.println(url + " -> " + e.getMessage());
            }
        }
        // jdbc:toy:shop -> ToyDriver
        // jdbc:postgresql://localhost:5432/shop -> No suitable driver
    }
}

// The smallest possible java.sql.Driver: it only claims URLs starting with "jdbc:toy:".
class ToyDriver implements Driver {
    public boolean acceptsURL(String url) { return url.startsWith("jdbc:toy:"); }
    public Connection connect(String url, Properties info) { return null; } // a real driver opens a socket here
    public DriverPropertyInfo[] getPropertyInfo(String url, Properties info) { return new DriverPropertyInfo[0]; }
    public int getMajorVersion() { return 1; }
    public int getMinorVersion() { return 0; }
    public boolean jdbcCompliant() { return false; }
    public Logger getParentLogger() { return Logger.getGlobal(); }
}
```

**What changed:** Java has a built-in registry (`DriverManager`) and a contract (`Driver.acceptsURL`) so several drivers can be loaded at once and the URL decides; Node leaves that choice to your `import` line.

## 3. The four driver types

| Type | Java | Closest Node idea |
|---|---|---|
| 1 — JDBC-ODBC bridge | removed in Java 8 | `odbc` npm package (native addon over ODBC) |
| 2 — Native API | vendor C library + Java glue (Oracle OCI) | `pg-native` (libpq), `better-sqlite3` |
| 3 — Network/middleware | client talks to a middle server | talking to an HTTP data API instead of the DB |
| 4 — Thin, pure language | `org.postgresql:postgresql`, `mysql-connector-j` | `pg`, `mysql2` (pure JS over TCP) |

**JavaScript**
```js
// no-run — needs `npm install pg pg-native`
import pg from "pg";

const pure = new pg.Client(process.env.PG_URL);          // pure JS wire protocol ("type 4" style)
const native = new pg.native.Client(process.env.PG_URL); // libpq C library ("type 2" style), same API
```

**Java**
```java
// no-run — needs the Oracle JDBC jar (and for OCI, the Oracle client libraries)
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        // Type 4: thin driver, pure Java, just the jar
        Connection thin = DriverManager.getConnection("jdbc:oracle:thin:@//localhost:1521/ORCLPDB1", "app", System.getenv("DB_PASSWORD"));
        // Type 2: same jar, but the URL selects the native OCI path
        Connection oci = DriverManager.getConnection("jdbc:oracle:oci:@ORCLPDB1", "app", System.getenv("DB_PASSWORD"));
    }
}
```

**What changed:** the same pure-vs-native split exists in both worlds; Java numbers it (Type 1–4), and today both ecosystems default to the pure-language driver.

## 4. Registration: `Class.forName` vs `ServiceLoader`

**JavaScript**
```js
// A driver "registers" simply by being imported. Loading by name at runtime = dynamic import.
async function loadDriver(name) {
  try {
    await import(name);
    return `${name}: loaded`;
  } catch (e) {
    return `${name}: ${e.code}`;
  }
}

console.log(await loadDriver("node:fs"));   // node:fs: loaded
console.log(await loadDriver("mysql2"));    // mysql2: ERR_MODULE_NOT_FOUND
```

**Java**
```java
import java.sql.*;

// Legacy style (pre-JDBC 4.0): load the class so its static block registers it.
try {
    Class.forName("org.h2.Driver");
    System.out.println("loaded");
} catch (ClassNotFoundException e) {
    System.out.println("ClassNotFoundException: " + e.getMessage()); // ClassNotFoundException: org.h2.Driver
}

// Modern style: drivers list themselves in META-INF/services/java.sql.Driver,
// and DriverManager finds them through ServiceLoader. No jar → nothing found.
System.out.println(ServiceLoader.load(Driver.class).stream().count()); // 0
```

**What changed:** `Class.forName` is Java's equivalent of a dynamic `import()` by name; since JDBC 4.0 you don't need it, because dropping the jar on the classpath is enough for `ServiceLoader` to register the driver.

## 5. The one driver Node ships: `node:sqlite`

**JavaScript**
```js
// no-run — needs Node 22.5+ (built in, no npm install); the notes target Node 20
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE student (id INTEGER PRIMARY KEY, name TEXT)");
const insert = db.prepare("INSERT INTO student (name) VALUES (?)");
insert.run("Asha");
insert.run("Ravi");
console.log(db.prepare("SELECT id, name FROM student ORDER BY id").all());
// [ [Object: null prototype] { id: 1, name: 'Asha' }, [Object: null prototype] { id: 2, name: 'Ravi' } ]
db.close();
```

**Java**
```java
// no-run — needs an embedded DB jar on the classpath, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection c = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "");
             Statement st = c.createStatement()) {
            st.executeUpdate("CREATE TABLE student (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(40))");
            try (PreparedStatement insert = c.prepareStatement("INSERT INTO student (name) VALUES (?)")) {
                insert.setString(1, "Asha"); insert.executeUpdate();
                insert.setString(1, "Ravi"); insert.executeUpdate();
            }
            try (ResultSet rs = st.executeQuery("SELECT id, name FROM student ORDER BY id")) {
                while (rs.next()) System.out.println(rs.getInt(1) + " " + rs.getString(2));
            }
            System.out.println(c.getMetaData().getDriverName());
        }
        // 1 Asha
        // 2 Ravi
        // H2 JDBC Driver
    }
}
```

**What changed:** an embedded database is a built-in module in recent Node but always an extra jar in Java (H2, SQLite JDBC, Derby); once it's on the classpath, it's used through the same JDBC calls as any server database.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Driver = | npm package, own API | jar implementing `java.sql` |
| Built in | `node:sqlite` (22.5+) | nothing |
| Chosen by | your `import` | URL prefix via `DriverManager` |
| Missing driver | `ERR_MODULE_NOT_FOUND` at import | `No suitable driver` at runtime |
| Loading by name | `await import(name)` | `Class.forName(name)` (legacy) |
| Auto-registration | n/a | `ServiceLoader` + `META-INF/services` |
| Pure vs native | `pg` vs `pg-native` | Type 4 vs Type 2 |
