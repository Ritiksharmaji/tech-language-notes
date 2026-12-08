# FilePermission Class in Java

**Source:** https://www.geeksforgeeks.org/java/java-io-filepermission-class-java/
**Date studied:** 2026-12-08

## Key points
- `java.io.FilePermission` is a **permission object**: a path + a set of actions (read/write/...) used by Java's old **security policy** system to decide what code may touch which files.
- ⚠️ It does **not** read or change the real OS permissions of a file. Creating one does nothing to the disk.
- **Legacy status** (important, my addition with dates):
  - It only had an effect when a **`SecurityManager`** was installed (applets, sandboxed code).
  - **Java 17**: `SecurityManager` is **deprecated for removal** (JEP 411); enabling it prints a warning.
  - **Java 24**: the Security Manager is **permanently disabled** (JEP 486), so `FilePermission` checks are never enforced.
  - The article says `FilePermission` itself is deprecated for removal since Java 25; on Java 17 the class is not yet marked deprecated, so it compiles without warnings.
  - Learn it to read old code/policy files; don't build new security on it.
- Declaration: `public final class FilePermission extends java.security.Permission implements Serializable`.
- Constructor: `FilePermission(String path, String actions)`, actions as a comma-separated string, any order, case-insensitive.
- Actions: `read`, `write`, `execute`, `delete`, `readlink` (read a symlink's target).
- Path patterns:

| Pattern | Matches |
|---|---|
| `/data/a.txt` | exactly that file |
| `/data/*` | all files/dirs **directly** inside `/data` |
| `/data/-` | everything under `/data`, **recursively** |
| `*` / `-` | current directory / current directory recursively |
| `<<ALL FILES>>` | any file anywhere |

- Methods:

| Method | Meaning |
|---|---|
| `getActions()` | actions in **canonical** order: `read,write,execute,delete,readlink` |
| `implies(Permission p)` | does this permission **cover** `p` (path matches AND all actions included) |
| `equals(Object)` / `hashCode()` | same path and same action set (order ignored) |
| `newPermissionCollection()` | a container; its `implies` can combine actions from several permissions |

- **Modern way to work with real file permissions** (my addition):
  - check: `Files.isReadable(p)`, `Files.isWritable(p)`, `Files.isExecutable(p)`
  - POSIX (Linux/macOS): `Files.getPosixFilePermissions(p)`, `Files.setPosixFilePermissions(p, PosixFilePermissions.fromString("rw-------"))`
  - old `File` API: `setReadable`, `setWritable`, `setExecutable`
  - Real isolation today = OS users/permissions, containers, separate processes.

## Example
```java
import java.io.FilePermission;
import java.nio.file.*;
import java.nio.file.attribute.PosixFilePermissions;
import java.security.PermissionCollection;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. construct permission objects (nothing happens on disk)
        FilePermission readWrite = new FilePermission("/data/report.txt", "WRITE, read");
        System.out.println("actions: " + readWrite.getActions());       // actions: read,write

        FilePermission all = new FilePermission("/data/x", "delete,readlink,execute,write,read");
        System.out.println("canonical: " + all.getActions());           // canonical: read,write,execute,delete,readlink

        // 2. equals ignores action order
        FilePermission a = new FilePermission("/data/report.txt", "read,write");
        FilePermission b = new FilePermission("/data/report.txt", "write,read");
        System.out.println("equal: " + a.equals(b) + ", same hash: " + (a.hashCode() == b.hashCode())); // equal: true, same hash: true

        // 3. implies(): path pattern AND actions must both cover the other one
        FilePermission dirStar = new FilePermission("/data/*", "read");
        FilePermission dirDash = new FilePermission("/data/-", "read,write");
        FilePermission direct = new FilePermission("/data/a.txt", "read");
        FilePermission nested = new FilePermission("/data/2026/b.txt", "read");
        FilePermission nestedW = new FilePermission("/data/2026/b.txt", "write");

        System.out.println("/data/* covers direct file: " + dirStar.implies(direct)); // /data/* covers direct file: true
        System.out.println("/data/* covers nested file: " + dirStar.implies(nested)); // /data/* covers nested file: false
        System.out.println("/data/- covers nested file: " + dirDash.implies(nested)); // /data/- covers nested file: true
        System.out.println("read-only covers write: " + direct.implies(
                new FilePermission("/data/a.txt", "write")));                         // read-only covers write: false

        FilePermission everything = new FilePermission("<<ALL FILES>>", "read");
        System.out.println("ALL FILES covers /etc/hosts: "
                + everything.implies(new FilePermission("/etc/hosts", "read")));      // ALL FILES covers /etc/hosts: true

        // 4. a PermissionCollection combines actions from several entries
        PermissionCollection pc = dirStar.newPermissionCollection();
        pc.add(new FilePermission("/data/2026/b.txt", "read"));
        pc.add(nestedW);
        System.out.println("collection covers read+write: "
                + pc.implies(new FilePermission("/data/2026/b.txt", "read,write")));  // collection covers read+write: true

        // 5. bad action string
        try {
            new FilePermission("/data/a.txt", "read,fly");
        } catch (IllegalArgumentException e) {
            System.out.println("bad action rejected");                                 // bad action rejected
        }

        // 6. real OS permissions: use java.nio.file instead
        Path dir = Files.createTempDirectory("perm-demo");
        Path file = dir.resolve("secret.txt");
        try {
            Files.writeString(file, "top secret");
            System.out.println("readable: " + Files.isReadable(file));              // readable: true
            if (FileSystems.getDefault().supportedFileAttributeViews().contains("posix")) {
                Files.setPosixFilePermissions(file, PosixFilePermissions.fromString("r--------"));
                System.out.println("posix: " + PosixFilePermissions.toString(
                        Files.getPosixFilePermissions(file)));                      // posix: r--------  (on Linux/macOS)
            }
        } finally {
            Files.deleteIfExists(file);
            Files.deleteIfExists(dir);
        }
    }
}
```

## Common mistakes / gotchas
- Believing `new FilePermission(...)` grants or blocks access. It's just a value object; enforcement needed a `SecurityManager`, which is gone in practice.
- Mixing up `/*` (one level) and `/-` (recursive).
- `implies` needs **both** the path and every action to be covered; a `read` permission never implies `write`.
- Path comparison is textual (after normalisation), not via the real file system: `/data/../etc` tricks and symlinks aren't resolved the way the OS would (my addition).
- Following old tutorials that call `System.setSecurityManager(...)`: on Java 17 it warns, on Java 18+ it throws `UnsupportedOperationException` unless `-Djava.security.manager=allow`, and from Java 24 it always fails.

## My doubts / to revisit
- [ ] What replaces the Security Manager for sandboxing plugins (separate processes, module encapsulation)?
- [ ] How `jdk.io.permissionsUseCanonicalPath` changed path matching in Java 9
- [ ] ACL file attributes on Windows (`AclFileAttributeView`)
