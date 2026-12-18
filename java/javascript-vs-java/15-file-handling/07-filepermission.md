# FilePermission Class — JavaScript vs Java

> Companion to [07-filepermission.md](../../geeksforgeeks-notes/15-file-handling/07-filepermission.md). Each point shows how it looks in **JavaScript** first, then the same thing in **Java**, and what changed.

## At a glance

| | JavaScript (Node) | Java |
|---|---|---|
| "Which code may touch which files" | Node **permission model**: `node --permission --allow-fs-read=...` (Node 20+, flag was `--experimental-permission` before 22.13) | `FilePermission` + `SecurityManager` (deprecated for removal in 17, disabled in 24) |
| Ask "am I allowed?" | `process.permission.has("fs.read", path)` | `perm.implies(otherPerm)` |
| Denied access | `ERR_ACCESS_DENIED` | `AccessControlException` (only with a SecurityManager) |
| Real OS permissions | `fs.chmodSync`, `fs.accessSync`, `stat.mode` | `Files.setPosixFilePermissions`, `Files.isReadable` |
| Direction of travel | newer, opt-in sandbox flags | old sandbox being removed |

## 1. A permission is a path + actions — not a change on disk

**JavaScript**
```js
// No built-in "permission object" class. The closest thing is a plain value
// you pass to the runtime as a startup flag; creating the string does nothing.
const rule = { path: "/data/report.txt", actions: ["read", "write"] };
const flags = [`--allow-fs-read=${rule.path}`, `--allow-fs-write=${rule.path}`];
console.log(flags.join(" "));
// --allow-fs-read=/data/report.txt --allow-fs-write=/data/report.txt
```

**Java**
```java
import java.io.FilePermission;

FilePermission p = new FilePermission("/data/report.txt", "WRITE, read");   // any order, any case
System.out.println(p.getActions());                                         // read,write
System.out.println(p.equals(new FilePermission("/data/report.txt", "write,read"))); // true
System.out.println(new File("/data/report.txt").exists());                  // false — nothing touched
```

**What changed:** Java models a permission as a real object with `equals`/`implies` and a canonical action order; Node only has command-line flags, checked by the runtime.

## 2. Asking "is this covered?"

**JavaScript**
```js
import { spawnSync } from "node:child_process";

// run a child Node with the permission model switched on
const flag = process.allowedNodeEnvironmentFlags.has("--permission") ? "--permission" : "--experimental-permission";
const code = `
  console.log(process.permission.has("fs.read", "/data/a.txt"));      // direct file
  console.log(process.permission.has("fs.read", "/data/2026/b.txt")); // nested file
  console.log(process.permission.has("fs.write", "/data/a.txt"));     // other action
  console.log(process.permission.has("fs.read", "/etc/hosts"));       // other folder
`;
const r = spawnSync(process.execPath, [flag, "--allow-fs-read=/data/*", "-e", code], { encoding: "utf8" });
console.log(r.stdout.trim().split("\n").join(" ")); // true true false false
```

**Java**
```java
import java.io.FilePermission;

FilePermission star = new FilePermission("/data/*", "read");
FilePermission dash = new FilePermission("/data/-", "read");
System.out.println(star.implies(new FilePermission("/data/a.txt", "read")));      // true
System.out.println(star.implies(new FilePermission("/data/2026/b.txt", "read"))); // false — * is one level
System.out.println(dash.implies(new FilePermission("/data/2026/b.txt", "read"))); // true  — - is recursive
System.out.println(star.implies(new FilePermission("/data/a.txt", "write")));     // false
System.out.println(star.implies(new FilePermission("/etc/hosts", "read")));       // false
```

**What changed:** same question, different wildcard rules: Node's `/data/*` already covers nested folders; Java needs `/data/-` for "everything below" and keeps `*` for one level only.

## 3. What happens when it's denied

**JavaScript**
```js
import { spawnSync } from "node:child_process";

const flag = process.allowedNodeEnvironmentFlags.has("--permission") ? "--permission" : "--experimental-permission";
const code = `
  try { require("node:fs").readFileSync("/etc/hosts"); }
  catch (e) { console.log(e.code); }
`;
const r = spawnSync(process.execPath, [flag, "-e", code], { encoding: "utf8" });
console.log(r.stdout.trim()); // ERR_ACCESS_DENIED
```

**Java**
```java
// On Java 17 no SecurityManager is installed by default, so FilePermission is never checked.
System.out.println(System.getSecurityManager());   // null
// Turning it on (`java -Djava.security.manager=allow ...` + a policy file) prints a
// deprecation warning on 17 and fails outright on 24+, so it isn't shown running here.
```

**What changed:** Node's sandbox is new and actively enforced when you opt in; Java's is legacy — learn `FilePermission` to read old policy files, not for new code.

## 4. Real OS permissions

**JavaScript**
```js
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const p = path.join(os.tmpdir(), `jv-perm-${process.pid}.txt`);
fs.writeFileSync(p, "top secret");
fs.chmodSync(p, 0o400);                                   // r--------
console.log((fs.statSync(p).mode & 0o777).toString(8));   // 400
try {
  fs.accessSync(p, fs.constants.W_OK);
  console.log("writable");
} catch (e) {
  console.log(e.code);                                    // EACCES (unless running as root)
}
fs.chmodSync(p, 0o600);
fs.rmSync(p);
```

**Java**
```java
import java.nio.file.attribute.PosixFilePermissions;

Path p = Files.createTempFile("jv-perm-", ".txt");
Files.writeString(p, "top secret");
Files.setPosixFilePermissions(p, PosixFilePermissions.fromString("r--------"));
System.out.println(PosixFilePermissions.toString(Files.getPosixFilePermissions(p))); // r--------
System.out.println(Files.isWritable(p));                  // false (unless running as root)
Files.setPosixFilePermissions(p, PosixFilePermissions.fromString("rw-------"));
Files.delete(p);
```

**What changed:** Node uses octal numbers (`0o400`), Java uses `rwx` strings or a `Set<PosixFilePermission>`. Both are POSIX-only details — on Windows they mostly map to a read-only flag.

## Summary

| Idea | JavaScript | Java |
|---|---|---|
| Permission object | none (startup flags) | `FilePermission(path, actions)` |
| Check | `process.permission.has(...)` | `implies(...)` |
| "All below" wildcard | `/dir/*` | `/dir/-` |
| Enforced today? | yes, when started with `--permission` | no (SecurityManager deprecated/disabled) |
| Real file modes | `chmodSync(p, 0o600)` | `setPosixFilePermissions(p, "rw-------")` |
