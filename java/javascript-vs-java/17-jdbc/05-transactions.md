# Transactions — JavaScript vs Java

> Companion to [05-transactions.md](../../geeksforgeeks-notes/17-jdbc/05-transactions.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

Blocks starting with `// no-run` need a real database driver, so the notes checker skips them. The runnable blocks use a plain map as a pretend database to show the all-or-nothing idea.

## At a glance

| | JavaScript (Node, `pg`) | Java (JDBC) |
|---|---|---|
| Default | each query commits on its own | auto-commit = `true` |
| Begin | `await client.query("BEGIN")` | `conn.setAutoCommit(false)` |
| Commit | `await client.query("COMMIT")` | `conn.commit()` |
| Undo | `await client.query("ROLLBACK")` | `conn.rollback()` |
| Savepoint | `SAVEPOINT sp` / `ROLLBACK TO SAVEPOINT sp` | `conn.setSavepoint("sp")` / `conn.rollback(sp)` |
| Isolation | `BEGIN ISOLATION LEVEL SERIALIZABLE` | `conn.setTransactionIsolation(...)` |
| Must use the same... | client (not `pool.query`) | `Connection` |

## 1. All or nothing with plain objects

**JavaScript**
```js
// A pretend database: a transaction works on a copy and only replaces the real data on commit.
let accounts = new Map([["Asha", 1000], ["Ravi", 500]]);

function transaction(work) {
  const draft = new Map(accounts);   // BEGIN
  try {
    work(draft);
    accounts = draft;                // COMMIT
    return "committed";
  } catch (e) {
    return "rolled back: " + e.message; // ROLLBACK = just drop the draft
  }
}

function transfer(db, from, to, amount) {
  db.set(to, db.get(to) + amount);                     // credit first
  if (db.get(from) < amount) throw new Error(`insufficient funds in ${from}`);
  db.set(from, db.get(from) - amount);                 // then debit
}

console.log(transaction((db) => transfer(db, "Asha", "Ravi", 300))); // committed
console.log([...accounts]);                                          // [ [ 'Asha', 700 ], [ 'Ravi', 800 ] ]
console.log(transaction((db) => transfer(db, "Ravi", "Asha", 5000))); // rolled back: insufficient funds in Ravi
console.log([...accounts]);                                          // [ [ 'Asha', 700 ], [ 'Ravi', 800 ] ]
```

**Java**
```java
Map<String, Integer> accounts = new LinkedHashMap<>(Map.of("Asha", 1000));
accounts.put("Ravi", 500);

String transaction(Consumer<Map<String, Integer>> work) {
    Map<String, Integer> draft = new LinkedHashMap<>(accounts);   // begin
    try {
        work.accept(draft);
        accounts = draft;                                         // commit
        return "committed";
    } catch (IllegalStateException e) {
        return "rolled back: " + e.getMessage();                  // rollback
    }
}

void transfer(Map<String, Integer> db, String from, String to, int amount) {
    db.merge(to, amount, Integer::sum);                           // credit first
    if (db.get(from) < amount) throw new IllegalStateException("insufficient funds in " + from);
    db.merge(from, -amount, Integer::sum);                        // then debit
}

System.out.println(transaction(db -> transfer(db, "Asha", "Ravi", 300)));  // committed
System.out.println(accounts);                                             // {Asha=700, Ravi=800}
System.out.println(transaction(db -> transfer(db, "Ravi", "Asha", 5000))); // rolled back: insufficient funds in Ravi
System.out.println(accounts);                                             // {Asha=700, Ravi=800}
```

**What changed:** the idea is identical: the half-done credit to Asha in the failed transfer is thrown away. A real database does this with locks and logs instead of copies, but your code only sees "commit" or "rollback".

## 2. The real driver pattern

**JavaScript**
```js
// no-run — needs `npm install pg` and a PostgreSQL server
import pg from "pg";
const pool = new pg.Pool({ connectionString: process.env.DB_URL });

async function transfer(from, to, amount) {
  const client = await pool.connect();          // one client for the whole transaction
  try {
    await client.query("BEGIN");
    await client.query("UPDATE account SET balance = balance + $1 WHERE id = $2", [amount, to]);
    const r = await client.query(
      "UPDATE account SET balance = balance - $1 WHERE id = $2 AND balance >= $1", [amount, from]);
    if (r.rowCount !== 1) throw new Error("insufficient funds in account " + from);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();                           // back to the pool
  }
}
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    static void transfer(Connection conn, int from, int to, int amount) throws SQLException {
        boolean old = conn.getAutoCommit();
        conn.setAutoCommit(false);                                   // begin
        try (PreparedStatement credit = conn.prepareStatement("UPDATE account SET balance = balance + ? WHERE id = ?");
             PreparedStatement debit = conn.prepareStatement(
                     "UPDATE account SET balance = balance - ? WHERE id = ? AND balance >= ?")) {
            credit.setInt(1, amount); credit.setInt(2, to);
            credit.executeUpdate();
            debit.setInt(1, amount); debit.setInt(2, from); debit.setInt(3, amount);
            if (debit.executeUpdate() != 1) throw new SQLException("insufficient funds in account " + from);
            conn.commit();
        } catch (SQLException e) {
            conn.rollback();
            throw e;
        } finally {
            conn.setAutoCommit(old);                                 // matters for pooled connections
        }
    }

    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:bank", "sa", "")) {
            try (Statement st = conn.createStatement()) {
                st.executeUpdate("CREATE TABLE account (id INT PRIMARY KEY, balance INT)");
                st.executeUpdate("INSERT INTO account VALUES (1, 1000), (2, 500)");
            }
            transfer(conn, 1, 2, 300);
            try {
                transfer(conn, 2, 1, 5000);
            } catch (SQLException e) {
                System.out.println(e.getMessage());                  // insufficient funds in account 2
            }
            try (Statement st = conn.createStatement();
                 ResultSet rs = st.executeQuery("SELECT balance FROM account ORDER BY id")) {
                while (rs.next()) System.out.print(rs.getInt(1) + " "); // 700 800
            }
            System.out.println();
        }
    }
}
```

**What changed:** Node sends `BEGIN` / `COMMIT` / `ROLLBACK` as ordinary SQL and must keep one pooled client for all of them (`pool.query()` may pick a different connection each time). JDBC uses methods on the `Connection` instead, and a transaction starts implicitly after `setAutoCommit(false)`; you restore auto-commit in `finally`.

## 3. A reusable "run in a transaction" helper

**JavaScript**
```js
// Same shape as Spring's @Transactional or knex's db.transaction(fn).
const log = [];
const fakeClient = { query: async (sql) => log.push(sql) };

async function withTransaction(client, work) {
  await client.query("BEGIN");
  try {
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  }
}

await withTransaction(fakeClient, async (c) => c.query("UPDATE ..."));
await withTransaction(fakeClient, async () => { throw new Error("boom"); }).catch((e) => log.push("caught " + e.message));
console.log(log); // [ 'BEGIN', 'UPDATE ...', 'COMMIT', 'BEGIN', 'ROLLBACK', 'caught boom' ]
```

**Java**
```java
// The same helper written against a tiny interface, so it runs without a database.
interface Tx { void begin(); void commit(); void rollback(); }

List<String> log = new ArrayList<>();
Tx fake = new Tx() {
    public void begin()    { log.add("BEGIN"); }
    public void commit()   { log.add("COMMIT"); }
    public void rollback() { log.add("ROLLBACK"); }
};

<T> T withTransaction(Tx tx, Supplier<T> work) {
    tx.begin();
    try {
        T result = work.get();
        tx.commit();
        return result;
    } catch (RuntimeException e) {
        tx.rollback();
        throw e;
    }
}

withTransaction(fake, () -> log.add("UPDATE ..."));
try {
    withTransaction(fake, () -> { throw new IllegalStateException("boom"); });
} catch (IllegalStateException e) {
    log.add("caught " + e.getMessage());
}
System.out.println(log); // [BEGIN, UPDATE ..., COMMIT, BEGIN, ROLLBACK, caught boom]
```

**What changed:** the helper is the same; Java needs a generic method `<T>` and a functional interface (`Supplier<T>`), and with real JDBC the checked `SQLException` means you either declare it on your own interface or wrap it.

## 4. Savepoints: undo only part of a transaction

**JavaScript**
```js
// Savepoints as a stack of snapshots.
let data = { Asha: 700 };
const savepoints = [];

const begin = () => ({ ...data });
let tx = begin();
tx.Asha += 50;                          // bonus
savepoints.push({ ...tx });             // SAVEPOINT before_fee
tx.Asha -= 999;                         // wrong fee
tx = savepoints.pop();                  // ROLLBACK TO SAVEPOINT before_fee
data = tx;                              // COMMIT
console.log(data);                      // { Asha: 750 }
```

**Java**
```java
// no-run — needs a driver jar, e.g. java -cp h2-2.3.232.jar Main.java
import java.sql.*;

public class Main {
    public static void main(String[] args) throws SQLException {
        try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:sp", "sa", "");
             Statement st = conn.createStatement()) {
            st.executeUpdate("CREATE TABLE account (owner VARCHAR(10) PRIMARY KEY, balance INT)");
            st.executeUpdate("INSERT INTO account VALUES ('Asha', 700)");

            conn.setAutoCommit(false);
            st.executeUpdate("UPDATE account SET balance = balance + 50");     // bonus
            Savepoint beforeFee = conn.setSavepoint("before_fee");
            st.executeUpdate("UPDATE account SET balance = balance - 999");    // wrong fee
            conn.rollback(beforeFee);                                          // undo only the fee
            conn.commit();
            conn.setAutoCommit(true);

            try (ResultSet rs = st.executeQuery("SELECT balance FROM account")) {
                rs.next();
                System.out.println(rs.getInt(1));                              // 750
            }
        }
    }
}
```

**What changed:** in Node you write `SAVEPOINT before_fee` and `ROLLBACK TO SAVEPOINT before_fee` as SQL; JDBC gives you a `Savepoint` object to pass back to `rollback(sp)`.

## 5. Isolation levels

**JavaScript**
```js
// Node drivers have no constants for this; you write it into the SQL.
const LEVELS = ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"];
const beginWith = (level) => {
  if (!LEVELS.includes(level)) throw new Error("unknown level " + level);
  return `BEGIN ISOLATION LEVEL ${level}`;
};
console.log(beginWith("SERIALIZABLE")); // BEGIN ISOLATION LEVEL SERIALIZABLE
```

**Java**
```java
import java.sql.Connection;

// JDBC has int constants on Connection, passed to conn.setTransactionIsolation(level).
System.out.println(Connection.TRANSACTION_READ_UNCOMMITTED); // 1
System.out.println(Connection.TRANSACTION_READ_COMMITTED);   // 2
System.out.println(Connection.TRANSACTION_REPEATABLE_READ);  // 4
System.out.println(Connection.TRANSACTION_SERIALIZABLE);     // 8
// conn.setTransactionIsolation(Connection.TRANSACTION_SERIALIZABLE); — set before the transaction starts
```

**What changed:** the four levels and what they prevent are defined by SQL, not by the language. Java just wraps them in constants on `Connection`; in Node you put the level in the `BEGIN` (PostgreSQL) or `SET TRANSACTION ISOLATION LEVEL ...` (MySQL) statement.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Start | `BEGIN` | `setAutoCommit(false)` |
| Save | `COMMIT` | `commit()` |
| Undo | `ROLLBACK` in `catch` | `rollback()` in `catch` |
| Clean up | `client.release()` | restore auto-commit, close connection |
| Partial undo | `SAVEPOINT` SQL | `Savepoint` object |
| Isolation | SQL text in `BEGIN` | `Connection.TRANSACTION_*` constants |
| Helper | `withTransaction(client, fn)` | same idea, or Spring `@Transactional` |
