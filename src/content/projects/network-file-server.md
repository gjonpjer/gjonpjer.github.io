---
title: Concurrent Network File Server
shortTitle: Network File Server
summary: A multithreaded file server over TCP with Unix-style ownership, hand-over-hand reader-writer locking for concurrent readers, and crash-consistent persistence.
role: Sole author
period: Fall 2025
stack: ['C++20', 'POSIX Threads', 'TCP Sockets', 'Concurrency']
diagram: fileserver
diagramCaption: Each client gets a thread. A request walks the directory tree acquiring one lock before releasing the last, so traversals of separate subtrees never contend and a write only serializes the directory it actually modifies.
featured: true
order: 2
---

## Architecture

A file server must let many clients work at once without exposing a file system that
could not have existed. One global lock is correct and useless under load; one lock
per file races on directory creates and deletes. This server uses fine-grained locking
that is safe because of the *order* locks are taken.

Clients speak a small text-header protocol over TCP. Each request ends its header with
a blank line and declares payload size up front. The server reads until it has a
complete header, then exactly the declared payload, and treats framing deviations as
protocol errors rather than trying to resynchronize.

Each connected client gets its own thread. Path resolution walks the tree
**hand-over-hand**: take a reader lock on the next directory before releasing the
previous one. Locks are always acquired root-downward, so the design is deadlock-free
by construction. Intermediate directories use reader locks; only the node being
modified takes a writer lock.

Persistence writes data blocks first, then the inode, then the parent directory entry,
so a crash never leaves a name pointing at uninitialized data. Ownership is checked
during path resolution so unauthorized and nonexistent paths look the same from outside.

## Takeaways

Locking became an *ordering* problem rather than a case-by-case one: once resolution
always acquires root-downward, deadlock is excluded by structure. The same discipline
showed up later in thread-pool work at Williams International. The costliest bugs were
not in locking but in framing — a short `read` quietly corrupting every request after
it.

The source is not public; I am glad to walk through the design.
