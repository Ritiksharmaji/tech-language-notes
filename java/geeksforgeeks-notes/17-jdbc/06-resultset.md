# ResultSet in Java

**Source:** https://www.geeksforgeeks.org/java/jdbc-result-set/
**Date studied:** 2026-12-08

## Key points
- A `java.sql.ResultSet` is the **table of rows** returned by a query, read through a **cursor**. The cursor starts **before the first row**; `next()` moves it forward and returns `false` when there are no more rows.
- Workflow: connection → statement → `executeQuery()` → `while (rs.next()) { ... }` → close (closing the `Statement` also closes its `ResultSet`).
- **Getters** by column **index (from 1)** or **label**: `getInt`, `getLong`, `getString`, `getDouble`, `getBigDecimal`, `getBoolean`, `getDate`, `getTimestamp`, `getObject`, `getArray`, `getBytes`.
  - Java 8+ dates (my addition): `rs.getObject("joined", LocalDate.class)` instead of `java.sql.Date`.
  - `wasNull()` (my addition): `getInt` returns `0` for SQL `NULL`; check `rs.wasNull()` right after, or use `getObject(col, Integer.class)` which returns `null`.
- **Navigation** (only on scrollable result sets): `next()`, `previous()`, `first()`, `last()`, `absolute(n)` (negative = from the end), `relative(n)`, `beforeFirst()`, `afterLast()`, `getRow()`.
- **Updaters** (only on updatable result sets): `updateInt/String/...` then `updateRow()`; `deleteRow()`; insert via `moveToInsertRow()` → `updateXxx` → `insertRow()`. The article lists these but never says they need `CONCUR_UPDATABLE` (and usually a primary key in the query).
- **Types** are chosen when creating the statement: `conn.createStatement(type, concurrency[, holdability])` or `conn.prepareStatement(sql, type, concurrency)`.

| Category | Constant | Meaning |
|---|---|---|
| Scroll | `TYPE_FORWARD_ONLY` (default) | only `next()` |
| Scroll | `TYPE_SCROLL_INSENSITIVE` | move anywhere; doesn't see other sessions' changes |
| Scroll | `TYPE_SCROLL_SENSITIVE` | move anywhere; may see changes (driver support varies) |
| Concurrency | `CONCUR_READ_ONLY` (default) | read only |
| Concurrency | `CONCUR_UPDATABLE` | can update/insert/delete rows through the ResultSet |
| Holdability | `HOLD_CURSORS_OVER_COMMIT` | stays open after `commit()` |
| Holdability | `CLOSE_CURSORS_AT_COMMIT` | closed on `commit()` |

- Drivers may **downgrade** a requested type silently; check `rs.getType()` / `rs.getConcurrency()` or `conn.getWarnings()` (my addition).
- Big results (my addition): forward-only + `setFetchSize(n)` streams rows in chunks; scrollable sets often load everything into memory.
- In practice most code uses forward-only, read-only result sets and maps each row to an object (a **record** is ideal, Java 16+), then does updates with `UPDATE` statements.
- The article's CRUD sample never closes its statements, and uses `scanner.next()` which breaks on names with spaces.

