# JDBC Introduction — JavaScript vs Java

> Companion to [01-jdbc-introduction.md](../../geeksforgeeks-notes/17-jdbc/01-jdbc-introduction.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver (`pg`, `mysql2`, or the H2 jar for Java), so they are not executed by the notes checker. Every other block runs as-is.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| Standard DB API | **none** — each driver has its own API (`pg`, `mysql2`, `node:sqlite` in Node 22.5+) | **JDBC** (`java.sql`, `javax.sql`) built into the JDK |
| Switching databases | change the package *and* the calls | change the driver jar + URL, code stays |
| Driver | npm package | vendor jar on the classpath |
| Parameters | `$1` (pg) / `?` (mysql2) + values array | `?` + `ps.setInt(1, ...)` |
| Results | array of plain objects | `ResultSet` cursor, `while (rs.next())` |
| Errors | rejected promise, `err.code` | checked `SQLException`, `getSQLState()` |
| Cleanup | `finally { client.release() }` | try-with-resources |

## 1. One standard API vs one API per driver

**JavaScript**
```js
// no-run — needs `npm install pg mysql2` and running servers
import pg from "pg";
import mysql from "mysql2/promise";

// PostgreSQL: $1-style placeholders, result.rows
const pgClient = new pg.Client({ connectionString: process.env.PG_URL });
await pgClient.connect();
const r1 = await pgClient.query("SELECT name FROM employee WHERE salary >= $1", [70000]);
console.log(r1.rows);            // [ { name: 'Ravi' }, { name: 'Meena' } ]
await pgClient.end();

// MySQL: ?-style placeholders, [rows, fields] tuple — a different API for the same idea
const my = await mysql.createConnection(process.env.MYSQL_URL);
const [rows] = await my.execute("SELECT name FROM employee WHERE salary >= ?", [70000]);
console.log(rows);               // [ { name: 'Ravi' }, { name: 'Meena' } ]
await my.end();
```

**Java**
```java
import java.sql.*;

// The JDK ships the *interfaces*; drivers implement them.
System.out.println(Connection.class.isInterface());         // true
System.out.println(PreparedStatement.class.isInterface());  // true
System.out.println(ResultSet.class.isInterface());          // true
System.out.println(DriverManager.class.isInterface());      // false — a real class
// no vendor jar on the classpath → no implementation registered yet
System.out.println(DriverManager.getDrivers().hasMoreElements()); // false
```

**What changed:** Java code is written against one set of `java.sql` interfaces for every database; in Node each driver invents its own API, so moving from PostgreSQL to MySQL means rewriting the calls.

## 2. The standard workflow

**JavaScript**
```js
// no-run — needs `npm install pg` and a PostgreSQL server
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.PG_URL }); // 1. connect
await client.connect();
try {
  await client.query("CREATE TEMP TABLE employee (id INT PRIMARY KEY, name TEXT, salary NUMERIC(10,2))");
  for (const [id, name, salary] of [[1, "Asha", 65000], [2, "Ravi", 72000], [3, "Meena", 81000]]) {
    await client.query("INSERT INTO employee VALUES ($1, $2, $3)", [id, name, salary]); // 2–3. params
  }
  const { rows } = await client.query(
    "SELECT id, name, salary FROM employee WHERE salary >= $1 ORDER BY id", [70000]);  // 4. execute
  for (const r of rows) console.log(r.id, r.name, r.salary);                          // 5. read
  // 2 Ravi 72000.00
  // 3 Meena 81000.00
} finally {
  await client.end();                                                                   // 7. close
}
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.math.BigDecimal;
import java.sql.*;

public class Main {
    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {   // 1. connect
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE employee (id INT PRIMARY KEY, name VARCHAR(50), salary DECIMAL(10,2))");
            }
            try (PreparedStatement ps = conn.prepareStatement("INSERT INTO employee VALUES (?, ?, ?)")) { // 2. prepare
                Object[][] rows = { {1, "Asha", "65000"}, {2, "Ravi", "72000"}, {3, "Meena", "81000"} };
                for (Object[] r : rows) {
                    ps.setInt(1, (Integer) r[0]);                                              // 3. bind
                    ps.setString(2, (String) r[1]);
                    ps.setBigDecimal(3, new BigDecimal((String) r[2]));
                    ps.executeUpdate();
                }
            }
            try (PreparedStatement ps = conn.prepareStatement(
                    "SELECT id, name, salary FROM employee WHERE salary >= ? ORDER BY id")) {
                ps.setBigDecimal(1, new BigDecimal("70000"));
                try (ResultSet rs = ps.executeQuery()) {                                      // 4. execute
                    while (rs.next()) {                                                       // 5. read
                        System.out.println(rs.getInt("id") + " " + rs.getString("name") + " " + rs.getBigDecimal("salary"));
                    }
                }
            }
        } catch (SQLException e) {                                                             // 7. close: automatic
            System.out.println("DB error: " + e.getMessage());
        }
        // 2 Ravi 72000.00
        // 3 Meena 81000.00
    }
}
```

**What changed:** the steps are the same; Java makes each one an explicit object (`Connection` → `PreparedStatement` → `ResultSet`) and closes them all with try-with-resources instead of one `finally`.

## 3. Values go in parameters, never in the SQL text

**JavaScript**
```js
const userInput = "x' OR '1'='1";

// ❌ string building — the input becomes part of the SQL
const unsafe = `SELECT * FROM employee WHERE name = '${userInput}'`;
console.log(unsafe); // SELECT * FROM employee WHERE name = 'x' OR '1'='1'

// ✅ what you hand to pg: SQL text and values travel separately
const safe = { text: "SELECT * FROM employee WHERE name = $1", values: [userInput] };
console.log(safe.text);      // SELECT * FROM employee WHERE name = $1
console.log(safe.values[0]); // x' OR '1'='1   ← just a string to compare against
```

**Java**
```java
String userInput = "x' OR '1'='1";

// ❌ string building — the input becomes part of the SQL
String unsafe = "SELECT * FROM employee WHERE name = '" + userInput + "'";
System.out.println(unsafe); // SELECT * FROM employee WHERE name = 'x' OR '1'='1'

// ✅ PreparedStatement: fixed SQL with ?, value bound later with ps.setString(1, userInput)
String safe = "SELECT * FROM employee WHERE name = ?";
List<Object> params = List.of(userInput);
System.out.println(safe);           // SELECT * FROM employee WHERE name = ?
System.out.println(params.get(0));  // x' OR '1'='1
```

**What changed:** nothing about the rule — both languages send SQL and values separately; only the placeholder style (`$1` vs `?`) and the binding call differ.

## 4. Errors

**JavaScript**
```js
// Drivers reject the promise with an Error carrying the SQLSTATE in `code`
// (pg uses err.code = "23505" for a duplicate key). Simulated here:
async function insertDuplicate() {
  const err = new Error('duplicate key value violates unique constraint "employee_pkey"');
  err.code = "23505";
  throw err;
}

try {
  await insertDuplicate();
} catch (e) {
  console.log(e.code, e.message.slice(0, 19)); // 23505 duplicate key value
}
```

**Java**
```java
import java.sql.*;

// SQLException is checked: the compiler forces you to catch or declare it.
try {
    DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "");   // no H2 jar here
} catch (SQLException e) {
    System.out.println(e.getMessage());   // No suitable driver found for jdbc:h2:mem:demo
    System.out.println(e.getSQLState());  // 08001  (connection exception class)
}

SQLException dup = new SQLException("duplicate key", "23505", 1062);
System.out.println(dup.getSQLState() + " " + dup.getErrorCode()); // 23505 1062
```

**What changed:** both expose the standard SQLSTATE code, but Java wraps every DB failure in one checked type (`SQLException` with `getSQLState()` + vendor `getErrorCode()`), while JS drivers each attach their own properties to a plain `Error`.

## 5. Always close what you open

**JavaScript**
```js
const log = [];
const open = (name) => ({ close: () => log.push(`close ${name}`) });

async function run() {
  const conn = open("connection");
  try {
    const stmt = open("statement");
    try {
      throw new Error("query failed");
    } finally {
      stmt.close();
    }
  } finally {
    conn.close();
  }
}

try { await run(); } catch (e) { log.push(e.message); }
console.log(log.join(" → ")); // close statement → close connection → query failed
```

**Java**
```java
List<String> log = new ArrayList<>();
record Res(String name, List<String> log) implements AutoCloseable {
    public void close() { log.add("close " + name); }
}

try (Res conn = new Res("connection", log);
     Res stmt = new Res("statement", log)) {
    throw new IllegalStateException("query failed");
} catch (IllegalStateException e) {
    log.add(e.getMessage());
}
System.out.println(String.join(" → ", log)); // close statement → close connection → query failed
```

**What changed:** Java's `Connection`, `Statement` and `ResultSet` are all `AutoCloseable`, so try-with-resources closes them in reverse order even on errors; in JS you nest `finally` blocks (or use the driver's `release()`/`end()`) yourself.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Standard API | none (per-driver) | JDBC `java.sql` |
| Connect | `new pg.Client(...).connect()` | `DriverManager.getConnection(url, user, pass)` |
| Parameters | `$1` / `?` + values array | `?` + `setXxx(index, value)` |
| Read rows | `result.rows` array | `while (rs.next())` |
| Errors | `err.code` on a rejected promise | checked `SQLException`, `getSQLState()` |
| Cleanup | `finally` + `end()`/`release()` | try-with-resources |
