---
title: "Distill"
status: "active"
description: "Write formal proofs in natural language, and have Lean check them."
tags: ["project", "lean", "theorem-proving", "education"]
featured: true
draft: false
---

![Distill](https://github.com/lmesh91/distill/raw/main/assets/distill.png "Distill")

[Distill](https://github.com/lmesh91/distill) is a natural language formal proof writing system. You write a proof in the English of a textbook, and [Lean](https://lean-lang.org) checks every step. As you write, Distill tells you what you know and what's left to prove. It's meant for people learning how to write proofs, and for anyone who wants to read a formal proof without knowing Lean.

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

## Writing and reading proofs

- **See what's left to prove.** When you pause, a panel shows the facts you have so far and what you still have to show, in English.
- **Open and close the details.** Parts of a proof fold up to one sentence, and a step can open to show what it leaves to the reader.
- **Look things up in place.** Hovering over a definition, theorem or symbol shows what it means.
- **Find out what went wrong.** When Distill can't read a sentence, or a step is too big, it says where and suggests what to write instead. The steps after it are still checked.
- **Switch to Lean whenever you want.** The same proof can be viewed and edited in English or in Lean, and a Lean proof can be translated into English.

## Learning to write proofs

Distill is focused on an introductory proof-writing curriculum for now: parity and divisibility, congruence, sets, functions, relations, induction, contrapositive and contradiction. The first levels are about sets, and the curriculum is based on Richard Hammack's [Book of Proof](https://richardhammack.github.io/BookOfProof/).

It's tested on 195 proofs in the style of students in a first proofs course, both correct ones and ones with common mistakes. It also reads and checks 15 of my own homework proofs, which weren't written for Distill.

## Under the hood

Distill's sentences are part of Lean's own syntax, so one file can mix English and Lean. A proof is only marked "Verified" once Lean has accepted all of it, with nothing left out. There's no language model involved: the English is a controlled subset with fixed rules, and the same text always means the same thing.

The editor is a full-stack SvelteKit app written in TypeScript. There's no hosted version yet, but you can [try it in a GitHub Codespace](https://github.com/lmesh91/distill/blob/dev/docs/try-it.md) without installing anything. There's a lot more planned, so check the [repository](https://github.com/lmesh91/distill) to follow along.
