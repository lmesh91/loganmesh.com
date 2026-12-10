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

Distill supersedes my earlier project, [LeanTeX](/projects/leantex/).

> ## Warning
> Distill is in the early stages of development. Expect incomplete features and many bugs while it's being built!

Distill is a full-stack SvelteKit app. Proofs are checked by a Lean 4 backend that runs each submission in an isolated sandbox.
