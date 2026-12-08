# JDBC Drivers in Java

**Source:** https://www.geeksforgeeks.org/java/jdbc-drivers/
**Date studied:** 2026-12-08

## Key points
- A **JDBC driver** is the vendor library that implements the `java.sql` interfaces (`Driver`, `Connection`, `Statement`, `ResultSet`, ...) and translates JDBC calls into the database's own protocol.
- `DriverManager` keeps a list of registered drivers and, for a given URL, asks each one `acceptsURL(url)` until one says yes.
- The **4 driver types**:

| Type | Name | How it talks to the DB | Pure Java? | Extra install | Today |
|---|---|---|---|---|---|
| 1 | JDBC-ODBC bridge | JDBC → ODBC → DB | no | ODBC driver on client | **removed in Java 8**, obsolete |
| 2 | Native-API | JDBC → vendor C library → DB | partly | native client libs | rare (e.g. Oracle OCI) |
| 3 | Network protocol | JDBC → middleware server → DB | yes (client) | middleware server | rare |
| 4 | Thin driver | JDBC → DB's wire protocol directly | yes | nothing | **standard choice** |

- Type 1 pros/cons: could reach any ODBC source, but slow (two translations) and platform-specific.
- Type 2: faster than type 1 and can use vendor features, but needs native libraries per OS.
- Type 3: one pure-Java client can reach many DBs via the middleware; extra hop = latency + another server to run.
- Type 4: direct, portable, just a jar. One driver per database product; update it when the DB version changes.
- Common Type 4 drivers (my addition):

| Database | Maven artifact | Driver class | URL starts with |
|---|---|---|---|
| MySQL | `com.mysql:mysql-connector-j` | `com.mysql.cj.jdbc.Driver` | `jdbc:mysql://` |
| PostgreSQL | `org.postgresql:postgresql` | `org.postgresql.Driver` | `jdbc:postgresql://` |
| Oracle | `com.oracle.database.jdbc:ojdbc11` | `oracle.jdbc.OracleDriver` | `jdbc:oracle:thin:@` |
| SQL Server | `com.microsoft.sqlserver:mssql-jdbc` | `com.microsoft.sqlserver.jdbc.SQLServerDriver` | `jdbc:sqlserver://` |
| H2 | `com.h2database:h2` | `org.h2.Driver` | `jdbc:h2:` |
| SQLite | `org.xerial:sqlite-jdbc` | `org.sqlite.JDBC` | `jdbc:sqlite:` |

- **Auto-registration** (my addition): since JDBC 4.0 (Java 6) a driver jar contains `META-INF/services/java.sql.Driver`, and `DriverManager` loads it with `ServiceLoader`. So `Class.forName("com.mysql.cj.jdbc.Driver")` is **not needed** any more (harmless, but only required for very old drivers).
- An app can load **several drivers** at once (e.g. MySQL + PostgreSQL); the URL decides which one is used.
- MySQL's old class name `com.mysql.jdbc.Driver` and artifact `mysql-connector-java` are legacy; use `com.mysql.cj.jdbc.Driver` / `mysql-connector-j` (my addition).

## Example
```java
// Put one or more driver jars on the classpath, e.g.:
//   java -cp h2-2.3.232.jar Main.java
//
// Expected output with only H2 on the classpath (versions vary):
// registered: org.h2.Driver v2.3 jdbcCompliant=true
// jdbc:h2:mem:demo -> accepted by org.h2.Driver
// jdbc:postgresql://localhost:5432/shop -> No suitable driver
// jdbc:mysql://localhost:3306/shop -> No suitable driver
// connected with: H2 JDBC Driver
//
// With no driver jar at all, the first line is "no drivers registered"
// and every URL prints "No suitable driver".
import java.sql.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // 1. which drivers did ServiceLoader auto-register?
        List<Driver> drivers = Collections.list(DriverManager.getDrivers());
        if (drivers.isEmpty()) System.out.println("no drivers registered");
        for (Driver d : drivers) {
            System.out.printf("registered: %s v%d.%d jdbcCompliant=%b%n",
                    d.getClass().getName(), d.getMajorVersion(), d.getMinorVersion(), d.jdbcCompliant());
        }

        // 2. DriverManager picks a driver by URL prefix
        String[] urls = {
                "jdbc:h2:mem:demo",
                "jdbc:postgresql://localhost:5432/shop",
                "jdbc:mysql://localhost:3306/shop"
        };
        for (String url : urls) {
            try {
                Driver d = DriverManager.getDriver(url);    // throws if nobody accepts the URL
                System.out.println(url + " -> accepted by " + d.getClass().getName());
            } catch (SQLException e) {
                System.out.println(url + " -> No suitable driver");
            }
        }

        // 3. the driver is only an implementation detail: code uses java.sql interfaces
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            System.out.println("connected with: " + conn.getMetaData().getDriverName());
        } catch (SQLException e) {
            System.out.println("connect failed: " + e.getMessage());
        }

        // 4. legacy style (not needed since JDBC 4.0): explicit loading
        // try { Class.forName("org.h2.Driver"); } catch (ClassNotFoundException e) { ... }
        // ❌ ClassNotFoundException at runtime if the jar is missing (it compiles fine)
    }
}
```

## Common mistakes / gotchas
- Expecting the JDK to ship drivers. It ships **none** (the Type 1 bridge was removed in Java 8); you must add the vendor jar.
- `No suitable driver found for ...` → jar missing, or URL prefix wrong (`jdbc:mysql:/` vs `jdbc:mysql://`).
- Keeping `Class.forName(...)` with an old class name (`com.mysql.jdbc.Driver`) after upgrading the driver.
- Driver jar on the compile classpath but not the runtime classpath (e.g. Maven scope `provided`).
- Mismatched driver/DB versions (old driver vs new auth methods like MySQL 8's `caching_sha2_password`).
- In app servers / multiple classloaders, `DriverManager` may not see a driver loaded by a child classloader; use a `DataSource` (my addition).

## My doubts / to revisit
- [ ] How `ServiceLoader` discovery works with the module system (`provides java.sql.Driver with ...`)
- [ ] Why `DriverManager.deregisterDriver` matters on webapp redeploys (classloader leaks)
- [ ] R2DBC (reactive drivers) vs JDBC
