---
# SKELETON. Flip `draft` to false once the content below is real, and this file
# becomes a live page at /projects/<filename>/ with no other change required.
# Rename the file first: the filename is the URL slug.
#
# Every field below is validated by src/content.config.ts. Optional fields you
# are not using can be deleted outright.

title: Third Project Title
shortTitle: Third Project
summary: One or two sentences describing what this is and why it was hard. This text is reused on the projects index, on the home page, and as the page meta description.
role: Sole author
period: Term Year
# Do not add a field naming the course this was built for. Projects on this site
# never identify the class they came from.
stack: ['Language', 'Key Library', 'Key Concept']

# Add a diagram by creating src/components/diagrams/<Name>.astro, registering it
# in the `diagram` enum in src/content.config.ts and in the lookup map in
# src/pages/projects/[...slug].astro, then setting the two fields below.
# diagram: paxos
# diagramCaption: What the reader should notice in the diagram.

# Only for genuinely public work. Do not link repositories for course projects.
# links:
#   - label: Live site
#     href: https://example.com

featured: false
order: 3
draft: true
---

## The problem

What was actually hard here? Lead with the constraint or the tension, not with the
technology. The strongest version of this section names the naive approach and says
precisely why it fails.

## Architecture

How the pieces fit together. Reference the diagram if there is one.

## The central design decision

Pick the single most interesting choice you made and defend it. This is the section
that distinguishes a portfolio entry from a resume bullet.

## What I took away from it

What transferred to later work. Concrete beats reflective.
