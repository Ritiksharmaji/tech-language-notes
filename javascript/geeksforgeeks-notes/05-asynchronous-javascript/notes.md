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