---
name: clean-code-error-handling
description: Enforces Robert C. Martin's Clean Code (Chapter 7) rules for clean error handling, exception design, third-party API wrapping, Special Case pattern, and null safety. Trigger whenever writing try/catch blocks, defining exceptions, integrating external libraries, or handling missing values.
---

# Clean Code: Error Handling

Apply these rules strictly whenever handling failures, edge cases, external API errors, or missing data. Error handling is important, **but if it obscures logic, it is wrong.**

## 1. Use Exceptions Rather Than Return Codes
- Never return error flags or magic error codes (`ERROR`, `-1`, `DeviceShutDownError`) that force callers to check immediately after every call.
- Return codes clutter the caller with nested `if/else` checks and mix business logic with error-handling logic.
- Throw an exception when an error occurs so the algorithm and error handling remain cleanly separated.

## 2. Write Your `Try-Catch-Finally` Statement First
- When writing code that can throw exceptions, start with the `try-catch-finally` structure first.
- Treat `try` blocks like **transactions**: your `catch` block must leave the program in a consistent state, no matter what goes wrong inside the `try`.
- Using `try-catch-finally` upfront defines what the caller of the code should expect, making it easier to maintain the invariant in the `catch` block—even before writing the internal logic.

## 3. Use Unchecked Exceptions
- **Prefer unchecked (runtime) exceptions over checked exceptions.**
- **Why Checked Exceptions Violate Open/Closed:** If you throw a checked exception from a low-level method and catch it three levels higher, you must declare that exception in the signature of **every single method in between**. A change at a low level forces signature changes all the way up the call chain, breaking encapsulation and forcing higher modules to know about low-level details.
- Checked exceptions are only worth the cost when writing critical libraries where callers *must* be forced to catch a specific failure; in standard application development, the dependency cost outweighs the benefit.

## 4. Provide Context with Exceptions
- Every exception thrown must provide enough context to determine the **source and location** of the error.
- Stack traces tell you the execution path, not the *intent* of the operation that failed.
- **Rule:** Create informative error messages and pass them along with your exceptions. Always mention the **operation that failed** and the **type of failure** (plus relevant identifiers/parameters).

## 5. Define Exception Classes in Terms of a Caller's Needs
- When classifying exceptions, classify them by **how they are caught** by the caller—not by their source (e.g., network vs. database) or technical type.
- **Wrap Third-Party APIs:** Never let third-party library exceptions leak directly into your application code. Calling a third-party API directly leads to massive duplicated `catch` blocks across your codebase:
  ```java
  // BAD: Duplicated third-party catches cluttering business logic
  try {
      port.open();
  } catch (DeviceResponseException e) {
      reportPortError(e);
  } catch (ATM1212UnlockedException e) {
      reportPortError(e);
  } catch (GMXError e) {
      reportPortError(e);
  }