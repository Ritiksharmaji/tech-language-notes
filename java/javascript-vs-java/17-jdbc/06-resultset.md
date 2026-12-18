# ResultSet — JavaScript vs Java

> Companion to [06-resultset.md](../../geeksforgeeks-notes/17-jdbc/06-resultset.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver, so the notes checker skips them. The runnable Java blocks use `CachedRowSet` (from `javax.sql.rowset`, part of the JDK): a real `ResultSet` that lives in memory, so the cursor methods work without a database. Each runnable Java block repeats the same small `employees()` helper that fills one with three rows.

## At a glance

| | JavaScript (Node, `pg` / `mysql2`) | Java (JDBC) |
|---|---|---|
| Shape | `result.rows`: an array of plain objects | `ResultSet`: a cursor over rows |
| Loop | `for (const row of rows)` | `while (rs.next())` |
| Read a column | `row.name` | `rs.getString("name")` or `rs.getString(2)` |
| Column numbers | — | start at **1** |
| SQL `NULL` | `null` | `getInt` gives `0`; check `wasNull()` or use `getObject` |
| Jump around | array index, `rows.at(-1)` | `first()`, `last()`, `absolute(n)`, `previous()` (scrollable only) |
| Row count | `rows.length` | `last()` + `getRow()`, or `SELECT COUNT(*)` |
| Huge results | cursor / stream | `setFetchSize(n)` on a forward-only result |

## 1. An array of rows vs a cursor

**JavaScript**
```js
// What pg / mysql2 hand back: every row already in memory as an object.
const result = {
  rows: [
    { id: 1, name: "Asha", bonus: null },
    { id: 2, name: "Ravi", bonus: 5000 },
    { id: 3, name: "Meena", bonus: null },
  ],
};
for (const row of result.rows) console.log(row.id, row.name);
// 1 Asha
// 2 Ravi
// 3 Meena
console.log(result.rows.length); // 3
```

**Java**
```java
import java.sql.*;
import javax.sql.rowset.*;

CachedRowSet employees() throws SQLException {
    RowSetMetaDataImpl md = new RowSetMetaDataImpl();
    md.setColumnCount(3);
    String[] names = {"id", "name", "bonus"};
    int[] types = {Types.INTEGER, Types.VARCHAR, Types.INTEGER};
    for (int i = 1; i <= 3; i++) {
        md.setColumnName(i, names[i - 1]); md.setColumnLabel(i, names[i - 1]); md.setColumnType(i, types[i - 1]);
    }
    CachedRowSet rs = RowSetProvider.newFactory().createCachedRowSet();
    rs.setMetaData(md);
    Object[][] rows = {{1, "Asha", null}, {2, "Ravi", 5000}, {3, "Meena", null}};
    for (Object[] r : rows) {
        rs.moveToInsertRow();
        rs.updateInt(1, (Integer) r[0]);
        rs.updateString(2, (String) r[1]);
        if (r[2] == null) rs.updateNull(3); else rs.updateInt(3, (Integer) r[2]);
        rs.insertRow();
    }
    rs.moveToCurrentRow();
    rs.beforeFirst();
    return rs;
}

ResultSet rs = employees();
while (rs.next()) {                                   // move the cursor, false when no rows are left
    System.out.println(rs.getInt("id") + " " + rs.getString("name"));
}
// 1 Asha
// 2 Ravi
// 3 Meena

try {
    rs.beforeFirst();
    rs.getString("name");                             // ❌ cursor is not on a row yet
} catch (SQLException e) {
    System.out.println(e.getMessage());               // Invalid cursor position
}
```

**What changed:** Node gives you a finished array; JDBC gives you a cursor that starts **before** the first row, so you must call `next()` before reading anything. Real drivers throw a similar `SQLException` (wording varies) if you forget.

## 2. Reading columns and mapping rows to objects

**JavaScript**
```js
const rows = [
  { id: 1, name: "Asha", bonus: null },
  { id: 2, name: "Ravi", bonus: 5000 },
];

// Rows are already objects; mapping is just picking/renaming fields.
const employees = rows.map(({ id, name }) => ({ id, name: name.toUpperCase() }));
console.log(employees); // [ { id: 1, name: 'ASHA' }, { id: 2, name: 'RAVI' } ]

// By position, if you ask mysql2 for arrays (rowsAsArray: true):
const asArrays = rows.map((r) => Object.values(r));
console.log(asArrays[1][1]); // Ravi   (index 1 = second column)
```

**Java**
```java
import java.sql.*;
import javax.sql.rowset.*;

CachedRowSet employees() throws SQLException {
    RowSetMetaDataImpl md = new RowSetMetaDataImpl();
    md.setColumnCount(3);
    String[] names = {"id", "name", "bonus"};
    int[] types = {Types.INTEGER, Types.VARCHAR, Types.INTEGER};
    for (int i = 1; i <= 3; i++) {
        md.setColumnName(i, names[i - 1]); md.setColumnLabel(i, names[i - 1]); md.setColumnType(i, types[i - 1]);
    }
    CachedRowSet rs = RowSetProvider.newFactory().createCachedRowSet();
    rs.setMetaData(md);
    Object[][] rows = {{1, "Asha", null}, {2, "Ravi", 5000}, {3, "Meena", null}};
    for (Object[] r : rows) {
        rs.moveToInsertRow();
        rs.updateInt(1, (Integer) r[0]);
        rs.updateString(2, (String) r[1]);
        if (r[2] == null) rs.updateNull(3); else rs.updateInt(3, (Integer) r[2]);
        rs.insertRow();
    }
    rs.moveToCurrentRow();
    rs.beforeFirst();
    return rs;
}

record Employee(int id, String name) {}

List<Employee> list = new ArrayList<>();
ResultSet rs = employees();
while (rs.next()) {
    list.add(new Employee(rs.getInt("id"), rs.getString(2).toUpperCase())); // by label, or by index from 1
}
System.out.println(list); // [Employee[id=1, name=ASHA], Employee[id=2, name=RAVI], Employee[id=3, name=MEENA]]

try {
    rs.first();
    rs.getString(0);                                  // ❌ there is no column 0
} catch (SQLException e) {
    System.out.println(e.getMessage());               // Invalid column index
}
```

**What changed:** a JS row is already an object with every column on it. In Java you pull each column out with a typed getter (`getInt`, `getString`, `getBigDecimal`, `getObject(col, LocalDate.class)`) and build your own object, usually a `record`. Column numbers start at 1, unlike JS arrays.

## 3. SQL `NULL`

**JavaScript**
```js
const row = { name: "Asha", bonus: null };
console.log(row.bonus);            // null
console.log(row.bonus ?? 0);       // 0
console.log(Number(row.bonus));    // 0   ← the same trap Java's getInt falls into
```

**Java**
```java
import java.sql.*;
import javax.sql.rowset.*;

CachedRowSet employees() throws SQLException {
    RowSetMetaDataImpl md = new RowSetMetaDataImpl();
    md.setColumnCount(3);
    String[] names = {"id", "name", "bonus"};
    int[] types = {Types.INTEGER, Types.VARCHAR, Types.INTEGER};
    for (int i = 1; i <= 3; i++) {
        md.setColumnName(i, names[i - 1]); md.setColumnLabel(i, names[i - 1]); md.setColumnType(i, types[i - 1]);
    }
    CachedRowSet rs = RowSetProvider.newFactory().createCachedRowSet();
    rs.setMetaData(md);
    Object[][] rows = {{1, "Asha", null}, {2, "Ravi", 5000}, {3, "Meena", null}};
    for (Object[] r : rows) {
        rs.moveToInsertRow();
        rs.updateInt(1, (Integer) r[0]);
        rs.updateString(2, (String) r[1]);
        if (r[2] == null) rs.updateNull(3); else rs.updateInt(3, (Integer) r[2]);
        rs.insertRow();
    }
    rs.moveToCurrentRow();
    rs.beforeFirst();
    return rs;
}

ResultSet rs = employees();
rs.next();                                             // Asha, bonus is NULL
System.out.println(rs.getInt("bonus"));                // 0      ← primitive int can't hold null
System.out.println(rs.getObject("bonus"));             // null   ← the boxed value keeps it
```

```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "");
             Statement st = conn.createStatement()) {
            st.executeUpdate("CREATE TABLE employee (name VARCHAR(20), bonus INT)");
            st.executeUpdate("INSERT INTO employee VALUES ('Asha', NULL)");
            try (ResultSet rs = st.executeQuery("SELECT bonus FROM employee")) {
                rs.next();
                int bonus = rs.getInt(1);
                System.out.println(bonus + " wasNull=" + rs.wasNull());   // 0 wasNull=true
                System.out.println(rs.getObject(1, Integer.class));       // null
            }
        }
    }
}
```

**What changed:** JS keeps `null` as a value. Java's `getInt` / `getDouble` / `getBoolean` return primitives, so `NULL` silently becomes `0` / `0.0` / `false`. Check `rs.wasNull()` right after the getter, or ask for a boxed type with `getObject(col, Integer.class)`.

## 4. Moving around: scrollable result sets

**JavaScript**
```js
const rows = ["Asha", "Ravi", "Meena"];
console.log(rows[0]);       // Asha     (first)
console.log(rows.at(-1));   // Meena    (last)
console.log(rows[1]);       // Ravi     (row 2)
console.log(rows[0]);       // Asha     (previous of row 2)
```

**Java**
```java
import java.sql.*;
import javax.sql.rowset.*;

CachedRowSet employees() throws SQLException {
    RowSetMetaDataImpl md = new RowSetMetaDataImpl();
    md.setColumnCount(3);
    String[] names = {"id", "name", "bonus"};
    int[] types = {Types.INTEGER, Types.VARCHAR, Types.INTEGER};
    for (int i = 1; i <= 3; i++) {
        md.setColumnName(i, names[i - 1]); md.setColumnLabel(i, names[i - 1]); md.setColumnType(i, types[i - 1]);
    }
    CachedRowSet rs = RowSetProvider.newFactory().createCachedRowSet();
    rs.setMetaData(md);
    Object[][] rows = {{1, "Asha", null}, {2, "Ravi", 5000}, {3, "Meena", null}};
    for (Object[] r : rows) {
        rs.moveToInsertRow();
        rs.updateInt(1, (Integer) r[0]);
        rs.updateString(2, (String) r[1]);
        if (r[2] == null) rs.updateNull(3); else rs.updateInt(3, (Integer) r[2]);
        rs.insertRow();
    }
    rs.moveToCurrentRow();
    rs.beforeFirst();
    return rs;
}

ResultSet rs = employees();
System.out.println(rs.getType() == ResultSet.TYPE_SCROLL_INSENSITIVE); // true  (a CachedRowSet can scroll)

rs.first();    System.out.println(rs.getString("name"));                  // Asha
rs.last();     System.out.println(rs.getString("name") + " row " + rs.getRow()); // Meena row 3
rs.absolute(2); System.out.println(rs.getString("name"));                 // Ravi
rs.previous(); System.out.println(rs.getString("name"));                  // Asha

// With a real driver you have to ask for scrolling up front:
// conn.createStatement(ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_READ_ONLY)
// The default TYPE_FORWARD_ONLY throws an SQLException on first() / previous() / absolute().
```

**What changed:** an array lets you index anywhere for free. A JDBC result set is **forward-only** by default, and scrolling must be requested when the statement is created (the driver may then load all rows into memory). Most code just loops with `next()` once and copies rows into a `List`.

## 5. Changing rows through the result set

**JavaScript**
```js
// No equivalent: Node rows are plain copies. Changing one changes nothing in the database.
const rows = [{ id: 1, name: "Asha", salary: 65000 }];
rows[0].salary = 70000;
console.log(rows[0].salary); // 70000 (only in memory)

// To persist it you send an UPDATE yourself:
const update = { text: "UPDATE employee SET salary = $1 WHERE id = $2", values: [rows[0].salary, rows[0].id] };
console.log(update.values); // [ 70000, 1 ]
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE employee (id INT PRIMARY KEY, name VARCHAR(20), salary INT)");
                st.executeUpdate("INSERT INTO employee VALUES (1, 'Asha', 65000), (2, 'Ravi', 72000)");
            }
            try (Statement st = conn.createStatement(ResultSet.TYPE_SCROLL_INSENSITIVE, ResultSet.CONCUR_UPDATABLE);
                 ResultSet rs = st.executeQuery("SELECT id, name, salary FROM employee ORDER BY id")) {
                rs.first();
                rs.updateInt("salary", 70000);        // change the current row
                rs.updateRow();                       // ...and write it to the table
                rs.moveToInsertRow();                 // add a row
                rs.updateInt("id", 3);
                rs.updateString("name", "Kiran");
                rs.updateInt("salary", 40000);
                rs.insertRow();
                rs.absolute(2);
                rs.deleteRow();                       // remove Ravi
            }
            List<String> after = new ArrayList<>();
            try (Statement st = conn.createStatement();
                 ResultSet rs = st.executeQuery("SELECT name, salary FROM employee ORDER BY id")) {
                while (rs.next()) after.add(rs.getString(1) + "=" + rs.getInt(2));
            }
            System.out.println(after);                // [Asha=70000, Kiran=40000]
        }
    }
}
```

**What changed:** JDBC can write back through an updatable (`CONCUR_UPDATABLE`) result set; Node drivers have nothing like it. In practice Java code rarely uses it either: a plain `UPDATE` through a `PreparedStatement` is clearer and works on every driver.

## 6. Very large results: stream instead of loading everything

**JavaScript**
```js
// pg-cursor / mysql2's .stream() read in batches; an async generator shows the idea.
async function* readInBatches(total, batchSize) {
  for (let start = 1; start <= total; start += batchSize) {
    const batch = [];
    for (let id = start; id < start + batchSize && id <= total; id++) batch.push(id);
    yield batch;                      // one round trip per batch
  }
}

let rows = 0, batches = 0;
for await (const batch of readInBatches(10_000, 1_000)) { rows += batch.length; batches++; }
console.log(rows, batches); // 10000 10
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE big AS SELECT X AS id FROM SYSTEM_RANGE(1, 10000)");
            }
            try (PreparedStatement ps = conn.prepareStatement("SELECT id FROM big")) { // forward-only by default
                ps.setFetchSize(1000);                // hint: fetch 1000 rows per round trip
                long sum = 0;
                int rows = 0;
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) { sum += rs.getLong(1); rows++; }   // one row in hand at a time
                }
                System.out.println(rows + " " + sum); // 10000 50005000
            }
        }
    }
}
```

**What changed:** by default Node drivers buffer the whole result into `rows`, so you opt into streaming with a cursor or stream API. A forward-only JDBC `ResultSet` is already a cursor; `setFetchSize(n)` is a hint for how many rows the driver pulls per round trip (MySQL and PostgreSQL need extra settings before they honour it).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Result | `rows` array of objects | `ResultSet` cursor |
| Loop | `for...of` | `while (rs.next())` |
| Column | `row.name` | `rs.getString("name")` / `rs.getString(2)` (from 1) |
| To objects | already objects | map each row into a `record` |
| `NULL` | `null` | `0` from `getInt`; use `wasNull()` / `getObject` |
| Random access | `rows[i]`, `rows.at(-1)` | scrollable type + `absolute`, `last`, `previous` |
| Update via result | not possible; send `UPDATE` | `CONCUR_UPDATABLE` + `updateRow()` (rarely used) |
| Big results | cursor / stream | forward-only + `setFetchSize` |
