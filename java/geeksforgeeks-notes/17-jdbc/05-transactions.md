# Transactions in JDBC in Java

**Source:** https://www.geeksforgeeks.org/java/transactions-in-jdbc/
**Date studied:** 2026-12-08

## Key points
- A **transaction** groups several SQL statements into **one all-or-nothing unit**: either every change is saved (`commit`) or none is (`rollback`). Classic case: a money transfer (debit one account + credit another).
- **ACID**:

| Letter | Property | Meaning |
|---|---|---|
| A | Atomicity | all statements succeed, or all are undone |
| C | Consistency | constraints hold before and after |
| I | Isolation | concurrent transactions don't see each other's half-done work |
| D | Durability | once committed, it survives crashes |

- JDBC default is **auto-commit = true**: every statement is its own transaction and commits immediately.
- Manual control:
  1. `conn.setAutoCommit(false)` → a transaction starts implicitly with the next statement
  2. run the statements
  3. `conn.commit()` on success, `conn.rollback()` in the `catch`
  4. restore `setAutoCommit(true)` (important for **pooled** connections, my addition)
- A JDBC transaction covers **one connection / one database**. Spanning several DBs or a DB + message queue needs **distributed (XA/JTA)** transactions, or patterns like outbox/sagas.
- **Savepoints** (my addition): `Savepoint sp = conn.setSavepoint("name")`, later `conn.rollback(sp)` undoes only the work after it; `releaseSavepoint(sp)`.
- **Isolation levels** (my addition), set with `conn.setTransactionIsolation(...)`:

| Level | Dirty read | Non-repeatable read | Phantom read |
|---|---|---|---|
| `TRANSACTION_READ_UNCOMMITTED` | possible | possible | possible |
| `TRANSACTION_READ_COMMITTED` (PostgreSQL/Oracle/SQL Server/H2 default) | no | possible | possible |
| `TRANSACTION_REPEATABLE_READ` (MySQL InnoDB default) | no | no | possible* |
| `TRANSACTION_SERIALIZABLE` | no | no | no |

  *InnoDB mostly prevents phantoms too with next-key locks.
- Behaviour when you **close** a connection with an open transaction is driver-specific (some commit, most roll back). Always end it explicitly (my addition).
- The article's sample closes statements only on the success path and never restores auto-commit; try-with-resources + a `finally`/restore is the robust version.
- Frameworks (Spring `@Transactional`) do exactly this begin/commit/rollback dance for you.

## Example
```java
// Run with H2 on the classpath:   java -cp h2-2.3.232.jar Main.java
// Same code works on MySQL/PostgreSQL (change the URL, use DECIMAL columns).
//
// Expected output with H2:
// start           -> Asha=1000.00, Ravi=500.00
// transfer 300 OK -> Asha=700.00, Ravi=800.00
// transfer failed: Insufficient funds in account 2 -> rolled back
// after rollback  -> Asha=700.00, Ravi=800.00
// savepoint: bonus kept, fee undone -> Asha=750.00, Ravi=800.00
// autoCommit restored: true
import java.math.BigDecimal;
import java.sql.*;

public class Main {
    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:demo", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE account (id INT PRIMARY KEY, owner VARCHAR(20), balance DECIMAL(10,2))");
                st.executeUpdate("INSERT INTO account VALUES (1, 'Asha', 1000.00), (2, 'Ravi', 500.00)");
            }
            print(conn, "start          ");

            transfer(conn, 1, 2, new BigDecimal("300"));
            print(conn, "transfer 300 OK");

            transfer(conn, 2, 1, new BigDecimal("5000"));   // fails half-way, must roll back
            print(conn, "after rollback ");

            // savepoint: keep the first change, undo the second
            conn.setAutoCommit(false);
            try {
                update(conn, 1, new BigDecimal("50"));        // bonus
                Savepoint beforeFee = conn.setSavepoint("beforeFee");
                update(conn, 1, new BigDecimal("-999"));      // wrong fee
                conn.rollback(beforeFee);                     // undo only the fee
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(true);
            }
            print(conn, "savepoint: bonus kept, fee undone");
            System.out.println("autoCommit restored: " + conn.getAutoCommit());
        } catch (SQLException e) {
            System.out.println("DB error: " + e.getMessage());
        }
    }

    static void transfer(Connection conn, int from, int to, BigDecimal amount) throws SQLException {
        boolean oldAutoCommit = conn.getAutoCommit();
        conn.setAutoCommit(false);                            // 1. begin
        try {
            update(conn, to, amount);                         // 2a. credit first (to show the rollback)
            try (PreparedStatement ps = conn.prepareStatement(
                    "UPDATE account SET balance = balance - ? WHERE id = ? AND balance >= ?")) {
                ps.setBigDecimal(1, amount);
                ps.setInt(2, from);
                ps.setBigDecimal(3, amount);
                if (ps.executeUpdate() != 1) {                // 2b. debit, guarded
                    throw new SQLException("Insufficient funds in account " + from);
                }
            }
            conn.commit();                                    // 3. all good
        } catch (SQLException e) {
            conn.rollback();                                  // 3'. undo the credit too
            System.out.println("transfer failed: " + e.getMessage() + " -> rolled back");
        } finally {
            conn.setAutoCommit(oldAutoCommit);                // 4. restore
        }
    }

    static void update(Connection conn, int id, BigDecimal delta) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement("UPDATE account SET balance = balance + ? WHERE id = ?")) {
            ps.setBigDecimal(1, delta);
            ps.setInt(2, id);
            ps.executeUpdate();
        }
    }

    static void print(Connection conn, String label) throws SQLException {
        StringBuilder sb = new StringBuilder(label).append(" -> ");
        try (PreparedStatement ps = conn.prepareStatement("SELECT owner, balance FROM account ORDER BY id");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) sb.append(rs.getString(1)).append('=').append(rs.getBigDecimal(2)).append(", ");
        }
        System.out.println(sb.substring(0, sb.length() - 2));
    }
}
```

## Common mistakes / gotchas
- Forgetting `setAutoCommit(false)`: each statement commits on its own and `rollback()` has nothing to undo.
- Catching the exception but not calling `rollback()`: the connection keeps locks and half-done changes.
- Not restoring auto-commit on a pooled connection: the next borrower unexpectedly runs inside a transaction (HikariCP resets it, but don't rely on every pool).
- Calling `commit()`/`rollback()` while auto-commit is on → `SQLException` on many drivers.
- Long transactions (user think time, remote calls inside) hold locks and cause timeouts/deadlocks.
- MySQL **MyISAM** tables ignore transactions entirely; use InnoDB.
- DDL (`CREATE`/`ALTER`) causes an implicit commit in MySQL and Oracle, so it can't be rolled back there.

## My doubts / to revisit
- [ ] Deadlock detection and retry strategies (SQLState `40001`)
- [ ] Optimistic locking with a `version` column vs `SELECT ... FOR UPDATE`
- [ ] How Spring's `@Transactional` propagation maps to savepoints (`NESTED`)
