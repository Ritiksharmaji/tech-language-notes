# JDBC Introduction in Java

**Source:** https://www.geeksforgeeks.org/java/introduction-to-jdbc/
**Date studied:** 2026-12-08

## Key points
- **JDBC (Java Database Connectivity)** is the standard Java API (`java.sql`, plus `javax.sql`) for talking to **relational databases**: connect, run SQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, DDL), read results, control transactions.
- JDBC is mostly **interfaces**. The database vendor ships a **driver** (a jar) that implements them for MySQL, PostgreSQL, Oracle, SQL Server, H2, ... Your code stays the same; you swap the driver + URL.
- Architecture: **Application → JDBC API → DriverManager → JDBC driver → Database**.
- Main pieces:

| Type | Kind | Role |
|---|---|---|
| `DriverManager` | class | finds a driver for a URL and opens connections |
| `Driver` | interface | implemented by the vendor jar |
| `Connection` | interface | one session with the DB; creates statements, controls transactions |
| `Statement` | interface | runs fixed SQL text |
| `PreparedStatement` | interface | precompiled SQL with `?` parameters (use this by default) |
| `CallableStatement` | interface | calls stored procedures |
| `ResultSet` | interface | rows returned by a query, read with a cursor |
| `SQLException` | class | every JDBC error (checked) |
| `DataSource` (`javax.sql`) | interface | preferred connection factory in apps/pools (my addition) |
| `Types` | class | constants for SQL types |
| `Blob` / `Clob` | **interfaces** (the article lists them as classes) | large binary/text values |

- **Two-tier** model: app talks to the DB directly through the driver. **Three-tier**: browser/client → application server (which holds the driver and pool) → DB.
- Driver types 1–4 (details in [JDBC Drivers](02-jdbc-drivers.md)); today almost everything is **Type 4** (pure Java).
- Standard workflow:
  1. put the driver jar on the classpath (Maven/Gradle dependency)
  2. `DriverManager.getConnection(url, user, pass)` (no `Class.forName` needed since JDBC 4.0 / Java 6, my addition)
  3. `conn.prepareStatement(sql)` and bind parameters
  4. `executeQuery()` → `ResultSet`, or `executeUpdate()` → row count
  5. loop `while (rs.next())`
  6. `commit()` / `rollback()` if you turned auto-commit off
  7. close everything, with **try-with-resources** (Connection, Statement and ResultSet are all `AutoCloseable`)
- Limitations: lots of boilerplate, hand-written SQL, manual mapping of rows to objects, checked exceptions. Bigger apps add a **connection pool** (HikariCP) and often **JPA/Hibernate**, **Spring JdbcTemplate** or **jOOQ** on top. All of them still use JDBC underneath.
- JDBC versions (my addition): 4.0 (Java 6, auto-loading drivers), 4.1 (Java 7, try-with-resources, `getObject(col, Class)`), 4.2 (Java 8, `java.time` support: `setObject(i, LocalDate)`), 4.3 (Java 9).

## Example
```java
// Run with an H2 driver on the classpath, e.g.:
//   java -cp h2-2.3.232.jar Main.java
// (Maven: com.h2database:h2). Any JDBC database works if you change URL + SQL dialect.
// Without a driver jar it prints: DB error: No suitable driver found for jdbc:h2:mem:demo
//
// Expected output with H2:
// inserted rows: 3
// 2 | Ravi  | 72000.00
// 3 | Meena | 81000.00
// found 2 employees earning >= 70000
import java.math.BigDecimal;
import java.sql.*;

public class Main {
    static final String URL = "jdbc:h2:mem:demo";   // in-memory DB, lives while the connection is open

    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection(URL, "sa", "")) {

            // 1. DDL with a plain Statement (no user input involved)
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("""
                        CREATE TABLE employee (
                            id     INT PRIMARY KEY,
                            name   VARCHAR(50) NOT NULL,
                            salary DECIMAL(10,2)
                        )""");
            }

            // 2. INSERT with a PreparedStatement, reused for 3 rows
            String insert = "INSERT INTO employee (id, name, salary) VALUES (?, ?, ?)";
            int inserted = 0;
            try (PreparedStatement ps = conn.prepareStatement(insert)) {
                Object[][] rows = { {1, "Asha", "65000"}, {2, "Ravi", "72000"}, {3, "Meena", "81000"} };
                for (Object[] r : rows) {
                    ps.setInt(1, (Integer) r[0]);
                    ps.setString(2, (String) r[1]);
                    ps.setBigDecimal(3, new BigDecimal((String) r[2]));
                    inserted += ps.executeUpdate();          // returns rows affected (1)
                }
            }
            System.out.println("inserted rows: " + inserted);

            // 3. SELECT with a parameter, read the ResultSet
            String query = "SELECT id, name, salary FROM employee WHERE salary >= ? ORDER BY id";
            try (PreparedStatement ps = conn.prepareStatement(query)) {
                ps.setBigDecimal(1, new BigDecimal("70000"));
                try (ResultSet rs = ps.executeQuery()) {
                    int count = 0;
                    while (rs.next()) {
                        System.out.printf("%d | %-5s | %s%n",
                                rs.getInt("id"), rs.getString("name"), rs.getBigDecimal("salary"));
                        count++;
                    }
                    System.out.println("found " + count + " employees earning >= 70000");
                }
            }
        } catch (SQLException e) {
            // SQLState + vendor code help identify the exact failure
            System.out.println("DB error: " + e.getMessage());
        }
    }
}
```

## Common mistakes / gotchas
- Building SQL by string concatenation with user input → **SQL injection**. Use `PreparedStatement` parameters.
- Not closing `ResultSet`/`Statement`/`Connection` → leaked DB connections; the DB eventually refuses new ones.
- Column indexes start at **1**, not 0 (`rs.getInt(1)`).
- Calling `rs.getXxx()` before `rs.next()` → `SQLException` (cursor is before the first row).
- `No suitable driver found` = driver jar missing from the classpath or a typo in the URL.
- Using `double` for money columns; use `BigDecimal` with `DECIMAL`.
- Hard-coding passwords in source (the article does); read them from env vars/config.

## My doubts / to revisit
- [ ] When to move from plain JDBC to Spring `JdbcTemplate` or JPA
- [ ] How `SQLException.getSQLState()` codes are standardised across vendors
- [ ] `RowSet` (`CachedRowSet`) for disconnected results
