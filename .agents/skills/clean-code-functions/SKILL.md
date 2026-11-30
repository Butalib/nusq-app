---
name: clean-code-functions
description: Enforces Robert C. Martin's Clean Code (Chapter 3) rules for writing and refactoring functions. Trigger whenever creating, modifying, or reviewing functions, methods, control blocks, or function signatures.
---

# Clean Code: Functions

Apply these rules strictly whenever authoring, decomposing, or reviewing functions and methods.

## 1. Size & Indentation
- **Small!:** The first rule of functions is that they should be small. The second rule is that they should be smaller than that. Functions should hardly ever be 20 lines long, and ideally just 2 to 5 lines.
- **Blocks and Indenting:** Blocks within `if`, `else`, `while`, and `for` statements should be **one line long**—almost always a call to a descriptively named function.
- **Shallow Nesting:** Functions must not be large enough to hold nested structures. Keep the indent level of any function at **1 or 2 maximum**.

## 2. Do One Thing & Abstraction Levels
- **Do One Thing:** *"Functions should do one thing. They should do it well. They should do it only."*
  - **Test for "One Thing":** If you can extract another function from a function with a name that is not merely a restatement of its implementation, the original function is doing more than one thing.
  - **No Sections:** A function doing one thing cannot be divided into distinct sections (e.g., `declarations`, `initializations`, `sieve`). If you see sections, split them into separate functions.
- **One Level of Abstraction per Function:** All statements within a function must be at the exact same level of abstraction. Never mix high-level business intent (e.g., `getHtml()`) with intermediate concepts (e.g., `String pagePathName = PathParser.render(pagePath)`) or low-level details (e.g., `.append("\n")`) in the same function.
- **The Stepdown Rule:** Code must read like a top-down narrative. Every function should be followed immediately by those at the next lower level of abstraction, allowing the reader to descend one level at a time.

## 3. Switch Statements
- `switch` statements (and `if/else` chains) inherently do *N* things and violate the Single Responsibility and Open/Closed principles.
- **Rule:** Never scatter `switch` statements across business logic. Bury any unavoidable `switch` statement **once** inside the basement of an **Abstract Factory** to create polymorphic objects, and dispatch behavior via polymorphism.

## 4. Function Arguments
Minimize argument count—every argument forces the reader to mentally map details and exponentially increases testing combinations:
1. **Niladic (0 arguments):** Ideal.
2. **Monadic (1 argument):** Acceptable in two common forms:
   - Asking a question about the argument: `boolean fileExists("MyFile")`
   - Operating on/transforming the argument and returning the result: `InputStream fileOpen("MyFile")`
   - *(Event forms where input alters system state are also acceptable if clearly named as an event).*
3. **Dyadic (2 arguments):** Harder to understand than monads. Acceptable only when the two arguments are ordered components of a single cohesive value (e.g., `new Point(0, 0)`). Otherwise, look for ways to convert them into monads.
4. **Triadic (3 arguments):** Significantly harder to understand; avoid whenever possible.
5. **Polyadic (>3 arguments):** Requires extreme justification—and shouldn't be used anyway.

### Specific Argument Rules
- **No Flag Arguments:** Never pass a boolean (or enum flag) into a function (`render(true)`). It loudly proclaims the function does two things (one if true, one if false). Split it into two explicit functions (`renderForSuite()` and `renderForSingleTest()`).
- **Argument Objects:** When a function needs 2–3+ arguments that belong together, wrap them in a dedicated class/object (`Circle makeCircle(Point center, double radius)`).
- **Argument Lists (Varargs):** Treat variadic arguments (`String... args`) as equivalent to a single `List` argument—apply the same monadic/dyadic limits.
- **Verbs and Keywords:** Pair function and argument names into a verb/noun phrase (`writeField(name)`), or encode argument order directly into the function name (`assertExpectedEqualsActual(expected, actual)`).

## 5. Side Effects & Output Arguments
- **Have No Side Effects:** A function must do what its name promises and nothing hidden. Never mutate unrelated class fields, global state, or passed parameters secretly (e.g., a `checkPassword()` function that secretly calls `Session.initialize()`). If a side effect is required, name it explicitly (`checkPasswordAndInitializeSession()`).
- **Avoid Output Arguments:** Readers expect arguments to be inputs, not outputs. Never mutate an argument to pass data back (`appendFooter(StringBuffer report)`). Instead, invoke the method on the object whose state is changing (`report.appendFooter()`).

## 6. Command-Query Separation (CQS)
- Functions must **either** do something (change the state of an object) **or** answer something (return information about an object), **never both**.
- *Avoid:* `if (set("username", "unclebob")) ...` (ambiguous whether `set` is a verb or an adjective).
- *Use:* Separate the check from the mutation:
  ```java
  if (attributeExists("username")) {
      setAttribute("username", "unclebob");
  }