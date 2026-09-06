<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Commits

Do not add a `Co-Authored-By:` trailer to commits in this repository.

This project deploys from GitHub to Vercel on the **Hobby** plan, which does not
support collaborators. Vercel treats a commit's co-authors as authors for its
permission check, so a trailer naming an identity outside the account blocks the
deployment:

> The deployment was blocked because the commit author doesn't have permission to
> create deployments for this project. Hobby teams do not support collaboration.

The commit's own author is already correct (`the owner's personal address`); it is only
the trailer that trips the check. Recovering from a blocked push means redeploying
by hand from the dashboard, so keep the trailer out in the first place.
