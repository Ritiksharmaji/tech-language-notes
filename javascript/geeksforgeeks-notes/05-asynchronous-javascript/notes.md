## ===== Asynchronous JavaScript =====

Asynchronous JavaScript is a programming approach that enables the non-blocking execution of tasks, allowing concurrent operations, improved responsiveness, and efficient handling of time-consuming operations in web applications, JavaScript is a single-threaded and synchronous language. The code is executed in order one at a time, But Javascript may appear to be asynchronous in some situations.

There are several methods that can be used to perform asynchronous javascript tasks, which are listed below:

![alt text](image-8.png)

![alt text](image-9.png)

![alt text](image-10.png)




## ==== JavaScript Callbacks ======
A callback function is a function that is passed as an argument to another function and executed later.

- A function can accept another function as a parameter.
- Callbacks allow one function to call another at a later time.
- A callback function can execute after another function has finished.

![alt text](image-11.png)

 # Working of Callbacks in JavaScript
JavaScript executes code line by line (synchronously), but sometimes we need to delay execution or wait for a task to complete before running the next function. Callbacks help achieve this by passing a function that is executed later.

Callbacks for Asynchronous Execution
![alt text](image-12.png)


Uses of Callbacks in JavaScript
1. Handling Asynchronous Operations 
 - Callbacks are widely used in
    - a. API requests (fetching data)
    - b. Reading files (Node.js file system)
    - c. Event listeners (clicks, keyboard inputs)
    - d. Database queries (retrieving data)
2. Callbacks in Functions Handling Operations

    - When a function needs to execute different behaviors based on input, callbacks make the function flexible.

![alt text](image-13.png)

 ![alt text](image-14.png)
 
 ![alt text](image-15.png)
 ![alt text](image-16.png)
![alt text](image-17.png)
![alt text](image-18.png)



## ====== JavaScript Promise ====
JavaScript Promises make handling asynchronous operations like API calls, file loading, or time delays easier. Think of a Promise as a placeholder for a value that will be available in the future. It can be in one of three states

- Pending: The task is in the initial state.
- Fulfilled: The task was completed successfully, and the result is available.
- Rejected: The task failed, and an error is provided.

Here is an example Promise to check if a number is even. If yes, it resolves; otherwise, it rejects.
![alt text](image.png)


Let's See Advanced Promise Methods and Patterns for Effective Async Handling
1) ![alt text](image-1.png)
2) ![alt text](image-2.png)
3) ![alt text](image-3.png)
4) ![alt text](image-4.png)
5) ![alt text](image-5.png)
6) ![alt text](image-6.png)
7) 


 
Benefits of Promises
- Avoid Callback Hell: Promises organize asynchronous code more neatly than nested callbacks.
- Error Handling: Errors can be caught in one place using .catch() Method.
- Chaining: Perform tasks sequentially with .then() Method.


### ------- Event Loop in JavaScript --------- 
The event loop is an important concept in JavaScript that enables asynchronous programming by handling tasks efficiently. Since JavaScript is single-threaded, it uses the event loop to manage the execution of multiple tasks without blocking the main thread.

![alt text](image-7.png)
![alt text](image-19.png)


JavaScript executes code synchronously in a single thread. However, it can handle asynchronous operations such as fetching data from an API, handling user events, or setting timeouts without pausing execution. This is made possible by the event loop.



# Working of Event Loop
The event loop continuously checks whether the call stack is empty and whether there are pending tasks in the callback queue or microtask queue.
![alt text](image-20.png)
- Call Stack: JavaScript has a call stack where function execution is managed in a Last-In, First-Out (LIFO) order.
- Web APIs (or Background Tasks): These include setTimeout, setInterval, fetch, DOM events, and other non-blocking operations.
- Callback Queue (Task Queue): When an asynchronous operation is completed, its callback is pushed into the task queue.
Microtask Queue: Promises (.then(), .catch(), .finally()) and other microtasks are placed here. The microtask queue is always fully executed (drained) before moving to the next macrotask.
- Event Loop: It continuously checks the call stack and, if empty, moves tasks from the queue to the stack for execution.

