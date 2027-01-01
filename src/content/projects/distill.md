---
title: "Distill"
status: "active"
description: "Write proofs in the English of a textbook, and have Lean check them."
tags: ["project", "lean", "theorem-proving", "education"]
featured: true
draft: false
---

![Distill](https://github.com/lmesh91/distill/raw/main/assets/distill.png "Distill")

[Distill](https://github.com/lmesh91/distill) is for writing proofs in the English of a textbook, with a computer that checks them. You can write a proof in English, in [Lean](https://lean-lang.org), or in both, and Distill makes each side from the other. It's meant for people learning how to write proofs, and for anyone who wants to read Lean without knowing it.

```
distill theorem sum of evens
  Let m and n be even integers. Then m + n is even.
proof
  Since m is even, m = 2a for some integer a.
  Since n is even, n = 2b for some integer b.
  Then m + n = 2(a + b).
  Hence m + n is even.
```

> ## Warning
> Distill is still in development. The version described here is on the [`dev` branch](https://github.com/lmesh91/distill/tree/dev) and hasn't been released yet, so expect gaps!

## How it works

- **English is Lean syntax.** Distill's sentences are parsed and elaborated by Lean itself, so one file can mix English and Lean. Editing a step in either view changes only that step.
- **Lean decides what's correct.** A proof is only marked "Verified" once Lean has accepted all of it, with nothing left out. There's no language model involved: the English is a controlled subset with fixed rules, and the same text always means the same thing.
- **One set of moves for both directions.** Every sentence is read as one of a small number of proof moves, like making a claim or splitting into cases. Lean proofs are explained with those same moves.
- **Honest about gaps.** When Distill can't read a sentence, or a step is too big, it says where and suggests what to write instead.
- **As much detail as you want.** Parts of a proof fold up to one sentence, and a step can open to show what it leaves to the reader. Hovering over a definition, theorem or symbol shows what it means.

## What it covers

Writing in English covers what a first course on proofs begins with: parity and divisibility, congruence, sets, functions, relations, induction, contrapositive and contradiction. It can also check a few longer arguments, like three different proofs of Putnam 2024 A1. Real numbers aren't supported yet.

Going from Lean to English reaches much further. In a December 2026 survey of 83,509 proofs from Mathlib, Distill put every step of 98.6% of them into English. That measures coverage, not style, and the longer ones still read less naturally than a proof written by a person.

## Ways to use it

- **In the browser.** The editor shows the English and Lean side by side. There's no hosted version yet, but you can [try it in a GitHub Codespace](https://github.com/lmesh91/distill/blob/dev/docs/try-it.md) without installing anything.
- **On the desktop.** An app for Mac, Windows and Linux comes with its own copy of Lean and works offline. It's in testing, with no public download yet.
- **From the command line.** `distill verify` checks files for scripts, CI, or agents that write proofs.
- **As levels.** Interactive exercises teach proofs step by step. Submissions are compiled in an isolated sandbox and compared with a trusted copy of the level's theorem.

## Under the hood

Distill is a Lean 4 package with a full-stack SvelteKit app written in TypeScript, licensed under Apache 2.0 on the `dev` branch. Its [constitution](https://github.com/lmesh91/distill/blob/dev/CONSTITUTION.md) sets the rules that every change has to follow, starting with never changing what the mathematics means. There's a lot more planned, so check the [repository](https://github.com/lmesh91/distill) to follow along.
