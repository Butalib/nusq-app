---
name: clean-code-meaningful-names
description: Enforces Robert C. Martin's Clean Code (Chapter 2) naming conventions when writing, reviewing, or refactoring code. Trigger whenever creating variables, functions, classes, files, or reviewing code readability.
---

# Clean Code: Meaningful Names

Apply these rules strictly whenever naming variables, functions, classes, arguments, or modules.

## Core Rules

1. **Use Intention-Revealing Names**
   - A name must tell you why it exists, what it does, and how it is used. If a name requires a comment to explain its purpose, it fails to reveal its intent.
   - *Avoid:* `int d; // elapsed time in days`
   - *Use:* `int elapsedTimeInDays;`

2. **Avoid Disinformation**
   - Never use names that carry false clues or obscure meaning.
   - Do not use `accountList` unless the data structure is actually a `List` (prefer `accountGroup`, `bunchOfAccounts`, or simply `accounts`).
   - Avoid lowercase `l` and uppercase `O` as single-letter variables because they resemble `1` and `0`.

3. **Make Meaningful Distinctions**
   - Do not satisfy the compiler with arbitrary misspellings or number-series naming (`a1`, `a2`, ... `aN`).
   - Eliminate noise words that add zero semantic value: `Info`, `Data`, `Object`, `Variable`, `Manager` (when overused). `ProductInfo` and `ProductData` are indistinguishable from `Product`.

4. **Use Pronounceable and Searchable Names**
   - **Pronounceable:** Humans talk about code. Use `generationTimestamp` instead of `genymdhms`.
   - **Searchable:** Single-letter names and magic numbers are impossible to grep across a large codebase. Replace magic numbers with named constants (e.g., `MAX_CLASSES_PER_STUDENT = 7`). Reserve single-letter variables (`i`, `j`, `k`) strictly for local loop counters in very short scopes.

5. **Avoid Encodings**
   - Do not use Hungarian Notation (`strName`, `bIsValid`) or member prefixes (`m_description`). Modern IDEs and type systems make type encodings redundant noise.
   - Do not prefix interfaces with `I` (`IShapeFactory`). Users don't need to know they are handed an interface; if you must distinguish, encode the implementation (`ShapeFactoryImpl` or `CShapeFactory`).

6. **Part-of-Speech Alignment**
   - **Classes & Objects:** Must be nouns or noun phrases (`Customer`, `WikiPage`, `Account`, `AddressParser`). Never verbs.
   - **Methods & Functions:** Must be verbs or verb phrases (`postPayment`, `deletePage`, `save`).
   - **Accessors, Mutators, Predicates:** Prefix with `get`, `set`, and `is` (e.g., `isPosted()`, `getName()`).

7. **Pick One Word per Concept**
   - Do not mix `fetch`, `retrieve`, and `get` for equivalent operations across different classes. Commit to one lexicon across the entire codebase.

8. **Use Domain Names Strategically**
   - Use **Solution Domain** names (CS terms, algorithm names, pattern names like `AccountVisitor` or `JobQueue`) for technical constructs.
   - Use **Problem Domain** names when no technical equivalent exists so developers can ask domain experts what the concept means.

9. **Add Meaningful Context (Without Gratuitous Context)**
   - Wrap related variables in a well-named class or function to provide context (e.g., placing `firstName`, `lastName`, `street`, `city` inside an `Address` class rather than prefixing every variable with `addrFirstName`).
   - Do not prefix every class in an application with the project's initials (e.g., `GSDAccountAddress` in a project called "Gas Station Deluxe").

## Refactoring Checklist
When reviewing or generating code, verify:
- [ ] Are there any magic numbers or single-letter variables outside tiny loops?
- [ ] Do any names contain noise words (`Data`, `Info`, `Temp`, `Obj`)?
- [ ] Are all boolean functions/variables phrased as predicates (`is...`, `has...`, `can...`)?
- [ ] Is the vocabulary consistent with existing methods in the file/module?