## Example
```java
// Run with H2 on the classpath:   java -cp h2-2.3.232.jar Main.java
//
// Expected output with H2:
// Employee[id=1, name=Asha, salary=65000.00, joined=2022-04-01, bonus=null]
// Employee[id=2, name=Ravi, salary=72000.00, joined=2023-07-15, bonus=5000]
// Employee[id=3, name=Meena, salary=81000.00, joined=2021-01-10, bonus=null]
// rows: 3
// first: Asha, row 1
// absolute(-1): Meena
// previous: Ravi
// getInt on NULL bonus -> 0, wasNull=true
// type scroll-insensitive: true, updatable: true
// after updateRow + insertRow + deleteRow: [Asha=70000.00, Meena=81000.00, Kiran=40000.00]
import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDate;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("""
                        CREATE TABLE employee (
                            id INT PRIMARY KEY, name VARCHAR(30),
                            salary DECIMAL(10,2), joined DATE, bonus INT)""");
                st.executeUpdate("""
                        INSERT INTO employee VALUES
                          (1, 'Asha', 65000, DATE '2022-04-01', NULL),
                          (2, 'Ravi', 72000, DATE '2023-07-15', 5000),
                          (3, 'Meena', 81000, DATE '2021-01-10', NULL)""");
            }

            // 1. forward-only: map each row to a record
            List<Employee> list = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement("SELECT * FROM employee ORDER BY id");
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(new Employee(
                            rs.getInt("id"),
                            rs.getString("name"),
                            rs.getBigDecimal("salary"),
                            rs.getObject("joined", LocalDate.class),   // java.time, JDBC 4.2
                            rs.getObject("bonus", Integer.class)));    // null-safe
                }
            }
            list.forEach(System.out::println);

            // 2. scrollable + updatable result set
            try (Statement st = conn.createStatement(
                    ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_UPDATABLE);
                 ResultSet rs = st.executeQuery("SELECT id, name, salary, bonus FROM employee ORDER BY id")) {

                rs.last();
                System.out.println("rows: " + rs.getRow());               // count via last() + getRow()
                rs.first();
                System.out.println("first: " + rs.getString("name") + ", row " + rs.getRow());
                rs.absolute(-1);
                System.out.println("absolute(-1): " + rs.getString("name"));
                rs.previous();
                System.out.println("previous: " + rs.getString(2));

                rs.first();
                int bonus = rs.getInt("bonus");
                System.out.println("getInt on NULL bonus -> " + bonus + ", wasNull=" + rs.wasNull());

                System.out.println("type scroll-insensitive: " + (rs.getType() == ResultSet.TYPE_SCROLL_INSENSITIVE)
                        + ", updatable: " + (rs.getConcurrency() == ResultSet.CONCUR_UPDATABLE));

                // update current row (Asha)
                rs.updateBigDecimal("salary", new BigDecimal("70000"));
                rs.updateRow();

                // insert a new row
                rs.moveToInsertRow();
                rs.updateInt("id", 4);
                rs.updateString("name", "Kiran");
                rs.updateBigDecimal("salary", new BigDecimal("40000"));
                rs.insertRow();
                rs.moveToCurrentRow();

                // delete Ravi
                rs.absolute(2);
                rs.deleteRow();
            }

            List<String> after = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement("SELECT name, salary FROM employee ORDER BY id");
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) after.add(rs.getString(1) + "=" + rs.getBigDecimal(2));
            }
            System.out.println("after updateRow + insertRow + deleteRow: " + after);
        } catch (SQLException e) {
            System.out.println("DB error: " + e.getMessage());
        }
    }
}

record Employee(int id, String name, BigDecimal salary, LocalDate joined, Integer bonus) {}
```

## Common mistakes / gotchas
- Reading a column before calling `next()` → `SQLException` ("no data" / "before start of result set").
- Using `if (rs.next())` when expecting many rows, or `while` when expecting exactly one (decide and check).
- Column index **0** → `SQLException`; indexes start at 1.
- Treating `getInt`/`getDouble` `0` as a real value when the column was `NULL`; use `wasNull()` or `getObject(.., Integer.class)`.
- Calling `previous()`/`absolute()` on the default forward-only result set → `SQLException`.
- `updateRow()` on a read-only result set, or on a query without the primary key / with joins: not updatable.
- Using the `ResultSet` after its `Statement` or `Connection` is closed.
- Counting rows with `last()` + `getRow()` on a huge table; run `SELECT COUNT(*)` instead.

## My doubts / to revisit
- [ ] `setFetchSize` behaviour on MySQL (needs `useCursorFetch=true` or `Integer.MIN_VALUE` streaming)
- [ ] Mapping rows to records automatically (Spring `DataClassRowMapper`, jOOQ)
- [ ] Do any real drivers support `TYPE_SCROLL_SENSITIVE` properly?
