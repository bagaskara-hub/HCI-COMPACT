# Study Planner Frontend

This project is a plain HTML, CSS, and JavaScript version of a study planner application. It recreates the study-planning concept from the provided YouTube demo as a browser-based frontend instead of a Tkinter desktop app.

## Features

- Add study tasks with title, subject, date, time, priority, status, and notes.
- Edit, delete, and mark tasks as done.
- Start tasks, set them back to pending, and duplicate tasks.
- Search tasks by title, subject, or notes.
- Filter by status, due today, and high priority using select controls or quick buttons.
- Sort tasks by date, priority, status, or subject.
- Quick-fill date and time buttons for today, tomorrow, next week, morning, afternoon, and evening.
- Clear completed tasks.
- Dashboard metrics for total tasks, completed tasks, high priority tasks, and upcoming tasks.
- Progress bar that updates based on completed work.
- Local storage persistence, so tasks remain after refreshing the browser.
- Built-in User Research section covering persona, task flow, and user journey.

## Files

- `index.html` - main app markup.
- `styles.css` - responsive visual design.
- `app.js` - planner logic and local storage.

## User Research

### Persona

Name: Alya, 20 years old

Role: University student managing multiple courses, assignments, quizzes, and project deadlines.

Goals:
- Organize academic tasks in one place.
- Understand which tasks are urgent.
- Track progress without rewriting schedules manually.

Pain points:
- Deadlines are scattered across chat messages, LMS announcements, and notes.
- It is easy to forget smaller tasks when major assignments are active.
- Manual planners do not update progress automatically.

### Task Flow

1. Open the Study Planner dashboard.
2. Add a task title, subject, due date, time, priority, status, and notes.
3. Submit the task.
4. Review the task in the scheduled study list.
5. Search or filter tasks when the list becomes long.
6. Edit the task, delete it, or mark it as done.
7. Check dashboard metrics to understand workload.

### User Journey

| Stage | User Action | Feeling | Design Response |
| --- | --- | --- | --- |
| Discover | Student notices many deadlines are approaching. | Worried | Dashboard shows workload totals quickly. |
| Plan | Student enters study tasks and deadlines. | Focused | Form uses clear fields and simple choices. |
| Track | Student filters pending, due today, and high priority tasks. | In control | Search, filters, and badges make tasks easy to scan. |
| Complete | Student marks finished tasks as done. | Relieved | Metrics update immediately to show progress. |

## How to Run

Open `index.html` in a browser. No backend, package install, or framework is required.
