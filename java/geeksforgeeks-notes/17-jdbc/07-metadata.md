# Metadata in JDBC in Java

**Source:** https://www.geeksforgeeks.org/java/how-to-extract-database-metadata-using-jdbc/
**Date studied:** 2026-12-08

## Key points
- **Metadata** = data about the data: which DB and driver you're on, what tables/columns exist, which features are supported.
- **`DatabaseMetaData`** (from `conn.getMetaData()`) describes the **database + driver**:

| Method | Returns |
|---|---|
| `getDatabaseProductName()` / `getDatabaseProductVersion()` | e.g. `MySQL` / `8.4.0` |
| `getDriverName()` / `getDriverVersion()` | driver info |
| `getURL()` / `getUserName()` | connection URL and current user |
| `getConnection()` | the `Connection` this metadata came from (printing it shows only an object string, not useful details as the article implies) |
| `getTimeDateFunctions()` | comma-separated list of supported date/time functions (the article's text calls it `getDateTimeFunctions`, which doesn't exist) |
| `getStringFunctions()`, `getNumericFunctions()`, `getSQLKeywords()` | more capability lists (my addition) |
| `supportsTransactions()`, `supportsBatchUpdates()`, `supportsResultSetType(t)`, `getDefaultTransactionIsolation()` | feature checks (my addition) |
| `getTables(catalog, schemaPattern, tablePattern, types)` | `ResultSet` of tables (`TABLE_NAME`, `TABLE_TYPE`, ...) (my addition) |
| `getColumns(...)`, `getPrimaryKeys(...)`, `getImportedKeys(...)` (foreign keys), `getIndexInfo(...)` | schema structure (my addition) |
| `getJDBCMajorVersion()` / `getJDBCMinorVersion()` | JDBC spec version the driver implements |

- The `get*` schema methods return a **`ResultSet`** with documented column names (`TABLE_NAME`, `COLUMN_NAME`, `TYPE_NAME`, `COLUMN_SIZE`, `IS_NULLABLE`, `PK_NAME`, ...). Patterns use SQL `LIKE` wildcards (`%`, `_`); `null` means "don't filter".
- Identifier case matters: H2 and Oracle store unquoted names **UPPERCASE**, PostgreSQL **lowercase**, MySQL depends on OS. Check `storesUpperCaseIdentifiers()` (my addition).
- **`ResultSetMetaData`** (from `rs.getMetaData()` or `ps.getMetaData()`, my addition) describes the **columns of one result**: `getColumnCount()`, `getColumnLabel(i)`, `getColumnTypeName(i)`, `getColumnType(i)` (a `java.sql.Types` int), `getPrecision`, `getScale`, `isNullable`, `isAutoIncrement`. Great for generic code: CSV export, table printers.
- **`ParameterMetaData`** (from `ps.getParameterMetaData()`, my addition): number and types of `?` parameters.
- Uses: DB admin/migration tools, ORMs, generic report/export code, checking driver features before using them.
- The article loads the driver with `Class.forName` and closes the connection inside `try` without try-with-resources; both are outdated.

