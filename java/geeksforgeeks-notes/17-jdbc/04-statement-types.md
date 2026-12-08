# Types of Statements in JDBC in Java

**Source:** https://www.geeksforgeeks.org/java/types-of-statements-in-jdbc/
**Date studied:** 2026-12-08

## Key points
- JDBC has **three statement interfaces**, each extending the previous one:
  `Statement` ← `PreparedStatement` ← `CallableStatement`.
- **`Statement`**: created with `conn.createStatement()`; the SQL text is passed at execute time. Fine for fixed SQL (DDL, admin queries). Never concatenate user input into it.
- **`PreparedStatement`**: created with `conn.prepareStatement(sql)` where values are `?` placeholders, bound with `setInt(1, ..)`, `setString(2, ..)`, `setObject(..)`, `setNull(..)`.
  - Values are sent **separately** from the SQL → **no SQL injection**.
  - Parsed/planned once, can be **re-executed** with new values (and cached by the driver/pool).
  - Handles quoting, dates, `null`s and types for you.
- **`CallableStatement`**: created with `conn.prepareCall("{call proc(?, ?)}")` or `"{? = call func(?)}"`; runs **stored procedures/functions**. Supports `IN`, `OUT` (`registerOutParameter`) and `INOUT` parameters.
- Execute methods:

| Method | Use for | Returns |
|---|---|---|
| `executeQuery()` | `SELECT` | `ResultSet` |
| `executeUpdate()` | `INSERT`/`UPDATE`/`DELETE`/DDL | `int` (rows affected, 0 for DDL) |
| `execute()` | unknown / may return several results | `boolean`: `true` = first result is a `ResultSet` (`getResultSet()`), `false` = update count (`getUpdateCount()`) |
| `executeBatch()` (my addition) | many queued updates (`addBatch()`) | `int[]` |
| `executeLargeUpdate()` (my addition) | > 2³¹ rows | `long` |

- On `Statement` you pass the SQL to `executeQuery(sql)`; on `PreparedStatement`/`CallableStatement` the SQL was given at creation, so call `executeQuery()` with **no** argument.
- Comparison:

| | Statement | PreparedStatement | CallableStatement |
|---|---|---|---|
| Created by | `createStatement()` | `prepareStatement(sql)` | `prepareCall(sql)` |
| Parameters | none (string building) | `?` IN params | IN / OUT / INOUT |
| Reuse with new values | no | yes | yes |
| SQL injection safe | no (if input concatenated) | yes | yes |
| Typical use | DDL, one-off fixed SQL | almost everything | stored procedures |

- Extras (my addition):
  - **Batching**: `ps.addBatch()` per row then `ps.executeBatch()`; far fewer round trips for bulk inserts (MySQL: add `rewriteBatchedStatements=true`).
  - **Generated keys**: `prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)` then `ps.getGeneratedKeys()`.
  - `setQueryTimeout(sec)`, `setMaxRows(n)`, `setFetchSize(n)`.
  - Placeholders work only for **values**, not table/column names or `ORDER BY` direction. For those, whitelist.

