---
name: clean-code-classes
description: Enforces Robert C. Martin's Clean Code (Chapter 10) rules for class design, organization, size, Single Responsibility Principle (SRP), cohesion, and decoupling for change. Trigger whenever designing, creating, splitting, or refactoring classes.
---

# Clean Code: Classes

Apply these rules strictly whenever designing, organizing, or refactoring classes.

## 1. Class Organization (The Stepdown Rule)
Follow the standard Java/OO newspaper-style ordering inside every class so readers encounter public abstractions first and private implementation details last:
1. **Constants:**
   - `public static final` constants
   - `private static final` constants
2. **Instance Variables:**
   - `private` instance variables *(avoid `public` variables almost entirely)*
3. **Functions (Methods):**
   - `public` functions first
   - `private` utility functions immediately below the `public` function that calls them (preserving the top-down Stepdown Rule).

### Encapsulation
- Keep variables and utility functions `private` by default.
- Only loosen encapsulation (e.g., making a variable or helper `protected` or package-private so a test in the same package can access it) as a **last resort**—and even then, first look for a way to preserve privacy without breaking encapsulation.

## 2. Classes Should Be Small!
- **Measure Size by Responsibilities, Not Lines:** Just like functions, the first rule of classes is that they should be small; the second rule is that they should be smaller than that. Rather than counting physical lines, count **responsibilities**.
- **The Name Test (Naming & Description):**
  - If you cannot derive a concise, unambiguous name for a class, it is likely too large and has too many responsibilities.
  - Avoid vague weasel-words in class names such as `Processor`, `Manager`, or `Super`—these often hint at an unfortunate aggregation of unrelated responsibilities.
  - **25-Word Description Test:** You should be able to describe what the class does in about **25 words**, without using the words **"if"**, **"and"**, **"or"**, or **"but"**.

## 3. The Single Responsibility Principle (SRP)
- **Rule:** *"A class or module should have one, and only one, reason to change."*
- **Identify Reasons to Change:** Do not confuse having a few methods with having a single responsibility. If a class handles both version/metadata tracking *and* UI window/component state (like `SuperDashboard`), it has **two** distinct reasons to change and must be split into two cohesive classes (e.g., `Version` and `SuperDashboard`).
- **System Organization Over God Classes:** Prefer many small, single-purpose classes over a few large multipurpose classes. A system with many small classes has no more moving parts than a system with a few large classes—and small classes make it far easier to locate behavior and isolate changes.

## 4. Cohesion
- **Maintain High Cohesion:** Classes should have a small number of instance variables, and **each method of the class should manipulate one or more of those variables**.
- The more variables a method manipulates, the more cohesive that method is to its class. A class in which *every* variable is used by *every* method is maximally cohesive.
- **When Cohesion Breaks Down, Split the Class:**
  - When extracting small functions from a large function, you will often notice that a subset of instance variables is used *only* by a subset of methods.
  - **Signal:** Whenever a class loses cohesion—with distinct clusters of variables serving distinct clusters of methods—**extract those variables and methods into a new, separate class**. Splitting large functions naturally leads to splitting large classes.

## 5. Organizing for Change
In clean systems, we organize our classes to minimize the risk of breaking existing code when requirements change:
- **Open-Closed Principle (OCP):** Classes should be **open for extension** (adding new functionality via subclassing or new implementations) and **closed for modification** (existing code does not need to be edited when new variations are added).
  - *Example:* Instead of a monolithic `Sql` class with a `switch`/chain of `if` statements for `create`, `insert`, and `select` (which must be modified every time a new query type like `update` is added), create an abstract base `Sql` class and separate subclasses (`CreateSql`, `InsertSql`, `SelectSql`, `UpdateSql`).
- **Isolating from Change (Dependency Inversion Principle - DIP):**
  - Classes should depend upon **abstractions (interfaces)** rather than **concrete details**.
  - Concrete details (like volatile external APIs, databases, or stock exchanges) change frequently and make testing brittle. Hide concrete implementations behind clean interfaces (e.g., `StockExchange` interface implemented by `TokyoStockExchange` and a deterministic `FixedStockExchangeStub` for unit tests) so higher-level domain classes (`Portfolio`) remain completely decoupled from volatile details.

## Class Design Checklist
When creating or reviewing a class:
- [ ] Are constants and variables ordered cleanly from `public static` -> `private static` -> `private` instance -> `public` methods -> `private` helpers (Stepdown Rule)?
- [ ] Can the class be described in ~25 words without using **"if"**, **"and"**, **"or"**, or **"but"**?
- [ ] Does the class name avoid vague catch-alls like `Manager` or `Processor`?
- [ ] Does the class have strictly **one reason to change** (SRP)?
- [ ] Do almost all methods use almost all instance variables (high cohesion), or is there a variable/method cluster begging to be extracted into its own class?
- [ ] Does the class depend on abstract interfaces rather than volatile concrete implementations (DIP), and can new variations be added without modifying existing classes (OCP)?