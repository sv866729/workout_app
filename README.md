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

## The 4-day gym plan

**Settings → Add the 4-day gym plan** adds four routines. Each one starts with a 1 mile treadmill run (type in your time), then one ab exercise that changes each day, then about 35 minutes of lifting, biggest moves first.

| Day | Ab exercise | Lifts |
|---|---|---|
| 1 · Legs | Hanging Leg Raise (lower abs) | Squat, Leg Press, Bulgarian Split Squat, Leg Extension, Hip Abduction, Calf Raise |
| 2 · Chest | Cable Crunch (upper abs) | Bench Press, Incline Bench Press, Assisted Dip, Cable Fly, Low-to-High Cable Fly, Push-up |
| 3 · Arms & Back | Russian Twist (obliques) | Assisted Pull-up, Barbell Row, Lat Pulldown, Seated Cable Row, Barbell Curl, Tricep Pushdown |
| 4 · Shoulders | Bicycle Crunch (obliques and lower abs) | Overhead Press, Upright Row, Cable Lateral Raise, Face Pull, Barbell Shrug, Skull Crusher |

The same routines are in [`routines/4-day-gym-plan.json`](routines/4-day-gym-plan.json) if you'd rather import them as a file.

**Share my routines** saves your routines to a file, and **Import routines from a file** adds them on another phone.

## License

Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You're free to use, copy and change it for personal, hobby, educational and other noncommercial purposes. Commercial use isn't allowed without permission.
