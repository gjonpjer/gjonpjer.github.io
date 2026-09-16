---
title: Paxos-Replicated Sharded Key/Value Service
shortTitle: Paxos Sharded Key/Value Store
summary: A fault-tolerant key/value store that splits its keyspace across independently replicated Paxos groups and migrates shards between them without ever breaking linearizability.
role: Sole author
context: EECS 491, Distributed Systems
period: Spring 2026
stack: ['Go', 'Multi-Paxos', 'RPC', 'Concurrency']
diagram: paxos
diagramCaption: Clients reach the replica group that currently owns a key. The shard controller publishes numbered configurations, and groups hand shards to one another directly once they agree on the configuration boundary.
featured: true
order: 1
---

## The problem

A single replicated state machine can survive failures, but it cannot outgrow one
machine's capacity: every replica stores the whole keyspace and every operation is
ordered against every other operation. Sharding fixes throughput by splitting keys
across independent groups, and immediately creates a harder problem. The moment
shards can move, the system has to answer an awkward question — while a shard is in
flight between two groups, who is allowed to serve it?

Answering that carelessly produces exactly the bugs that are hardest to find. Two
groups both believe they own a shard and accept conflicting writes. A client retries
through a migration and its increment gets applied twice. A group starts serving keys
before it has actually received them and returns an empty value for a key that was
written minutes ago.

This project is a key/value store that survives all of that: it tolerates the failure
of a minority of servers in any group, tolerates dropped and reordered messages, and
stays **linearizable** across shard movement.

## Architecture

The system is three layers, each with one job.

A **Paxos layer** agrees on an ordered log of operations. Each replica group runs its
own independent instance, so groups make progress in parallel and a slow group never
blocks a healthy one.

A **shard controller**, itself a replicated group, owns cluster membership. It does not
touch data. It publishes a numbered sequence of configurations, where each configuration
is a total assignment of every shard to exactly one replica group.

The **replica groups** store the data. Each runs a replicated state machine over its
Paxos log and serves only the shards the current configuration assigns to it.

Routing is deliberately dumb: a client hashes a key to a shard, asks the controller
which group holds that shard, and retries elsewhere if the group says it is not the
owner. Keeping the client stupid means correctness lives entirely in the servers.

## Ordering configuration changes against client operations

The central design decision is that **configuration changes travel through the same
Paxos log as client operations.** A reconfiguration is not an out-of-band event handled
by a coordinator; it is an entry in the log like any `Put` or `Append`.

This collapses a genuinely difficult race into an ordinary one. Because every replica in
a group applies the log in the same order, every replica switches configurations at the
same logical instant. There is no window where one replica thinks it owns a shard and
its peer disagrees, which means no split ownership within a group.

Configurations are also applied strictly one at a time. A group that is four
configurations behind walks through them in order rather than jumping to the newest.
Skipping ahead would silently drop an intermediate handoff that some other group is
still waiting on.

## Handing a shard from one group to another

Migration is a pull, not a push. When a group learns it has been assigned a shard it
does not hold, it requests that shard's contents from the group that held it in the
previous configuration. The old owner replies with the key/value pairs *and* with its
duplicate-detection table for those keys.

Shipping the dedup state alongside the data is what makes the handoff safe. Without it,
a client that sent `Append` to the old owner, timed out, and retried against the new
owner would have its append applied twice, and the operation is not idempotent. Each
client stamps requests with a monotonically increasing sequence number, and the state
machine records the highest number it has executed per client. Moving that table with
the shard means a retry is recognized as a duplicate no matter which group answers it.

The ownership rule during a migration is strict and asymmetric. The moment a group
enters a configuration where it no longer owns a shard, it **stops serving** that
shard. The receiving group does not start serving until the transfer has been committed
through its own Paxos log. A brief window where nobody serves the shard is a small
availability cost; a window where two groups both serve it is a correctness failure.

Only shards that actually changed hands move. A configuration that reassigns one shard
copies one shard's worth of data, not the cluster's.

## Keeping the log from growing forever

An append-only log is unbounded, and replaying one from the beginning makes restarts
slower the longer the cluster has been alive. Replicas periodically snapshot the state
machine and discard log entries below the snapshot point.

Snapshots interact with sharding in a way that is easy to get wrong. A snapshot has to
capture not only the key/value data but also the configuration number it was taken at
and the duplicate-detection table. A replica that restores data without the configuration
number does not know which shards it is entitled to serve, and a replica that restores
without the dedup table re-executes operations it had already applied.

## What I took away from it

The lesson that transferred furthest was that the hard part of a distributed system is
rarely the consensus algorithm — that part is written down. The hard part is the
state *around* it: which invariants hold during a transition, what a retry means when
the addressee has changed, and what a snapshot must contain to be self-sufficient.

I also came out of it with much more respect for the "refuse to serve" response.
Returning a clear "wrong group, ask again" is better in every way than guessing, and
almost every correctness bug I hit while building this was a case of some component
guessing when it should have declined.

This is coursework for EECS 491, so the source is not public. I'm happy to talk through
the design in detail.