## Example
```java
// Run with H2 on the classpath:   java -cp h2-2.3.232.jar Main.java
//
// Expected output with H2 2.3.232 (versions/lists vary by driver):
// product: H2 2.3.232 (2024-08-11)
// driver: H2 JDBC Driver 2.3.232 (2024-08-11), JDBC 4.3
// url: jdbc:h2:mem:demo, user: SA
// transactions: true, batch: true, scroll-insensitive: true
// date/time functions start with: CURRENT_DATE,CURRENT_TIME,CURR...
// tables: [AUTHOR, BOOK]
// BOOK columns:
//   ID INTEGER(32) nullable=NO
//   TITLE CHARACTER VARYING(100) nullable=NO
//   PRICE DECIMAL(8) nullable=YES
//   AUTHOR_ID INTEGER(32) nullable=YES
// BOOK primary key: ID
// BOOK.AUTHOR_ID -> AUTHOR.ID
// result columns: 2
//   TITLE : CHARACTER VARYING
//   DISCOUNTED : NUMERIC
// parameters in query: 1
import java.sql.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE author (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL)");
                st.executeUpdate("""
                        CREATE TABLE book (
                            id INT PRIMARY KEY,
                            title VARCHAR(100) NOT NULL,
                            price DECIMAL(8,2),
                            author_id INT REFERENCES author(id))""");
            }

            // 1. DatabaseMetaData: product, driver, features
            DatabaseMetaData md = conn.getMetaData();
            System.out.println("product: " + md.getDatabaseProductName() + " " + md.getDatabaseProductVersion());
            System.out.println("driver: " + md.getDriverName() + " " + md.getDriverVersion()
                    + ", JDBC " + md.getJDBCMajorVersion() + "." + md.getJDBCMinorVersion());
            System.out.println("url: " + md.getURL() + ", user: " + md.getUserName());
            System.out.println("transactions: " + md.supportsTransactions()
                    + ", batch: " + md.supportsBatchUpdates()
                    + ", scroll-insensitive: " + md.supportsResultSetType(ResultSet.TYPE_SCROLL_INSENSITIVE));
            String fns = md.getTimeDateFunctions();
            System.out.println("date/time functions start with: " + fns.substring(0, Math.min(30, fns.length())) + "...");

            // 2. list user tables (H2 stores unquoted names in UPPERCASE, schema PUBLIC)
            List<String> tables = new ArrayList<>();
            try (ResultSet rs = md.getTables(null, "PUBLIC", "%", new String[]{"TABLE"})) {
                while (rs.next()) tables.add(rs.getString("TABLE_NAME"));
            }
            System.out.println("tables: " + tables);

            // 3. columns, primary key, foreign keys of BOOK
            System.out.println("BOOK columns:");
            try (ResultSet rs = md.getColumns(null, "PUBLIC", "BOOK", "%")) {
                while (rs.next()) {
                    System.out.printf("  %s %s(%d) nullable=%s%n",
                            rs.getString("COLUMN_NAME"), rs.getString("TYPE_NAME"),
                            rs.getInt("COLUMN_SIZE"), rs.getString("IS_NULLABLE"));
                }
            }
            try (ResultSet rs = md.getPrimaryKeys(null, "PUBLIC", "BOOK")) {
                while (rs.next()) System.out.println("BOOK primary key: " + rs.getString("COLUMN_NAME"));
            }
            try (ResultSet rs = md.getImportedKeys(null, "PUBLIC", "BOOK")) {
                while (rs.next()) {
                    System.out.println("BOOK." + rs.getString("FKCOLUMN_NAME") + " -> "
                            + rs.getString("PKTABLE_NAME") + "." + rs.getString("PKCOLUMN_NAME"));
                }
            }

            // 4. ResultSetMetaData + ParameterMetaData for a query
            try (PreparedStatement ps = conn.prepareStatement(
                    "SELECT title, price * 0.9 AS discounted FROM book WHERE price > ?")) {
                ps.setBigDecimal(1, java.math.BigDecimal.TEN);
                try (ResultSet rs = ps.executeQuery()) {
                    ResultSetMetaData rmd = rs.getMetaData();
                    System.out.println("result columns: " + rmd.getColumnCount());
                    for (int i = 1; i <= rmd.getColumnCount(); i++) {
                        System.out.println("  " + rmd.getColumnLabel(i) + " : " + rmd.getColumnTypeName(i));
                    }
                }
                System.out.println("parameters in query: " + ps.getParameterMetaData().getParameterCount());
            }
        } catch (SQLException e) {
            System.out.println("DB error: " + e.getMessage());
        }
    }
}
```

## Common mistakes / gotchas
- Passing lowercase table names to `getTables`/`getColumns` on H2/Oracle (or uppercase on PostgreSQL) and getting nothing back.
- Forgetting to close the `ResultSet`s returned by metadata methods.
- Using `getColumnName(i)` when you wanted the alias; use `getColumnLabel(i)` for `AS` names.
- Assuming every driver implements every metadata method; some return empty results or throw `SQLFeatureNotSupportedException`.
- Calling metadata methods in hot paths; they can be slow (they query system tables). Cache results.
- The MySQL catalog vs schema confusion: MySQL treats a database as a **catalog**, so pass it as the first argument, not the schema.

## My doubts / to revisit
- [ ] How schema-migration tools (Flyway/Liquibase) use `DatabaseMetaData`
- [ ] `INFORMATION_SCHEMA` queries vs `DatabaseMetaData`: which is more portable?
- [ ] `getColumnType` int codes vs `JDBCType` enum (Java 8)
