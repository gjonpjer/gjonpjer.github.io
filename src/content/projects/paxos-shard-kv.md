---
title: Paxos-Replicated Sharded Key/Value Service
shortTitle: Paxos Sharded Key/Value Store
summary: A fault-tolerant key/value store that shards its keyspace across independently replicated Paxos groups and migrates shards without breaking linearizability.
role: Sole author
period: Spring 2026
stack: ['Go', 'Multi-Paxos', 'RPC', 'Concurrency']
diagram: paxos
diagramCaption: Clients reach the replica group that currently owns a key. The shard controller publishes numbered configurations, and groups hand shards to one another directly once they agree on the configuration boundary.
featured: true
order: 1
---

## Architecture

Sharding raises throughput by splitting keys across independent groups, but while a
shard is moving the system must answer who is allowed to serve it. This store
tolerates minority failures and dropped or reordered messages, and stays
**linearizable** across shard movement.

Three layers, each with one job:

- A **Paxos layer** agrees on an ordered log per replica group, so groups progress in
  parallel.
- A **shard controller** (itself replicated) publishes numbered configurations that
  assign every shard to exactly one group. It never touches data.
- **Replica groups** store the data and serve only the shards the current configuration
  assigns them.

Clients hash a key to a shard, ask the controller which group holds it, and retry if
told they have the wrong owner. Correctness lives entirely in the servers.

## Design decision: configurations in the same log

Configuration changes travel through the same Paxos log as client operations. Every
replica in a group therefore switches configurations at the same logical instant —
no split ownership within a group. Configurations are applied one at a time; jumping
ahead would drop an intermediate handoff another group still depends on.

Migration is a pull. The new owner requests the shard's key/value pairs *and* the
duplicate-detection table from the old owner. Shipping the dedup state keeps retries
idempotent across the handoff. The old owner **stops serving** the moment it leaves a
configuration; the new owner starts only after the transfer commits in its own log. A
brief window where nobody serves is preferable to two groups both serving.

## Takeaways

The hard part was not Paxos itself — it was the state around it: invariants during
transitions, what a retry means when the addressee has changed, and what a snapshot
must capture to be self-sufficient. Returning a clear "wrong group" is safer than
guessing; most correctness bugs I hit were cases of guessing when the code should have
declined.

The source is not public; I am happy to walk through the design.
