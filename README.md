# workout_app

A simple workout log that runs on your phone. It tracks exercises, sets, reps and weight. There are no timers.

## Features
- Start a workout from a routine (Push / Pull / Leg Day to start, and you can make your own) or from scratch
- Log weight and reps per set, with what you did last time shown next to each set
- History with a calendar
- Progress: a body map that shows which muscles your routine is missing (with exercises to add in one tap), plus strength charts per lift
- Green or pink theme, lbs or kg
- Works offline; workouts are saved on the device. Back up to a file from Settings. Once a month, a backup screen pops up once (you can tap Not now).
- Works on iPhone, Android, iPad and desktop (Chrome, Edge, Safari, Firefox), upright or sideways. On desktop you get a sidebar and wider two-column pages.

## Put it on your iPhone
1. Open the app's link in **Safari**.
2. Tap **Share** → **Add to Home Screen**.

It's a plain web app (HTML, CSS and JavaScript, no build step), so GitHub Pages can host it as is.

## Exercise types

- **Weight & reps**: most lifts. Every exercise starts at 3 sets of 10 reps.
- **Assisted**: assisted pull-ups, chin-ups and dips. Less assistance counts as better.
- **Distance & time**: runs, walks, cycling and rowing. Logs distance and time, shows your pace, and tracks your longest distance and fastest pace.

Change how any exercise is tracked from its **⋯** menu during a workout.

## The 5-day gym plan

The app starts with five routines, Day 1 to Day 5, that train every muscle twice a week. Each day starts with a 1 mile treadmill run (type in your time) and an ab exercise, then about 35 minutes of lifting at 3×10, biggest moves first. Day 5 is an ab combo day.

| Day | Abs | Lifts |
|---|---|---|
| 1 · Legs | Hanging Leg Raise | Squat, Leg Press, Bulgarian Split Squat, Leg Extension, Hip Abduction, Calf Raise |
| 2 · Push | Cable Crunch | Bench Press, Overhead Press, Incline Bench Press, Cable Fly, Cable Lateral Raise, Tricep Pushdown |
| 3 · Pull | Russian Twist | Assisted Pull-up, Barbell Row, Lat Pulldown, Seated Cable Row, Face Pull, Barbell Curl |
| 4 · Glutes & Hams | Bicycle Crunch | Romanian Deadlift, Hip Thrust, Lunge, Leg Curl, Hip Abduction, Calf Raise |
| 5 · Arms + Ab Combo | Crunch, Russian Twist, Hanging Leg Raise | Incline Bench Press, Assisted Chin-up, Assisted Dip, Barbell Curl, Skull Crusher |

Phones that already have the app get these routines added automatically the next time it opens. Starter routines you never used are removed; anything you've logged stays. **Settings → Reset the 5-day gym plan** puts them back to the original exercises. They're also in [`routines/5-day-gym-plan.json`](routines/5-day-gym-plan.json) to import as a file.

**Share my routines** saves your routines to a file, and **Import routines from a file** adds them on another phone.

## License

Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You're free to use, copy and change it for personal, hobby, educational and other noncommercial purposes. Commercial use isn't allowed without permission.
