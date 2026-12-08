# JDBC Connection in Java

**Source:** https://www.geeksforgeeks.org/java/establishing-jdbc-connection-in-java/
**Date studied:** 2026-12-08

## Key points
- A `java.sql.Connection` is **one session** with a database. Everything else (statements, transactions, metadata) comes from it.
- Prerequisites: JDK, a running DB server (or an embedded one like H2), the driver jar on the classpath, valid credentials.
- Steps:
  1. `import java.sql.*;`
  2. add the driver (Maven/Gradle); `Class.forName(...)` is only for pre-JDBC-4.0 drivers
  3. `Connection conn = DriverManager.getConnection(url, user, password);`
  4. create a `Statement` / `PreparedStatement` / `CallableStatement`
  5. execute: `executeQuery()` (→ `ResultSet`), `executeUpdate()` (→ `int` rows), `execute()` (→ `boolean`, result type unknown)
  6. close everything (try-with-resources)
- `getConnection` overloads: `(url)`, `(url, user, password)`, `(url, Properties)` where `Properties` holds `user`, `password` and driver-specific options (my addition).
- **URL format** `jdbc:<subprotocol>:<details>`:

| DB | URL | Default port |
|---|---|---|
| MySQL | `jdbc:mysql://localhost:3306/testdb` | 3306 |
| PostgreSQL | `jdbc:postgresql://localhost:5432/testdb` | 5432 |
| Oracle (thin, service name) | `jdbc:oracle:thin:@//localhost:1521/ORCLPDB1` | 1521 |
| SQL Server | `jdbc:sqlserver://localhost:1433;databaseName=testdb` | 1433 |
| H2 in-memory | `jdbc:h2:mem:demo` (add `;DB_CLOSE_DELAY=-1` to keep it after the last connection closes) | — |
| H2 file | `jdbc:h2:./data/demo` | — |

- Useful `Connection` methods (my addition): `isValid(timeoutSec)`, `isClosed()`, `setAutoCommit` / `commit` / `rollback`, `setReadOnly`, `setTransactionIsolation`, `getMetaData()`, `getCatalog()` / `getSchema()`, `setNetworkTimeout`, `close()`.
- `DriverManager.setLoginTimeout(seconds)` limits how long connecting may take.
- **Common errors** (from the article):

| Error message | Likely cause |
|---|---|
| `No suitable driver found` | driver jar missing / wrong URL |
| `Access denied for user` | wrong user/password or missing grants |
| `Communications link failure` / `Connection refused` | server down, wrong host/port, firewall |
| `Unknown database` | DB name doesn't exist |
| `ClassNotFoundException` | `Class.forName` with a class not on the classpath |

- Keep credentials **out of source code**: env vars, config files, a secrets manager (the article also says this).
- In real apps don't call `DriverManager` per request: opening a connection is slow (TCP + TLS + auth). Use a **`DataSource` backed by a pool** (see [Connection Pooling](08-connection-pooling.md)) (my addition).

## Example
```java
// Run with H2 on the classpath:   java -cp h2-2.3.232.jar Main.java
// For MySQL: add mysql-connector-j to the classpath and set
//   DB_URL=jdbc:mysql://localhost:3306/testdb DB_USER=app DB_PASSWORD=...
//
// Expected output with H2 (no env vars set):
// connecting to jdbc:h2:mem:demo;DB_CLOSE_DELAY=-1 as sa
// valid: true
// product: H2
// schema: PUBLIC
// autoCommit: true
// students: [1 Asha, 2 Ravi]
// closed: true
import java.sql.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // credentials from the environment, with safe local defaults
        String url = env("DB_URL", "jdbc:h2:mem:demo;DB_CLOSE_DELAY=-1");
        Properties props = new Properties();
        props.setProperty("user", env("DB_USER", "sa"));
        props.setProperty("password", env("DB_PASSWORD", ""));

        DriverManager.setLoginTimeout(5);              // fail fast if the server is unreachable
        System.out.println("connecting to " + url + " as " + props.getProperty("user"));

        Connection keepRef;
        try (Connection conn = DriverManager.getConnection(url, props)) {
            keepRef = conn;
            System.out.println("valid: " + conn.isValid(2));
            System.out.println("product: " + conn.getMetaData().getDatabaseProductName());
            System.out.println("schema: " + conn.getSchema());
            System.out.println("autoCommit: " + conn.getAutoCommit());

            try (Statement st = conn.createStatement()) {
                st.execute("CREATE TABLE IF NOT EXISTS students (id INT PRIMARY KEY, name VARCHAR(40))");
            }
            try (PreparedStatement ps = conn.prepareStatement("INSERT INTO students VALUES (?, ?)")) {
                ps.setInt(1, 1); ps.setString(2, "Asha"); ps.executeUpdate();
                ps.setInt(1, 2); ps.setString(2, "Ravi"); ps.executeUpdate();
            }

            List<String> students = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement("SELECT id, name FROM students ORDER BY id");
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) students.add(rs.getInt(1) + " " + rs.getString(2));
            }
            System.out.println("students: " + students);
        } catch (SQLException e) {
            System.out.println("failed [SQLState " + e.getSQLState() + "]: " + e.getMessage());
            return;
        }
        try {
            System.out.println("closed: " + keepRef.isClosed());   // try-with-resources closed it
        } catch (SQLException e) {
            System.out.println(e.getMessage());
        }
    }

    static String env(String key, String fallback) {
        String v = System.getenv(key);
        return v == null || v.isBlank() ? fallback : v;
    }
}
```

## Common mistakes / gotchas
- Putting the password in the URL or code and committing it.
- Forgetting the `//` in URLs (`jdbc:mysql:localhost:3306/db` won't match the driver).
- `jdbc:h2:mem:demo` without `DB_CLOSE_DELAY=-1`: the database **disappears** when the last connection closes, so a second connection sees an empty DB.
- Opening a new connection per query in a loop; open once (or use a pool) and reuse.
- Not closing the connection in an error path (use try-with-resources, not `close()` at the end of `try`).
- Sharing one `Connection` between threads without coordination; connections are not meant for concurrent use (my addition).

## My doubts / to revisit
- [ ] TLS options in MySQL/PostgreSQL URLs (`sslMode`, `sslmode=verify-full`)
- [ ] `setNetworkTimeout` vs statement `setQueryTimeout`
- [ ] `DataSource` + JNDI in application servers
