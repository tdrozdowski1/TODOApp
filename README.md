# Daymark Todo

A standalone Angular todo planner for organizing tasks by horizon, assigning them to calendar dates, and reflecting on completed work.

## Run locally

1. Install Node.js (version 20.19 or newer is recommended).
2. From this folder, run `npm install`.
3. Run `npm start` and open the local address printed by Angular CLI.

## Features

- Move open todos between Someday, Today, This week, This month, and This year.
- Organize todos by Self-improvement, Financials, Administrative, Home, Social, Sport, and General.
- Assign a calendar date, browse previous months, and see completed todos on their completion date.
- Schedule calendar activities with a start/end time or mark them as all-day; open a selected date's detailed 24-hour schedule from the month view.
- Review weekly achievements and completed-task counts by day, week, month, or year.
- Data is saved in this browser using local storage; it is not synced to other devices.
- Todos that are past their calendar date or have remained in the same horizon for a long time are highlighted and sorted to the top. The attention thresholds are 1 day for Today, 7 days for This week, 30 days for Someday/This month, and 365 days for This year.
- Horizon todos can remain without a calendar date; anything placed on the calendar is either timed or explicitly all-day.

## Code structure

The Angular app is organized by feature. Todo models and rules are in `src/app/features/todos/domain`, actions and query calculations are in `application`, and persistence is behind a repository in `data-access`. The focus, calendar, and insights screens are separate page components. `ARCHITECTURE.md` describes the boundaries and the future backend direction.
