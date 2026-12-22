---
name: spec
description: Discuss a feature idea and turn it into a GitHub issue that the factory can build without further questions.
argument-hint: "[feature idea]"
disable-model-invocation: true
allowed-tools: Read Grep Glob Bash(gh issue list *) Bash(gh issue view *)
---

Work with the user to turn this idea into a specification: $ARGUMENTS

This conversation is the last time a person is involved. After it, the factory builds, reviews and ships the feature alone, so every open question must be settled here.

1. Read the parts of the app that the idea touches.
2. Ask about anything that would change what gets built, at most three questions at a time, each with a recommended answer. Cover the empty case, sorting, limits and what happens to existing behaviour.
3. Keep it small. If it needs more than six acceptance criteria, a new dependency or a file outside `src/`, propose a smaller first version.
4. Show the specification in the format below and revise it until the user agrees.
5. When the user agrees, save it to a temporary file and create the issue with `gh issue create --title "<title>" --body-file <file>`. Reply with the link.
6. Do not add the label `factory:go`. The user adds it, because that label is their approval to build and publish.

```markdown
### Goal

Who needs this and what they can do afterwards, in two or three sentences.

### Acceptance criteria

- AC1: One observable behaviour that a test can prove, with concrete values.
- AC2: ...

### Out of scope

- What the factory must not build, even if it seems useful.
```

A good criterion names the starting state, the action and the visible result: "AC1: With the filter set to Overdue, only opportunities whose next action is due before today are listed." Avoid words such as fast, nice or intuitive.