## Example
```java
// Run with H2 on the classpath:   java -cp h2-2.3.232.jar Main.java
// (CallableStatement part uses a built-in function so it works on H2;
//  on MySQL you'd call a real stored procedure, e.g. "{call GetPeopleInfo(?)}".)
//
// Expected output with H2:
// DDL update count: 0
// batch result: [1, 1, 1]
// new id: 4
// age >= 30: [Asha(31), Meena(45)]
// Statement + injection returned 4 rows   <- attacker saw everything
// PreparedStatement + same input returned 0 rows
// execute() gave a ResultSet: true, count = 4
// execute() update count: 4
// callable result: SHOUT
import java.sql.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {

            // 1. Statement for fixed DDL
            try (Statement st = conn.createStatement()) {
                int n = st.executeUpdate(
                        "CREATE TABLE people (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(40), age INT)");
                System.out.println("DDL update count: " + n);
            }

            // 2. PreparedStatement + batch
            try (PreparedStatement ps = conn.prepareStatement("INSERT INTO people (name, age) VALUES (?, ?)")) {
                String[] names = {"Asha", "Ravi", "Meena"};
                int[] ages = {31, 24, 45};
                for (int i = 0; i < names.length; i++) {
                    ps.setString(1, names[i]);
                    ps.setInt(2, ages[i]);
                    ps.addBatch();
                }
                System.out.println("batch result: " + Arrays.toString(ps.executeBatch()));
            }

            // 3. generated keys
            try (PreparedStatement ps = conn.prepareStatement(
                    "INSERT INTO people (name, age) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, "Kiran");
                ps.setInt(2, 19);
                ps.executeUpdate();
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    keys.next();
                    System.out.println("new id: " + keys.getInt(1));
                }
            }

            // 4. PreparedStatement query, reusable with other values
            try (PreparedStatement ps = conn.prepareStatement(
                    "SELECT name, age FROM people WHERE age >= ? ORDER BY name")) {
                ps.setInt(1, 30);
                List<String> found = new ArrayList<>();
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) found.add(rs.getString("name") + "(" + rs.getInt("age") + ")");
                }
                System.out.println("age >= 30: " + found);
            }

            // 5. SQL injection: Statement vs PreparedStatement with the same malicious input
            String userInput = "x' OR '1'='1";
            try (Statement st = conn.createStatement();
                 ResultSet rs = st.executeQuery("SELECT * FROM people WHERE name = '" + userInput + "'")) {
                System.out.println("Statement + injection returned " + count(rs) + " rows   <- attacker saw everything");
            }
            try (PreparedStatement ps = conn.prepareStatement("SELECT * FROM people WHERE name = ?")) {
                ps.setString(1, userInput);                 // treated as a plain string value
                try (ResultSet rs = ps.executeQuery()) {
                    System.out.println("PreparedStatement + same input returned " + count(rs) + " rows");
                }
            }

            // 6. execute(): boolean tells you what kind of result came back
            try (Statement st = conn.createStatement()) {
                boolean isQuery = st.execute("SELECT COUNT(*) FROM people");
                try (ResultSet rs = st.getResultSet()) {
                    rs.next();
                    System.out.println("execute() gave a ResultSet: " + isQuery + ", count = " + rs.getInt(1));
                }
                st.execute("UPDATE people SET age = age + 1");
                System.out.println("execute() update count: " + st.getUpdateCount());
            }

            // 7. CallableStatement: {? = call function(?)} with an OUT result
            try (CallableStatement cs = conn.prepareCall("{? = call UPPER(?)}")) {
                cs.registerOutParameter(1, Types.VARCHAR);
                cs.setString(2, "shout");
                cs.execute();
                System.out.println("callable result: " + cs.getString(1));
            }
        } catch (SQLException e) {
            System.out.println("DB error: " + e.getMessage());
        }
        // ❌ ps.executeQuery("SELECT 1") on a PreparedStatement compiles but throws at runtime:
        //    the String overloads are inherited from Statement and must not be used on prepared ones.
    }

    static int count(ResultSet rs) throws SQLException {
        int n = 0;
        while (rs.next()) n++;
        return n;
    }
}
```

## Common mistakes / gotchas
- String-concatenating user input into SQL (example 5): the classic injection hole. Placeholders fix it.
- Quoting placeholders: `WHERE name = '?'` is a literal question mark, not a parameter.
- Parameter indexes start at **1**.
- Calling `executeQuery(sql)` on a `PreparedStatement` → `SQLException` at runtime (the SQL was already given).
- Trying to bind table or column names with `?`; only values can be parameters.
- Using `executeQuery()` for an `INSERT` → error ("not a query"); use `executeUpdate()`.
- Re-creating the `PreparedStatement` inside a loop instead of reusing it (and forgetting to close each one).

## My doubts / to revisit
- [ ] Server-side vs client-side prepared statements in MySQL Connector/J (`useServerPrepStmts`)
- [ ] Statement caching in HikariCP / drivers (`cachePrepStmts`)
- [ ] Handling stored procedures that return multiple result sets (`getMoreResults()`)