The order is: **call stack first, then all microtasks, then one macrotask**, and the cycle repeats.

## The order, step by step

| Step | What runs | From the picture |
|---|---|---|
| **1** | All **synchronous code** on the Call Stack, until the stack is empty | `main()` → `logger("a")` → `console.log("a")` |
| **2** | **All microtasks**, until the Microtask Queue is empty | `.then()`, `.catch()`, `.finally()` (also `queueMicrotask`, `await` continuations) |
| **3** | **One macrotask** (the oldest one) | `setTimeout`, I/O callback, `onclick` |
| **4** | **All microtasks again**, including any the macrotask just added | ← the note at the bottom of the picture: *"after each task, execute all microtasks"* |
| **5** | Next macrotask → microtasks → … | The Event Loop keeps going round |

**WebAPIs** (Timers, FS, Network) never run your code. They do the waiting off the main thread, and when the wait is over they put your callback into the **Macrotask Queue**.

## Example

```js
console.log("1: sync");

setTimeout(() => console.log("5: setTimeout (macrotask)"), 0);

Promise.resolve()
  .then(() => console.log("3: then (microtask)"))
  .finally(() => console.log("4: finally (microtask)"));

console.log("2: sync");
```

Output:
```
1: sync
2: sync
3: then (microtask)
4: finally (microtask)
5: setTimeout (macrotask)
```

`setTimeout(..., 0)` still runs **last**, even though its delay is 0. It's a macrotask, so it has to wait until the stack is empty and every microtask has finished.

## Trick case: a microtask inside a macrotask

```js
setTimeout(() => {
  console.log("A: timeout 1");
  Promise.resolve().then(() => console.log("B: micro inside timeout 1"));
}, 0);

setTimeout(() => console.log("C: timeout 2"), 0);
```

Output: **A → B → C**. After timeout 1 finishes, the loop empties the microtask queue (B) **before** it picks up timeout 2.

## One line to remember

**Sync → all microtasks → one macrotask → all microtasks → one macrotask → …**

So `.then / .catch / .finally` always come before `setTimeout / I/O / onclick`, as long as both are waiting at the same moment.

# Common Issues Related to the Event Loop


![alt text](image-21.png)

![alt text](image-22.png)

![alt text](image-23.png)

# Best Practices for Working with the Event Loop
- Use Asynchronous Operations: Avoid blocking the event loop with synchronous file reads or complex calculations.
- Optimize Long-Running Tasks: Use worker threads or child processes for CPU-intensive tasks.
- Use Microtasks Wisely: Since microtasks execute before other queued tasks, excessive usage can delay other operations.
- Debug Using Performance Tools: Utilize Node.js Performance Hooks and the Chrome DevTools profiler to monitor the event loop behavior.


## ====== Async and Await in JavaScript ======
`async` / `await` is a cleaner way to write Promise code. The code reads top to bottom like normal synchronous code, but it still does not block the main thread.

Key points:
- An `async` function **always returns a Promise**.
- `await` pauses the async function until a Promise settles (fulfilled or rejected).
- It is easier to read than long `.then()` / `.catch()` chains.
- Errors are handled with a normal `try...catch`.
- It works well for multi-step async flows (step 2 needs the result of step 1).

Example: fetch data from a fake API (no network needed)
```js
// fake fetch: resolves with an object that has an async json()
function fakeFetch() {
  return Promise.resolve({
    json: async () => ({ id: 1, name: "Asha", course: "JavaScript" }),
  });
}

async function loadStudent() {
  try {
    const response = await fakeFetch();
    const data = await response.json();
    console.log(data);
  } catch (err) {
    console.log("Error:", err.message);
  }
}

loadStudent();
// { id: 1, name: 'Asha', course: 'JavaScript' }
```

