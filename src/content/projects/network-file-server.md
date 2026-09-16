---
title: Concurrent Network File Server
shortTitle: Network File Server
summary: A multithreaded file server that speaks a custom wire protocol over TCP, enforces Unix-style ownership, and admits concurrent readers through hand-over-hand reader-writer locking while staying crash-consistent on disk.
role: Sole author
context: EECS 482, Operating Systems
period: Fall 2025
stack: ['C++20', 'POSIX Threads', 'TCP Sockets', 'Concurrency']
diagram: fileserver
diagramCaption: Each client gets a thread. A request walks the directory tree acquiring one lock before releasing the last, so traversals of separate subtrees never contend and a write only serializes the directory it actually modifies.
featured: true
order: 2
---

## The problem

A file server has to satisfy two goals that pull hard against each other. It must let
many clients work at once, because a server that handles one request at a time is
useless. And it must never let those clients observe a file system that could not have
existed — no half-created files, no directory that lists an entry pointing at nothing,
no file readable by someone who does not own it.

The naive resolutions are both bad. One global lock is trivially correct and serializes
the entire server. One lock per file is fast and lets two clients race while creating
the same name in the same directory, or delete a directory out from under a traversal
that is walking into it.

This server takes the harder middle path: fine-grained locking that is provably safe
because of the *order* in which locks are taken.

## The wire protocol

Clients talk to the server over TCP with a small text-header protocol. TCP is a byte
stream with no notion of where one message ends, so the first thing the protocol has to
solve is framing. Each request carries a header terminated by a blank line, and requests
that carry data declare their payload size up front so the server knows exactly how many
bytes to read before it stops.

Framing is the part that looks trivial and is not. A `read` that stops at a buffer
boundary rather than a message boundary leaves the next request's first bytes stranded,
and the connection silently desynchronizes — every subsequent request parses as garbage.
The server reads byte-oriented until it has a complete header, then reads exactly the
declared number of payload bytes, and treats any deviation as a protocol error rather
than trying to resynchronize.

Errors are structured rather than improvised. A request that names a nonexistent path, a
session that was never established, or a payload that does not match its declared length
each produce a distinct, documented response. Anything the server cannot classify closes
the connection instead of guessing, on the same principle that guided the rest of the
project: declining is always safer than guessing.

## Concurrency: hand-over-hand traversal

Every connected client is served by its own thread, so concurrency is real rather than
interleaved on one core. What keeps that safe is the locking discipline.

Resolving a path like `/home/gjonpjer/notes` walks the tree one component at a time. The
server takes a **reader lock on the root**, finds `home`, takes a reader lock on `home`,
and only then releases the root. It holds the next lock before letting go of the
previous one — hand over hand, the way you climb a rope — so there is never an instant
where the thread is standing on an unlocked node that another thread could delete.

Two properties fall out of this. Locks are always acquired top-down, root first, which
means no two threads can ever hold locks in opposite orders, so the design is
deadlock-free by construction rather than by testing. And because intermediate
directories are held with *reader* locks, any number of clients can traverse the same
path at the same time. Only the final node being modified takes a writer lock.

The practical effect is that two clients working in unrelated subtrees never contend at
all, two clients reading the same file run fully in parallel, and serialization happens
only where it is actually required: at the single directory being written.

## Crash consistency and persistence

The file system is persisted to a simulated disk, and a crash can land between any two
writes. The invariant the server maintains is that metadata is never made reachable
before the data it refers to exists.

Concretely, a file's data blocks are written first, then the inode that describes them,
then the parent directory entry that makes the name visible. Ordered that way, a crash at
any point leaves either a complete file or unreferenced blocks — wasted space, but never
a directory entry pointing at uninitialized data. Reversing that order is what produces
the classic failure where a file exists, has a plausible size, and contains whatever
happened to be on disk before it.

## Ownership

Each file and directory records an owner. Reads and writes are checked against the
session's authenticated identity, and the check happens during resolution rather than
after it, so a client cannot learn anything about a subtree it has no right to see. An
unauthorized request and a nonexistent path are deliberately hard to tell apart from the
outside.

## What I took away from it

This was the project where locking stopped being a thing I reasoned about case by case
and became a thing I designed an *ordering* for. Once path resolution always acquires
root-downward, deadlock is not a bug class you test for — it is excluded by the shape of
the code. That idea showed up again almost immediately in the thread pool work I did at
Williams International, where the same discipline kept a five-fold throughput increase
from turning into an intermittent hang.

It also made me much more careful about protocol edges. The bugs that cost me the most
time were not in the locking at all; they were in framing, where a read that returned
fewer bytes than asked for quietly corrupted every request after it.

This is coursework for EECS 482, so the source is not public. I'm glad to walk through
the design.
