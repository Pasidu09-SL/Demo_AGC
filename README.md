# Graduation Console demo

Run `node serve.mjs` in this folder with Node.js 24 LTS, then open [the sign-in page](http://127.0.0.1:3010/). The built site runs locally without a database, credentials or an internet connection. Press Ctrl+C in the terminal to stop it.

Enter **admin** for the administrator dashboard or **staff** for the Exam Division staff dashboard. Select **Sign In**. This is a simulated login with no password or access restrictions.

Open **Demo · Switch portal** in the bottom-right corner to change roles. The blue button marks the current portal. Stay in the same browser tab so each portal sees the changes you make.

## What each portal can do

### [Admin console](http://127.0.0.1:3010/admin/)

- Explore cohort statistics for 96 fictional students, 24 academic staff, eight degrees and two ceremony sessions.
- Search the student and staff registries, filter records and edit sample profiles.
- Review student submissions in **Split Audit Center**. Approve a profile or reject it for changes. Check the activity log to see the decision.
- Review academic staff requests for changes to their designation or appointment date.
- Explore registration timelines, course and session settings, seating summaries, email templates and certificate layouts.

### [Staff portal](http://127.0.0.1:3010/staff/)

This is the Exam Division coordinator’s view of the console. **Academic staff** is a separate portal for procession participants.

- Browse student and academic staff registries, review submitted registrations and inspect session allocations and cohort statistics.
- Compare the sidebar with **Admin console**. Staff cannot see Admin Controls, which includes account management, database management, system audit logs and email configuration.
- In **Split Audit Center**, staff can review submitted responses. Only administrators can manually approve an unsubmitted response or edit a requested name correction.

### [Student registration](http://127.0.0.1:3010/student/)

- Review the academic and contact details for sample student **DEMO/FS/1007**.
- Preview the sample photo and payment receipt, replace them or request a name correction with supporting evidence.
- Choose to attend, graduate in absentia or postpone. Confirm the response to lock the form and make the submission available for admin review.
- Return after approval to see the updated status.

### [Academic staff](http://127.0.0.1:3010/academic-staff/)

- Review the staff member’s faculty, procession group, designation and appointment date.
- Confirm attendance, view degrees by session, select preferred sessions and choose a ceremonial cloak.
- Request a designation or appointment date correction with a supporting document.
- Wait for the draft confirmation before switching away, or submit the response to lock it.

### [Certificate verification](http://127.0.0.1:3010/verify/)

- Enter **20260001** to see a matching approved record with the graduate’s name, degree, dates and masked identification number.
- Select **Verify Another Certificate** and try **0000** to demonstrate an unsuccessful lookup.
- The search checks fictional records only. It cannot authenticate a real certificate.

## Suggested walkthrough

1. Open **Cohort Statistics** in the admin console.
2. Switch to **Student registration**, choose attendance and submit. The photo and receipt are already attached.
3. Switch to **Staff portal**, open **Split Audit Center**, find **DEMO/FS/1007** and approve the submission.
4. Return to **Student registration** to show the result, then demonstrate the academic staff and verification portals.
5. Choose **Reset demo** from the switcher to restore the original sample records and return to the sign-in page.

## Demo limits

Use fictional details and small sample files only. Changes and file previews stay in this tab’s session storage. Reset clears demo records and drafts. The theme preference is separate and persists across sessions.

Server-only actions such as sending emails, importing spreadsheets, creating accounts, backing up a database and generating official documents are unavailable. Their screens are included for presentation.

## Development

The included `out/` folder is ready to serve. To rebuild from source, run `npm ci` once and `npm run build` after editing. Use `npm start` to preview that build. For live editing, stop the preview first and run `npm run dev` on the same port. The built preview is best for presentations because development mode can compile a portal on its first visit.

## GitHub Pages

In the [repository Pages settings](https://github.com/Pasidu09-SL/Demo_AGC/settings/pages), select **GitHub Actions** under **Build and deployment → Source**. The workflow in `.github/workflows/pages.yml` builds and deploys the static `out/` directory on pushes to `main`. You can also run it manually from **Actions → Deploy demo to GitHub Pages → Run workflow**.

After deployment, open [the hosted demo](https://pasidu09-sl.github.io/Demo_AGC/). The workflow gets the site prefix from GitHub Pages. Leave `NEXT_PUBLIC_BASE_PATH` unset locally. Keep the generated `out/` directory ignored and use fictional data only. Anyone who can open the demo can switch roles.
