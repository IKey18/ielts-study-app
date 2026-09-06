<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Deploying

Commits in this repository must be authored as
`213277443+IKey18@users.noreply.github.com` (set as the repo-local `user.email`).

Vercel resolves a commit's author through GitHub before deciding who may deploy.
The owner's `the owner's personal address` belongs to a *different* GitHub account -- it
cannot even be added to `IKey18` ("email is already in use") -- so commits authored
with it are attributed to someone else, and the Hobby plan, which has no
collaborators, blocks the deployment:

> The deployment was blocked because the commit author doesn't have permission to
> create deployments for this project. Hobby teams do not support collaboration.

The GitHub noreply address is always attributed to `IKey18` and keeps the real
address out of the history, so it is the author to use.

A `Co-Authored-By:` trailer is **not** involved. `3edfa2b` carried one and deployed;
`b576615` carried none and was blocked. Do not drop the trailer hoping to fix a
blocked deployment.

If a deployment is blocked anyway, ship outside the git integration --
`npx vercel --prod`, or redeploy an already-**Ready** deployment from the dashboard
(redeploying a Blocked one is blocked again). Both apply the latest project
settings, so env-var changes take effect either way.
