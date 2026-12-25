---
title: "What is a blockchain? A plain-English guide"
slug: what-is-blockchain
summary: "A blockchain is a shared digital record made of blocks linked together with cryptography, which makes past entries very hard to change. Here is how it works and where it came from."
category: technology
tags:
  - "blockchain"
  - "bitcoin"
  - "cryptocurrency"
  - "cryptography"
  - "distributed ledger"
people: []
topics: []
author: editorial-desk
publishedAt: 2026-12-25T02:46:00.000Z
sources:
  - name: "Wikipedia: Blockchain"
    url: https://en.wikipedia.org/wiki/Blockchain
    accessedAt: 2026-12-25
image:
  src: /images/topics/blockchain.webp
  alt: "Diagram of a blockchain showing linked blocks"
  credit: "Photo: Original: Theymos from Bitcoin wiki Vector: Razorbliss via Wikimedia Commons"
  license: "CC BY 3.0"
  licenseUrl: https://creativecommons.org/licenses/by/3.0
  sourceUrl: https://commons.wikimedia.org/wiki/File:Blockchain.svg
status: published
sensitivity:
  - none
aiAssisted: true
reviewedBy: Sajjad Ahmed
reviewedAt: 2026-12-25T17:30:00.000Z
featured: false
kind: explainer
---

## What is a blockchain?

A blockchain is a distributed ledger, meaning a record of transactions that is copied and shared across many computers rather than kept in one place. Its records are grouped into "blocks", and each block is tied to the one before it using cryptography. Together the blocks form a chain that keeps growing.

## Key facts

- **What a block holds:** transaction data, a timestamp and a cryptographic hash of the block before it, usually organized in a structure called a Merkle tree.
- **Origin:** a person or group using the name Satoshi Nakamoto created a blockchain in 2008 as the public ledger for bitcoin transactions.
- **Earlier work:** the design built on previous research by Stuart Haber, W. Scott Stornetta and Dave Bayer.
- **A first:** thanks to its blockchain, bitcoin became the first digital currency to solve the "double-spending" problem (spending the same money twice) with no trusted authority or central server.
- **Wider use:** bitcoin's design inspired other public blockchains, widely used by cryptocurrencies. A blockchain can be seen as a kind of payment rail.
- **Private versions:** private blockchains have been proposed for businesses, though opinions differ on how secure they are.

## How it works

A hash is like a digital fingerprint: a short code calculated from data, which changes completely if the data changes even slightly. Because every block contains the fingerprint of the block before it, the blocks are chained together. Changing an old record would mean changing every block after it as well, and then convincing the network to accept those changes. That is why recorded transactions are hard to alter.

Blockchains are usually run by a peer-to-peer network, where computers called nodes connect directly with each other. The nodes follow a shared set of rules, known as a consensus algorithm, to check and add new blocks. Blockchains are not completely unchangeable, because the chain can split into "forks". Still, they are considered secure by design and are good at keeping working correctly even when some participants fail or act dishonestly, a property known as Byzantine fault tolerance.

## Why it matters

Blockchain showed that a group of computers can keep a trusted shared record without a central authority. That idea made bitcoin possible and has spread to many other digital currencies.

## In short

A blockchain is a shared, growing chain of linked records that is very hard to tamper with, first created to support bitcoin.
