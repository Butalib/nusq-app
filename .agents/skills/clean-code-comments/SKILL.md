---
name: clean-code-comments
description: Enforces Robert C. Martin's Clean Code (Chapter 4) rules on writing, maintaining, and deleting comments. Trigger whenever writing documentation, adding inline explanations, refactoring commented code, or reviewing code clarity.
---

# Clean Code: Comments

Apply these rules strictly whenever writing or reviewing code comments.

## Core Philosophy
- **Comments Do Not Make Up for Bad Code:** Never write a comment to explain messy, confusing, or poorly named code. Clean the code instead.
- **Explain Yourself in Code:** In almost every case, you can create a function or variable with a descriptive name that says the exact same thing a comment would say.
  - *Avoid:*
    ```java
    // Check to see if the employee is eligible for full benefits
    if ((employee.flags & HOURLY_FLAG) && (employee.age > 65))
    ```
  - *Use:*
    ```java
    if (employee.isEligibleForFullBenefits())
    ```
- **Comments Are Always Failures:** Treat a comment as a last resort when you fail to find a way to express intent purely in code. Because code evolves and comments rarely get updated, stale comments quickly become lies that mislead programmers.

## Good Comments (The Rare Exceptions)
Only write comments when they fall strictly into one of these valid categories:

1. **Legal Comments:** Corporate copyright and authorship statements required at the top of each source file (keep them brief and refer to an external license file rather than pasting full legal text).
2. **Informative Comments:** Providing basic, non-obvious information that cannot be easily expressed in the signature alone (e.g., explaining what a complex regular expression matches, such as `// format matched kk:mm:ss EEE, MMM dd, yyyy`, or the return format of an abstract method). *(Even here, prefer moving the regex into a well-named class/constant if possible).*
3. **Explanation of Intent:** Explaining the *decision behind* a non-obvious implementation choice (e.g., why two objects are intentionally compared in a specific order, or why a specific concurrency approach was chosen over a simpler one).
4. **Clarification:** Translating the meaning of obscure arguments or return values from third-party libraries or standard APIs you cannot alter (e.g., `assertTrue(a.compareTo(b) == -1); // a < b`). Keep these minimal and verify they are accurate.
5. **Warning of Consequences:** Alerting other programmers to dangerous side effects or critical constraints (e.g., `// Don't run unless you have some time to kill.` or `// SimpleDateFormat is not thread safe, so we need to create each instance independently.`).
6. **TODO Comments:** Marking reasonable temporary jobs to be done (`// TODO-MdM these are not needed`). Never use `TODO` as an excuse to leave bad code in the system, and scan/clean them regularly.
7. **Amplification:** Emphasizing the importance of an otherwise seemingly inconsequential operation (e.g., `String listItemContent = match.group(3).trim(); // the trim is real important. It removes the starting spaces that could cause the item to be recognized as another list.`).
8. **Javadocs in Public APIs:** Thorough, accurate documentation for genuinely public APIs consumed externally. (Keep in mind that even Javadocs can mislead if not maintained).

## Bad Comments (Strictly Forbidden)
Delete, refactor, or avoid generating any of the following:

1. **Mumbling:** Hurried, vague, or cryptic comments that only make sense to the author and force the reader to look elsewhere in the codebase to understand what they mean.
2. **Redundant Comments:** Comments that merely restate what the code already clearly says without adding intent or rationale (e.g., `i++; // increment i` or `// Utility method that returns when this.closed is true`). They take longer to read than the code itself.
3. **Misleading Comments:** Slightly inaccurate or outdated comments that state false preconditions or behaviors (e.g., claiming a method returns when `this.closed` becomes true, when it actually throws an exception if `this.closed` is already true).
4. **Mandated Comments:** Rules requiring every function to have a Javadoc or every variable to have a comment. These produce clutter, lies, and copy-pasted noise (e.g., `@param title The title of the CD`).
5. **Journal Comments:** Changelog entries at the top of a file listing every edit date and author. Source control (Git) handles history; delete journal headers completely.
6. **Noise Comments:** Restating the obvious with zero new information (`/** Default constructor. */`, `/** The day of the month. */`).
7. **Scary Noise:** Copy-pasted Javadocs with wrong parameter/return descriptions due to carelessness.
8. **Don't Use a Comment When You Can Use a Function or a Variable:** Always extract a descriptive variable or helper function instead of commenting a block or condition.
9. **Position Markers:** Banner lines used to group sections of a file (e.g., `// Actions //////////////////////////////////`). They are clutter; if a file needs section banners, it is doing too much and should be split into smaller classes/modules.
10. **Closing Brace Comments:** Labeling the end of blocks (`} // while`, `} // if`, `} // try`). If you feel the urge to mark closing braces, your function is too long and deeply nested—shrink the function instead.
11. **Attributions and Bylines:** Comments like `/* Added by Rick */`. Version control tracks authorship accurately; code comments rot.
12. **Commented-Out Code:** **NEVER leave commented-out code in files.** Others will be afraid to delete it thinking it's important, and it rots as surrounding code changes. Delete it immediately—version control remembers it if ever needed.
13. **HTML Comments:** Embedding HTML tags (`<p>`, `<ul>`, `<li>`) inside source code comments makes them unreadable in the editor. Keep comments clean plain text.
14. **Nonlocal Information:** Never write a comment inside one file/function that describes system-wide behavior or code located elsewhere in the codebase—it will inevitably go out of sync.
15. **Too Much Information:** Do not put historical essays, RFC specifications, or irrelevant theoretical discussions inside comments.
16. **Inobvious Connection:** Ensure the connection between a comment and the code it describes is immediately obvious without requiring the reader to decode the comment itself.
17. **Function Headers:** Short, well-named functions that do one thing do not need header comment blocks. Choose a better function name instead.
18. **Javadocs in Nonpublic Code:** Do not generate formal Javadoc/docstrings for internal, private, or package-private classes and functions—it adds ceremony without value.

## Refactoring Workflow
When encountering comments during code generation or review:
1. Check if the comment is **Commented-Out Code**, a **Journal/Attribution**, a **Position Marker**, or a **Closing Brace Comment** -> **Delete immediately**.
2. Check if the comment is **Redundant** or **Noise** -> **Delete immediately**.
3. Check if the comment is explaining **what** a block of code or complex expression does -> **Extract a well-named variable or function** and delete the comment.
4. Retain a comment **only** if it conveys essential *intent*, a *warning of consequences*, *clarification* of an external API, or required *public API docs*.