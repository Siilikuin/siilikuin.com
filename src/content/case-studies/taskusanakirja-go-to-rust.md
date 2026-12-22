---
title: "Taskusanakirja: from a 60 MB paid app to a 15 MB free one"
description: "What rewriting a Finnish-English dictionary from Go to Rust changed, what it cost, and what had to go."
date: 2026-12-22
tags: [rust, go, webassembly, finnish]
---

[Taskusanakirja](https://taskusanakirja.com/) is a Finnish-English dictionary
that searches on every key you press. I started it in Go in February 2025 and
later sold a Pro version of it, all in the terminal. Today it is written in Rust,
it is free, and it runs in a web page too.

| What | Go version | Rust version |
|---|---|---|
| Program | 58-63 MB | about 15 MB |
| Word form index | 2.8 GB database, separate | 9.6 MB, built in |
| Time to first screen | 458 ms | 29 ms |
| Platforms | 6 | 21, and the browser |
| Price | Paid Pro tier | Free, everything included |

## The problem was the endings

Finnish words change shape. *Talo* is a house, *talossa* is in a house, and
there are hundreds more where that came from. A learner meets the changed form
in a book, and a dictionary that only knows *talo* is no help.

So the dictionary has to know every form: 24.5 million of them. In the Go
version they lived in a 2.8 GB SQLite database that you had to download
separately. It was fast enough, but it was more than 40 times the size of the
program it belonged to.

## The fix was a different shape of data

The Rust version keeps the forms in a finite state transducer. Think of it as a
map where words share their beginnings *and* their endings. Finnish is
practically made of shared endings, so the whole thing folds down to 9.6 MB,
about 290 times smaller than the database. It also answers slightly faster: 22
microseconds against 31 for the same question.

Once the index was small enough to ship inside the program, a lot of other
things stopped being necessary. There was no database to download, so there was
nothing to install. The same data could go to a browser, so the web version
could be the whole dictionary instead of a demo.

Start-up improved for a similar reason. The Go version built its search tree
word by word every time it started. The Rust version opens one that was built in
advance.

## Making it free deleted code

The Go version had licence keys, a server to check them, and all the states a
licence can be in. The first Rust version had a simpler, offline scheme. In
August 2026 I dropped the paid tier, and all of it went: every bit of that code
existed only to make a dictionary cost money.

That also made the web version simple. It is now plain files, with no server code
behind them, so there is very little to break.

## What it cost

A rewrite is also a decision about what not to rewrite. The Go version could do
things that the Rust version can't:

- search from English to Finnish
- show example sentences
- mark words and export them as a list
- look up words from a script, without opening the program

I kept the thing people open a dictionary for, and made that part very good.

## What I'd take from it

- **Look at the data before the language.** Rust helped, but most of the gain came
  from storing the words differently.
- **Small enough changes what you can build.** At 2.8 GB, this was a download. At
  9.6 MB, it's a web page.
- **Count the code that isn't the product.** Ours was a licensing system.

The measurements were made in December 2026 on an ordinary laptop. The full
method, including the comparisons we lose, is in
[How fast is Taskusanakirja?](https://taskusanakirja.com/docs/fast/)