### Syntax
```js
async function name() {
  try {
    const result = await somePromise;   // wait for the result
    console.log(result);                // success
  } catch (error) {
    console.log(error.message);         // failure
  }
}
```

### Async Function
Writing `async` before a function changes two things:
- It **always returns a Promise**. If you return a plain value, JS wraps it for you, like `Promise.resolve(value)`.
- You are allowed to use `await` inside it.

```js
const getGreeting = async () => "Hello from async";

console.log(getGreeting());            // Promise { 'Hello from async' }
getGreeting().then((msg) => console.log(msg)); // Hello from async
```

`return "x"` inside an async function is the same as `return Promise.resolve("x")`.

### Await Keyword
- `await` waits for a Promise to settle and gives you its value.
- Use it only inside an `async` function (or at the top level of an ES module).
- While the function is paused, **the rest of the program keeps running**. `await` pauses only that function, not JavaScript.

```js
async function show() {
  const msg = await Promise.resolve("3: value after await");
  console.log(msg);
}

console.log("1: before call");
show();
console.log("2: after call");

// 1: before call
// 2: after call
// 3: value after await
```

Why is 3 last? `await` puts the rest of `show()` in the **microtask queue**. The sync code (`2: after call`) runs first. Once the call stack is empty, the microtask runs.

### Error Handling in Async/Await
- **resolve**: the task succeeded, so `await` gives you the value.
- **reject**: the task failed, so `await` **throws** the reason, and `catch` receives it.

```js
function getMarks(name) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (name === "Ravi") resolve(88);
      else reject(new Error(`No marks found for ${name}`));
    }, 100);
  });
}

async function report(name) {
  try {
    const marks = await getMarks(name);
    console.log(`${name}: ${marks}`);
  } catch (err) {
    console.log("Error:", err.message);
  } finally {
    console.log("done:", name);
  }
}

await report("Ravi");   // Ravi: 88        then done: Ravi
await report("Asha");   // Error: No marks found for Asha   then done: Asha
```

Real API version (needs internet, so not run here):
```js
async function getPost() {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts/1");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const post = await response.json();
    console.log(post.title);
  } catch (err) {
    console.log("Error:", err.message); // network failure or bad response
  }
}
```
- `await fetch(...)` sends the request without blocking.
- `await response.json()` parses the body (this is also async).
- `fetch` does **not** reject on 404/500, so check `response.ok` yourself (my addition).

### Same task: .then() vs async/await
```js
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

// .then() chain
wait(50, 2)
  .then((a) => wait(50, a * 10))
  .then((b) => console.log("then:", b));       // then: 20

// async/await
async function calc() {
  const a = await wait(50, 2);
  const b = await wait(50, a * 10);
  console.log("await:", b);                    // await: 20
}
calc();
```

### Run in parallel, not one by one (my addition)
```js
const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

async function slow() {            // about 200 ms: each await waits for the one before
  const a = await wait(100, "A");
  const b = await wait(100, "B");
  return [a, b];
}

async function fast() {            // about 100 ms: both timers start together
  const [a, b] = await Promise.all([wait(100, "A"), wait(100, "B")]);
  return [a, b];
}

console.time("slow"); console.log(await slow()); console.timeEnd("slow");
console.time("fast"); console.log(await fast()); console.timeEnd("fast");
```

### Common mistakes (my addition)
- Forgetting `await`, so you get a `Promise { <pending> }` instead of the value.
- Using `await` inside `forEach`. It does not wait. Use `for...of`, or `Promise.all` with `map`.
- Awaiting independent tasks one after another. Use `Promise.all` to run them together.
- No `try...catch` (or `.catch()` on the call), which leads to an "unhandled promise rejection".

### One line to remember
**`async` = the function returns a Promise. `await` = pause this function until the Promise settles, and throw if it rejects.**
