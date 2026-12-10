---
title: "Distill"
status: "active"
description: "Learn to write proofs in Lean, with your code translated into English as you go."
tags: ["project", "lean", "theorem-proving", "education"]
featured: true
draft: false
---

![Distill](https://github.com/lmesh91/distill/raw/main/assets/distill.png "Distill")

[Distill](https://github.com/lmesh91/distill) is learning software that teaches people how to write proofs in Lean. Interactive exercises ask you to translate an existing proof, or to solve a proof-based math problem, in Lean. Any code you write is automatically translated into English, so you get a better grasp of how Lean's tactics work.

> ## Warning
> Distill is in the early stages of development. Expect incomplete features and many bugs while it's being built!

## How it works

- **An editor wired to Lean.** Each level opens in a browser editor that talks to Lean's language server through a WebSocket relay, so you see goals and errors as you type.
- **Proofs in English.** Distill's informalizer reads the `InfoTree`s Lean produces while it elaborates your proof, extracts a Proof IR, turns it into a purely mathematical Presentation IR, simplifies that, and renders English. Every presentation is checked against the Lean before it is shown, so the English always says what the Lean says. Translation runs in linear time in the length of the proof.
- **Checked submissions.** When you submit, the proof is compiled in an isolated sandbox and checked with Lean's `lake comparator` against a trusted copy of the level's theorem. Proofs that run code during elaboration, or that just cite the level's own library theorem, are rejected. Once you've proved a level, later levels can cite it.
- **Scores you can improve.** Each solved level records how many checks it took, how long it took, and the length of your shortest accepted proof, so you can come back and tighten a solution.

## Curriculum

The first set of levels follows Richard Hammack's [Book of Proof](https://richardhammack.github.io/BookOfProof/): sets and propositional logic, direct proof, contrapositive, contradiction, induction, relations, functions and cardinality. Every type is defined inside Distill rather than borrowed from Lean's library, so learners build up from first principles.

## Under the hood

Distill is a full-stack SvelteKit app written in TypeScript, with a Lean 4 backend for checking and translating proofs. There's a lot more planned, so check the [repository](https://github.com/lmesh91/distill) to follow along.
