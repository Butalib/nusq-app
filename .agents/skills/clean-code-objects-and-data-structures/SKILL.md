---
name: clean-code-objects-and-data-structures
description: Enforces Robert C. Martin's Clean Code (Chapter 6) rules on data abstraction, Objects vs. Data Structures, the Law of Demeter, Hybrids, and DTOs. Trigger whenever designing classes, interfaces, data models, or refactoring chained method calls.
---

# Clean Code: Objects and Data Structures

Apply these rules strictly whenever designing classes, structs/records, APIs, or interacting with object graphs.

## 1. Data Abstraction
- **Hide Implementation, Expose Abstractions:** Do not automatically add getters and setters to every private variable. Exposing private variables through trivial getters and setters exposes implementation just as much as making the variables `public`.
- **Abstract Interfaces:** Expose abstract interfaces that allow users to manipulate the *essence* of the data without knowing its underlying representation.
  - *Avoid (Concrete):* `getFuelTankCapacityInGallons()` and `getGallonsOfGasoline()`
  - *Use (Abstract):* `getPercentFuelRemaining()` (hides whether the underlying representation is gallons, liters, or a computed percentage).

## 2. Data/Object Anti-Symmetry
Recognize the fundamental dichotomy between **Objects** and **Data Structures**, and choose deliberately based on how the system will evolve:
- **Objects:** Hide their data behind abstractions and expose functions that operate on that data.
- **Data Structures:** Expose their data directly (public fields or simple accessors) and have **no meaningful functions**.

### Complementary Trade-offs (Choose According to Change Axis)
- **Procedural Code (using Data Structures):**
  - *Pros:* Makes it easy to add **new functions** without changing existing data structures.
  - *Cons:* Makes it hard to add **new data structures** because all functions must change.
- **Object-Oriented Code (using Objects):**
  - *Pros:* Makes it easy to add **new classes (types)** without changing existing functions.
  - *Cons:* Makes it hard to add **new functions** because all classes must change.
- **Rule:** Do not force everything to be an object. When you expect to add new data types frequently, use **Objects** and polymorphism. When you expect to add new behaviors/operations frequently on fixed data shapes, use **Data Structures** and procedural functions.

## 3. The Law of Demeter (Principle of Least Knowledge)
A module should not know about the innards of the objects it manipulates. Specifically, a method `f` of a class `C` should only call the methods of:
1. `C` itself.
2. An object created by `f`.
3. An object passed as an argument to `f`.
4. An object held in an instance variable of `C`.

**Forbidden:** Do **not** invoke methods on an object that is returned by any of the allowed functions (*"Talk to friends, not to strangers"*).

### Avoid Train Wrecks
- Never chain calls that navigate deep through object internals:
  ```java
  // BAD: Train wreck violating Law of Demeter
  final String outputDir = ctxt.getOptions().getScratchDir().getAbsolutePath();