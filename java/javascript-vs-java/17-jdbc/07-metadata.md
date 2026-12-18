# Metadata — JavaScript vs Java

> Companion to [07-metadata.md](../../geeksforgeeks-notes/17-jdbc/07-metadata.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver, so the notes checker skips them. The runnable Java block in point 3 uses `CachedRowSet` (from `javax.sql.rowset`, part of the JDK), an in-memory `ResultSet` that carries real `ResultSetMetaData`.

## At a glance

| | JavaScript (Node, `pg` / `mysql2`) | Java (JDBC) |
|---|---|---|
| DB product / version | `SELECT version()` | `conn.getMetaData().getDatabaseProductName()` / `...Version()` |
| Driver info | the npm package version | `md.getDriverName()`, `md.getDriverVersion()` |
| List tables / columns | query `information_schema` yourself | `md.getTables(...)`, `md.getColumns(...)` |
| Keys | `information_schema` / `pg_catalog` queries | `md.getPrimaryKeys(...)`, `md.getImportedKeys(...)` |
| Columns of a result | `result.fields` | `rs.getMetaData()` (`ResultSetMetaData`) |
| Column type | driver-specific id (pg: type OID) | `java.sql.Types` int / `JDBCType` enum |
| Feature checks | — | `md.supportsTransactions()`, `supportsBatchUpdates()`, ... |

## 1. Which database and driver am I talking to?

**JavaScript**
```js
// No standard API: you ask the server with SQL and parse the answer.
// e.g. PostgreSQL's  SELECT version()  returns one string like this:
const reply = "PostgreSQL 16.4 on x86_64-pc-linux-gnu, compiled by gcc, 64-bit";

const [, product, version] = reply.match(/^(\S+) (\S+)/);
console.log(product, version);                        // PostgreSQL 16.4
console.log(Number(version.split(".")[0]) >= 15);      // true
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            DatabaseMetaData md = conn.getMetaData();
            System.out.println(md.getDatabaseProductName());                 // H2
            System.out.println(md.getDatabaseMajorVersion() >= 2);          // true
            System.out.println(md.getDriverName());                         // H2 JDBC Driver
            System.out.println("JDBC " + md.getJDBCMajorVersion() + "." + md.getJDBCMinorVersion()); // JDBC 4.3
            System.out.println(md.getURL() + " as " + md.getUserName());     // jdbc:h2:mem:demo as SA
            System.out.println(md.supportsTransactions() + " " + md.supportsBatchUpdates()); // true true
        }
    }
}
```

**What changed:** JDBC standardises this as one `DatabaseMetaData` object with hundreds of methods (product, driver, JDBC version, and "does this database support X?" checks). In Node each driver exposes a little, and the portable way is a SQL query to the server.

## 2. Listing tables and columns

**JavaScript**
```js
// no-run — needs `npm install pg` and a PostgreSQL server
import pg from "pg";
const client = new pg.Client({ connectionString: process.env.DB_URL });
await client.connect();
const { rows } = await client.query(
  `SELECT table_name, column_name, data_type, is_nullable
     FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position`);
console.log(rows);
await client.end();
```

```js
// Turning those information_schema rows into a schema map (sample rows, no DB needed):
const rows = [
  { table_name: "author", column_name: "id", data_type: "integer", is_nullable: "NO" },
  { table_name: "author", column_name: "name", data_type: "character varying", is_nullable: "NO" },
  { table_name: "book", column_name: "id", data_type: "integer", is_nullable: "NO" },
  { table_name: "book", column_name: "title", data_type: "character varying", is_nullable: "NO" },
  { table_name: "book", column_name: "price", data_type: "numeric", is_nullable: "YES" },
];
const schema = Object.groupBy(rows, (r) => r.table_name);
for (const [table, cols] of Object.entries(schema)) {
  console.log(table + ": " + cols.map((c) => c.column_name + (c.is_nullable === "YES" ? "?" : "")).join(", "));
}
// author: id, name
// book: id, title, price?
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
                st.executeUpdate("CREATE TABLE author (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL)");
                st.executeUpdate("CREATE TABLE book (id INT PRIMARY KEY, title VARCHAR(100) NOT NULL, "
                        + "price DECIMAL(8,2), author_id INT REFERENCES author(id))");
            }
            DatabaseMetaData md = conn.getMetaData();

            // H2 stores unquoted names in UPPERCASE, so ask for "BOOK", not "book".
            System.out.println(md.storesUpperCaseIdentifiers());                 // true
            List<String> tables = new ArrayList<>();
            try (ResultSet rs = md.getTables(null, "PUBLIC", "%", new String[]{"TABLE"})) {
                while (rs.next()) tables.add(rs.getString("TABLE_NAME"));
            }
            System.out.println(tables);                                          // [AUTHOR, BOOK]

            List<String> cols = new ArrayList<>();
            try (ResultSet rs = md.getColumns(null, "PUBLIC", "BOOK", "%")) {
                while (rs.next()) cols.add(rs.getString("COLUMN_NAME") + ("YES".equals(rs.getString("IS_NULLABLE")) ? "?" : ""));
            }
            System.out.println(cols);                                            // [ID, TITLE, PRICE?, AUTHOR_ID?]

            try (ResultSet rs = md.getImportedKeys(null, "PUBLIC", "BOOK")) {   // foreign keys
                while (rs.next()) System.out.println(rs.getString("FKCOLUMN_NAME") + " -> "
                        + rs.getString("PKTABLE_NAME") + "." + rs.getString("PKCOLUMN_NAME")); // AUTHOR_ID -> AUTHOR.ID
            }
        }
    }
}
```

**What changed:** in Node you write the catalog query yourself, and it differs per database. JDBC's `getTables` / `getColumns` / `getPrimaryKeys` / `getImportedKeys` work the same on every driver and return their answers as a `ResultSet` with fixed column names (`TABLE_NAME`, `COLUMN_NAME`, `IS_NULLABLE`...). The catch is identifier case: H2 and Oracle store names in uppercase, PostgreSQL in lowercase.

## 3. Columns of a query result

**JavaScript**
```js
// pg puts column info on result.fields (name + a numeric type id); here's a sample of that shape.
const result = {
  fields: [{ name: "title", dataTypeID: 1043 }, { name: "discounted", dataTypeID: 1700 }],
  rows: [{ title: "Rain Song", discounted: "270.00" }, { title: "Hill Road", discounted: "405.00" }],
};

// Generic table printer: works for any query because it reads the column list from the result.
const names = result.fields.map((f) => f.name);
console.log(names.join(" | "));                                       // title | discounted
for (const row of result.rows) console.log(names.map((n) => row[n]).join(" | "));
// Rain Song | 270.00
// Hill Road | 405.00
```

**Java**
```java
import java.sql.*;
import javax.sql.rowset.*;

// Build an in-memory result with two columns (a real query would give you this from rs.getMetaData()).
RowSetMetaDataImpl md = new RowSetMetaDataImpl();
md.setColumnCount(2);
md.setColumnLabel(1, "title");      md.setColumnName(1, "title");
md.setColumnType(1, Types.VARCHAR); md.setColumnTypeName(1, "VARCHAR");
md.setColumnLabel(2, "discounted"); md.setColumnName(2, "discounted");
md.setColumnType(2, Types.DECIMAL); md.setColumnTypeName(2, "DECIMAL");
md.setNullable(2, ResultSetMetaData.columnNullable);
CachedRowSet rs = RowSetProvider.newFactory().createCachedRowSet();
rs.setMetaData(md);
for (String[] r : new String[][]{{"Rain Song", "270.00"}, {"Hill Road", "405.00"}}) {
    rs.moveToInsertRow();
    rs.updateString(1, r[0]);
    rs.updateBigDecimal(2, new java.math.BigDecimal(r[1]));
    rs.insertRow();
}
rs.moveToCurrentRow();
rs.beforeFirst();

// Generic table printer: only uses ResultSetMetaData, so it works for any query.
void printTable(ResultSet rs) throws SQLException {
    ResultSetMetaData m = rs.getMetaData();
    List<String> header = new ArrayList<>();
    for (int i = 1; i <= m.getColumnCount(); i++) header.add(m.getColumnLabel(i));
    System.out.println(String.join(" | ", header));
    while (rs.next()) {
        List<String> cells = new ArrayList<>();
        for (int i = 1; i <= m.getColumnCount(); i++) cells.add(String.valueOf(rs.getObject(i)));
        System.out.println(String.join(" | ", cells));
    }
}
printTable(rs);
// title | discounted
// Rain Song | 270.00
// Hill Road | 405.00

ResultSetMetaData m = rs.getMetaData();
System.out.println(m.getColumnCount());                                         // 2
System.out.println(m.getColumnTypeName(2) + " nullable=" + (m.isNullable(2) == ResultSetMetaData.columnNullable)); // DECIMAL nullable=true
```

**What changed:** both let you write code that doesn't know the columns in advance. Node gives a `fields` array; JDBC gives a `ResultSetMetaData` with 1-based `getColumnCount()`, `getColumnLabel(i)` (the `AS` alias; `getColumnName(i)` may give the underlying column), `getColumnTypeName(i)`, `isNullable(i)` and more. JDBC also has `ParameterMetaData` (`ps.getParameterMetaData().getParameterCount()`) for the `?` slots; Node drivers have no such thing.

## 4. Type codes

**JavaScript**
```js
// pg reports PostgreSQL's own type ids (OIDs); you need a lookup table to name them.
const PG_TYPES = { 16: "bool", 23: "int4", 25: "text", 1043: "varchar", 1082: "date", 1700: "numeric" };
const fields = [{ name: "title", dataTypeID: 1043 }, { name: "discounted", dataTypeID: 1700 }];
console.log(fields.map((f) => `${f.name}:${PG_TYPES[f.dataTypeID]}`)); // [ 'title:varchar', 'discounted:numeric' ]
```

**Java**
```java
import java.sql.*;

// JDBC maps every database's types onto one portable list: java.sql.Types (ints) / JDBCType (enum).
System.out.println(Types.INTEGER + " " + Types.VARCHAR + " " + Types.DECIMAL); // 4 12 3
System.out.println(JDBCType.valueOf(Types.VARCHAR));                          // VARCHAR
System.out.println(JDBCType.DATE.getVendorTypeNumber());                      // 91
try {
    JDBCType.valueOf(1700);                                                   // a pg OID is not a JDBC code
} catch (IllegalArgumentException e) {
    System.out.println("not a java.sql.Types code");                          // not a java.sql.Types code
}
```

**What changed:** the Node number is whatever the database uses internally, so it differs between PostgreSQL and MySQL. JDBC drivers translate to the shared `java.sql.Types` codes, so `getColumnType(i) == Types.VARCHAR` means the same on every database; `getColumnTypeName(i)` still gives the database's own name.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| DB info | `SELECT version()` | `DatabaseMetaData` product / driver / JDBC version |
| Feature checks | try it, or know your DB | `supportsXxx()` methods |
| Tables / columns | `information_schema` query | `getTables`, `getColumns` (watch identifier case) |
| Keys | catalog query | `getPrimaryKeys`, `getImportedKeys` |
| Result columns | `result.fields` | `ResultSetMetaData` (1-based) |
| `?` parameters | — | `ParameterMetaData` |
| Type ids | database-specific (pg OIDs) | portable `java.sql.Types` / `JDBCType` |
