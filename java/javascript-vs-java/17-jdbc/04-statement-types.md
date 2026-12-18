# Types of Statements — JavaScript vs Java

> Companion to [04-statement-types.md](../../geeksforgeeks-notes/17-jdbc/04-statement-types.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver, so the notes checker skips them.

## At a glance

| | JavaScript (Node, `pg` / `mysql2`) | Java (JDBC) |
|---|---|---|
| Plain SQL text | `client.query("SELECT ...")` | `Statement` + `executeQuery(sql)` |
| With values | `client.query(sql, [v1, v2])` (`$1` / `?`) | `PreparedStatement` + `setXxx(i, v)` (`?`) |
| Stored procedure | `client.query("CALL proc($1)", [v])` | `CallableStatement` + `prepareCall("{call proc(?)}")` |
| Result kinds | one result object (`rows`, `rowCount`) | `executeQuery` → `ResultSet`, `executeUpdate` → `int`, `execute` → `boolean` |
| Bulk insert | build one multi-row `VALUES` | `addBatch()` + `executeBatch()` |
| New id | `RETURNING id` / `result.insertId` | `RETURN_GENERATED_KEYS` + `getGeneratedKeys()` |

## 1. Three statement types vs one `query()` function

**JavaScript**
```js
// Node drivers have one method; the arguments decide what kind of call it is.
const calls = [];
const client = { query: (text, values = []) => calls.push(values.length ? "with values" : "plain text") };

client.query("CREATE TABLE people (id INT, name TEXT)");
client.query("SELECT * FROM people WHERE id = $1", [7]);
client.query("CALL give_bonus($1)", [500]);
console.log(calls); // [ 'plain text', 'with values', 'with values' ]
```

**Java**
```java
import java.sql.*;

// JDBC has three interfaces, each one extending the previous.
System.out.println(Arrays.toString(PreparedStatement.class.getInterfaces())); // [interface java.sql.Statement]
System.out.println(Arrays.toString(CallableStatement.class.getInterfaces())); // [interface java.sql.PreparedStatement]

// Which one you get depends on the Connection method you call:
System.out.println("createStatement -> "
        + Connection.class.getMethod("createStatement").getReturnType().getSimpleName());
for (String m : List.of("prepareStatement", "prepareCall")) {   // both take the SQL up front
    System.out.println(m + " -> " + Connection.class.getMethod(m, String.class).getReturnType().getSimpleName());
}
// createStatement -> Statement
// prepareStatement -> PreparedStatement
// prepareCall -> CallableStatement
```

**What changed:** in Node the difference is just "did I pass a values array"; JDBC makes it a type. `Statement` takes SQL at execute time, `PreparedStatement` takes it at creation (with `?` slots), `CallableStatement` adds OUT parameters for procedures.

## 2. SQL injection: concatenation vs placeholders

**JavaScript**
```js
const input = "x' OR '1'='1";

// ❌ string building: the input becomes part of the SQL
const bad = "SELECT * FROM people WHERE name = '" + input + "'";
console.log(bad); // SELECT * FROM people WHERE name = 'x' OR '1'='1'

// ✅ tagged template that turns every ${value} into a $n placeholder
function sql(strings, ...values) {
  const text = strings.reduce((acc, s, i) => acc + "$" + i + s);
  return { text, values };
}
const good = sql`SELECT * FROM people WHERE name = ${input} AND age >= ${30}`;
console.log(good.text);   // SELECT * FROM people WHERE name = $1 AND age >= $2
console.log(good.values); // [ "x' OR '1'='1", 30 ]
// client.query(good) — the driver sends text and values separately
```

**Java**
```java
String input = "x' OR '1'='1";

// ❌ Statement + concatenation
String bad = "SELECT * FROM people WHERE name = '" + input + "'";
System.out.println(bad); // SELECT * FROM people WHERE name = 'x' OR '1'='1'

// ✅ the PreparedStatement idea: SQL with ? slots, values kept in a separate list
record Query(String sql, List<Object> params) {}
Query good = new Query("SELECT * FROM people WHERE name = ? AND age >= ?", List.of(input, 30));
System.out.println(good.sql());    // SELECT * FROM people WHERE name = ? AND age >= ?
System.out.println(good.params()); // [x' OR '1'='1, 30]
```

```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE people (id INT PRIMARY KEY, name VARCHAR(20), age INT)");
                st.executeUpdate("INSERT INTO people VALUES (1, 'Asha', 31), (2, 'Ravi', 24)");
            }
            String input = "x' OR '1'='1";
            try (Statement st = conn.createStatement();
                 ResultSet rs = st.executeQuery("SELECT * FROM people WHERE name = '" + input + "'")) {
                int n = 0; while (rs.next()) n++;
                System.out.println("Statement: " + n + " rows");          // Statement: 2 rows
            }
            try (PreparedStatement ps = conn.prepareStatement("SELECT * FROM people WHERE name = ?")) {
                ps.setString(1, input);                                   // index starts at 1
                try (ResultSet rs = ps.executeQuery()) {
                    int n = 0; while (rs.next()) n++;
                    System.out.println("PreparedStatement: " + n + " rows"); // PreparedStatement: 0 rows
                }
            }
        }
    }
}
```

**What changed:** the rule is the same in both languages: values travel separately from SQL. Node uses `$1` (pg) or `?` (mysql2) and a values array; JDBC always uses `?` and typed setters (`setString`, `setInt`, `setObject`) counted **from 1**, not 0.

## 3. Placeholders are for values only — whitelist names

**JavaScript**
```js
const SORTABLE = new Set(["name", "age"]);

function listPeople(sortBy, dir) {
  if (!SORTABLE.has(sortBy)) throw new Error("bad sort column: " + sortBy);
  const direction = dir === "desc" ? "DESC" : "ASC";
  return `SELECT id, name, age FROM people ORDER BY ${sortBy} ${direction}`;
}

console.log(listPeople("age", "desc")); // SELECT id, name, age FROM people ORDER BY age DESC
try {
  listPeople("age; DROP TABLE people", "asc");
} catch (e) {
  console.log(e.message); // bad sort column: age; DROP TABLE people
}
```

**Java**
```java
Set<String> SORTABLE = Set.of("name", "age");

String listPeople(String sortBy, String dir) {
    if (!SORTABLE.contains(sortBy)) throw new IllegalArgumentException("bad sort column: " + sortBy);
    String direction = "desc".equals(dir) ? "DESC" : "ASC";
    return "SELECT id, name, age FROM people ORDER BY " + sortBy + " " + direction;
}

System.out.println(listPeople("age", "desc")); // SELECT id, name, age FROM people ORDER BY age DESC
try {
    listPeople("age; DROP TABLE people", "asc");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage()); // bad sort column: age; DROP TABLE people
}
// ❌ "ORDER BY ?" with ps.setString(1, "age") sorts by the constant string 'age', not the column.
```

**What changed:** nothing. Neither `$1` nor `?` can stand for a table, column or keyword, so identifiers come from a fixed list in both languages.

## 4. What an execute call gives back

**JavaScript**
```js
// pg returns the same shape for every statement; you read the part you need.
const fakeResult = (command, rowCount, rows = []) => ({ command, rowCount, rows });

const select = fakeResult("SELECT", 2, [{ name: "Asha" }, { name: "Ravi" }]);
const update = fakeResult("UPDATE", 3);
const ddl = fakeResult("CREATE", null);

console.log(select.rows.map((r) => r.name)); // [ 'Asha', 'Ravi' ]
console.log(update.command, update.rowCount); // UPDATE 3
console.log(ddl.rowCount);                    // null
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "");
             Statement st = conn.createStatement()) {
            int ddl = st.executeUpdate("CREATE TABLE people (id INT PRIMARY KEY, name VARCHAR(20), age INT)");
            System.out.println("DDL count: " + ddl);                          // DDL count: 0
            int ins = st.executeUpdate("INSERT INTO people VALUES (1,'Asha',31), (2,'Ravi',24), (3,'Meena',45)");
            System.out.println("inserted: " + ins);                           // inserted: 3

            try (ResultSet rs = st.executeQuery("SELECT name FROM people ORDER BY id")) {
                while (rs.next()) System.out.print(rs.getString(1) + " ");    // Asha Ravi Meena
            }
            System.out.println();

            boolean isQuery = st.execute("UPDATE people SET age = age + 1"); // execute(): don't know in advance
            System.out.println(isQuery + " " + st.getUpdateCount());          // false 3

            try (CallableStatement cs = conn.prepareCall("{? = call UPPER(?)}")) {
                cs.registerOutParameter(1, Types.VARCHAR);                    // OUT parameter
                cs.setString(2, "asha");
                cs.execute();
                System.out.println(cs.getString(1));                         // ASHA
            }
        }
    }
}
```

**What changed:** a Node driver hands back one result object for everything. JDBC splits it by method: `executeQuery` → `ResultSet`, `executeUpdate` → rows affected (`0` for DDL), and `execute` returns a `boolean` telling you to call `getResultSet()` or `getUpdateCount()`. Node has no OUT parameters: you `SELECT my_func($1)` and read a column instead of using a `CallableStatement`.

## 5. Bulk inserts and generated ids

**JavaScript**
```js
// One multi-row INSERT with numbered placeholders, plus RETURNING for the new ids.
function insertMany(table, columns, rows) {
  const values = [];
  const groups = rows.map((row) => {
    const slots = row.map((v) => { values.push(v); return "$" + values.length; });
    return "(" + slots.join(", ") + ")";
  });
  return { text: `INSERT INTO ${table} (${columns.join(", ")}) VALUES ${groups.join(", ")} RETURNING id`, values };
}

const q = insertMany("people", ["name", "age"], [["Asha", 31], ["Ravi", 24], ["Meena", 45]]);
console.log(q.text);   // INSERT INTO people (name, age) VALUES ($1, $2), ($3, $4), ($5, $6) RETURNING id
console.log(q.values); // [ 'Asha', 31, 'Ravi', 24, 'Meena', 45 ]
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
                st.executeUpdate("CREATE TABLE people (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(20), age INT)");
            }
            String[] names = {"Asha", "Ravi", "Meena"};
            int[] ages = {31, 24, 45};
            try (PreparedStatement ps = conn.prepareStatement(
                    "INSERT INTO people (name, age) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
                for (int i = 0; i < names.length; i++) {      // same statement, new values each time
                    ps.setString(1, names[i]);
                    ps.setInt(2, ages[i]);
                    ps.addBatch();
                }
                System.out.println(Arrays.toString(ps.executeBatch())); // [1, 1, 1]
                List<Integer> ids = new ArrayList<>();
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    while (keys.next()) ids.add(keys.getInt(1));
                }
                System.out.println("new ids: " + ids);                  // new ids: [1, 2, 3]
            }
        }
    }
}
```

**What changed:** in Node you usually build one big `VALUES (...), (...)` statement yourself. In JDBC you reuse one `PreparedStatement`, call `addBatch()` per row and `executeBatch()` once, and the driver sends them together. New ids come from `getGeneratedKeys()`, not a `RETURNING` column (though PostgreSQL's driver uses `RETURNING` under the hood).

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Fixed SQL | `query("...")` | `Statement` |
| Values | `query(sql, [..])`, `$1` / `?` | `PreparedStatement`, `?`, `setXxx(1, ..)` |
| Procedures | `CALL` / `SELECT fn($1)` | `CallableStatement`, `registerOutParameter` |
| Injection defence | placeholders, never concatenation | same |
| Table / column names | whitelist | whitelist |
| Result | one object (`rows`, `rowCount`) | `ResultSet` / `int` / `boolean` by method |
| Bulk | multi-row `VALUES` | `addBatch` + `executeBatch` |
| New id | `RETURNING id` | `getGeneratedKeys()` |
